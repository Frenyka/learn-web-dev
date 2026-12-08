
// Общая функция для выполнения запросов к серверу.
async function request(url) {
  const response = await fetch(url);

  if (!response.ok) {
    let message = `HTTP error ${response.status}`;

    try {
      const data = await response.json();

      if (data && data.error) {
        message = data.error;
      }
    } catch {
      // Если сервер вернул не JSON, оставляем исходное сообщение.
    }

    throw new Error(message);
  }

  return response.json();
}

// Получение сегодняшней даты.
export async function fetchToday() {
  return request("/api/booking/today");
}

// Получение слотов на выбранную дату.
export async function fetchSlots(date) {
  const params = new URLSearchParams({
    day: date.day,
    month: date.month,
    year: date.year,
  });

  return request(`/api/slots?${params}`);
}
