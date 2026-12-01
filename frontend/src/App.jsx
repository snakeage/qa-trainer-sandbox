import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "./api/client";
import { AuthPage } from "./pages/AuthPage";
import { BillingPage } from "./pages/BillingPage";
import { SlotsPage } from "./pages/SlotsPage";
import { TasksPage } from "./pages/TasksPage";

const TOKEN_STORAGE_KEY = "qa_trainer_token";

const NAV_ITEMS = [
  { id: "login", label: "Профиль и вход", title: "Профиль и вход | QA Trainer Sandbox" },
  { id: "tasks", label: "Тренажёр задач", title: "Тренажёр задач | QA Trainer Sandbox" },
  { id: "slots", label: "Мок-интервью", title: "Мок-интервью | QA Trainer Sandbox" },
  { id: "billing", label: "Подписка и оплата", title: "Подписка и оплата | QA Trainer Sandbox" },
];

function getInitialPage() {
  const hash = window.location.hash.replace(/^#/, "");
  return NAV_ITEMS.some((item) => item.id === hash) ? hash : "login";
}

export function App() {
  const [page, setPage] = useState(getInitialPage);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY) || "");
  const [user, setUser] = useState(null);
  const [demoBugs, setDemoBugs] = useState(false);
  const [notice, setNotice] = useState(null);

  const notify = useCallback((type, text) => {
    setNotice({ type, text });
  }, []);

  const fetchCurrentUser = useCallback(async (activeToken) => {
    if (!activeToken) {
      setUser(null);
      return;
    }
    try {
      const profile = await apiRequest("/users/me", { token: activeToken });
      setUser(profile);
    } catch {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setToken("");
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const activeItem = NAV_ITEMS.find((item) => item.id === page) || NAV_ITEMS[0];
    document.title = activeItem.title;
  }, [page]);

  useEffect(() => {
    function handleHashChange() {
      setPage(getInitialPage());
      setNotice(null);
    }
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    apiRequest("/health")
      .then((data) => setDemoBugs(Boolean(data.demo_bugs)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchCurrentUser(token);
  }, [token, fetchCurrentUser]);

  async function handleLoginSuccess(newToken) {
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    setToken(newToken);
    await fetchCurrentUser(newToken);
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken("");
    setUser(null);
    notify("success", "Вы вышли из аккаунта.");
  }

  function navigateTo(event, targetId) {
    event.preventDefault();
    window.location.hash = targetId;
    setPage(targetId);
    setNotice(null);
  }

  return (
    <>
      <a href="#main-content" className="skip-link visually-hidden">
        Перейти к основному содержимому
      </a>

      <header className="site-header">
        <div className="header-inner">
          <div className="brand-group">
            <a
              href="#login"
              className="brand-title"
              onClick={(e) => navigateTo(e, "login")}
            >
              QA Trainer Sandbox
            </a>
            <span
              className={`badge ${demoBugs ? "badge-warn" : "badge-ok"}`}
              data-testid="demo-bugs-badge"
            >
              {demoBugs ? "DEMO_BUGS=true (режим поиска багов)" : "DEMO_BUGS=false"}
            </span>
          </div>

          <nav aria-label="Основная навигация">
            <ul className="nav-list">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="nav-link"
                    aria-current={page === item.id ? "page" : undefined}
                    onClick={(e) => navigateTo(e, item.id)}
                    data-testid={`nav-${item.id}`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="main-content" className="main-container">
        {notice ? (
          <div
            role={notice.type === "error" ? "alert" : "status"}
            aria-live={notice.type === "error" ? "assertive" : "polite"}
            className={`banner ${notice.type === "error" ? "banner-error" : "banner-success"}`}
            data-testid="status-banner"
          >
            {notice.type === "error" ? "Ошибка: " : "Готово: "}
            {notice.text}
          </div>
        ) : null}

        {page === "login" ? (
          <AuthPage
            user={user}
            onLoginSuccess={handleLoginSuccess}
            onLogout={handleLogout}
            onNotify={notify}
          />
        ) : null}
        {page === "tasks" ? <TasksPage token={token} onNotify={notify} /> : null}
        {page === "slots" ? (
          <SlotsPage token={token} user={user} onNotify={notify} />
        ) : null}
        {page === "billing" ? (
          <BillingPage
            token={token}
            demoBugs={demoBugs}
            onRefreshUser={() => fetchCurrentUser(token)}
            onNotify={notify}
          />
        ) : null}
      </main>
    </>
  );
}
