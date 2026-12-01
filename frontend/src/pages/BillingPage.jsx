import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

const TEST_CARDS = [
  { number: "4276 0000 0000 0000", effect: "Успех сразу (paid -> подписка PRO)" },
  { number: "4276 0000 0000 0001", effect: "Отказ: недостаточно средств (failed)" },
  { number: "4276 0000 0000 0002", effect: "Ошибка платёжного шлюза (failed)" },
  { number: "Любые другие 16 цифр", effect: "Статус pending (ожидает webhook)" },
];

export function BillingPage({ token, demoBugs, onRefreshUser, onNotify }) {
  const [cardNumber, setCardNumber] = useState("");
  const [payments, setPayments] = useState([]);
  const [busy, setBusy] = useState(false);

  async function loadPayments() {
    if (!token) {
      setPayments([]);
      return;
    }
    try {
      const data = await apiRequest("/payments", { token });
      setPayments(data);
    } catch (error) {
      onNotify("error", error.message);
    }
  }

  useEffect(() => {
    loadPayments();
  }, [token]);

  async function handlePaySubmit(event) {
    event.preventDefault();
    if (!token) {
      onNotify("error", "Для оплаты нужно войти в аккаунт.");
      return;
    }
    setBusy(true);
    try {
      const payment = await apiRequest("/payments", {
        method: "POST",
        token,
        body: { plan: "pro_monthly", card_number: cardNumber },
      });
      setCardNumber("");
      await Promise.all([loadPayments(), onRefreshUser()]);
      onNotify("success", `Платёж #${payment.id} создан со статусом: ${payment.status}.`);
    } catch (error) {
      onNotify("error", error.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleWebhook(paymentId, nextStatus) {
    setBusy(true);
    try {
      const updated = await apiRequest(`/payments/${paymentId}/webhook`, {
        method: "POST",
        token,
        body: { status: nextStatus },
      });
      await Promise.all([loadPayments(), onRefreshUser()]);
      onNotify("success", `Webhook применён: платёж #${updated.id} -> ${updated.status}.`);
    } catch (error) {
      onNotify("error", error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="billing-page-heading" className="form-stack">
      <div className="page-header">
        <h1 id="billing-page-heading" tabIndex={-1}>
          Подписка и тестовая оплата
        </h1>
      </div>

      <div className="grid-two">
        <article className="card">
          <h2 id="payment-form-heading">Оплата тарифа PRO (1 990 ₽ / мес)</h2>
          <form
            aria-labelledby="payment-form-heading"
            className="form-stack"
            onSubmit={handlePaySubmit}
            data-testid="payment-form"
          >
            <div className="field">
              <label htmlFor="card-number">Номер тестовой карты</label>
              <span id="card-hint" className="field-hint">
                16 цифр (можно с пробелами или дефисами).
              </span>
              <input
                id="card-number"
                name="card_number"
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                aria-describedby="card-hint"
                placeholder="4276 0000 0000 0000"
                required
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                data-testid="card-number-input"
              />
            </div>

            <div>
              <button
                type="submit"
                className="btn-primary"
                disabled={busy}
                data-testid="pay-submit"
              >
                Оплатить 1 990 ₽
              </button>
            </div>
          </form>
        </article>

        <article className="card">
          <h2>Таблица тестовых карт (Decision Table)</h2>
          <div className="table-wrap">
            <table>
              <caption>Ожидаемое поведение шлюза</caption>
              <thead>
                <tr>
                  <th scope="col">Карта</th>
                  <th scope="col">Результат</th>
                </tr>
              </thead>
              <tbody>
                {TEST_CARDS.map((card) => (
                  <tr key={card.number}>
                    <td><code>{card.number}</code></td>
                    <td>{card.effect}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </div>

      <article className="card">
        <h2>История платежей</h2>
        {!token ? (
          <p className="muted">Войдите во вкладке «Профиль и вход», чтобы увидеть платежи.</p>
        ) : payments.length === 0 ? (
          <p className="muted">Платежей пока нет.</p>
        ) : (
          <div className="table-wrap">
            <table data-testid="payments-table">
              <caption>Список транзакций пользователя</caption>
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Тариф</th>
                  <th scope="col">Сумма</th>
                  <th scope="col">Карта</th>
                  <th scope="col">Статус</th>
                  <th scope="col">Симуляция webhook</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => {
                  const canSimulate = payment.status === "pending" || demoBugs;
                  const statusClass =
                    payment.status === "paid"
                      ? "badge-ok"
                      : payment.status === "failed"
                        ? "badge-err"
                        : "badge-warn";

                  return (
                    <tr key={payment.id} data-testid={`payment-row-${payment.id}`}>
                      <td>#{payment.id}</td>
                      <td>{payment.plan}</td>
                      <td>{payment.amount_rub} ₽</td>
                      <td>•••• {payment.card_last4}</td>
                      <td>
                        <span className={`badge ${statusClass}`} data-testid={`payment-status-${payment.id}`}>
                          {payment.status}
                        </span>
                      </td>
                      <td>
                        {canSimulate ? (
                          <div className="form-row">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleWebhook(payment.id, "paid")}
                              data-testid={`webhook-paid-${payment.id}`}
                            >
                              Webhook: paid
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleWebhook(payment.id, "failed")}
                              data-testid={`webhook-failed-${payment.id}`}
                            >
                              Webhook: failed
                            </button>
                          </div>
                        ) : (
                          <span className="muted">Финализирован</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </section>
  );
}
