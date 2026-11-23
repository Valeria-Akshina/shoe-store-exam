import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { getUsers, setCurrentUser } from '../utils/storage';

export default function LoginPage() {
  const [loginInput, setLoginInput] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const users = getUsers();

  const handleLogin = (loginValue) => {
    const cleanLogin = String(loginValue || '').trim().toLowerCase();
    if (!cleanLogin) {
      setError('Введите логин пользователя');
      return;
    }

    const found = users.find((u) => u.login.toLowerCase() === cleanLogin);
    if (!found) {
      setError(`Пользователь с логином "${cleanLogin}" не найден`);
      return;
    }

    setError('');
    setCurrentUser(found);
    navigate('/catalog');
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
            />

            {error && <div className="error-text">{error}</div>}

            <button type="submit" className="btn btn-primary">
              Войти
            </button>
          </form>

          <div className="quick-login-box">
            <div className="quick-login-title">Быстрый вход для проверки ролей:</div>
            <div className="quick-login-buttons">
              {users.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleLogin(u.login)}
                >
                  {u.login} ({u.role})
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
