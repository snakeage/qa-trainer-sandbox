import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

function formatDateTime(isoString) {
  try {
    return new Intl.DateTimeFormat("ru-RU", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function SlotsPage({ token, user, onNotify }) {
  const [slots, setSlots] = useState([]);
  const [busySlotId, setBusySlotId] = useState(null);

  async function loadSlots() {
    try {
      const data = await apiRequest("/slots");
      setSlots(data);
    } catch (error) {
      onNotify("error", error.message);
    }
  }

  useEffect(() => {
    loadSlots();
  }, []);

  async function handleBook(slotId) {
    if (!token) {
      onNotify("error", "Для записи на слот нужно войти в аккаунт.");
      return;
    }
    setBusySlotId(slotId);
    try {
      await apiRequest("/bookings", {
        method: "POST",
        token,
        body: { slot_id: slotId },
      });
      await loadSlots();
      onNotify("success", `Слот #${slotId} забронирован.`);
    } catch (error) {
      onNotify("error", error.message);
    } finally {
      setBusySlotId(null);
    }
  }

  async function handleCancel(slotId) {
    if (!token) {
      onNotify("error", "Для отмены записи нужно войти в аккаунт.");
      return;
    }
    setBusySlotId(slotId);
    try {
      await apiRequest(`/bookings/${slotId}/cancel`, {
        method: "POST",
        token,
      });
      await loadSlots();
      onNotify("success", `Бронь слота #${slotId} отменена.`);
    } catch (error) {
      onNotify("error", error.message);
    } finally {
      setBusySlotId(null);
    }
  }

  return (
    <section aria-labelledby="slots-page-heading" className="form-stack">
      <div className="page-header">
        <h1 id="slots-page-heading" tabIndex={-1}>
          Запись на мок-интервью
        </h1>
        <span className="muted">Всего слотов: {slots.length}</span>
      </div>

      <div className="card-grid">
        {slots.map((slot) => {
          const isBooked = slot.status === "booked";
          const isMine = user && slot.booked_by_user_id === user.id;

          return (
            <article className="card" key={slot.id} data-testid={`slot-card-${slot.id}`}>
              <div className="badge-row">
                <span
                  className={`badge ${isBooked ? "badge-warn" : "badge-ok"}`}
                  data-testid={`slot-status-${slot.id}`}
                >
                  {isBooked ? "Занят" : "Свободен"}
                </span>
                {isMine ? <span className="badge">Ваша бронь</span> : null}
                <span className="muted">#{slot.id}</span>
              </div>

              <h2>{slot.topic}</h2>
              <p>
                <strong>Ментор:</strong> {slot.mentor_name}
              </p>
              <p className="muted">
                <strong>Начало:</strong> {formatDateTime(slot.starts_at)}
              </p>

              <div className="form-row">
                <button
                  type="button"
                  className="btn-primary"
                  disabled={busySlotId === slot.id}
                  onClick={() => handleBook(slot.id)}
                  data-testid={`slot-book-${slot.id}`}
                >
                  Записаться
                </button>
                {isBooked ? (
                  <button
                    type="button"
                    disabled={busySlotId === slot.id}
                    onClick={() => handleCancel(slot.id)}
                    data-testid={`slot-cancel-${slot.id}`}
                  >
                    Отменить бронь
                  </button>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
