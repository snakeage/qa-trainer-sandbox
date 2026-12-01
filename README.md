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
