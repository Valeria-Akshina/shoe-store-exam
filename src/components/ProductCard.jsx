import { useNavigate } from 'react-router-dom';
import { getPricingInfo } from '../utils/storage';

export function resolveImageSrc(image) {
  if (!image || String(image).trim() === '') {
    return '/picture.png';
  }
  const clean = String(image).trim().replace(/^\/+/, '');
  if (clean.startsWith('images/')) {
    return `/${clean}`;
  }
  return `/images/${clean}`;
}

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { hasDiscount, originalPrice, finalPrice } = getPricingInfo(product);

  const stockNum = Number(product?.stock ?? 0);
  const isDangerHighlight = stockNum <= 3;
  const isLowStock = stockNum <= 5;
  const stockStatusText = isLowStock ? 'мало' : 'много';
  const categoryName =
    product?.Category?.name || product?.category?.name || 'Без категории';

  const imgSrc = resolveImageSrc(product?.image);

  const handleImgError = (e) => {
    if (!e.currentTarget.src.endsWith('/picture.png')) {
      e.currentTarget.src = '/picture.png';
    }
  };

  return (
    <article
      className={`product-card ${isDangerHighlight ? 'product-card--low-stock' : ''}`}
      onClick={() => navigate(`/product/${product.id}`)}
    >
      <div className="product-image-box">
        <img
          src={imgSrc}
          alt={product?.name || 'Товар'}
          className="product-image"
          onError={handleImgError}
        />
      </div>

      <div className="product-info">
        <h2 className="product-title">{product?.name || 'Без названия'}</h2>
        <p className="product-meta">Категория: {categoryName}</p>
        <p className="product-meta">
          Остаток: {stockNum} шт. ({stockStatusText})
        </p>
        {product?.description && (
          <p className="product-meta">{product.description}</p>
        )}
      </div>

      <div className="product-price-box">
        {hasDiscount && (
          <span className="price-old">{originalPrice} ₽</span>
        )}
        <span className="price-current">{finalPrice} ₽</span>
      </div>
    </article>
  );
}
