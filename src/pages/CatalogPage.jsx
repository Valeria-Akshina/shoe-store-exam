import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import ProductCard from '../components/ProductCard';
import { getCurrentUser, getPricingInfo, getProducts } from '../utils/storage';

export default function CatalogPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все категории');
  const [sortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate('/login');
      return;
    }
    setProducts(getProducts());
  }, [navigate]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ['Все категории', ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((item) => {
      const matchesCategory =
        selectedCategory === 'Все категории' || item.category === selectedCategory;

      const haystack = `${item.brand} ${item.name} ${item.category} ${item.material}`.toLowerCase();
      const matchesSearch = !q || haystack.includes(q);

      return matchesCategory && matchesSearch;
    });

    return [...list].sort((a, b) => {
      const priceA = getPricingInfo(a).finalPrice;
      const priceB = getPricingInfo(b).finalPrice;
      return sortOrder === 'asc' ? priceA - priceB : priceB - priceA;
    });
  }, [products, searchQuery, selectedCategory, sortOrder]);

  return (
    <div className="page-container">
      <Header showBack={false} />

      <main className="catalog-main">
        <h1 className="page-title">Каталог обуви</h1>

        <div className="toolbar">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="select-control"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            className="select-control"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="asc">Цена: по возрастанию</option>
            <option value="desc">Цена: по убыванию</option>
          </select>
        </div>

        <div className="catalog-list">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <div className="empty-state">Товары по заданным параметрам не найдены</div>
          )}
        </div>
      </main>
    </div>
  );
}
