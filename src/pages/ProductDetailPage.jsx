import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import { resolveImageSrc } from '../components/ProductCard';
import { api } from '../services/api';
import { getCurrentUser, getPricingInfo } from '../utils/storage';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = getCurrentUser();
  const isAuthenticated = Boolean(user);

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderError, setOrderError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setOrderError('');
    setSuccess('');

    api
      .getProductById(id)
      .then((data) => {
        if (!active) return;
        const item = data?.product || data;
        setProduct(item || null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Не удалось загрузить товар');
        setProduct(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const validateQuantity = (val, maxStock) => {
    if (val === '' || val === null || val === undefined) {
      return 'Введите количество товара';
    }
    const num = Number(val);
    if (!Number.isInteger(num) || num <= 0) {
      return 'Количество должно быть целым числом от 1';
    }
    if (num > maxStock) {
      return `Недостаточно товара на складе (доступно: ${maxStock} шт.)`;
    }
    return '';
  };

  const handleQuantityChange = (e) => {
    const val = e.target.value;
    setQuantity(val);
    setSuccess('');
    setOrderError('');
    if (product) {
      setOrderError(validateQuantity(val, Number(product.stock ?? 0)));
    }
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    if (!product || !isAuthenticated || submitting) return;

    const maxStock = Number(product.stock ?? 0);
    const validationError = validateQuantity(quantity, maxStock);
    if (validationError) {
      setOrderError(validationError);
      setSuccess('');
      return;
    }

    const qtyNum = Number(quantity);
    setSubmitting(true);
    setOrderError('');
    setSuccess('');

    try {
      const created = await api.createOrder(
        { productId: product.id, quantity: qtyNum },
        user.id
      );

      const updatedStock =
        created?.product?.stock !== undefined
          ? Number(created.product.stock)
          : Math.max(0, maxStock - qtyNum);

      setProduct((prev) => (prev ? { ...prev, stock: updatedStock } : prev));
      setQuantity('1');
      setSuccess(
        created?.message ||
          `Заказ оформлен (${qtyNum} шт.). Остаток на складе: ${updatedStock} шт.`
      );
    } catch (err) {
      setOrderError(err.message || 'Ошибка при оформлении заказа');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <Header showBack={true} backTo="/catalog" />
        <main className="detail-main">
          <div className="info-banner">Загрузка...</div>
        </main>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="page-container">
        <Header showBack={true} backTo="/catalog" />
        <main className="detail-main">
          <div className="error-text">{error || 'Товар не найден'}</div>
        </main>
      </div>
    );
  }

  const { hasDiscount, originalPrice, finalPrice } = getPricingInfo(product);
  const stockNum = Number(product.stock ?? 0);
  const isDangerHighlight = stockNum <= 3;
  const isLowStock = stockNum <= 5;
  const categoryName =
    product?.Category?.name || product?.category?.name || 'Без категории';
  const imgSrc = resolveImageSrc(product?.image);

  const handleImgError = (e) => {
    if (!e.currentTarget.src.endsWith('/picture.png')) {
      e.currentTarget.src = '/picture.png';
    }
  };

  return (
    <div className="page-container">
      <Header showBack={true} backTo="/catalog" />

      <main className="detail-main">
        <div
          className={`detail-card ${isDangerHighlight ? 'product-card--low-stock' : ''}`}
        >
          <div className="detail-image-box">
            <img
              src={imgSrc}
              alt={product?.name || 'Товар'}
              className="detail-image"
              onError={handleImgError}
            />
          </div>

          <div className="detail-info">
            <h1 className="detail-title">{product?.name || 'Без названия'}</h1>

            <p className="detail-meta">
              <strong>Категория:</strong> {categoryName}
            </p>
            {product?.description && (
              <p className="detail-meta">
                <strong>Описание:</strong> {product.description}
              </p>
            )}
            <p className="detail-meta">
              <strong>Остаток на складе:</strong> {stockNum} шт. (
              {isLowStock ? 'мало' : 'много'})
            </p>

            <div className="detail-price-box">
              {hasDiscount && (
                <span className="price-old">{originalPrice} ₽</span>
              )}
              <span className="price-current">{finalPrice} ₽</span>
            </div>

            {isAuthenticated ? (
              <form onSubmit={handleOrderSubmit} className="order-form">
                <label htmlFor="qty-input" className="field-label">
                  Количество:
                </label>
                <div className="order-controls">
                  <input
                    id="qty-input"
                    type="number"
                    min="1"
                    max={Math.max(1, stockNum)}
                    className="input-control qty-input"
                    value={quantity}
                    onChange={handleQuantityChange}
                    disabled={stockNum === 0 || submitting}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={stockNum === 0 || submitting}
                  >
                    {submitting ? 'Загрузка...' : 'Оформить заказ'}
                  </button>
                </div>

                {stockNum === 0 && (
                  <div className="error-text">Товара нет в наличии</div>
                )}
                {orderError && <div className="error-text">{orderError}</div>}
                {success && <div className="success-text">{success}</div>}
              </form>
            ) : (
              <div className="guest-order-hint">
                <p className="muted-text">
                  Оформление заказа доступно после входа в аккаунт.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate('/login')}
                >
                  Войти
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
