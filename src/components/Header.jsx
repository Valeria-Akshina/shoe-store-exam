import { useNavigate } from 'react-router-dom';
import { getCompanyName, getCurrentUser, setCurrentUser } from '../utils/storage';

export default function Header({ showBack = false, backTo = '/catalog' }) {
  const navigate = useNavigate();
  const companyName = getCompanyName();
  const user = getCurrentUser();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(backTo);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    navigate('/login');
  };

  return (
    <header className="app-header">
      <div className="header-left">
        {showBack && (
          <button type="button" className="btn btn-secondary" onClick={handleBack}>
            ← Назад
          </button>
        )}
        <div
          className="brand-block"
          onClick={() => navigate(user ? '/catalog' : '/login')}
        >
          <span className="brand-tag">[Логотип]</span>
          <span className="company-name">{companyName}</span>
        </div>
      </div>

      <div className="header-right">
        {user ? (
          <>
            <span className="user-fullname">{user.fullName}</span>
            <button type="button" className="btn" onClick={() => navigate('/orders')}>
              Заказы
            </button>
            <button type="button" className="btn" onClick={handleLogout}>
              Выйти
            </button>
          </>
        ) : (
          <button type="button" className="btn" onClick={() => navigate('/login')}>
            Войти
          </button>
        )}
      </div>
    </header>
  );
}
