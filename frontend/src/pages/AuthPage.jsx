import { useState } from "react";
import { apiRequest } from "../api/client";

export function AuthPage({ user, onLoginSuccess, onLogout, onNotify }) {
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);

  const [busy, setBusy] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: { email: loginEmail, password: loginPassword },
      });
      await onLoginSuccess(data.access_token);
      onNotify("success", "Вход выполнен успешно.");
    } catch (error) {
      onNotify("error", error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: { name: regName, email: regEmail, password: regPassword },
      });
      const loginData = await apiRequest("/auth/login", {
        method: "POST",
        body: { email: regEmail, password: regPassword },
      });
      await onLoginSuccess(loginData.access_token);
      setRegName("");
      setRegEmail("");
      setRegPassword("");
      onNotify("success", "Аккаунт создан, вход выполнен.");
    } catch (error) {
      onNotify("error", error.message);
    } finally {
      setBusy(false);
    }
  }

  function fillDemoCredentials() {
    setLoginEmail("student@qa-sandbox.dev");
    setLoginPassword("Password123!");
  }

  return (
    <section aria-labelledby="auth-page-heading" className="form-stack">
      <div className="page-header">
        <h1 id="auth-page-heading" tabIndex={-1}>
          Профиль и авторизация
        </h1>
      </div>

      {user ? (
        <article className="card" data-testid="profile-card">
          <h2>Текущий пользователь</h2>
          <p>
            <strong>Имя:</strong> <span data-testid="profile-name">{user.name}</span>
          </p>
          <p>
            <strong>Email:</strong> <span data-testid="profile-email">{user.email}</span>
          </p>
          <div className="badge-row">
            <strong>Подписка:</strong>
            <span
              className={`badge ${user.subscription_status === "pro" ? "badge-ok" : "badge-warn"}`}
              data-testid="profile-subscription"
            >
              {user.subscription_status === "pro" ? "PRO активна" : "FREE (базовая)"}
            </span>
          </div>
          <div>
            <button type="button" onClick={onLogout} data-testid="logout-button">
              Выйти из аккаунта
            </button>
          </div>
        </article>
      ) : (
        <div className="grid-two">
          <article className="card">
            <h2 id="login-form-heading">Вход</h2>
            <p className="muted">
              Демо-аккаунт: <code>student@qa-sandbox.dev</code> / <code>Password123!</code>
            </p>
            <form
              aria-labelledby="login-form-heading"
              className="form-stack"
              onSubmit={handleLogin}
              data-testid="login-form"
            >
              <div className="field">
                <label htmlFor="login-email">Email</label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  data-testid="login-email"
                />
              </div>

              <div className="field">
                <label htmlFor="login-password">Пароль</label>
                <div className="input-with-toggle">
                  <input
                    id="login-password"
                    name="password"
                    type={showLoginPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    data-testid="login-password"
                  />
                  <button
                    type="button"
                    aria-pressed={showLoginPassword}
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                  >
                    {showLoginPassword ? "Скрыть" : "Показать"}
                  </button>
                </div>
              </div>

              <div className="form-row">
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={busy}
                  data-testid="login-submit"
                >
                  Войти
                </button>
                <button
                  type="button"
                  onClick={fillDemoCredentials}
                  data-testid="fill-demo-login"
                >
                  Подставить демо-данные
                </button>
              </div>
            </form>
          </article>

          <article className="card">
            <h2 id="register-form-heading">Регистрация</h2>
            <p className="muted">Создайте нового пользователя для проверки изолированных сценариев.</p>
            <form
              aria-labelledby="register-form-heading"
              className="form-stack"
              onSubmit={handleRegister}
              data-testid="register-form"
            >
              <div className="field">
                <label htmlFor="reg-name">Имя</label>
                <input
                  id="reg-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  minLength={2}
                  maxLength={80}
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  data-testid="register-name"
                />
              </div>

              <div className="field">
                <label htmlFor="reg-email">Email</label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  data-testid="register-email"
                />
              </div>

              <div className="field">
                <label htmlFor="reg-password">Пароль</label>
                <span id="reg-password-hint" className="field-hint">
                  От 8 до 64 символов.
                </span>
                <div className="input-with-toggle">
                  <input
                    id="reg-password"
                    name="password"
                    type={showRegPassword ? "text" : "password"}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={64}
                    aria-describedby="reg-password-hint"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    data-testid="register-password"
                  />
                  <button
                    type="button"
                    aria-pressed={showRegPassword}
                    onClick={() => setShowRegPassword((prev) => !prev)}
                  >
                    {showRegPassword ? "Скрыть" : "Показать"}
                  </button>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={busy}
                  data-testid="register-submit"
                >
                  Создать аккаунт
                </button>
              </div>
            </form>
          </article>
        </div>
      )}
    </section>
  );
}
