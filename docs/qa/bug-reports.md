# Баг-репорты: QA Trainer Sandbox (`DEMO_BUGS=true`)

> Дефекты, выявленные при ручном тестировании стенда в режиме `DEMO_BUGS=true`.  
> После переключения на `DEMO_BUGS=false` по каждому отчёту выполняется ретест.

---

## BUG-1: `GET /tasks/{task_id}` возвращает `500 Internal Server Error` вместо `404 Not Found` при запросе несуществующего `task_id`

- **Severity:** `Major` *(необработанное падение эндпоинта с `500` и нарушением API-контракта)*
- **Priority:** `Medium` *(в обычном UI-сценарии пользователь выбирает существующие задачи из списка, воспроизводится при прямом обращении по ID)*
- **Окружение:** локальный Docker-стенд (`DEMO_BUGS=true`), `FastAPI` backend (`http://localhost:8000`), Postman / `curl`
- **Связь с тест-артефактами:** [`docs/qa/checklists.md`](checklists.md) (`Tasks -> API -> GET /tasks/{task_id} с несуществующим task_id -> 404 Not found`)
- **Статус:** `Open` *(воспроизводится при `DEMO_BUGS=true`)*

### Шаги воспроизведения
1. Убедиться, что в таблице `tasks` отсутствует задача с `id = 999999`.
2. Отправить `GET`-запрос на `/tasks/999999` с заголовком `Accept: application/json`:
   ```zsh
   curl --location 'http://localhost:8000/tasks/999999' \
     --header 'Accept: application/json'
   ```

### Ожидаемый результат (ОР)
- HTTP статус-код `404 Not Found`.
- В теле ответа JSON: `{"detail": "Task not found"}`.

### Фактический результат (ФР)
- HTTP статус-код `500 Internal Server Error`.
- В теле ответа текст `Internal Server Error`.
- В логах сервиса `backend` возникает необработанное исключение `AttributeError` из-за обращения к полю `task.title` без проверки `task is None`.

### Доказательства (SQL и логи)

**Проверка в PostgreSQL (`DBeaver`):**
```sql
SELECT id, title
FROM tasks
WHERE id = 999999;
-- Результат: 0 строк (максимальный существующий id в таблице — 6)
```

**Лог контейнера `qa_trainer_backend` (`docker compose logs --tail=30 backend`):**
```text
qa_trainer_backend  |   File "/app/app/routers/tasks.py", line 39, in get_task
qa_trainer_backend  |     _ = task.title  # type: ignore[union-attr]
qa_trainer_backend  |         ^^^^^^^^^^
qa_trainer_backend  | AttributeError: 'NoneType' object has no attribute 'title'
```
