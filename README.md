# QA Trainer Sandbox

Учебный стенд и QA-полигон полного цикла: **EdTech-тренажёр** на `FastAPI` + `PostgreSQL` + `React (Vite)` в `Docker Compose`, набор ручных QA-артефактов (чек-листы, тест-дизайн, баг-репорты, SQL-проверки, коллекция Postman/Newman) и автотесты UI + API на Python (`pytest` + `Playwright` + `Pydantic v2` + `Allure`).

## Стек проекта

- **Стенд:** Python 3.12, `FastAPI`, `Pydantic v2`, `Swagger UI` (`/docs`), `PostgreSQL 16`, `React + Vite`, `Docker Compose`
- **Ручное тестирование:** `Swagger`, `Postman` / `Newman`, `Chrome DevTools`, `DBeaver` (`SQL`)
- **Автоматизация:** `uv`, `pytest`, `pytest-xdist`, `Playwright` (API + UI), `Allure`, `ruff`, `mypy`
- **CI/CD:** `GitHub Actions`

## Статус разработки

- [x] Инициализация репозитория (`main`)
- [ ] `feat/stand-docker` — бэкенд, Swagger, PostgreSQL, React UI и `docker-compose.yml`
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
