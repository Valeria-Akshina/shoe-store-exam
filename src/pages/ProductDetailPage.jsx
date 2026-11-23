import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import {
  createOrder,
  getCurrentUser,
  getPricingInfo,
  getProducts,
} from '../utils/storage';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate('/login');
      return;
    }

    const found = getProducts().find((p) => Number(p.id) === Number(id));
    setProduct(found || null);
  }, [id, navigate]);

  const validateQuantity = (val, maxStock) => {
    if (val === '' || val === null || val === undefined) {
      return 'Введите количество товара';
    }
    const num = Number(val);
    if (!Number.isInteger(num)) {
      return 'Количество должно быть целым числом';
    }
    if (num <= 0) {
      return 'Количество должно быть больше 0';
    }
    if (num > maxStock) {
      return `Превышен доступный остаток на складе (максимум: ${maxStock})`;
    }
    return '';
  };

  const handleQuantityChange = (e) => {
    const val = e.target.value;
    setQuantity(val);
    setSuccess('');
    if (product) {
      setError(validateQuantity(val, Number(product.stock)));
    }
  };

  const handleOrderSubmit = (e) => {
    e.preventDefault();
    if (!product) return;

    const validationError = validateQuantity(quantity, Number(product.stock));
    if (validationError) {
      setError(validationError);
      setSuccess('');
      return;
    }

    const result = createOrder({
      productId: product.id,
      quantity: Number(quantity),
    });

    if (!result.ok) {
      setError(result.error);
      setSuccess('');
      return;
    }

    const updated = getProducts().find((p) => Number(p.id) === Number(product.id));
    setProduct(updated || null);
    setError('');
    setSuccess(
      `Заказ #${result.order.id} оформлен (${result.order.quantity} шт., сумма: ${result.order.totalPrice} ₽). Остаток списан.`
    );
    setQuantity('1');
  };

  if (!product) {
    return (
      <div className="page-container">
        <Header showBack={true} backTo="/catalog" />
        <main className="detail-main">
          <div className="empty-state">Товар не найден</div>
        </main>
      </div>
    );
  }

  const { hasDiscount, originalPrice, finalPrice } = getPricingInfo(product);
  const stockNum = Number(product.stock);
  const isLowStock = stockNum <= 3;

  const imgSrc =
    product.image && product.image.trim() !== ''
      ? product.image
      : '/images/picture.png';

  const handleImgError = (e) => {
    if (!e.currentTarget.src.endsWith('/images/picture.png')) {
      e.currentTarget.src = '/images/picture.png';
    }
  };

  return (
    <div className="page-container">
      <Header showBack={true} backTo="/catalog" />

      <main className="detail-main">
        <div className={`detail-card ${isLowStock ? 'product-card--low-stock' : ''}`}>
          <div className="detail-image-box">
            <img
              src={imgSrc}
              alt={product.name}
              className="detail-image"
              onError={handleImgError}
            />
          </div>

          <div className="detail-info">
            <h1 className="detail-title">
              {product.brand} | {product.name}
            </h1>

            <p className="detail-meta">
              <strong>Категория:</strong> {product.category}
            </p>
            <p className="detail-meta">
              <strong>Состав:</strong> {product.material}
            </p>
            <p className="detail-meta">
              <strong>Остаток на складе:</strong> {stockNum} шт. (
              {isLowStock ? 'мало (≤ 3)' : 'много (всего > 5)'})
            </p>
            <p className="detail-meta">
              <strong>Заказов за прошлый месяц:</strong> {product.ordersLastMonth}
              {hasDiscount && ' — действует скидка 25%'}
            </p>

            <div className="detail-price-box">
              {hasDiscount && (
                <span className="price-old">{originalPrice} ₽</span>
              )}
              <span className="price-current">{finalPrice} ₽</span>
            </div>

            <form onSubmit={handleOrderSubmit} className="order-form">
              <label htmlFor="qty-input" className="field-label">
                Количество для заказа:
              </label>
              <div className="order-controls">
                <input
                  id="qty-input"
                  type="number"
                  min="1"
                  max={stockNum}
                  className="input-control qty-input"
                  value={quantity}
                  onChange={handleQuantityChange}
                  disabled={stockNum === 0}
                />
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={stockNum === 0 || Boolean(error)}
                >
                  Оформить заказ
                </button>
              </div>

              {stockNum === 0 && (
                <div className="error-text">Товара нет в наличии на складе</div>
              )}
              {error && <div className="error-text">{error}</div>}
              {success && <div className="success-text">{success}</div>}
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
