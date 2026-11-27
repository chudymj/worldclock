// Domyślne miasta wyświetlane na start
const DEFAULT_CITIES = [
  { id: 'warsaw', name: 'Warszawa', country: 'Polska', timeZone: 'Europe/Warsaw' },
  { id: 'london', name: 'Londyn', country: 'Wielka Brytania', timeZone: 'Europe/London' },
  { id: 'new_york', name: 'Nowy Jork', country: 'USA (Wschód)', timeZone: 'America/New_York' },
  { id: 'tokyo', name: 'Tokio', country: 'Japonia', timeZone: 'Asia/Tokyo' },
  { id: 'sydney', name: 'Sydney', country: 'Australia', timeZone: 'Australia/Sydney' },
  { id: 'los_angeles', name: 'Los Angeles', country: 'USA (Zachód)', timeZone: 'America/Los_Angeles' },
];

// Baza popularnych miast do wyboru (posortowana bez mutacji tablicy bazowej)
const AVAILABLE_CITIES = [
  { name: 'Ateny', country: 'Grecja', timeZone: 'Europe/Athens' },
  { name: 'Auckland', country: 'Nowa Zelandia', timeZone: 'Pacific/Auckland' },
  { name: 'Bangkok', country: 'Tajlandia', timeZone: 'Asia/Bangkok' },
  { name: 'Berlin', country: 'Niemcy', timeZone: 'Europe/Berlin' },
  { name: 'Buenos Aires', country: 'Argentyna', timeZone: 'America/Argentina/Buenos_Aires' },
  { name: 'Chicago', country: 'USA (Środek)', timeZone: 'America/Chicago' },
  { name: 'Dubaj', country: 'ZEA', timeZone: 'Asia/Dubai' },
  { name: 'Helsinki', country: 'Finlandia', timeZone: 'Europe/Helsinki' },
  { name: 'Honolulu', country: 'Hawaje, USA', timeZone: 'Pacific/Honolulu' },
  { name: 'Hongkong', country: 'Chiny', timeZone: 'Asia/Hong_Kong' },
  { name: 'Johannesburg', country: 'RPA', timeZone: 'Africa/Johannesburg' },
  { name: 'Kair', country: 'Egipt', timeZone: 'Africa/Cairo' },
  { name: 'Kijów', country: 'Ukraina', timeZone: 'Europe/Kyiv' },
  { name: 'Londyn', country: 'Wielka Brytania', timeZone: 'Europe/London' },
  { name: 'Los Angeles', country: 'USA (Pacyfik)', timeZone: 'America/Los_Angeles' },
  { name: 'Madryt', country: 'Hiszpania', timeZone: 'Europe/Madrid' },
  { name: 'Melbourne', country: 'Australia', timeZone: 'Australia/Melbourne' },
  { name: 'Meksyk', country: 'Meksyk', timeZone: 'America/Mexico_City' },
  { name: 'Nowe Delhi', country: 'Indie', timeZone: 'Asia/Kolkata' },
  { name: 'Nowy Jork', country: 'USA (Wschód)', timeZone: 'America/New_York' },
  { name: 'Paryż', country: 'Francja', timeZone: 'Europe/Paris' },
  { name: 'Pekin', country: 'Chiny', timeZone: 'Asia/Shanghai' },
  { name: 'Reykjavik', country: 'Islandia', timeZone: 'Atlantic/Reykjavik' },
  { name: 'Rio de Janeiro', country: 'Brazylia', timeZone: 'America/Sao_Paulo' },
  { name: 'Rzym', country: 'Włochy', timeZone: 'Europe/Rome' },
  { name: 'San Francisco', country: 'USA (Pacyfik)', timeZone: 'America/Los_Angeles' },
  { name: 'Seul', country: 'Korea Płd.', timeZone: 'Asia/Seoul' },
  { name: 'Singapur', country: 'Singapur', timeZone: 'Asia/Singapore' },
  { name: 'Sydney', country: 'Australia', timeZone: 'Australia/Sydney' },
  { name: 'Tokio', country: 'Japonia', timeZone: 'Asia/Tokyo' },
  { name: 'Toronto', country: 'Kanada', timeZone: 'America/Toronto' },
  { name: 'Vancouver', country: 'Kanada', timeZone: 'America/Vancouver' },
  { name: 'Warszawa', country: 'Polska', timeZone: 'Europe/Warsaw' },
].toSorted((a, b) => a.name.localeCompare(b.name, 'pl'));

// Stan aplikacji
let activeCities = [];
let is24HourFormat = true;
let isScrubbing = false;
let simulatedDate = null;
let cardIdCounter = 0;

// Elementy DOM
const utcClockEl = document.getElementById('utc-clock');
const utcDateEl = document.getElementById('utc-date');
const utcDayPercentEl = document.getElementById('utc-day-percent');
const utcProgressEl = document.getElementById('utc-progress');
const utcDayNightPillEl = document.getElementById('utc-daynight-pill');
const utcDayNightIconEl = document.getElementById('utc-daynight-icon');
const utcDayNightLabelEl = document.getElementById('utc-daynight-label');
const liveIndicatorEl = document.getElementById('live-indicator');
const liveIndicatorTextEl = liveIndicatorEl.querySelector('.status-text');
const clocksGridEl = document.getElementById('clocks-grid');
const clocksCountEl = document.getElementById('clocks-count');
const emptyStateEl = document.getElementById('empty-state');
const emptyResetBtn = document.getElementById('empty-reset-btn');
const citySelectEl = document.getElementById('city-select');
const addCityBtn = document.getElementById('add-city-btn');
const resetDefaultBtn = document.getElementById('reset-default-btn');
const resetDialog = document.getElementById('reset-dialog');
const formatToggleButtons = document.querySelectorAll('#format-toggle .btn-toggle');
const themeToggleBtn = document.getElementById('theme-toggle');
const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
const timeSlider = document.getElementById('time-slider');
const scrubberValueLabel = document.getElementById('scrubber-value-label');
const resetScrubberBtn = document.getElementById('reset-scrubber-btn');
const cardTemplate = document.getElementById('clock-card-template');
const toastRegionEl = document.getElementById('toast-region');
const srAnnouncerEl = document.getElementById('sr-announcer');

// Warunkowe doładowanie polyfilla Popover tylko gdy brak natywnego wsparcia
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
}

// Wykrywanie wsparcia dla animacji zamykania w Top Layer (Safari / Firefox fallback)
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplay();
}

async function closeTopLayer(element, closeMethod = 'close') {
  if (!supportsTopLayerExit()) {
    element.setAttribute('data-closing', '');
    const animations = element.getAnimations?.({ subtree: true }) ?? [];
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 400)),
      ]);
    }
    if (!element.hasAttribute('data-closing')) return;
    element.removeAttribute('data-closing');
  }
  if (closeMethod === 'hidePopover') {
    if (element.matches(':popover-open, .\\:popover-open')) {
      element.hidePopover?.();
    }
  } else {
    element.close?.();
  }
}

// Fallback dla dialog[closedby="any"] (Safari)
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  resetDialog.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e, resetDialog);
  });
  resetDialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e, resetDialog)) {
      closeTopLayer(resetDialog);
    }
  });
}

function getCurrentActiveDate() {
  return isScrubbing && simulatedDate ? simulatedDate : new Date();
}

function sanitizeTransitionId(rawId) {
  return String(rawId).replace(/[^a-zA-Z0-9_-]/g, '_');
}

function withViewTransition(updateDOM) {
  if (!document.startViewTransition) {
    updateDOM();
    return;
  }
  document.startViewTransition(updateDOM);
}

// Zarządzanie powiadomieniami (Popover manual + czytniki ekranu)
let activeToastTimer = null;
let lastSrMessage = '';

function announceForScreenReader(message) {
  const text = message === lastSrMessage ? `${message}\u00A0` : message;
  lastSrMessage = message;
  if (typeof document.ariaNotify === 'function') {
    document.ariaNotify(message);
    return;
  }
  srAnnouncerEl.textContent = '';
  requestAnimationFrame(() => {
    srAnnouncerEl.textContent = text;
  });
}

function showToast(message, tone = 'info') {
  clearTimeout(activeToastTimer);
  toastRegionEl.replaceChildren();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.dataset.tone = tone;
  toast.setAttribute('popover', 'manual');

  const textSpan = document.createElement('span');
  textSpan.textContent = message;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'toast-close';
  closeBtn.setAttribute('aria-label', 'Zamknij powiadomienie');
  closeBtn.textContent = '✕';

  const dismiss = async () => {
    clearTimeout(activeToastTimer);
    await closeTopLayer(toast, 'hidePopover');
    toast.remove();
  };

  closeBtn.addEventListener('click', dismiss);

  toast.append(textSpan, closeBtn);
  toastRegionEl.appendChild(toast);
  toast.showPopover?.();
  announceForScreenReader(message);

  // Pauza auto-zamykania, gdy użytkownik najedzie lub skupi focus wewnątrz powiadomienia
  const scheduleAutoDismiss = () => {
    clearTimeout(activeToastTimer);
    activeToastTimer = setTimeout(() => {
      if (!toast.matches(':hover, :focus-within')) {
        dismiss();
      }
    }, 4000);
  };

  toast.addEventListener('pointerleave', scheduleAutoDismiss);
  toast.addEventListener('focusout', scheduleAutoDismiss);
  scheduleAutoDismiss();
}

// Kopiowanie czasu (Invoker Command --copy + fallback click)
const copyTimers = new WeakMap();
let lastCopySrMessage = '';

async function copyElementText(button, target) {
  const text = target.innerText.trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    reportCopy(button, true);
  } catch {
    reportCopy(button, false);
  }
}

function reportCopy(button, ok) {
  const tip = button.nextElementSibling;
  clearTimeout(copyTimers.get(button));
  button.removeAttribute('data-copied');
  button.removeAttribute('data-failed');

  let message = ok ? 'Skopiowano' : 'Błąd kopiowania';
  if (message === lastCopySrMessage) message += '\u00A0';
  lastCopySrMessage = message;

  tip.textContent = '';
  void button.offsetWidth;
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  requestAnimationFrame(() => {
    tip.textContent = message;
  });

  copyTimers.set(button, setTimeout(() => {
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    tip.textContent = '';
  }, 2000));
}

// Obsługa 2-stanowego przełącznika motywu (zgodna z dark-mode-toggle)
function getSystemScheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getEffectiveScheme() {
  const content = colorSchemeMeta.content;
  if (content === 'light' || content === 'dark') return content;
  return getSystemScheme();
}

function toggleColorScheme() {
  const target = getEffectiveScheme() === 'dark' ? 'light' : 'dark';
  const system = getSystemScheme();

  if (target === system) {
    try { localStorage.removeItem('color-scheme'); } catch {}
    colorSchemeMeta.content = 'light dark';
  } else {
    try { localStorage.setItem('color-scheme', target); } catch {}
    colorSchemeMeta.content = target;
  }
}

// Inicjalizacja
function init() {
  loadSettings();
  populateCityDropdown();
  setupEventListeners();
  renderClocksGrid(getCurrentActiveDate());
  updateClock();
  setInterval(updateClock, 1000);
}

function loadSettings() {
  try {
    const savedCities = localStorage.getItem('world_clock_cities');
    activeCities = savedCities ? JSON.parse(savedCities) : structuredClone(DEFAULT_CITIES);
  } catch {
    activeCities = structuredClone(DEFAULT_CITIES);
  }

  try {
    const savedFormat = localStorage.getItem('world_clock_format');
    if (savedFormat) {
      is24HourFormat = savedFormat === '24h';
      updateFormatButtons();
    }
  } catch {
    is24HourFormat = true;
  }
}

function saveCities() {
  try {
    localStorage.setItem('world_clock_cities', JSON.stringify(activeCities));
  } catch (e) {
    console.warn('Nie można zapisać do localStorage', e);
  }
}

function saveFormat() {
  try {
    localStorage.setItem('world_clock_format', is24HourFormat ? '24h' : '12h');
  } catch (e) {
    console.warn('Nie można zapisać formatu', e);
  }
}

function updateFormatButtons() {
  const targetFormat = is24HourFormat ? '24h' : '12h';
  formatToggleButtons.forEach((btn) => {
    const active = btn.dataset.format === targetFormat;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function populateCityDropdown() {
  const placeholder = citySelectEl.querySelector('option[disabled]');
  const options = AVAILABLE_CITIES.map((city) => {
    const option = document.createElement('option');
    option.value = JSON.stringify(city);
    option.textContent = `${city.name} (${city.country}) – ${city.timeZone}`;
    return option;
  });

  // Zachowanie ewentualnego <button><selectedcontent> dla appearance: base-select
  const existingButton = citySelectEl.querySelector('button');
  const nodes = [];
  if (existingButton) nodes.push(existingButton);
  if (placeholder) nodes.push(placeholder);
  nodes.push(...options);
  citySelectEl.replaceChildren(...nodes);
}

function syncSliderCSS(totalMinutes) {
  timeSlider.style.setProperty('--attr-min', timeSlider.min || '0');
  timeSlider.style.setProperty('--attr-max', timeSlider.max || '1439');
  timeSlider.style.setProperty('--control-value', String(totalMinutes));
}

function applyResetToDefaults() {
  withViewTransition(() => {
    activeCities = structuredClone(DEFAULT_CITIES);
    saveCities();
    renderClocksGrid(getCurrentActiveDate());
  });
  updateClock();
  showToast('Przywrócono domyślną listę stref czasowych.', 'success');
}

function setupEventListeners() {
  // Przełącznik 24h / 12h
  formatToggleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      is24HourFormat = btn.dataset.format === '24h';
      updateFormatButtons();
      saveFormat();
      updateClock();
    });
  });

  // Przełącznik motywu i synchronizacja między kartami
  themeToggleBtn.addEventListener('click', toggleColorScheme);
  window.addEventListener('storage', (e) => {
    if (e.key === 'color-scheme') {
      colorSchemeMeta.content = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'light dark';
    }
  });

  // Dodawanie miasta
  addCityBtn.addEventListener('click', () => {
    if (!citySelectEl.value) {
      showToast('Wybierz miasto z listy przed dodaniem.', 'warning');
      citySelectEl.focus();
      return;
    }

    const selected = JSON.parse(citySelectEl.value);
    const exists = activeCities.some((c) => c.timeZone === selected.timeZone && c.name === selected.name);
    if (exists) {
      showToast(`Miasto ${selected.name} znajduje się już na Twojej liście.`, 'warning');
      return;
    }

    withViewTransition(() => {
      activeCities.push({
        id: `city_${Date.now()}_${++cardIdCounter}`,
        name: selected.name,
        country: selected.country,
        timeZone: selected.timeZone,
      });
      saveCities();
      renderClocksGrid(getCurrentActiveDate());
    });

    updateClock();
    citySelectEl.selectedIndex = 0;
    showToast(`Dodano strefę: ${selected.name}.`, 'success');
  });

  // Fallback dla Invoker Commands (show-modal i --copy)
  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    resetDefaultBtn.addEventListener('click', () => {
      resetDialog.showModal();
    });
  }

  if ('CommandEvent' in window) {
    document.addEventListener('command', (event) => {
      if (event.command === '--copy') {
        copyElementText(event.source, event.target);
      }
    }, true);
  } else {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const button = event.target.closest('button[command="--copy"]');
      if (!button) return;
      const target = document.getElementById(button.getAttribute('commandfor'));
      if (target) copyElementText(button, target);
    });
  }

  // Obsługa natywnego <dialog> przywracania domyślnych
  resetDialog.addEventListener('cancel', (event) => {
    if (!supportsTopLayerExit()) {
      event.preventDefault();
      closeTopLayer(resetDialog);
    }
  });

  resetDialog.addEventListener('close', () => {
    const action = resetDialog.returnValue;
    resetDialog.returnValue = '';
    if (action === 'confirm') {
      applyResetToDefaults();
    }
  });

  emptyResetBtn.addEventListener('click', applyResetToDefaults);

  // Obsługa symulatora czasu
  timeSlider.addEventListener('input', (e) => {
    isScrubbing = true;
    liveIndicatorEl.dataset.mode = 'simulation';
    liveIndicatorTextEl.textContent = 'Symulacja';
    resetScrubberBtn.hidden = false;

    const totalMinutes = parseInt(e.target.value, 10);
    syncSliderCSS(totalMinutes);

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    const now = new Date();
    simulatedDate = new Date(Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      hours,
      minutes,
      0
    ));

    const formattedHour = String(hours).padStart(2, '0');
    const formattedMin = String(minutes).padStart(2, '0');
    const timeText = `${formattedHour}:${formattedMin} UTC`;
    scrubberValueLabel.textContent = `Symulacja: ${timeText}`;
    timeSlider.setAttribute('aria-valuetext', timeText);

    updateClock();
  });

  // Powrót do trybu na żywo
  resetScrubberBtn.addEventListener('click', () => {
    isScrubbing = false;
    simulatedDate = null;
    liveIndicatorEl.dataset.mode = 'live';
    liveIndicatorTextEl.textContent = 'Na żywo';
    resetScrubberBtn.hidden = true;
    scrubberValueLabel.textContent = 'Czas bieżący (Tryb na żywo)';
    timeSlider.setAttribute('aria-valuetext', 'Czas bieżący');
    updateClock();
  });
}

// Niezawodne obliczanie różnicy czasu w minutach względem UTC
function getTimeZoneOffsetMinutes(timeZone, refDate) {
  try {
    const getWallClockUTC = (tz) => {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
        hourCycle: 'h23',
      }).formatToParts(refDate);

      const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
      return Date.UTC(
        parseInt(map.year, 10),
        parseInt(map.month, 10) - 1,
        parseInt(map.day, 10),
        parseInt(map.hour, 10),
        parseInt(map.minute, 10),
        parseInt(map.second, 10)
      );
    };

    return Math.round((getWallClockUTC(timeZone) - getWallClockUTC('UTC')) / 60000);
  } catch {
    return 0;
  }
}

function formatOffsetBadge(offsetMinutes) {
  if (offsetMinutes === 0) return { text: '±0h (Czas UTC)', type: 'equal' };

  const sign = offsetMinutes > 0 ? '+' : '-';
  const absMinutes = Math.abs(offsetMinutes);
  const hours = Math.floor(absMinutes / 60);
  const mins = absMinutes % 60;

  const formattedText = mins === 0
    ? `${sign}${hours}h względem UTC`
    : `${sign}${hours}h ${mins}m wzgl. UTC`;

  return {
    text: formattedText,
    type: offsetMinutes > 0 ? 'ahead' : 'behind',
  };
}

function updateClock() {
  const now = getCurrentActiveDate();

  const utcHours = now.getUTCHours();
  const utcMinutes = now.getUTCMinutes();
  const utcSeconds = now.getUTCSeconds();

  const totalDaySeconds = utcHours * 3600 + utcMinutes * 60 + utcSeconds;
  const dayPercent = ((totalDaySeconds / 86400) * 100).toFixed(1);
  utcDayPercentEl.textContent = `${dayPercent}%`;
  utcProgressEl.value = totalDaySeconds;

  if (!isScrubbing) {
    const totalMinutes = utcHours * 60 + utcMinutes;
    timeSlider.value = totalMinutes;
    syncSliderCSS(totalMinutes);
  }

  const isUtcDay = utcHours >= 6 && utcHours < 18;
  utcDayNightPillEl.dataset.period = isUtcDay ? 'day' : 'night';
  utcDayNightIconEl.textContent = isUtcDay ? '☀️' : '🌙';
  utcDayNightLabelEl.textContent = isUtcDay ? 'Dzień UTC' : 'Noc UTC';

  utcClockEl.textContent = formatTime(now, 'UTC');
  utcClockEl.dateTime = now.toISOString();

  const utcDateFormatter = new Intl.DateTimeFormat('pl-PL', {
    timeZone: 'UTC',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const dateFormatted = utcDateFormatter.format(now);
  utcDateEl.textContent = dateFormatted.charAt(0).toUpperCase() + dateFormatted.slice(1);
  utcDateEl.dateTime = now.toISOString().slice(0, 10);

  renderClocksGrid(now);
}

function formatTime(date, timeZone) {
  return new Intl.DateTimeFormat('pl-PL', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: !is24HourFormat,
  }).format(date);
}

function renderClocksGrid(currentDate = getCurrentActiveDate()) {
  clocksCountEl.textContent = `${activeCities.length} ${pluralizeCities(activeCities.length)}`;
  emptyStateEl.hidden = activeCities.length > 0;

  const domIds = Array.from(clocksGridEl.children, (el) => el.dataset.id);
  const needsRebuild =
    domIds.length !== activeCities.length ||
    activeCities.some((city, i) => domIds[i] !== city.id);

  if (needsRebuild) {
    rebuildCardsDOM();
  }

  activeCities.forEach((city, index) => {
    const card = clocksGridEl.children[index];
    if (!card) return;

    try {
      const timeEl = card.querySelector('.card-time');
      timeEl.textContent = formatTime(currentDate, city.timeZone);
      timeEl.dateTime = currentDate.toISOString();

      const dateFormatter = new Intl.DateTimeFormat('pl-PL', {
        timeZone: city.timeZone,
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      });
      const dateEl = card.querySelector('.card-date');
      dateEl.textContent = dateFormatter.format(currentDate);
      dateEl.dateTime = currentDate.toISOString().slice(0, 10);

      const offsetMinutes = getTimeZoneOffsetMinutes(city.timeZone, currentDate);
      const offsetInfo = formatOffsetBadge(offsetMinutes);

      const badgeEl = card.querySelector('.card-diff-badge');
      badgeEl.textContent = offsetInfo.text;
      badgeEl.className = `card-diff-badge ${offsetInfo.type}`;

      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: city.timeZone,
        hour: 'numeric',
        hourCycle: 'h23',
      }).formatToParts(currentDate);
      const localHour = parseInt(parts.find((p) => p.type === 'hour').value, 10);

      const isDay = localHour >= 6 && localHour < 19;
      const dayNightEl = card.querySelector('.card-daynight-tag');
      dayNightEl.dataset.period = isDay ? 'day' : 'night';
      dayNightEl.querySelector('.daynight-symbol').textContent = isDay ? '☀️' : '🌙';
      dayNightEl.querySelector('.daynight-label').textContent = isDay ? 'Dzień' : 'Noc';
    } catch {
      card.querySelector('.card-time').textContent = 'Błąd strefy';
    }
  });
}

function rebuildCardsDOM() {
  const fragment = document.createDocumentFragment();

  activeCities.forEach((city) => {
    const clone = cardTemplate.content.cloneNode(true);
    const card = clone.querySelector('.clock-card');
    const safeId = sanitizeTransitionId(city.id);
    const timeId = `time-${safeId}`;

    card.dataset.id = city.id;
    card.style.viewTransitionName = `clock-${safeId}`;

    card.querySelector('.card-city-name').textContent = city.name;
    card.querySelector('.country-name').textContent = `${city.country} • ${city.timeZone}`;

    const timeEl = card.querySelector('.card-time');
    timeEl.id = timeId;

    const copyBtn = card.querySelector('.copy-button-card');
    copyBtn.setAttribute('commandfor', timeId);
    copyBtn.setAttribute('aria-label', `Kopiuj czas dla: ${city.name}`);

    const removeBtn = card.querySelector('.btn-remove');
    removeBtn.setAttribute('aria-label', `Usuń strefę ${city.name}`);
    removeBtn.addEventListener('click', () => removeCityById(city.id, city.name));

    fragment.appendChild(clone);
  });

  clocksGridEl.replaceChildren(fragment);
}

function removeCityById(cityId, cityName) {
  withViewTransition(() => {
    activeCities = activeCities.filter((c) => c.id !== cityId);
    saveCities();
    renderClocksGrid(getCurrentActiveDate());
  });
  updateClock();
  showToast(`Usunięto strefę: ${cityName}.`);
}

function pluralizeCities(count) {
  if (count === 1) return 'strefa';
  if (count >= 2 && count <= 4) return 'strefy';
  return 'stref';
}

init();
