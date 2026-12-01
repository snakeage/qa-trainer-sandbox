const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

function formatErrorDetail(detail, fallbackMessage) {
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  if (Array.isArray(detail) && detail.length > 0) {
    return detail
      .map((item) => {
        const loc = Array.isArray(item.loc) ? item.loc.slice(1).join(".") : "";
        return loc ? `${loc}: ${item.msg}` : item.msg;
      })
      .join("; ");
  }
  return fallbackMessage;
}

export async function apiRequest(path, { method = "GET", body = null, token = "" } = {}) {
  const headers = { "Accept": "application/json" };
  if (body !== null) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { detail: text };
    }
  }

  if (!response.ok) {
    const message = formatErrorDetail(
      data?.detail,
      `Ошибка HTTP ${response.status}`,
    );
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export { API_BASE_URL };
