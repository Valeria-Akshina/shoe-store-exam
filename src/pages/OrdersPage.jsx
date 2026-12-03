import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { api } from '../services/api';
import { getCurrentUser } from '../utils/storage';

function formatOrderDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('ru-RU');
}

export default function OrdersPage() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyOrderId, setBusyOrderId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    let active = true;
    setLoading(true);
    setError('');

    api
      .getOrders(user.id)
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.orders || [];
        setOrders(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Не удалось загрузить заказы');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, navigate]);

  if (!user) return null;

  const isManagerOrAdmin = user.role === 'manager' || user.role === 'admin';
  const isAdmin = user.role === 'admin';

  const handleStatusUpdate = async (orderId, nextStatus) => {
    if (busyOrderId) return;
    setBusyOrderId(orderId);
    setError('');
    setMessage('');

    try {
      const updated = await api.updateOrderStatus(orderId, nextStatus, user.id);
      const updatedOrder = updated?.order || updated;

      setOrders((prev) =>
        prev.map((item) =>
          Number(item.id) === Number(orderId)
            ? { ...item, ...(updatedOrder || {}), status: nextStatus }
            : item
        )
      );
      setMessage(`Статус заказа #${orderId} изменён на «${nextStatus}»`);
    } catch (err) {
      setError(err.message || 'Не удалось обновить статус заказа');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!isAdmin || busyOrderId) return;
    setBusyOrderId(orderId);
    setError('');
    setMessage('');

    try {
      await api.deleteOrder(orderId, user.id);
      setOrders((prev) =>
        prev.filter((item) => Number(item.id) !== Number(orderId))
      );
      setMessage(`Заказ #${orderId} удалён`);
    } catch (err) {
      setError(err.message || 'Не удалось удалить заказ');
    } finally {
      setBusyOrderId(null);
    }
  };

  return (
    <div className="page-container">
      <Header showBack={true} backTo="/catalog" />

      <main className="orders-main">
        <div className="orders-header-row">
          <div>
            <h1 className="page-title">Заказы</h1>
            <p className="subtitle">
              Пользователь: <strong>{user.fullName}</strong> ({user.role})
            </p>
          </div>
        </div>

        {message && <div className="info-banner">{message}</div>}
        {error && <div className="error-text">{error}</div>}
        {loading && <div className="info-banner">Загрузка...</div>}

        {!loading && orders.length === 0 && !error && (
          <div className="empty-state">Заказов пока нет</div>
        )}

        {!loading && orders.length > 0 && (
          <div className="orders-table-wrap">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>№ заказа</th>
                  <th>Дата</th>
                  <th>Клиент</th>
                  <th>Товар</th>
                  <th>Количество</th>
                  <th>Итоговая сумма</th>
                  <th>Статус</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const isBusy = busyOrderId === order.id;
                  const isCancelled = order.status === 'cancelled';
                  const isCompleted = order.status === 'completed';

                  const clientName =
                    order?.User?.fullName ||
                    order?.user?.fullName ||
                    order?.clientName ||
                    order?.userId ||
                    '—';
                  const productTitle =
                    order?.Product?.name ||
                    order?.product?.name ||
                    order?.productName ||
                    order?.productId ||
                    '—';

                  return (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{formatOrderDate(order.createdAt)}</td>
                      <td>{clientName}</td>
                      <td>{productTitle}</td>
                      <td>{order.quantity} шт.</td>
                      <td>{order.totalPrice} ₽</td>
                      <td>
                        <span className={`status-badge status-${order.status}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>
                        <div className="order-actions">
                          {!isCancelled && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={isBusy}
                              onClick={() =>
                                handleStatusUpdate(order.id, 'cancelled')
                              }
                            >
                              {isBusy ? 'Загрузка...' : 'Отменить'}
                            </button>
                          )}

                          {isManagerOrAdmin && !isCompleted && !isCancelled && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={isBusy}
                              onClick={() =>
                                handleStatusUpdate(order.id, 'completed')
                              }
                            >
                              {isBusy ? 'Загрузка...' : 'Завершить'}
                            </button>
                          )}

                          {isAdmin && (
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              disabled={isBusy}
                              onClick={() => handleDeleteOrder(order.id)}
                            >
                              {isBusy ? 'Загрузка...' : 'Удалить'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
