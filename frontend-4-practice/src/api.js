// ==========================================
// ОБЩАЯ ФУНКЦИЯ ДЛЯ ЗАПРОСОВ К СЕРВЕРУ
// ==========================================

async function request(url) {
  const response = await fetch(url);

  let data;

  try {
    data = await response.json();
  } catch {
    if (response.ok) {
      throw new Error("Сервер вернул некорректный ответ.");
    }

    throw new Error(`Ошибка сервера: HTTP ${response.status}`);
  }

  if (!response.ok) {
    const message =
      data?.error ||
      data?.message ||
      `Ошибка сервера: HTTP ${response.status}`;

    throw new Error(message);
  }

  return data;
}

// ==========================================
// ПОЛУЧЕНИЕ СЕГОДНЯШНЕЙ ДАТЫ
// ==========================================

export async function fetchToday() {
  return request("/api/booking/today");
}

// ==========================================
// ПОЛУЧЕНИЕ ВРЕМЕННЫХ СЛОТОВ
// ==========================================

export async function fetchSlots(date) {
  const params = new URLSearchParams({
    day: date.day,
    month: date.month,
    year: date.year,
  });

  return request(`/api/slots?${params}`);
}