# Тест-дизайн: QA Trainer Sandbox

## 1. Классы эквивалентности и граничные значения (EP & BVA)

| Поле / параметр | Правило (по схеме) | Тестовые значения (классы и границы) | Ожидаемый результат |
| :--- | :--- | :--- | :--- |
| `password` (`RegisterRequest`) | `8..64` символов | `7` (`min-1`), `8` (`min`), `64` (`max`), `65` (`max+1`), `0` (пусто) | `8`, `64` -> `201`; `7`, `65`, `0` -> `422` |
| `name` (`RegisterRequest`) | `2..80` символов | `1` (`min-1`), `2` (`min`), `80` (`max`), `81` (`max+1`), `0` (пусто) | `2`, `80` -> `201`; `1`, `81`, `0` -> `422` |
| `email` (`RegisterRequest`) | Валидный формат email | `user@test.dev`, `User.Test@Mail.Dev` (валидные); без `@` (`usertest.dev`), без домена (`user@`), с пробелом (`user @test.dev`), `""` (пусто) | Валидные -> `201` (в нижнем регистре); невалидные -> `422` |
| `answer` (`TaskSubmitRequest`) | `1..500` символов | `0` (`min-1` / пусто), `1` (`min`), `500` (`max`), `501` (`max+1`) | `1`, `500` -> `201`; `0`, `501` -> `422` |
| `card_number` (`PaymentCreateRequest`) | Строка `16..24` символов; после очистки пробелов/дефисов — ровно `16` цифр | По цифрам: `15` цифр, `16` цифр, `17` цифр, буквы (`4276abcd...`); по длине строки: `19` (`4276 0000 0000 0000`), `24` (`16` цифр + `8` пробелов), `24` цифры подряд, `25` символов (`16` цифр + `9` пробелов) | `16` цифр (в т.ч. `19` и `24` символа с пробелами) -> `201`; `15`/`17`/`24` цифр, буквы, `25` символов -> `422` |
| `slot_id` (`BookingCreateRequest`) | Целое число `> 0` | `-1`, `0` (`min-1`), `1` (`min`) | `1` -> проходит валидацию (`200`/`404`/`409`); `0`, `-1` -> `422` |

## 2. Таблица решений: оплата и webhook (Decision Table)

| Кейс | Карта / исходное состояние | Событие | HTTP-код | Статус платежа | Подписка в `users` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `DT-1` | `4276 0000 0000 0000` | `POST /payments` | `201 Created` | `paid` | `pro` |
| `DT-2` | `4276 0000 0000 0001` | `POST /payments` | `201 Created` | `failed` | `free` |
| `DT-3` | `4276 0000 0000 0002` | `POST /payments` | `201 Created` | `failed` | `free` |
| `DT-4` | `4276 0000 0000 9999` | `POST /payments`| `201 Created` | `pending` | `free` |
| `DT-5` | `4276 0000 0000 9999` / `pending` | `POST /payments/{payment_id}/webhook`, `webhook: paid` | `200 OK` | `paid` | `pro` |
| `DT-6` | `4276 0000 0000 9999` / `pending` | `POST /payments/{payment_id}/webhook`, `webhook: failed` | `200 OK` | `failed` | `free` |
| `DT-7` | `4276 0000 0000 9999` / `paid` | `POST /payments/{payment_id}/webhook`, `webhook: failed` | `409 Conflict` | `paid` | `pro` |

## 3. Переходы состояний: слоты мок-интервью (State-Transition)

| Кейс | Исходное состояние слота | Событие (запрос) | HTTP-код | Итоговое состояние |
| :--- | :--- | :--- | :--- | :--- |
| `ST-1` | `available` (в будущем) | `POST /bookings` (с токеном) | `200 OK` | `booked (booked_by_user_id = user.id)` |
| `ST-2` | `available` (в прошлом) | `POST /bookings` (с токеном) | `422` | `available` |
| `ST-3` | `booked` (своя/чужая бронь) | `POST /bookings` (с токеном) повторное бронирование | `409 Conflict` | `booked` |
| `ST-4` | `booked` (своя бронь) | `POST /bookings/{id}/cancel` (с токеном) отмена | `200 OK` | `available (booked_by_user_id = null)` |
| `ST-5` | `booked` (чужая бронь) | `POST /bookings/{id}/cancel` (с токеном) отмена | `403 Forbidden` | `booked` |
| `ST-6` | `available` (в будущем) | `POST /bookings/{id}/cancel` (с токеном) отмена | `409 Conflict` | `available` |
