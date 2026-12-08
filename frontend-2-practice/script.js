// JavaScript для страницы выбора даты и времени.
//
// ЗАДАНИЕ
// ========
// Оживить свою свёрстанную страницу. Скорее всего на ней будет работать:
//   1. При открытии страницы выбрать день по умолчанию.
//   2. По клику на день — день становится выбранным,
//      слоты обновляются.
//   3. По клику на слот — время становится выбранным,
//      попадает в нижнюю панель.
//   4. Стрелки «‹» и «›» листают месяцы.
//   5. Дни раньше «сегодня» нельзя выбрать.
//   6. Нижняя панель обновляется при выборе дня и времени.
//
// ГДЕ ЖИВУТ ДАННЫЕ
// ----------------
// Слотов пока нет с сервера. Захардкодьте массив в этом файле.
// Формат слота: { time: "10:00", available: true }.
// «Сегодня» можно взять из new Date() или захардкодить —
// как удобнее для проверки.
//
// СТРУКТУРА КОДА
// --------------
// Разделите код на смысловые части комментариями:
//   1. Данные (слоты, «сегодня»).
//   2. Состояние (месяц, день, время, слоты).
//   3. Чистые функции (для работы с датами).
//   4. Отрисовка и обработчики.
//   5. Инициализация.
//
// ЧИСТЫЕ ФУНКЦИИ
// --------------
// Если понадобится строить сетку календаря — вот функция,
// которую можно использовать. Она не зависит от DOM,
// просто принимает год и месяц и возвращает массив недель.
//
// function buildCalendarGrid(year, month) {
//   const firstDay = new Date(year, month, 1);
//   const lastDay = new Date(year, month + 1, 0);
//   const daysInMonth = lastDay.getDate();
//   const startDayOfWeek = firstDay.getDay();
//   const offset = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;
//   const prevMonthLastDay = new Date(year, month, 0).getDate();
//
//   const cells = [];
//
//   for (let i = offset - 1; i >= 0; i--) {
//     cells.push({ day: prevMonthLastDay - i, otherMonth: true });
//   }
//   for (let d = 1; d <= daysInMonth; d++) {
//     cells.push({ day: d, otherMonth: false });
//   }
//   const totalCells = Math.ceil(cells.length / 7) * 7;
//   let nextDay = 1;
//   while (cells.length < totalCells) {
//     cells.push({ day: nextDay, otherMonth: true });
//     nextDay++;
//   }
//
//   const weeks = [];
//   for (let i = 0; i < cells.length; i += 7) {
//     weeks.push(cells.slice(i, i + 7));
//   }
//   return weeks;
// }


'use strict';

// ========================================
// 1. ДАННЫЕ: СЛОТЫ И СЕГОДНЯШНЯЯ ДАТА
// ========================================

// Сегодняшняя дата
const today = new Date();

today.setHours(0, 0, 0, 0);

// Доступные временные слоты
const defaultSlots = [
    { time: '10:00', available: true },
    { time: '10:45', available: true },
    { time: '11:30', available: false },
    { time: '12:15', available: true },
    { time: '13:00', available: true },
    { time: '14:30', available: true },
    { time: '15:15', available: false },
    { time: '16:00', available: true },
    { time: '17:30', available: true },
    { time: '18:15', available: true },
    { time: '19:00', available: false },
    { time: '20:00', available: true }
];


// ========================================
// 2. СОСТОЯНИЕ ПРИЛОЖЕНИЯ
// ========================================

// Отображаемый месяц
let currentMonth = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
);

// Выбранная дата
let selectedDate = new Date(today);

// Выбранное время
let selectedTime = null;

// Список слотов
let currentSlots = [];


// ========================================
// 3. ЧИСТЫЕ ФУНКЦИИ ДЛЯ РАБОТЫ С ДАТАМИ
// ========================================

// Построение сетки календаря
function buildCalendarGrid(year, month) {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const daysInMonth = lastDay.getDate();
    const startDayOfWeek = firstDay.getDay();

    const offset = startDayOfWeek === 0
        ? 6
        : startDayOfWeek - 1;

    const prevMonthLastDay = new Date(
        year,
        month,
        0
    ).getDate();

    const cells = [];

    // Дни предыдущего месяца
    for (let i = offset - 1; i >= 0; i--) {
        cells.push({
            day: prevMonthLastDay - i,
            otherMonth: true
        });
    }

    // Дни текущего месяца
    for (let d = 1; d <= daysInMonth; d++) {
        cells.push({
            day: d,
            otherMonth: false
        });
    }

    // Дни следующего месяца
    const totalCells = Math.ceil(cells.length / 7) * 7;

    let nextDay = 1;

    while (cells.length < totalCells) {
        cells.push({
            day: nextDay,
            otherMonth: true
        });

        nextDay++;
    }

    // Разделение на недели
    const weeks = [];

    for (let i = 0; i < cells.length; i += 7) {
        weeks.push(cells.slice(i, i + 7));
    }

    return weeks;
}


// Формирование даты в формате YYYY-MM-DD
function getDateKey(date) {
    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, '0');

    const day = String(
        date.getDate()
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;
}


// Проверка, что дата раньше сегодняшней
function isPastDate(date) {
    return date < today;
}


// Проверка совпадения двух дат
function isSameDate(date1, date2) {
    return (
        date1.getFullYear() === date2.getFullYear() &&
        date1.getMonth() === date2.getMonth() &&
        date1.getDate() === date2.getDate()
    );
}


// Получение названия месяца
function getMonthName(date) {
    return new Intl.DateTimeFormat('ru-RU', {
        month: 'long',
        year: 'numeric'
    }).format(date);
}


// Получение красивой даты
function formatDate(date) {
    return new Intl.DateTimeFormat('ru-RU', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
    }).format(date);
}


// Получение даты для заголовка
function formatDateTitle(date) {
    return new Intl.DateTimeFormat('ru-RU', {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
    }).format(date).toUpperCase();
}


// Получение слотов для выбранной даты
function getSlotsForDate(date) {
    // Для демонстрации используем заранее заданный массив.
    // В выходные доступно меньше времени.

    const dayOfWeek = date.getDay();

    if (dayOfWeek === 0 || dayOfWeek === 1) {
        return defaultSlots.map((slot, index) => ({
            ...slot,
            available: index % 3 !== 0
        }));
    }

    return defaultSlots.map(slot => ({
        ...slot
    }));
}


// ========================================
// 4. ОТРИСОВКА И ОБРАБОТЧИКИ
// ========================================


// Отрисовка календаря
function renderCalendar() {
    const calendarTitle = document.getElementById(
        'calendarTitle'
    );

    const calendarDays = document.getElementById(
        'calendarDays'
    );

    calendarTitle.textContent = getMonthName(
        currentMonth
    ).toUpperCase();

    calendarDays.innerHTML = '';

    const weeks = buildCalendarGrid(
        currentMonth.getFullYear(),
        currentMonth.getMonth()
    );

    weeks.forEach(week => {
        week.forEach(cell => {

            const date = new Date(
                currentMonth.getFullYear(),
                currentMonth.getMonth(),
                cell.day
            );

            const isSelected =
                !cell.otherMonth &&
                selectedDate &&
                isSameDate(date, selectedDate);

            const isDisabled =
                cell.otherMonth || isPastDate(date);

            // Создание элемента даты
            const dayElement = document.createElement('button');

            dayElement.type = 'button';
            dayElement.className = 'day';
            dayElement.textContent = cell.day;

            if (cell.otherMonth) {
                dayElement.classList.add('other-month');
            }

            if (isDisabled) {
                dayElement.classList.add('unavailable');
                dayElement.disabled = true;
            }

            if (isSelected) {
                dayElement.classList.add('selected');
            }

            if (!cell.otherMonth && !isDisabled) {
                dayElement.dataset.date = getDateKey(date);
            }

            calendarDays.appendChild(dayElement);
        });
    });
}


// Отрисовка временных слотов
function renderTimeSlots() {
    const timeContainer = document.getElementById(
        'timeSlots'
    );

    const dateTitle = document.getElementById(
        'selectedDateTitle'
    );

    timeContainer.innerHTML = '';

    if (!selectedDate) {
        dateTitle.textContent = 'ВЫБЕРИТЕ ДАТУ';
        return;
    }

    dateTitle.textContent = formatDateTitle(selectedDate);

    currentSlots = getSlotsForDate(selectedDate);

    currentSlots.forEach(slot => {

        const button = document.createElement('button');

        button.type = 'button';
        button.className = 'time-slot';
        button.textContent = slot.time;

        if (!slot.available) {
            button.classList.add('unavailable');
            button.disabled = true;
        }

        if (selectedTime === slot.time) {
            button.classList.add('selected');
        }

        button.dataset.time = slot.time;

        timeContainer.appendChild(button);
    });
}


// Обновление нижней панели
function updateSummary() {
    const summaryDate = document.getElementById(
        'summaryDate'
    );

    const summaryTime = document.getElementById(
        'summaryTime'
    );

    const nextButton = document.getElementById(
        'nextStep'
    );

    if (selectedDate) {
        summaryDate.textContent = formatDate(
            selectedDate
        );
    } else {
        summaryDate.textContent = 'Дата не выбрана';
    }

    if (selectedTime) {
        summaryTime.textContent = selectedTime;
    } else {
        summaryTime.textContent = 'Время не выбрано';
    }

    // Кнопка доступна только при выборе даты и времени
    nextButton.disabled = !selectedDate || !selectedTime;
}


// Выбор даты
function selectDate(date) {
    selectedDate = date;

    // При изменении даты сбрасываем выбранное время
    selectedTime = null;

    // Получаем новые слоты
    currentSlots = getSlotsForDate(selectedDate);

    renderCalendar();
    renderTimeSlots();
    updateSummary();
}


// Выбор времени
function selectTime(time) {
    selectedTime = time;

    renderTimeSlots();
    updateSummary();
}


// Переключение месяцев
function changeMonth(direction) {
    currentMonth = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() + direction,
        1
    );

    renderCalendar();
}


// ========================================
// ОБРАБОТЧИКИ СОБЫТИЙ
// ========================================


// Нажатие на дату
document.getElementById('calendarDays').addEventListener(
    'click',
    function(event) {

        const dayButton = event.target.closest('[data-date]');

        if (!dayButton || dayButton.disabled) {
            return;
        }

        const [year, month, day] = dayButton.dataset.date
            .split('-')
            .map(Number);

        const date = new Date(
            year,
            month - 1,
            day
        );

        if (isPastDate(date)) {
            return;
        }

        selectDate(date);
    }
);


// Нажатие на временной слот
document.getElementById('timeSlots').addEventListener(
    'click',
    function(event) {

        const timeButton = event.target.closest('[data-time]');

        if (!timeButton || timeButton.disabled) {
            return;
        }

        selectTime(timeButton.dataset.time);
    }
);


// Предыдущий месяц
document.getElementById('prevMonth').addEventListener(
    'click',
    function() {
        changeMonth(-1);
    }
);


// Следующий месяц
document.getElementById('nextMonth').addEventListener(
    'click',
    function() {
        changeMonth(1);
    }
);


// Кнопка Далее
document.getElementById('nextStep').addEventListener(
    'click',
    function() {

        if (!selectedDate || !selectedTime) {
            return;
        }

        alert(
            'Вы выбрали:\n' +
            formatDate(selectedDate) +
            '\nВремя: ' +
            selectedTime
        );
    }
);


// ========================================
// 5. ИНИЦИАЛИЗАЦИЯ
// ========================================

function init() {

    // Выбираем сегодняшний день
    selectedDate = new Date(today);

    // Устанавливаем текущий месяц
    currentMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
    );

    // Получаем слоты
    currentSlots = getSlotsForDate(selectedDate);

    // Отрисовываем интерфейс
    renderCalendar();
    renderTimeSlots();
    updateSummary();
}


// Запуск приложения
init();

