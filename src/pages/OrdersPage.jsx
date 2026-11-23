import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import {
  cancelOrder,
  getCurrentUser,
  getOrders,
  resetStorage,
  saveOrders,
} from '../utils/storage';

const STATUSES = ['Новый', 'В обработке', 'Выполнен', 'Отменён'];

export default function OrdersPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');

  const loadOrdersData = (currentUser) => {
    const allOrders = getOrders();
    if (currentUser.role === 'manager' || currentUser.role === 'admin') {
      setOrders(allOrders);
    } else {
      setOrders(allOrders.filter((o) => o.userLogin === currentUser.login));
    }
  };

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setUser(currentUser);
    loadOrdersData(currentUser);
  }, [navigate]);

  if (!user) return null;

  const isManagerOrAdmin = user.role === 'manager' || user.role === 'admin';
  const isAdmin = user.role === 'admin';

  const handleStatusChange = (orderId, nextStatus) => {
    if (!isManagerOrAdmin) return;

    if (nextStatus === 'Отменён') {
      handleCancelOrder(orderId);
      return;
    }

    const allOrders = getOrders().map((o) =>
      Number(o.id) === Number(orderId) ? { ...o, status: nextStatus } : o
    );
    saveOrders(allOrders);
    loadOrdersData(user);
    setMessage(`Статус заказа #${orderId} изменён на «${nextStatus}»`);
  };

  const handleCancelOrder = (orderId) => {
    if (!isAdmin) {
      setMessage('Отменять заказы с возвратом остатков может только Администратор');
      return;
    }

    const res = cancelOrder(orderId);
    if (res.ok) {
      loadOrdersData(user);
      setMessage(`Заказ #${orderId} отменён, остатки возвращены на склад`);
    } else {
      setMessage(res.error);
    }
  };

  const handleResetDemo = () => {
    resetStorage();
    loadOrdersData(user);
    setMessage('Стартовые данные восстановлены из mockData.json');
  };

  return (
    <div className="page-container">
      <Header showBack={true} backTo="/catalog" />

      <main className="orders-main">
        <div className="orders-header-row">
          <div>
            <h1 className="page-title">Заказы</h1>
            <p className="subtitle">
              Текущая роль: <strong>{user.role}</strong> ({user.fullName})
            </p>
          </div>

          {isAdmin && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleResetDemo}
            >
              Сбросить данные (mockData)
            </button>
          )}
        </div>

        <div className="role-permissions-note">
          {user.role === 'admin' && (
            <span>
              Права Администратора: просмотр всех заказов, смена статусов, отмена
              заказов с возвратом остатков и сброс тестовых данных.
            </span>
          )}
          {user.role === 'manager' && (
            <span>
              Права Менеджера: просмотр всех заказов и изменение статусов (отмена с
              возвратом остатков доступна только Администратору).
            </span>
          )}
          {user.role === 'client' && (
            <span>
              Права Клиента: просмотр собственных оформленных заказов.
            </span>
          )}
        </div>

        {message && <div className="info-banner">{message}</div>}

        {orders.length === 0 ? (
          <div className="empty-state">Заказов пока нет</div>
        ) : (
          <div className="orders-table-wrap">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>№ заказа</th>
                  <th>Дата</th>
                  <th>Покупатель</th>
                  <th>Товар</th>
                  <th>Кол-во</th>
                  <th>Сумма</th>
                  <th>Статус</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id}</td>
                    <td>{order.date}</td>
                    <td>{order.userName}</td>
                    <td>{order.productTitle}</td>
                    <td>{order.quantity} шт.</td>
                    <td>{order.totalPrice} ₽</td>
                    <td>
                      <span className={`status-badge status-${order.status}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <div className="order-actions">
                        {isManagerOrAdmin ? (
                          <select
                            className="select-control select-sm"
                            value={order.status}
                            onChange={(e) =>
                              handleStatusChange(order.id, e.target.value)
                            }
                          >
                            {STATUSES.filter((st) =>
                              st === 'Отменён' ? isAdmin : true
                            ).map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="muted-text">Только просмотр</span>
                        )}

                        {isAdmin && order.status !== 'Отменён' && (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleCancelOrder(order.id)}
                          >
                            Отменить
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
