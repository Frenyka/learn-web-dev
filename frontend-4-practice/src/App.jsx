import { useEffect, useState } from "react";
import { fetchToday, fetchSlots } from "./api";

// ==========================================
// 1. ДАННЫЕ
// ==========================================

const monthNames = [
  "ЯНВАРЬ",
  "ФЕВРАЛЬ",
  "МАРТ",
  "АПРЕЛЬ",
  "МАЙ",
  "ИЮНЬ",
  "ИЮЛЬ",
  "АВГУСТ",
  "СЕНТЯБРЬ",
  "ОКТЯБРЬ",
  "НОЯБРЬ",
  "ДЕКАБРЬ",
];

const weekdays = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"];

// ==========================================
// 2. ФУНКЦИИ РАБОТЫ С ДАТАМИ
// ==========================================

function normalizeDate(date) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
}

function getDateKey(date) {
  if (!date) return "";

  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function isPastDate(date, today) {
  if (!date || !today) return false;

  return (
    normalizeDate(date).getTime() <
    normalizeDate(today).getTime()
  );
}

function formatDate(date) {
  if (!date) return "Не выбрана";

  return new Intl.DateTimeFormat("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatDateTitle(date) {
  if (!date) return "ВЫБЕРИТЕ ДЕНЬ";

  return new Intl.DateTimeFormat("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })
    .format(date)
    .toUpperCase();
}

// ==========================================
// 3. ПОСТРОЕНИЕ КАЛЕНДАРЯ
// ==========================================

function buildCalendarGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];

  for (let i = 0; i < startOffset; i++) {
    cells.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(year, month, day));
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  const weeks = [];

  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return weeks;
}

// ==========================================
// 4. ГЛАВНЫЙ КОМПОНЕНТ
// ==========================================

function App() {
  // Дата, полученная с сервера
  const [today, setToday] = useState(null);

  // Состояния загрузки сегодняшней даты
  const [todayLoading, setTodayLoading] = useState(true);
  const [todayError, setTodayError] = useState(null);

  // Текущий месяц календаря
  const [currentMonth, setCurrentMonth] = useState(null);

  // Выбранная дата
  const [selectedDate, setSelectedDate] = useState(null);

  // Выбранное время
  const [selectedTime, setSelectedTime] = useState(null);

  // Слоты выбранной даты
  const [slots, setSlots] = useState([]);

  // Состояния загрузки слотов
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState(null);

  // ==========================================
  // 5. ЗАГРУЗКА СЕГОДНЯШНЕЙ ДАТЫ С СЕРВЕРА
  // ==========================================

  useEffect(() => {
    let isActive = true;

    async function loadToday() {
      try {
        setTodayLoading(true);
        setTodayError(null);

        const data = await fetchToday();

        if (!isActive) return;

        // Сервер возвращает { day, month, year }.
        // Месяц уже имеет нумерацию от 0 до 11.
        const serverDate = new Date(
          data.year,
          data.month,
          data.day
        );

        if (Number.isNaN(serverDate.getTime())) {
          throw new Error("Сервер вернул некорректную дату.");
        }

        const normalizedServerDate = normalizeDate(serverDate);

        setToday(normalizedServerDate);
        setSelectedDate(normalizedServerDate);

        setCurrentMonth({
          year: normalizedServerDate.getFullYear(),
          month: normalizedServerDate.getMonth(),
        });
      } catch (error) {
        if (!isActive) return;

        setTodayError(
          error.message || "Не удалось загрузить сегодняшнюю дату."
        );
      } finally {
        if (isActive) {
          setTodayLoading(false);
        }
      }
    }

    loadToday();

    return () => {
      isActive = false;
    };
  }, []);

  // ==========================================
  // 6. ЗАГРУЗКА СЛОТОВ ПРИ ВЫБОРЕ ДАТЫ
  // ==========================================

  useEffect(() => {
    if (!selectedDate) return;

    let isActive = true;

    async function loadSlots() {
      try {
        setSlotsLoading(true);
        setSlotsError(null);
        setSlots([]);
        setSelectedTime(null);

        const data = await fetchSlots({
          day: selectedDate.getDate(),
          month: selectedDate.getMonth(),
          year: selectedDate.getFullYear(),
        });

        if (!isActive) return;

        setSlots(data.slots || []);
      } catch (error) {
        if (!isActive) return;

        setSlotsError(
          error.message || "Не удалось загрузить свободное время."
        );
        setSlots([]);
      } finally {
        if (isActive) {
          setSlotsLoading(false);
        }
      }
    }

    loadSlots();

    // Если пользователь выбрал другую дату,
    // результат предыдущего запроса игнорируется.
    return () => {
      isActive = false;
    };
  }, [selectedDate]);

  // ==========================================
  // 7. ПОСТРОЕНИЕ КАЛЕНДАРЯ
  // ==========================================

  const calendarWeeks = currentMonth
    ? buildCalendarGrid(currentMonth.year, currentMonth.month)
    : [];

  // ==========================================
  // 8. ОБРАБОТЧИКИ СОБЫТИЙ
  // ==========================================

  // Выбор даты
  function handleDateClick(date) {
    if (!date || !today || isPastDate(date, today)) {
      return;
    }

    if (getDateKey(date) === getDateKey(selectedDate)) {
      return;
    }

    setSelectedDate(date);
    setSelectedTime(null);
  }

  // Выбор времени
  function handleTimeClick(slot) {
    if (!slot.available || slotsLoading) {
      return;
    }

    setSelectedTime(slot.time);
  }

  // Переключение месяца
  function changeMonth(direction) {
    if (!currentMonth) return;

    setCurrentMonth((previous) => {
      const newDate = new Date(
        previous.year,
        previous.month + direction,
        1
      );

      return {
        year: newDate.getFullYear(),
        month: newDate.getMonth(),
      };
    });
  }

  // Кнопка Далее
  function handleNextStep() {
    if (!selectedDate || !selectedTime) return;

    alert(
      `Ваша запись:\n${formatDate(selectedDate)}\nВремя: ${selectedTime}`
    );
  }

  // ==========================================
  // 9. ОТОБРАЖЕНИЕ СТРАНИЦЫ
  // ==========================================

  return (
    <>
      {/* ШАПКА САЙТА */}
      <header className="header">
        <div className="header-container">
          <a href="#" className="logo">
            <span className="logo-main">BARBER</span>
            <span className="logo-sub">HOUSE</span>
          </a>

          <nav className="navigation">
            <a href="#">Главная</a>
            <a href="#">Услуги</a>
            <a href="#">Мастера</a>
            <a href="#">Контакты</a>
          </nav>

          <div className="header-phone">
            +7 (999) 123-45-67
          </div>
        </div>
      </header>

      <main className="main">
        <section className="booking-section">
          {/* ЗАГОЛОВОК */}
          <div className="booking-header">
            <div className="booking-step">ШАГ 03 / 04</div>

            <h1>ВЫБЕРИТЕ ДАТУ И ВРЕМЯ</h1>

            <p>
              Осталось совсем немного до идеальной стрижки
            </p>
          </div>

          {/* ЭТАПЫ ЗАПИСИ */}
          <div className="booking-progress">
            <div className="progress-item completed">
              <span className="progress-number">01</span>
              <span>Услуга</span>
            </div>

            <div className="progress-line completed-line"></div>

            <div className="progress-item completed">
              <span className="progress-number">02</span>
              <span>Мастер</span>
            </div>

            <div className="progress-line completed-line"></div>

            <div className="progress-item active">
              <span className="progress-number">03</span>
              <span>Дата и время</span>
            </div>

            <div className="progress-line"></div>

            <div className="progress-item">
              <span className="progress-number">04</span>
              <span>Подтверждение</span>
            </div>
          </div>

          {/* КАЛЕНДАРЬ И ВЫБОР ВРЕМЕНИ */}
          <div className="booking-content">
            {/* КАЛЕНДАРЬ */}
            <section className="calendar-card">
              <div className="section-heading">
                <div>
                  <span className="section-number">01</span>
                  <h2>ВЫБЕРИТЕ ДЕНЬ</h2>
                </div>
              </div>

              {/* ПЕРЕКЛЮЧЕНИЕ МЕСЯЦЕВ */}
              <div className="calendar-navigation">
                <button
                  className="month-arrow"
                  type="button"
                  onClick={() => changeMonth(-1)}
                  disabled={!currentMonth || todayLoading}
                  aria-label="Предыдущий месяц"
                >
                  &#8249;
                </button>

                <h3>
                  {todayLoading
                    ? "Загрузка..."
                    : currentMonth
                      ? `${monthNames[currentMonth.month]} ${currentMonth.year}`
                      : "КАЛЕНДАРЬ"}
                </h3>

                <button
                  className="month-arrow"
                  type="button"
                  onClick={() => changeMonth(1)}
                  disabled={!currentMonth || todayLoading}
                  aria-label="Следующий месяц"
                >
                  &#8250;
                </button>
              </div>

              {/* ДНИ НЕДЕЛИ */}
              <div className="weekdays">
                {weekdays.map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>

              {/* ДНИ КАЛЕНДАРЯ */}
              <div className="calendar-grid days">
                {todayLoading && (
                  <div className="loading-message">
                    Загрузка календаря...
                  </div>
                )}

                {todayError && (
                  <div className="error-message" role="alert">
                    Не удалось загрузить дату: {todayError}
                  </div>
                )}

                {!todayLoading &&
                  !todayError &&
                  calendarWeeks.map((week, weekIndex) => (
                    <div className="calendar-week" key={weekIndex}>
                      {week.map((date, dayIndex) => {
                        if (!date) {
                          return (
                            <span
                              className="day empty-day"
                              key={`empty-${weekIndex}-${dayIndex}`}
                            />
                          );
                        }

                        const selected =
                          getDateKey(date) === getDateKey(selectedDate);

                        const past = isPastDate(date, today);

                        return (
                          <button
                            type="button"
                            key={getDateKey(date)}
                            className={[
                              "day",
                              selected ? "selected" : "",
                              past ? "unavailable" : "",
                            ].join(" ")}
                            disabled={past}
                            onClick={() => handleDateClick(date)}
                            aria-pressed={selected}
                          >
                            {date.getDate()}
                          </button>
                        );
                      })}
                    </div>
                  ))}
              </div>

              {/* ОБОЗНАЧЕНИЯ */}
              <div className="calendar-legend">
                <div className="legend-item">
                  <span className="legend-circle available-circle"></span>
                  <span>Свободно</span>
                </div>

                <div className="legend-item">
                  <span className="legend-circle selected-circle"></span>
                  <span>Выбрано</span>
                </div>

                <div className="legend-item">
                  <span className="legend-circle unavailable-circle"></span>
                  <span>Недоступно</span>
                </div>
              </div>
            </section>

            {/* ВЫБОР ВРЕМЕНИ */}
            <section className="time-card">
              <div className="section-heading">
                <div>
                  <span className="section-number">02</span>
                  <h2>ВЫБЕРИТЕ ВРЕМЯ</h2>
                </div>
              </div>

              <div className="selected-date-heading">
                <span className="selected-date-label">
                  ВЫБРАННАЯ ДАТА
                </span>

                <h3>{formatDateTitle(selectedDate)}</h3>
              </div>

              {/* ВРЕМЕННЫЕ СЛОТЫ */}
              <div className="time-grid">
                {todayLoading && (
                  <div className="loading-message">
                    Загрузка даты...
                  </div>
                )}

                {!todayLoading && todayError && (
                  <div className="error-message" role="alert">
                    Сначала необходимо загрузить сегодняшнюю дату.
                  </div>
                )}

                {!todayLoading && !todayError && slotsLoading && (
                  <div className="loading-message">
                    Загрузка свободного времени...
                  </div>
                )}

                {!todayLoading && !todayError && slotsError && (
                  <div className="error-message" role="alert">
                    Не удалось загрузить время: {slotsError}
                  </div>
                )}

                {!todayLoading &&
                  !todayError &&
                  !slotsLoading &&
                  !slotsError &&
                  slots.length === 0 && (
                    <div className="loading-message">
                      На выбранную дату нет доступного времени.
                    </div>
                  )}

                {!todayLoading &&
                  !todayError &&
                  !slotsLoading &&
                  !slotsError &&
                  slots.map((slot) => {
                    const selected = selectedTime === slot.time;

                    return (
                      <button
                        type="button"
                        key={slot.time}
                        className={[
                          "time-slot",
                          selected ? "selected" : "",
                          !slot.available ? "unavailable" : "",
                        ].join(" ")}
                        disabled={!slot.available}
                        onClick={() => handleTimeClick(slot)}
                        aria-pressed={selected}
                      >
                        {slot.time}
                      </button>
                    );
                  })}
              </div>

              <div className="time-note">
                <span className="note-icon">i</span>
                <span>
                  Выберите удобное для вас время записи
                </span>
              </div>
            </section>
          </div>

          {/* НИЖНЯЯ ПАНЕЛЬ */}
          <section className="booking-summary">
            <div className="summary-info">
              <div className="summary-item">
                <span className="summary-label">
                  ДАТА ЗАПИСИ
                </span>

                <span className="summary-value">
                  {formatDate(selectedDate)}
                </span>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-item">
                <span className="summary-label">
                  ВРЕМЯ
                </span>

                <span className="summary-value">
                  {selectedTime || "Не выбрано"}
                </span>
              </div>
            </div>

            <button
              className="next-button"
              type="button"
              disabled={
                !selectedDate ||
                !selectedTime ||
                slotsLoading ||
                Boolean(slotsError) ||
                todayLoading ||
                Boolean(todayError)
              }
              onClick={handleNextStep}
            >
              Далее
              <span className="button-arrow">&#8594;</span>
            </button>
          </section>

          <div className="booking-back">
            <a href="#">&#8592; Вернуться к выбору мастера</a>
          </div>
        </section>
      </main>

      {/* ПОДВАЛ */}
      <footer className="footer">
        <div className="footer-container">
          <span>© 2026 BARBER HOUSE</span>
          <span>МУЖСКОЙ СТИЛЬ. БЕЗ КОМПРОМИССОВ.</span>
        </div>
      </footer>
    </>
  );
}

export default App;