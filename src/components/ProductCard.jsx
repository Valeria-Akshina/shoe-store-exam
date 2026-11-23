import { useNavigate } from 'react-router-dom';
import { getPricingInfo } from '../utils/storage';

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { hasDiscount, originalPrice, finalPrice } = getPricingInfo(product);

  const stockNum = Number(product.stock);
  const isLowStock = stockNum <= 3;
  const stockText = isLowStock
    ? `мало (≤ 3, остаток: ${stockNum})`
    : `много (всего > 5, остаток: ${stockNum})`;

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
    <article
      className={`product-card ${isLowStock ? 'product-card--low-stock' : ''}`}
      onClick={() => navigate(`/product/${product.id}`)}
    >
      <div className="product-image-box">
        <img
          src={imgSrc}
          alt={product.name}
          className="product-image"
          onError={handleImgError}
        />
      </div>

      <div className="product-info">
        <h2 className="product-title">
          {product.brand} | {product.name}
        </h2>
        <p className="product-meta">Категория: {product.category}</p>
        <p className="product-meta">Количество: {stockText}</p>
        <p className="product-meta">Состав: {product.material}</p>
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
