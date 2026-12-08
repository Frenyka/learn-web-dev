
import { useState } from "react";

// ==========================================
// 1. ДАННЫЕ
// ==========================================

const defaultSlots = [
  { time: "10:00", available: true },
  { time: "10:45", available: true },
  { time: "11:30", available: false },
  { time: "12:15", available: true },
  { time: "13:00", available: true },
  { time: "14:30", available: true },
  { time: "15:15", available: false },
  { time: "16:00", available: true },
  { time: "17:30", available: true },
  { time: "18:15", available: true },
  { time: "19:00", available: false },
  { time: "20:00", available: true },
];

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
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function isPastDate(date, today) {
  return normalizeDate(date).getTime() < normalizeDate(today).getTime();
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

  // Понедельник — первый день недели
  const startOffset = (firstDay.getDay() + 6) % 7;

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];

  // Пустые ячейки перед первым числом
  for (let i = 0; i < startOffset; i++) {
    cells.push(null);
  }

  // Добавляем дни месяца
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(year, month, day));
  }

  // Дополняем последнюю неделю
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  // Разбиваем дни на недели
  const weeks = [];

  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return weeks;
}


// ==========================================
// 4. ПОЛУЧЕНИЕ ВРЕМЕННЫХ СЛОТОВ
// ==========================================

function getSlotsForDate(date) {
  if (!date) return [];

  const slots = defaultSlots.map((slot) => ({ ...slot }));

  // Для воскресенья и понедельника
  // некоторые слоты недоступны
  if (date.getDay() === 0 || date.getDay() === 1) {
    slots.forEach((slot, index) => {
      if (index % 3 === 2) {
        slot.available = false;
      }
    });
  }

  return slots;
}


// ==========================================
// 5. ГЛАВНЫЙ КОМПОНЕНТ
// ==========================================

function App() {
  // Сегодняшняя дата
  const [today] = useState(() => normalizeDate(new Date()));

  // Текущий месяц календаря
  const [currentMonth, setCurrentMonth] = useState(() => ({
    year: today.getFullYear(),
    month: today.getMonth(),
  }));

  // Выбранная дата
  const [selectedDate, setSelectedDate] = useState(today);

  // Выбранное время
  const [selectedTime, setSelectedTime] = useState(null);

  // Слоты выбранной даты
  const currentSlots = getSlotsForDate(selectedDate);

  // Строим календарь
  const calendarWeeks = buildCalendarGrid(
    currentMonth.year,
    currentMonth.month
  );


  // ==========================================
  // 6. ОБРАБОТЧИКИ СОБЫТИЙ
  // ==========================================

  // Выбор даты
  function handleDateClick(date) {
    if (!date || isPastDate(date, today)) return;

    setSelectedDate(date);

    // Сбрасываем выбранное время
    setSelectedTime(null);
  }

  // Выбор времени
  function handleTimeClick(slot) {
    if (!slot.available) return;

    setSelectedTime(slot.time);
  }

  // Переключение месяца
  function changeMonth(direction) {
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
  // 7. JSX — ОТОБРАЖЕНИЕ СТРАНИЦЫ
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
                  aria-label="Предыдущий месяц"
                >
                  &#8249;
                </button>

                <h3>
                  {monthNames[currentMonth.month]} {currentMonth.year}
                </h3>

                <button
                  className="month-arrow"
                  type="button"
                  onClick={() => changeMonth(1)}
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

                {calendarWeeks.map((week, weekIndex) => (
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

                {currentSlots.map((slot) => {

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
              disabled={!selectedDate || !selectedTime}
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
