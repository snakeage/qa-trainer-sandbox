# QA Trainer Sandbox

Учебный стенд и QA-полигон полного цикла: **EdTech-тренажёр** на `FastAPI` + `PostgreSQL` + `React (Vite)` в `Docker Compose`, набор ручных QA-артефактов (чек-листы, тест-дизайн, баг-репорты, SQL-проверки, коллекция Postman/Newman) и автотесты UI + API на Python (`pytest` + `Playwright` + `Pydantic v2` + `Allure`).

## Стек проекта

- **Стенд:** Python 3.12, `FastAPI`, `Pydantic v2`, `Swagger UI` (`/docs`), `PostgreSQL 16`, `React + Vite`, `Docker Compose`
- **Ручное тестирование:** `Swagger`, `Postman` / `Newman`, `Chrome DevTools`, `DBeaver` (`SQL`)
- **Автоматизация:** `uv`, `pytest`, `pytest-xdist`, `Playwright` (API + UI), `Allure`, `ruff`, `mypy`
- **CI/CD:** `GitHub Actions`

## Быстрый старт (Docker Compose)

```zsh
cp .env.example .env
docker compose up -d --build
```

После запуска:
- **UI (React + Vite):** `http://localhost:5173`
- **Swagger UI (OpenAPI):** `http://localhost:8000/docs`
- **OpenAPI JSON (для импорта в Postman):** `http://localhost:8000/openapi.json`
- **Healthcheck:** `http://localhost:8000/health`

### Подключение к PostgreSQL из DBeaver
- **Host:** `localhost` · **Port:** `5432`
- **Database:** `qa_trainer` · **User:** `qa_user` · **Password:** `qa_password`

### Демо-данные
- **Готовый аккаунт:** `student@qa-sandbox.dev` / `Password123!`
- **Тестовые карты (модуль оплаты):**
  - `4276 0000 0000 0000` -> `paid` (активирует подписку `pro`)
  - `4276 0000 0000 0001` -> `failed` (недостаточно средств)
  - `4276 0000 0000 0002` -> `failed` (ошибка шлюза)
  - Любые другие 16 цифр -> `pending` (ожидает вызова `POST /payments/{id}/webhook`)

### Режим учебных багов (`DEMO_BUGS`)
По умолчанию `DEMO_BUGS=false`. Чтобы потренироваться в поиске дефектов и сверке данных в БД:
```zsh
DEMO_BUGS=true docker compose up -d --build
```

## Статус разработки

- [x] Инициализация репозитория (`main`)
- [x] `feat/stand-docker` — бэкенд, Swagger, PostgreSQL, React UI и `docker-compose.yml`
- [ ] `docs/qa-artifacts` — тест-план, чек-листы, тест-дизайн, баг-репорты, Postman, SQL-проверки
- [ ] `test/api-ui` — автотесты на Python (`pytest` + `Playwright` + `Pydantic v2` + `Allure`)
- [ ] `ci/github-actions` — автоматический прогон линтеров и тестов в PR

## Работа с Git

Изменения в `main` вносятся через тематические ветки (`<type>/<краткое-имя>`) и Pull Request. Сообщения коммитов — в стиле **Conventional Commits** (`<type>: <описание>`):

| Префикс | Когда используется | Пример ветки / коммита |
| :--- | :--- | :--- |
| `feat` | Новая функциональность или компонент | `feat/stand-docker` / `feat: add booking endpoint` |
| `fix` | Исправление бага | `fix/slot-validation` / `fix: return 409 on double booking` |
| `docs` | Документация, `README`, QA-артефакты | `docs/qa-artifacts` / `docs: add bug reports` |
| `test` | Автотесты (API / UI) | `test/api-smoke` / `test: cover auth endpoints` |
| `ci` | Настройка CI/CD (`GitHub Actions`) | `ci/github-actions` / `ci: add PR quality gate` |
| `refactor` | Улучшение кода без изменения поведения | `refactor/page-objects` / `refactor: extract login page` |
| `chore` | Конфиги, зависимости, `.gitignore` | `chore/uv-setup` / `chore: configure ruff and mypy` |
