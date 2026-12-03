import { useEffect, useState } from 'react';
import Header from '../components/Header';
import ProductCard from '../components/ProductCard';
import { api } from '../services/api';
import { getCurrentUser } from '../utils/storage';

export default function CatalogPage() {
  const user = getCurrentUser();
  const isAuthenticated = Boolean(user);

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .getCategories()
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.categories || [];
        setCategories(list);
      })
      .catch(() => {
        // Категории нужны для фильтров; ошибки не блокируют загрузку товаров
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .getProducts({
        search: isAuthenticated ? searchQuery : '',
        categoryId: isAuthenticated ? selectedCategoryId : '',
        sort: isAuthenticated ? sortOrder : '',
      })
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.products || [];
        setProducts(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Не удалось загрузить каталог');
        setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchQuery, selectedCategoryId, sortOrder, isAuthenticated]);

  return (
    <div className="page-container">
      <Header showBack={false} />

      <main className="catalog-main">
        <h1 className="page-title">Каталог товаров</h1>

        {isAuthenticated && (
          <div className="toolbar">
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="search-input"
                placeholder="Поиск по названию..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className="select-control"
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
            >
              <option value="">Все категории</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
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
        )}

        {loading && <div className="info-banner">Загрузка...</div>}
        {!loading && error && <div className="error-text">{error}</div>}

        {!loading && !error && (
          <div className="catalog-list">
            {products.length > 0 ? (
              products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            ) : (
              <div className="empty-state">
                Товары по заданным параметрам не найдены
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
