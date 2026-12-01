import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

export function TasksPage({ token, onNotify }) {
  const [tasks, setTasks] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);

  async function loadTasks(selectedCategory, selectedDifficulty) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory) params.set("category", selectedCategory);
      if (selectedDifficulty) params.set("difficulty", selectedDifficulty);
      const query = params.toString();
      const data = await apiRequest(`/tasks${query ? `?${query}` : ""}`);
      setTasks(data);
    } catch (error) {
      onNotify("error", error.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadAttempts() {
    if (!token) {
      setAttempts([]);
      return;
    }
    try {
      const data = await apiRequest("/attempts", { token });
      setAttempts(data);
    } catch (error) {
      onNotify("error", error.message);
    }
  }

  useEffect(() => {
    loadTasks("", "");
  }, []);

  useEffect(() => {
    loadAttempts();
  }, [token]);

  async function handleFilterSubmit(event) {
    event.preventDefault();
    await loadTasks(category, difficulty);
  }

  async function handleResetFilters() {
    setCategory("");
    setDifficulty("");
    await loadTasks("", "");
  }

  async function handleAnswerSubmit(event, taskId) {
    event.preventDefault();
    if (!token) {
      onNotify("error", "Для отправки ответа нужно войти в аккаунт.");
      return;
    }

    const answerValue = (answers[taskId] || "").trim();
    if (!answerValue) {
      onNotify("error", "Введите ответ перед отправкой.");
      return;
    }

    try {
      const attempt = await apiRequest(`/tasks/${taskId}/submit`, {
        method: "POST",
        token,
        body: { answer: answerValue },
      });
      setAnswers((prev) => ({ ...prev, [taskId]: "" }));
      await loadAttempts();
      onNotify(
        attempt.is_correct ? "success" : "error",
        attempt.is_correct
          ? `Задача #${taskId}: ответ верный!`
          : `Задача #${taskId}: ответ неверный, попытка сохранена в БД.`,
      );
    } catch (error) {
      onNotify("error", error.message);
    }
  }

  return (
    <section aria-labelledby="tasks-page-heading" className="form-stack">
      <div className="page-header">
        <h1 id="tasks-page-heading" tabIndex={-1}>
          Тренажёр задач
        </h1>
        <span className="muted">Найдено задач: {tasks.length}</span>
      </div>

      <article className="card">
        <search>
          <form
            aria-label="Фильтр задач"
            className="form-row"
            onSubmit={handleFilterSubmit}
            data-testid="tasks-filter-form"
          >
            <div className="field">
              <label htmlFor="filter-category">Категория</label>
              <select
                id="filter-category"
                name="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                data-testid="filter-category"
              >
                <option value="">Все категории</option>
                <option value="python">python</option>
                <option value="sql">sql</option>
                <option value="qa">qa</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="filter-difficulty">Сложность</label>
              <select
                id="filter-difficulty"
                name="difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                data-testid="filter-difficulty"
              >
                <option value="">Любая</option>
                <option value="easy">easy</option>
                <option value="medium">medium</option>
              </select>
            </div>

            <button type="submit" className="btn-primary" disabled={loading} data-testid="filter-submit">
              Применить
            </button>
            <button type="button" onClick={handleResetFilters} data-testid="filter-reset">
              Сбросить
            </button>
          </form>
        </search>
      </article>

      <div className="card-grid">
        {tasks.map((task) => (
          <article className="card" key={task.id} data-testid={`task-card-${task.id}`}>
            <div className="badge-row">
              <span className="badge">{task.category}</span>
              <span className="badge">{task.difficulty}</span>
              <span className="muted">#{task.id}</span>
            </div>
            <h2>{task.title}</h2>
            <p>{task.description}</p>
            {task.hint ? <p className="field-hint">Подсказка: {task.hint}</p> : null}

            <form className="form-stack" onSubmit={(e) => handleAnswerSubmit(e, task.id)}>
              <div className="field">
                <label htmlFor={`task-answer-${task.id}`}>Ваш ответ</label>
                <input
                  id={`task-answer-${task.id}`}
                  name="answer"
                  type="text"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={answers[task.id] || ""}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [task.id]: e.target.value }))
                  }
                  data-testid={`task-input-${task.id}`}
                />
              </div>
              <div>
                <button
                  type="submit"
                  className="btn-primary"
                  data-testid={`task-submit-${task.id}`}
                >
                  Проверить ответ
                </button>
              </div>
            </form>
          </article>
        ))}
      </div>

      <article className="card">
        <h2>История ваших попыток</h2>
        {!token ? (
          <p className="muted">Войдите во вкладке «Профиль и вход», чтобы видеть историю попыток.</p>
        ) : attempts.length === 0 ? (
          <p className="muted">Попыток пока нет.</p>
        ) : (
          <div className="table-wrap">
            <table data-testid="attempts-table">
              <caption>Последние ответы</caption>
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Задача</th>
                  <th scope="col">Ответ</th>
                  <th scope="col">Результат</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((attempt) => (
                  <tr key={attempt.id}>
                    <td>{attempt.id}</td>
                    <td>#{attempt.task_id}</td>
                    <td><code>{attempt.submitted_answer}</code></td>
                    <td>
                      <span className={`badge ${attempt.is_correct ? "badge-ok" : "badge-err"}`}>
                        {attempt.is_correct ? "Верно" : "Ошибка"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </section>
  );
}
