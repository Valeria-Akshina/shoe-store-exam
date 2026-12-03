import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { api } from '../services/api';
import { setCurrentUser } from '../utils/storage';

const DEMO_LOGINS = [
  { login: 'client', role: 'client' },
  { login: 'manager', role: 'manager' },
  { login: 'admin', role: 'admin' },
];

export default function LoginPage() {
  const [loginInput, setLoginInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (loginValue) => {
    const cleanLogin = String(loginValue || '').trim();
    if (!cleanLogin) {
      setError('Введите логин пользователя');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.login(cleanLogin);
      const userData = response?.user || response;
      if (!userData || !userData.id) {
        throw new Error('Некорректный ответ сервера при входе');
      }

      setCurrentUser(userData);
      navigate('/catalog');
    } catch (err) {
      setError(err.message || 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    handleLogin(loginInput);
  };

  return (
    <div className="page-container">
      <Header showBack={false} />

      <main className="login-wrapper">
        <div className="login-card">
          <h1 className="page-title">Вход в систему</h1>
          <p className="subtitle">Авторизация по логину без пароля</p>

          <form onSubmit={onSubmit} className="login-form">
            <label htmlFor="login-input" className="field-label">
              Логин
            </label>
            <input
              id="login-input"
              type="text"
              className="input-control"
              placeholder="Например: client, manager или admin"
              value={loginInput}
              onChange={(e) => setLoginInput(e.target.value)}
              disabled={loading}
            />

            {error && <div className="error-text">{error}</div>}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Загрузка...' : 'Войти'}
            </button>
          </form>

          <div className="quick-login-box">
            <div className="quick-login-title">Быстрый вход для проверки ролей:</div>
            <div className="quick-login-buttons">
              {DEMO_LOGINS.map((item) => (
                <button
                  key={item.login}
                  type="button"
                  className="btn btn-secondary"
                  disabled={loading}
                  onClick={() => handleLogin(item.login)}
                >
                  {item.login} ({item.role})
                </button>
              ))}
            </div>
          </div>

          <div className="guest-link-box">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={loading}
              onClick={() => navigate('/catalog')}
            >
              Продолжить как гость
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
