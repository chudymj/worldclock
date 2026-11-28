import {
  DEFAULT_CITIES,
  FEATURED_CITIES,
  IANA_ZONES,
  TIDE_STATIONS,
  WORLD_CONTINENT_PATHS,
} from './js/tz-data.js?v=10';
import {
  HAM_PREFIXES,
  analyzeHfPath,
  fromMaidenheadLocator,
  getBearingAndDistance,
  getDayOfYearUTC,
  getLunarDailyEvents,
  getMoonLitSvgPath,
  getMoonPhaseData,
  getNcdxfActiveBeacon,
  getNightTerminatorPolygon,
  getSolarEventsUTC,
  getSolarGlobals,
  getSolarPositionAt,
  getSolunarData,
  getTideSeries,
  toMaidenheadLocator,
} from './js/astronomy.js?v=10';

const SVG_NS = 'http://www.w3.org/2000/svg';
const regionNames = new Intl.DisplayNames(['pl'], { type: 'region' });

// Stan aplikacji
let activeCities = [];
let observationPoint = {
  name: 'Warszawa',
  country: 'Polska',
  timeZone: 'Europe/Warsaw',
  lat: 52.23,
  lon: 21.01,
};
let pickedLocation = { ...observationPoint };
let is24HourFormat = true;
let isScrubbing = false;
let simulatedDate = null;
let selectedDxId = '';
let customDxTarget = null;
let selectedTideStationId = 'gdansk';
let sortOriginKey = '__picked__';
let spaceWeatherText = 'SFI -- · Kp --';
let cardIdCounter = 0;

// Elementy DOM
const utcClockEl = document.getElementById('utc-clock');
const utcDateEl = document.getElementById('utc-date');
const utcDoyEl = document.getElementById('utc-doy');
const utcDayPercentEl = document.getElementById('utc-day-percent');
const utcProgressEl = document.getElementById('utc-progress');
const liveIndicatorEl = document.getElementById('live-indicator');
const liveIndicatorTextEl = liveIndicatorEl.querySelector('.status-text');

const activeLocationLabelEl = document.getElementById('active-location-label');
const activeQthGridEl = document.getElementById('active-qth-grid');

const formatToggleButtons = document.querySelectorAll('#format-toggle .seg-btn');
const themeToggleBtn = document.getElementById('theme-toggle');
const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');

const timeSlider = document.getElementById('time-slider');
const datePickerEl = document.getElementById('date-picker');
const scrubberValueLabel = document.getElementById('scrubber-value-label');
const resetScrubberBtn = document.getElementById('reset-scrubber-btn');

// Zakładki
const tabButtons = Array.from(document.querySelectorAll('[role="tab"]'));
const tabPanels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

// Wyszukiwarka i mapa
const searchFormEl = document.getElementById('location-search-form');
const locationSearchInput = document.getElementById('location-search');
const geoLocateBtn = document.getElementById('geo-locate-btn');
const quickCitySelectEl = document.getElementById('quick-city-select');
const quickAddBtn = document.getElementById('quick-add-btn');
const searchStatusLine = document.getElementById('search-status-line');
const searchResultsEl = document.getElementById('search-results');

const pickedCoordsEl = document.getElementById('picked-coords');
const pickedNameEl = document.getElementById('picked-name');
const pickedTzEl = document.getElementById('picked-tz');
const pickedLocalTimeEl = document.getElementById('picked-local-time');
const pickedAddClockBtn = document.getElementById('picked-add-clock-btn');
const pickedSetQthBtn = document.getElementById('picked-set-qth-btn');
const pickedSortNearestBtn = document.getElementById('picked-sort-nearest-btn');

const worldMapSvg = document.getElementById('world-map-svg');
const mapGridLinesEl = document.getElementById('map-grid-lines');
const mapContinentsEl = document.getElementById('map-continents');
const mapNightTerminatorEl = document.getElementById('map-night-terminator');
const mapDxPathEl = document.getElementById('map-dx-path');
const mapDxPinEl = document.getElementById('map-dx-pin');
const mapSubsolarEl = document.getElementById('map-subsolar-marker');
const mapCityPinsEl = document.getElementById('map-city-pins');
const mapQthCrosshairEl = document.getElementById('map-qth-crosshair');
const mapHoverReadoutEl = document.getElementById('map-hover-readout');
const kfMapPickedLabelEl = document.getElementById('kf-map-picked-label');
const kfSetQthBtn = document.getElementById('kf-set-qth-btn');
const kfAddClockBtn = document.getElementById('kf-add-clock-btn');

// Siatka zegarów i dialog resetu
const clocksGridEl = document.getElementById('clocks-grid');
const clocksCountEl = document.getElementById('clocks-count');
const sortOriginSelectEl = document.getElementById('sort-origin-select');
const sortByDistanceBtn = document.getElementById('sort-by-distance-btn');
const emptyStateEl = document.getElementById('empty-state');
const emptyResetBtn = document.getElementById('empty-reset-btn');
const resetDefaultBtn = document.getElementById('reset-default-btn');
const resetDialog = document.getElementById('reset-dialog');
const cardTemplate = document.getElementById('clock-card-template');

// Zakładka Krótkofalowiec
const hamQthCoordsEl = document.getElementById('ham-qth-coords');
const hamMaidenheadEl = document.getElementById('ham-maidenhead');
const hamAdifDateEl = document.getElementById('ham-adif-date');
const hamUnixEpochEl = document.getElementById('ham-unix-epoch');
const hamQthNameEl = document.getElementById('ham-qth-name');
const hamSolarPosEl = document.getElementById('ham-solar-pos');
const hamSunUtcEl = document.getElementById('ham-sun-utc');
const hamGreylineStatusEl = document.getElementById('ham-greyline-status');
const hamDxSelectEl = document.getElementById('ham-dx-select');
const hamBearingNeedleEl = document.getElementById('ham-bearing-needle');
const hamSpDegEl = document.getElementById('ham-sp-deg');
const hamLpDegEl = document.getElementById('ham-lp-deg');
const hamDxKmEl = document.getElementById('ham-dx-km');
const hamDxTimeEl = document.getElementById('ham-dx-time');
const hamSpaceWeatherEl = document.getElementById('ham-space-weather');
const hamLocatorFormEl = document.getElementById('ham-locator-form');
const hamGridInputEl = document.getElementById('ham-grid-input');
const hamGridClearBtn = document.getElementById('ham-grid-clear-btn');
const hamPathConditionEl = document.getElementById('ham-path-condition');
const hamPathSunlightEl = document.getElementById('ham-path-sunlight');
const hamBandsHintEl = document.getElementById('ham-bands-hint');
const hamNextGreylineEl = document.getElementById('ham-next-greyline');
const hamBeaconCountdownEl = document.getElementById('ham-beacon-countdown');
const hamBeaconGridEl = document.getElementById('ham-beacon-grid');

// Zakładka Wędkarz i Pływy
const anglerLocationMetaEl = document.getElementById('angler-location-meta');
const solunarRatingLabelEl = document.getElementById('solunar-rating-label');
const solunarRatingBarsEl = document.getElementById('solunar-rating-bars');
const solunarWindowsListEl = document.getElementById('solunar-windows-list');
const anglerDawnSunriseEl = document.getElementById('angler-dawn-sunrise');
const anglerSunsetDuskEl = document.getElementById('angler-sunset-dusk');
const tideSpringTypeEl = document.getElementById('tide-spring-type');
const tideStationSelectEl = document.getElementById('tide-station-select');
const tideCurrentLevelEl = document.getElementById('tide-current-level');
const tideTrendEl = document.getElementById('tide-trend');
const tideAreaPathEl = document.getElementById('tide-area-path');
const tideLinePathEl = document.getElementById('tide-line-path');
const tideNowLineEl = document.getElementById('tide-now-line');
const tideNowDotEl = document.getElementById('tide-now-dot');
const tideExtremaEl = document.getElementById('tide-extrema');

// Zakładka Księżyc i Słońce
const moonAgeMetaEl = document.getElementById('moon-age-meta');
const moonLitPathEl = document.getElementById('moon-lit-path');
const moonPhaseNameEl = document.getElementById('moon-phase-name');
const moonIllumTextEl = document.getElementById('moon-illum-text');
const moonCycleProgressEl = document.getElementById('moon-cycle-progress');
const moonRiseSetEl = document.getElementById('moon-rise-set');
const moonTransitEl = document.getElementById('moon-transit');
const moonNextFullEl = document.getElementById('moon-next-full');
const moonNextNewEl = document.getElementById('moon-next-new');
const astroQthLabelEl = document.getElementById('astro-qth-label');
const astroCivilDawnEl = document.getElementById('astro-civil-dawn');
const astroSunriseEl = document.getElementById('astro-sunrise');
const astroSolarNoonEl = document.getElementById('astro-solar-noon');
const astroSunsetEl = document.getElementById('astro-sunset');
const astroCivilDuskEl = document.getElementById('astro-civil-dusk');
const astroDayLengthEl = document.getElementById('astro-day-length');
const lunarStripEl = document.getElementById('lunar-strip');

const toastRegionEl = document.getElementById('toast-region');
const srAnnouncerEl = document.getElementById('sr-announcer');

// Warunkowy polyfill Popover API
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
}

// Top-layer exit fallback (Firefox / Safari)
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
    if (element.matches(':popover-open, .\\:popover-open')) element.hidePopover?.();
  } else {
    element.close?.();
  }
}

if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  resetDialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, resetDialog); });
  resetDialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e, resetDialog)) closeTopLayer(resetDialog);
  });
}

// Funkcje pomocnicze
function getCurrentActiveDate() {
  return isScrubbing && simulatedDate ? simulatedDate : new Date();
}

function formatLatLon(lat, lon) {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lon).toFixed(2)}°${lonDir}`;
}

function sanitizeTransitionId(rawId) {
  return String(rawId).replace(/[^a-zA-Z0-9_-]/g, '_');
}

function withViewTransition(updateDOM, scopeEl = null) {
  if (scopeEl && typeof scopeEl.startViewTransition === 'function') {
    scopeEl.startViewTransition(updateDOM);
    return;
  }
  if (!document.startViewTransition) {
    updateDOM();
    return;
  }
  document.startViewTransition(updateDOM);
}

function reorderContainerNodes(container, orderedNodes) {
  const move = Object.hasOwn(Element.prototype, 'moveBefore')
    ? (node) => container.moveBefore(node, null)
    : (node) => container.append(node);
  for (const node of orderedNodes) move(node);
}

function resolveCityCoords(city) {
  if (!city) return { lat: 0, lon: 0 };
  if (Number.isFinite(city.lat) && Number.isFinite(city.lon) && (city.lat !== 0 || city.lon !== 0)) {
    return { lat: city.lat, lon: city.lon };
  }
  const featured = FEATURED_CITIES.find((c) => c.timeZone === city.timeZone && c.name === city.name);
  if (featured) return { lat: featured.lat, lon: featured.lon };
  const fallbackZone = IANA_ZONES.find((z) => z[0] === city.timeZone);
  return { lat: fallbackZone?.[2] ?? 0, lon: fallbackZone?.[3] ?? 0 };
}

function announceLive(message) {
  if (!srAnnouncerEl) return;
  srAnnouncerEl.textContent = '';
  requestAnimationFrame(() => {
    srAnnouncerEl.textContent = message;
  });
}

function formatTime(date, timeZone, withSeconds = true) {
  const opts = {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: !is24HourFormat,
  };
  if (withSeconds) opts.second = '2-digit';
  return new Intl.DateTimeFormat('pl-PL', opts).format(date);
}

function formatShortTimeOrDash(date, timeZone) {
  if (!date) return '--:--';
  return formatTime(date, timeZone, false);
}

function getCountryLabel(countryCode) {
  try {
    return regionNames.of(countryCode) || countryCode;
  } catch {
    return countryCode;
  }
}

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
      return Date.UTC(+map.year, +map.month - 1, +map.day, +map.hour, +map.minute, +map.second);
    };
    return Math.round((getWallClockUTC(timeZone) - getWallClockUTC('UTC')) / 60000);
  } catch {
    return 0;
  }
}

function formatOffsetBadge(offsetMinutes) {
  if (offsetMinutes === 0) return { text: 'UTC ±0h', type: 'equal' };
  const sign = offsetMinutes > 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return {
    text: m === 0 ? `UTC ${sign}${h}h` : `UTC ${sign}${h}h ${m}m`,
    type: offsetMinutes > 0 ? 'ahead' : 'behind',
  };
}

function findNearestIanaZone(lat, lon) {
  let best = IANA_ZONES[0];
  let bestDist = Infinity;
  for (const z of IANA_ZONES) {
    const { distanceKm } = getBearingAndDistance(lat, lon, z[2], z[3]);
    if (distanceKm < bestDist) {
      bestDist = distanceKm;
      best = z;
    }
  }
  const [timeZone, cc] = best;
  const cityPart = timeZone.split('/').pop().replaceAll('_', ' ');
  return {
    name: cityPart,
    country: getCountryLabel(cc),
    timeZone,
    lat: Number(lat.toFixed(2)),
    lon: Number(lon.toFixed(2)),
  };
}

// Powiadomienia Toast (Popover manual)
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
  requestAnimationFrame(() => { srAnnouncerEl.textContent = text; });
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

  const scheduleAutoDismiss = () => {
    clearTimeout(activeToastTimer);
    activeToastTimer = setTimeout(() => {
      if (!toast.matches(':hover, :focus-within')) dismiss();
    }, 3800);
  };
  toast.addEventListener('pointerleave', scheduleAutoDismiss);
  toast.addEventListener('focusout', scheduleAutoDismiss);
  scheduleAutoDismiss();
}

// Kopiowanie czasu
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

  let message = ok ? 'Skopiowano' : 'Błąd';
  if (message === lastCopySrMessage) message += '\u00A0';
  lastCopySrMessage = message;

  tip.textContent = '';
  void button.offsetWidth;
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  requestAnimationFrame(() => { tip.textContent = message; });

  copyTimers.set(button, setTimeout(() => {
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    tip.textContent = '';
  }, 1800));
}

// Motyw jasny/ciemny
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

// Zakładki (ui-components/tabs: focusgroup + beforematch + roving fallback)
function activateTab(selectedTab) {
  const targetPanelId = selectedTab.dataset.panel;
  for (const tab of tabButtons) {
    const isSelected = tab === selectedTab;
    tab.ariaSelected = String(isSelected);
    tab.toggleAttribute('focusgroupstart', isSelected);
    if (!Object.hasOwn(HTMLElement.prototype, 'focusGroup')) {
      tab.tabIndex = isSelected ? 0 : -1;
    }
  }
  for (const panel of tabPanels) {
    const match = panel.id === targetPanelId;
    if (match) {
      panel.removeAttribute('hidden');
    } else {
      panel.setAttribute('hidden', 'until-found');
    }
  }
  selectedTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  updateAllViews();
}

function setupTabs() {
  const supportsFocusGroup = Object.hasOwn(HTMLElement.prototype, 'focusGroup');

  tabButtons.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('focus', () => activateTab(tab));

    if (!supportsFocusGroup) {
      tab.addEventListener('keydown', (e) => {
        let nextIndex = null;
        if (e.key === 'ArrowRight') nextIndex = (index + 1) % tabButtons.length;
        else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
        else if (e.key === 'Home') nextIndex = 0;
        else if (e.key === 'End') nextIndex = tabButtons.length - 1;
        if (nextIndex !== null) {
          e.preventDefault();
          tabButtons[nextIndex].focus();
        }
      });
    }
  });

  tabPanels.forEach((panel) => {
    panel.addEventListener('beforematch', () => {
      const matchingTab = tabButtons.find((t) => t.dataset.panel === panel.id);
      if (matchingTab) activateTab(matchingTab);
    });
  });

  const hashId = window.location.hash.slice(1);
  if (hashId) {
    const initialTab = tabButtons.find((t) => t.id === hashId || t.dataset.panel === hashId);
    if (initialTab) activateTab(initialTab);
  }
}

// Inicjalizacja Mapy Świata (siatka 15°, kontynenty, piny miast)
function buildWorldMapBase() {
  const gridFrag = document.createDocumentFragment();
  // Południki co 15 stopni (każdy pas to 1h UTC)
  for (let lon = -180; lon <= 180; lon += 15) {
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', String(lon + 180));
    line.setAttribute('y1', '0');
    line.setAttribute('x2', String(lon + 180));
    line.setAttribute('y2', '180');
    line.setAttribute('class', lon === 0 ? 'map-equator' : 'map-grid-line');
    gridFrag.appendChild(line);
  }
  // Równoleżniki co 30 stopni + równik
  for (let lat = -60; lat <= 60; lat += 30) {
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', '0');
    line.setAttribute('y1', String(90 - lat));
    line.setAttribute('x2', '360');
    line.setAttribute('y2', String(90 - lat));
    line.setAttribute('class', lat === 0 ? 'map-equator' : 'map-grid-line');
    gridFrag.appendChild(line);
  }
  mapGridLinesEl.replaceChildren(gridFrag);

  const contFrag = document.createDocumentFragment();
  for (const d of WORLD_CONTINENT_PATHS) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('class', 'continent-path');
    contFrag.appendChild(path);
  }
  mapContinentsEl.replaceChildren(contFrag);

  // Klikalne piny popularnych miast na mapie
  const pinsFrag = document.createDocumentFragment();
  for (const city of FEATURED_CITIES) {
    const cx = city.lon + 180;
    const cy = 90 - city.lat;
    const circle = document.createElementNS(SVG_NS, 'circle');
    circle.setAttribute('cx', cx.toFixed(2));
    circle.setAttribute('cy', cy.toFixed(2));
    circle.setAttribute('r', '1.65');
    circle.setAttribute('class', 'city-pin');
    circle.setAttribute('tabindex', '0');
    circle.setAttribute('role', 'button');
    circle.setAttribute('aria-label', `${city.name}, ${city.country} (${city.timeZone})`);

    const selectPin = (e) => {
      e.stopPropagation();
      setPickedLocation({ ...city });
    };
    circle.addEventListener('click', selectPin);
    circle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectPin(e);
      }
    });
    pinsFrag.appendChild(circle);
  }
  mapCityPinsEl.replaceChildren(pinsFrag);
}

function getLatLonFromMapEvent(event) {
  const rect = worldMapSvg.getBoundingClientRect();
  const x = Math.max(0, Math.min(360, ((event.clientX - rect.left) / rect.width) * 360));
  const y = Math.max(0, Math.min(180, ((event.clientY - rect.top) / rect.height) * 180));
  return {
    lat: 90 - y,
    lon: x - 180,
  };
}

function setPickedLocation(loc) {
  pickedLocation = { ...loc };
  updatePickedLocationPanel();
  populateSortOriginSelect();
  renderClocksGrid(getCurrentActiveDate());
}

function setObservationPoint(loc) {
  observationPoint = { ...loc };
  try {
    localStorage.setItem('world_clock_qth', JSON.stringify(observationPoint));
  } catch {}
  updateQthDisplays();
  populateSortOriginSelect();
  updateAllViews();
  showToast(`Ustawiono punkt obserwacji: ${observationPoint.name}`, 'success');
}

function updateQthDisplays() {
  const grid = toMaidenheadLocator(observationPoint.lat, observationPoint.lon);
  activeLocationLabelEl.textContent = `${observationPoint.name} · ${formatLatLon(observationPoint.lat, observationPoint.lon)}`;
  activeQthGridEl.textContent = grid;
  mapQthCrosshairEl.setAttribute(
    'transform',
    `translate(${(observationPoint.lon + 180).toFixed(2)}, ${(90 - observationPoint.lat).toFixed(2)})`
  );
  // Jeśli stacja pływowa ustawiona na 'auto', zaktualizuj jej współrzędne
  const autoStation = TIDE_STATIONS[0];
  autoStation.lat = observationPoint.lat;
  autoStation.lon = observationPoint.lon;
  autoStation.name = `${observationPoint.name} (punkt obserwacji)`;
  if (tideStationSelectEl.options[0]) {
    tideStationSelectEl.options[0].textContent = `${autoStation.name} — model lokalny`;
  }
}

function updatePickedLocationPanel() {
  const now = getCurrentActiveDate();
  const offsetMin = getTimeZoneOffsetMinutes(pickedLocation.timeZone, now);
  const offset = formatOffsetBadge(offsetMin);

  pickedCoordsEl.textContent = formatLatLon(pickedLocation.lat, pickedLocation.lon);
  pickedNameEl.textContent = `${pickedLocation.name}${pickedLocation.country ? ` (${pickedLocation.country})` : ''}`;
  pickedTzEl.textContent = `${pickedLocation.timeZone} · ${offset.text}`;
  pickedLocalTimeEl.textContent = formatTime(now, pickedLocation.timeZone);

  if (kfMapPickedLabelEl) {
    const grid = toMaidenheadLocator(pickedLocation.lat, pickedLocation.lon);
    kfMapPickedLabelEl.textContent = `Punkt: ${pickedLocation.name} (${grid})`;
  }
}

function populateQuickCitySelect() {
  const placeholder = quickCitySelectEl.querySelector('option[disabled]');
  const sorted = FEATURED_CITIES.toSorted((a, b) => a.name.localeCompare(b.name, 'pl'));
  const options = sorted.map((city, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = `${city.name} (${city.country}) — ${city.timeZone}`;
    return opt;
  });
  quickCitySelectEl.dataset.sortedCount = String(sorted.length);
  quickCitySelectEl._sortedCities = sorted;
  quickCitySelectEl.replaceChildren(...(placeholder ? [placeholder, ...options] : options));
}

// Wyszukiwarka miejscowości (lokalna + Open-Meteo Geocoding API)
let searchAbortController = null;
let searchDebounceTimer = null;

function searchLocalLocations(query) {
  const q = query.trim().toLowerCase();
  const results = [];
  const seen = new Set();

  for (const city of FEATURED_CITIES) {
    const hay = `${city.name} ${city.country} ${city.timeZone}`.toLowerCase();
    if (hay.includes(q)) {
      const key = `${city.name}|${city.timeZone}`;
      if (!seen.has(key)) {
        seen.add(key);
        results.push({ ...city, source: 'Baza miast' });
      }
    }
  }

  for (const [tz, cc, lat, lon] of IANA_ZONES) {
    const country = getCountryLabel(cc);
    const cityPart = tz.split('/').pop().replaceAll('_', ' ');
    const hay = `${cityPart} ${country} ${tz}`.toLowerCase();
    if (hay.includes(q)) {
      const key = `${cityPart}|${tz}`;
      if (!seen.has(key)) {
        seen.add(key);
        results.push({ name: cityPart, country, timeZone: tz, lat, lon, source: 'Strefa IANA' });
      }
    }
    if (results.length >= 10) break;
  }

  return results.slice(0, 8);
}

async function searchRemoteCities(query) {
  searchAbortController?.abort();
  searchAbortController = new AbortController();
  const signal = AbortSignal.any([searchAbortController.signal, AbortSignal.timeout(3500)]);

  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.searchParams.set('name', query);
  url.searchParams.set('count', '6');
  url.searchParams.set('language', 'pl');
  url.searchParams.set('format', 'json');

  const res = await fetch(url, { signal });
  if (!res.ok) return [];
  const data = await res.json();
  if (!Array.isArray(data.results)) return [];

  return data.results
    .filter((item) => item.timezone)
    .map((item) => ({
      name: item.name,
      country: item.country || item.admin1 || '',
      timeZone: item.timezone,
      lat: Number(item.latitude.toFixed(2)),
      lon: Number(item.longitude.toFixed(2)),
      source: item.admin1 ? `${item.admin1}` : 'Geocoding',
    }));
}

function renderSearchResults(items) {
  const frag = document.createDocumentFragment();
  for (const item of items) {
    const li = document.createElement('li');
    li.className = 'search-result-item';

    const pickBtn = document.createElement('button');
    pickBtn.type = 'button';
    pickBtn.className = 'search-result-pick';

    const title = document.createElement('strong');
    title.textContent = `${item.name}${item.country ? `, ${item.country}` : ''}`;

    const meta = document.createElement('span');
    meta.textContent = `${item.timeZone} · ${formatLatLon(item.lat, item.lon)}`;

    pickBtn.append(title, meta);
    pickBtn.addEventListener('click', () => {
      setPickedLocation(item);
      setObservationPoint(item);
    });

    const addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'search-result-add';
    addBtn.textContent = '+ Zegar';
    addBtn.setAttribute('aria-label', `Dodaj ${item.name} do zegarów`);
    addBtn.addEventListener('click', () => {
      setPickedLocation(item);
      addCityToGrid(item);
    });

    li.append(pickBtn, addBtn);
    frag.appendChild(li);
  }
  searchResultsEl.replaceChildren(frag);
}

function handleSearchInput() {
  const query = locationSearchInput.value.trim();
  clearTimeout(searchDebounceTimer);

  if (query.length < 2) {
    searchAbortController?.abort();
    searchResultsEl.replaceChildren();
    searchStatusLine.textContent =
      'Wpisz min. 2 znaki (baza lokalna 312 stref IANA + wyszukiwanie miast online) lub kliknij punkt na mapie.';
    return;
  }

  const localResults = searchLocalLocations(query);
  renderSearchResults(localResults);
  searchStatusLine.textContent = `Wyniki lokalne: ${localResults.length}. Szukam również w globalnej bazie miejscowości...`;

  searchDebounceTimer = setTimeout(async () => {
    try {
      const remoteResults = await searchRemoteCities(query);
      const merged = [...remoteResults];
      const seen = new Set(remoteResults.map((r) => `${r.name.toLowerCase()}|${r.timeZone}`));
      for (const loc of localResults) {
        const key = `${loc.name.toLowerCase()}|${loc.timeZone}`;
        if (!seen.has(key)) merged.push(loc);
      }
      renderSearchResults(merged.slice(0, 10));
      searchStatusLine.textContent = merged.length
        ? `Znaleziono ${merged.length} dopasowań. Kliknij wynik, aby ustawić QTH lub „+ Zegar”.`
        : 'Brak dopasowań dla wpisanej frazy.';
    } catch (err) {
      if (err.name === 'AbortError') return;
      searchStatusLine.textContent = localResults.length
        ? `Pokazano ${localResults.length} dopasowań lokalnych (tryb offline).`
        : 'Brak lokalnych dopasowań (wyszukiwanie online niedostępne).';
    }
  }, 260);
}

// Zegary światowe CRUD
function loadSettings() {
  try {
    const savedCities = localStorage.getItem('world_clock_cities');
    activeCities = savedCities ? JSON.parse(savedCities) : structuredClone(DEFAULT_CITIES);
  } catch {
    activeCities = structuredClone(DEFAULT_CITIES);
  }

  try {
    const savedQth = localStorage.getItem('world_clock_qth');
    if (savedQth) {
      const parsed = JSON.parse(savedQth);
      if (typeof parsed.lat === 'number' && typeof parsed.lon === 'number' && parsed.timeZone) {
        observationPoint = parsed;
        pickedLocation = { ...parsed };
      }
    }
  } catch {}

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
  } catch {}
}

function saveFormat() {
  try {
    localStorage.setItem('world_clock_format', is24HourFormat ? '24h' : '12h');
  } catch {}
}

function updateFormatButtons() {
  const target = is24HourFormat ? '24h' : '12h';
  formatToggleButtons.forEach((btn) => {
    const active = btn.dataset.format === target;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function addCityToGrid(city) {
  const exists = activeCities.some(
    (c) => c.timeZone === city.timeZone && c.name.toLowerCase() === city.name.toLowerCase()
  );
  if (exists) {
    showToast(`Strefa ${city.name} znajduje się już na liście.`, 'warning');
    return;
  }

  withViewTransition(() => {
    activeCities.push({
      id: `city_${Date.now()}_${++cardIdCounter}`,
      name: city.name,
      country: city.country || '',
      timeZone: city.timeZone,
      lat: city.lat ?? 0,
      lon: city.lon ?? 0,
    });
    saveCities();
    populateDxSelector();
    populateSortOriginSelect();
    renderClocksGrid(getCurrentActiveDate());
  }, clocksGridEl);
  updateAllViews();
  showToast(`Dodano zegar: ${city.name}`, 'success');
}

function removeCityById(cityId, cityName) {
  withViewTransition(() => {
    activeCities = activeCities.filter((c) => c.id !== cityId);
    saveCities();
    populateDxSelector();
    populateSortOriginSelect();
    renderClocksGrid(getCurrentActiveDate());
  }, clocksGridEl);
  updateAllViews();
  showToast(`Usunięto strefę: ${cityName}`);
}

function applyResetToDefaults() {
  withViewTransition(() => {
    activeCities = structuredClone(DEFAULT_CITIES);
    saveCities();
    populateDxSelector();
    populateSortOriginSelect();
    renderClocksGrid(getCurrentActiveDate());
  }, clocksGridEl);
  updateAllViews();
  showToast('Przywrócono domyślną listę stref.', 'success');
}

function getSortOriginPoint() {
  if (sortOriginKey === '__qth__') {
    const coords = resolveCityCoords(observationPoint);
    return { name: observationPoint.name, ...coords };
  }
  if (sortOriginKey && sortOriginKey !== '__picked__') {
    const cityMatch = activeCities.find((c) => c.id === sortOriginKey);
    if (cityMatch) {
      return { name: cityMatch.name, ...resolveCityCoords(cityMatch) };
    }
    sortOriginKey = '__picked__';
  }
  return { name: pickedLocation.name, ...resolveCityCoords(pickedLocation) };
}

function populateSortOriginSelect() {
  if (!sortOriginSelectEl) return;
  const options = [
    new Option(`Wybrany punkt: ${pickedLocation.name}`, '__picked__'),
    new Option(`Punkt QTH: ${observationPoint.name}`, '__qth__'),
  ];
  for (const city of activeCities) {
    options.push(new Option(`Od: ${city.name}`, city.id));
  }
  sortOriginSelectEl.replaceChildren(...options);
  const validValues = new Set(options.map((o) => o.value));
  if (!validValues.has(sortOriginKey)) sortOriginKey = '__picked__';
  sortOriginSelectEl.value = sortOriginKey;
}

function moveCityByIndex(fromIndex, toIndex, focusClass = null) {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= activeCities.length ||
    toIndex >= activeCities.length ||
    fromIndex === toIndex
  ) {
    return;
  }

  const movedCity = activeCities[fromIndex];
  const applyMove = () => {
    const [item] = activeCities.splice(fromIndex, 1);
    activeCities.splice(toIndex, 0, item);
    saveCities();
    populateDxSelector();
    populateSortOriginSelect();
    renderClocksGrid(getCurrentActiveDate());
  };

  withViewTransition(applyMove, clocksGridEl);
  updateAllViews();

  const movedCard = Array.from(clocksGridEl.children).find((el) => el.dataset.id === movedCity.id);
  if (movedCard) {
    movedCard.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (focusClass) {
      const targetBtn = movedCard.querySelector(focusClass);
      targetBtn?.focus({ preventScroll: true });
    }
  }
  announceLive(`Przesunięto ${movedCity.name} na pozycję ${toIndex + 1} z ${activeCities.length}.`);
}

function sortCitiesByDistance(usePickedOrigin = false) {
  if (activeCities.length < 2) {
    showToast('Dodaj co najmniej dwie strefy, aby posortować listę.', 'warning');
    return;
  }
  if (usePickedOrigin) {
    sortOriginKey = '__picked__';
    populateSortOriginSelect();
  }
  const origin = getSortOriginPoint();
  const indexed = activeCities.map((city, idx) => {
    const coords = resolveCityCoords(city);
    const { distanceKm } = getBearingAndDistance(origin.lat, origin.lon, coords.lat, coords.lon);
    return { city, idx, distanceKm };
  });
  indexed.sort((a, b) => a.distanceKm - b.distanceKm || a.idx - b.idx);

  withViewTransition(() => {
    activeCities = indexed.map((entry) => entry.city);
    saveCities();
    populateDxSelector();
    populateSortOriginSelect();
    renderClocksGrid(getCurrentActiveDate());
  }, clocksGridEl);
  updateAllViews();
  announceLive(`Posortowano ${activeCities.length} stref od najbliższej względem: ${origin.name}.`);
  showToast(`Posortowano strefy od najbliższej (${origin.name}).`, 'success');
}

function renderClocksGrid(currentDate) {
  clocksCountEl.textContent = `${activeCities.length} ${pluralizeCities(activeCities.length)}`;
  emptyStateEl.hidden = activeCities.length > 0;

  const domChildren = Array.from(clocksGridEl.children);
  const domIds = domChildren.map((el) => el.dataset.id);
  const sameOrder =
    domIds.length === activeCities.length &&
    activeCities.every((city, i) => domIds[i] === city.id);

  if (!sameOrder) {
    const domById = new Map(domChildren.map((el) => [el.dataset.id, el]));
    const canReorderInPlace =
      domChildren.length === activeCities.length &&
      activeCities.every((city) => domById.has(city.id));

    if (canReorderInPlace) {
      reorderContainerNodes(
        clocksGridEl,
        activeCities.map((city) => domById.get(city.id))
      );
    } else {
      rebuildCardsDOM();
    }
  }

  const origin = getSortOriginPoint();
  const distFormatter = new Intl.NumberFormat('pl-PL');

  activeCities.forEach((city, index) => {
    const card = clocksGridEl.children[index];
    if (!card) return;

    const coords = resolveCityCoords(city);
    const isQth =
      Math.abs(coords.lat - observationPoint.lat) < 0.05 &&
      Math.abs(coords.lon - observationPoint.lon) < 0.05;
    card.dataset.isQth = String(isQth);

    const prevBtn = card.querySelector('.btn-move-prev');
    const nextBtn = card.querySelector('.btn-move-next');
    if (prevBtn) prevBtn.setAttribute('aria-disabled', String(index === 0));
    if (nextBtn) nextBtn.setAttribute('aria-disabled', String(index === activeCities.length - 1));

    const distEl = card.querySelector('.card-distance');
    if (distEl) {
      const { distanceKm } = getBearingAndDistance(origin.lat, origin.lon, coords.lat, coords.lon);
      distEl.textContent =
        distanceKm < 1
          ? `0 km · ${origin.name}`
          : `${distFormatter.format(Math.round(distanceKm))} km od: ${origin.name}`;
    }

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
      dayNightEl.querySelector('.daynight-label').textContent = isDay ? 'Dzień' : 'Noc';
    } catch {
      card.querySelector('.card-time').textContent = 'Błąd strefy';
    }
  });
}

function rebuildCardsDOM() {
  const frag = document.createDocumentFragment();

  activeCities.forEach((city) => {
    const clone = cardTemplate.content.cloneNode(true);
    const card = clone.querySelector('.clock-card');
    const safeId = sanitizeTransitionId(city.id);
    const timeId = `time-${safeId}`;

    card.dataset.id = city.id;
    card.style.viewTransitionName = `clock-${safeId}`;

    card.querySelector('.card-city-name').textContent = city.name;
    card.querySelector('.country-name').textContent =
      `${city.country ? `${city.country} · ` : ''}${city.timeZone}`;

    const timeEl = card.querySelector('.card-time');
    timeEl.id = timeId;

    const copyBtn = card.querySelector('.copy-button-card');
    copyBtn.setAttribute('commandfor', timeId);
    copyBtn.setAttribute('aria-label', `Kopiuj czas dla: ${city.name}`);

    const qthBtn = card.querySelector('.btn-set-qth');
    qthBtn.setAttribute('aria-label', `Ustaw ${city.name} jako punkt obserwacji QTH`);
    qthBtn.addEventListener('click', () => {
      const coords = resolveCityCoords(city);
      const loc = { ...city, ...coords };
      setPickedLocation(loc);
      setObservationPoint(loc);
    });

    const movePrevBtn = card.querySelector('.btn-move-prev');
    movePrevBtn.setAttribute('aria-label', `Przesuń strefę ${city.name} wcześniej`);
    movePrevBtn.addEventListener('click', () => {
      if (movePrevBtn.getAttribute('aria-disabled') === 'true') return;
      const idx = activeCities.findIndex((c) => c.id === city.id);
      if (idx > 0) moveCityByIndex(idx, idx - 1, '.btn-move-prev');
    });

    const moveNextBtn = card.querySelector('.btn-move-next');
    moveNextBtn.setAttribute('aria-label', `Przesuń strefę ${city.name} później`);
    moveNextBtn.addEventListener('click', () => {
      if (moveNextBtn.getAttribute('aria-disabled') === 'true') return;
      const idx = activeCities.findIndex((c) => c.id === city.id);
      if (idx >= 0 && idx < activeCities.length - 1) {
        moveCityByIndex(idx, idx + 1, '.btn-move-next');
      }
    });

    const removeBtn = card.querySelector('.btn-remove');
    removeBtn.setAttribute('aria-label', `Usuń strefę ${city.name}`);
    removeBtn.addEventListener('click', () => removeCityById(city.id, city.name));

    frag.appendChild(clone);
  });

  clocksGridEl.replaceChildren(frag);
}

function setupClocksDragAndDrop() {
  let dragState = null;

  const clearMarkers = () => {
    for (const el of clocksGridEl.children) {
      delete el.dataset.dropSide;
    }
  };

  const finishDrag = (applyDrop) => {
    if (!dragState) return;
    const state = dragState;
    dragState = null;

    document.documentElement.classList.remove('is-dragging-card');
    delete state.card.dataset.dragging;
    state.card.style.translate = '';
    clearMarkers();

    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerup', onPointerUp);
    document.removeEventListener('pointercancel', onPointerCancel);
    document.removeEventListener('keydown', onKeyDown, true);
    state.handle.removeEventListener('lostpointercapture', onLostCapture);

    try {
      if (state.handle.hasPointerCapture(state.pointerId)) {
        state.handle.releasePointerCapture(state.pointerId);
      }
    } catch {}

    if (applyDrop && state.targetIndex !== null && state.targetIndex !== state.sourceIndex) {
      moveCityByIndex(state.sourceIndex, state.targetIndex);
    }
  };

  const findDropTarget = (clientX, clientY, state) => {
    let best = null;
    let bestDist = Infinity;
    for (const entry of state.slots) {
      if (entry.index === state.sourceIndex) continue;
      const r = entry.rect;
      const inside =
        clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
      if (inside) {
        best = entry;
        break;
      }
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const d = Math.hypot(clientX - cx, clientY - cy);
      if (d < bestDist) {
        bestDist = d;
        best = entry;
      }
    }
    if (!best) return null;
    const side = best.index < state.sourceIndex ? 'start' : 'end';
    return { targetIndex: best.index, targetCard: best.el, side };
  };

  const onPointerMove = (e) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const dx = e.clientX - dragState.startX;
    const dy = e.clientY - dragState.startY;
    dragState.card.style.translate = `${dx}px ${dy}px`;

    const hit = findDropTarget(e.clientX, e.clientY, dragState);
    clearMarkers();
    if (hit) {
      dragState.targetIndex = hit.targetIndex;
      hit.targetCard.dataset.dropSide = hit.side;
    } else {
      dragState.targetIndex = null;
    }
  };

  const onPointerUp = (e) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    finishDrag(true);
  };

  const onPointerCancel = (e) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    finishDrag(false);
  };

  const onLostCapture = () => {
    finishDrag(false);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && dragState) {
      e.preventDefault();
      e.stopPropagation();
      finishDrag(false);
      announceLive('Anulowano zmianę kolejności stref.');
    }
  };

  clocksGridEl.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || dragState) return;
    const handle = e.target.closest('.card-drag-handle');
    if (!handle) return;
    const card = handle.closest('.clock-card');
    if (!card || activeCities.length < 2) return;

    const sourceIndex = activeCities.findIndex((c) => c.id === card.dataset.id);
    if (sourceIndex < 0) return;

    e.preventDefault();
    const slots = Array.from(clocksGridEl.children).map((el, index) => ({
      el,
      index,
      rect: el.getBoundingClientRect(),
    }));

    dragState = {
      pointerId: e.pointerId,
      handle,
      card,
      sourceIndex,
      targetIndex: null,
      startX: e.clientX,
      startY: e.clientY,
      slots,
    };

    document.documentElement.classList.add('is-dragging-card');
    card.dataset.dragging = 'true';
    try {
      handle.setPointerCapture(e.pointerId);
    } catch {}

    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', onPointerUp);
    document.addEventListener('pointercancel', onPointerCancel);
    document.addEventListener('keydown', onKeyDown, true);
    handle.addEventListener('lostpointercapture', onLostCapture);
  });
}

// Krótkofalowiec (Ham Radio)
function populateDxSelector() {
  const list = activeCities.length ? activeCities : FEATURED_CITIES;
  const options = [];
  if (customDxTarget) {
    const customOpt = document.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = `Własny cel: ${customDxTarget.name}`;
    options.push(customOpt);
  }
  for (const c of list) {
    const opt = document.createElement('option');
    opt.value = c.id || c.name;
    opt.textContent = `${c.name} (${c.timeZone})`;
    options.push(opt);
  }
  hamDxSelectEl.replaceChildren(...options);
  if (customDxTarget) {
    hamDxSelectEl.value = '__custom__';
    return;
  }
  if (!selectedDxId || !list.some((c) => (c.id || c.name) === selectedDxId)) {
    selectedDxId = list[Math.min(2, list.length - 1)]?.id || list[0]?.name || '';
  }
  hamDxSelectEl.value = selectedDxId;
}

function updateHamRadioPanel(now) {
  const { lat, lon, name } = observationPoint;
  hamQthCoordsEl.textContent = formatLatLon(lat, lon);
  hamQthNameEl.textContent = name;
  hamMaidenheadEl.textContent = toMaidenheadLocator(lat, lon);

  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  hamAdifDateEl.textContent = `${y}${m}${d}`;
  hamUnixEpochEl.textContent = `UNIX ${Math.floor(now.getTime() / 1000)}`;

  const solarPos = getSolarPositionAt(now, lat, lon);
  hamSolarPosEl.textContent = `${solarPos.altitudeDeg.toFixed(1)}° / ${Math.round(solarPos.azimuthDeg)}°`;

  const solarEvents = getSolarEventsUTC(now, lat, lon);
  hamSunUtcEl.textContent = `${formatShortTimeOrDash(solarEvents.sunrise, 'UTC')} / ${formatShortTimeOrDash(solarEvents.sunset, 'UTC')} UTC`;

  if (Math.abs(solarPos.altitudeDeg) <= 6) {
    hamGreylineStatusEl.textContent = 'AKTYWNA SZARA LINIA (DX!)';
  } else if (solarPos.altitudeDeg > 6) {
    hamGreylineStatusEl.textContent = 'Dzień (pasma wyższe 20m–10m)';
  } else {
    hamGreylineStatusEl.textContent = 'Noc (pasma dolne 80m–40m)';
  }

  // DX Target azymut + trasa na mapie KF + analiza propagacji
  const pool = activeCities.length ? activeCities : FEATURED_CITIES;
  const dxFromList = pool.find((c) => (c.id || c.name) === selectedDxId) || pool[0];
  const dx = customDxTarget || dxFromList;

  hamGridClearBtn.hidden = !customDxTarget;
  hamSpaceWeatherEl.textContent = spaceWeatherText;

  if (dx) {
    const zCoord = IANA_ZONES.find((z) => z[0] === dx.timeZone);
    const dxLat = typeof dx.lat === 'number' && dx.lat !== 0 ? dx.lat : (zCoord?.[2] ?? 0);
    const dxLon = typeof dx.lon === 'number' && dx.lon !== 0 ? dx.lon : (zCoord?.[3] ?? 0);
    const path = getBearingAndDistance(lat, lon, dxLat, dxLon);

    hamSpDegEl.textContent = `${path.shortPathDeg}°`;
    hamLpDegEl.textContent = `${path.longPathDeg}°`;
    hamDxKmEl.textContent = `${path.distanceKm.toLocaleString('pl-PL')} km`;
    hamDxTimeEl.textContent = dx.timeZone ? formatTime(now, dx.timeZone) : formatLatLon(dxLat, dxLon);
    hamBearingNeedleEl.style.transform = `rotate(${path.shortPathDeg}deg)`;

    mapDxPinEl.setAttribute('cx', (dxLon + 180).toFixed(2));
    mapDxPinEl.setAttribute('cy', (90 - dxLat).toFixed(2));
    mapDxPathEl.setAttribute('d', buildGreatCirclePathD(lat, lon, dxLat, dxLon));

    // Propagacja trasy (Option 1)
    const prop = analyzeHfPath(now, lat, lon, dxLat, dxLon);
    hamPathConditionEl.textContent = prop.pathCondition;
    hamPathSunlightEl.textContent = `${prop.daySharePct}% trasy w słońcu`;
    hamBandsHintEl.textContent = prop.bandsHint;
    if (prop.nextGreyline) {
      const diffMin = Math.max(1, Math.round((prop.nextGreyline.at.getTime() - now.getTime()) / 60000));
      const hh = Math.floor(diffMin / 60);
      const mm = diffMin % 60;
      const inText = hh > 0 ? `za ${hh}h ${mm}m` : `za ${mm}m`;
      hamNextGreylineEl.textContent = `${prop.nextGreyline.label} (${inText})`;
    } else {
      hamNextGreylineEl.textContent = '--';
    }
  }

  // Pełnopasmowa siatka NCDXF / IARU u dołu
  const ncdxf = getNcdxfActiveBeacon(now);
  hamBeaconCountdownEl.textContent = `Slot #${ncdxf.slotIndex + 1}/18 · zmiana za ${ncdxf.secondsLeftInSlot} s`;

  const beaconFrag = document.createDocumentFragment();
  ncdxf.bandMap.forEach((entry, idx) => {
    const cell = document.createElement('div');
    cell.className = `beacon-cell${idx === 0 ? ' primary-band' : ''}`;

    const bandEl = document.createElement('span');
    bandEl.className = 'beacon-band';
    bandEl.textContent = entry.band;

    const callEl = document.createElement('strong');
    callEl.className = 'beacon-call';
    callEl.textContent = entry.beacon.call;

    const qthEl = document.createElement('span');
    qthEl.className = 'beacon-qth';
    qthEl.textContent = `${entry.beacon.qth} (${entry.beacon.grid})`;

    cell.append(bandEl, callEl, qthEl);
    beaconFrag.appendChild(cell);
  });
  hamBeaconGridEl.replaceChildren(beaconFrag);
}

function buildGreatCirclePathD(lat1, lon1, lat2, lon2) {
  const DEG = Math.PI / 180;
  const RAD = 180 / Math.PI;
  const p1 = lat1 * DEG;
  const l1 = lon1 * DEG;
  const p2 = lat2 * DEG;
  const l2 = lon2 * DEG;

  const v1 = [Math.cos(p1) * Math.cos(l1), Math.cos(p1) * Math.sin(l1), Math.sin(p1)];
  const v2 = [Math.cos(p2) * Math.cos(l2), Math.cos(p2) * Math.sin(l2), Math.sin(p2)];
  const dot = Math.max(-1, Math.min(1, v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]));
  const omega = Math.acos(dot);
  if (omega < 1e-4) return '';

  const steps = 40;
  const sinOmega = Math.sin(omega);
  let d = '';
  let prevX = null;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = Math.sin((1 - t) * omega) / sinOmega;
    const b = Math.sin(t * omega) / sinOmega;
    const x = a * v1[0] + b * v2[0];
    const y = a * v1[1] + b * v2[1];
    const z = a * v1[2] + b * v2[2];

    const lat = Math.atan2(z, Math.hypot(x, y)) * RAD;
    const lon = Math.atan2(y, x) * RAD;
    const svgX = lon + 180;
    const svgY = 90 - lat;

    const cmd = prevX === null || Math.abs(svgX - prevX) > 180 ? 'M' : 'L';
    d += `${cmd} ${svgX.toFixed(1)} ${svgY.toFixed(1)} `;
    prevX = svgX;
  }
  return d.trim();
}

// Wędkarz i Pływy
function populateTideStations() {
  const options = TIDE_STATIONS.map((s) => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `${s.name} — ${s.sea}`;
    return opt;
  });
  tideStationSelectEl.replaceChildren(...options);
  tideStationSelectEl.value = selectedTideStationId;
}

function updateAnglerPanel(now) {
  const { lat, lon, name, timeZone } = observationPoint;
  anglerLocationMetaEl.textContent = `${name} (${timeZone})`;

  const solunar = getSolunarData(now, lat, lon, timeZone);
  const ratingLabels = ['', 'Słaby (1/4)', 'Umiarkowany (2/4)', 'Dobry (3/4)', 'Szczytowy (4/4)'];
  solunarRatingLabelEl.textContent = `${ratingLabels[solunar.rating]} · syzygia ${solunar.syzygyPercent}%`;

  Array.from(solunarRatingBarsEl.children).forEach((bar, i) => {
    bar.classList.toggle('filled', i < solunar.rating);
  });

  const winFrag = document.createDocumentFragment();
  for (const w of solunar.periods) {
    const row = document.createElement('div');
    row.className = 'solunar-row';
    row.dataset.kind = w.type;
    row.dataset.active = String(w.active);

    const left = document.createElement('div');
    const tag = document.createElement('span');
    tag.className = 'solunar-type';
    tag.textContent = w.type === 'major' ? 'MAJOR' : 'MINOR';
    const desc = document.createElement('span');
    desc.textContent = w.label;
    left.append(tag, desc);

    const right = document.createElement('strong');
    right.className = 'mono-strong';
    right.textContent = `${formatTime(w.start, timeZone, false)}–${formatTime(w.end, timeZone, false)}`;

    row.append(left, right);
    winFrag.appendChild(row);
  }
  solunarWindowsListEl.replaceChildren(winFrag);

  anglerDawnSunriseEl.textContent = `${formatShortTimeOrDash(solunar.solar.civilDawn, timeZone)} / ${formatShortTimeOrDash(solunar.solar.sunrise, timeZone)}`;
  anglerSunsetDuskEl.textContent = `${formatShortTimeOrDash(solunar.solar.sunset, timeZone)} / ${formatShortTimeOrDash(solunar.solar.civilDusk, timeZone)}`;

  // Pływy
  const station = TIDE_STATIONS.find((s) => s.id === selectedTideStationId) || TIDE_STATIONS[0];
  const stationTz = station.isAuto ? timeZone : (station.timeZone || timeZone);
  const tide = getTideSeries(now, stationTz, station);

  tideSpringTypeEl.textContent = tide.springType;
  tideCurrentLevelEl.textContent = `${tide.currentMeters.toFixed(2)} m (${tide.currentPercent}%)`;
  tideTrendEl.textContent = tide.rising ? 'Przypływ (rośnie ↑)' : 'Odpływ (opada ↓)';

  // Rysowanie krzywej SVG (viewBox 360 x 120, y = 10..102)
  const toX = (minute) => (minute / 1440) * 360;
  const toY = (meters) => 102 - (meters / tide.maxScaleMeters) * 88;

  const linePoints = tide.samples.map((s, idx) => {
    const x = toX(s.minute).toFixed(1);
    const y = toY(s.meters).toFixed(1);
    return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
  });
  const lineD = linePoints.join(' ');
  const areaD = `${lineD} L 360 105 L 0 105 Z`;

  tideLinePathEl.setAttribute('d', lineD);
  tideAreaPathEl.setAttribute('d', areaD);

  const nowX = toX(tide.currentMinute).toFixed(1);
  const nowY = toY(tide.currentMeters).toFixed(1);
  tideNowLineEl.setAttribute('x1', nowX);
  tideNowLineEl.setAttribute('x2', nowX);
  tideNowDotEl.setAttribute('cx', nowX);
  tideNowDotEl.setAttribute('cy', nowY);

  const extremaFrag = document.createDocumentFragment();
  const events = [
    ...tide.highs.map((h) => ({ kind: 'Przypływ', ...h })),
    ...tide.lows.map((l) => ({ kind: 'Odpływ', ...l })),
  ].toSorted((a, b) => a.ms - b.ms);

  for (const ev of events) {
    const pill = document.createElement('span');
    pill.className = 'tide-pill';
    pill.textContent = `${ev.kind}: ${formatTime(new Date(ev.ms), stationTz, false)} (${ev.meters.toFixed(2)} m)`;
    extremaFrag.appendChild(pill);
  }
  tideExtremaEl.replaceChildren(extremaFrag);
}

// Księżyc i Słońce
function updateAstroPanel(now) {
  const { lat, lon, name, timeZone } = observationPoint;
  const moon = getMoonPhaseData(now);
  const lunarEvents = getLunarDailyEvents(now, lat, lon, timeZone);
  const solarEvents = getSolarEventsUTC(now, lat, lon);
  const solarGlobals = getSolarGlobals(now);

  moonAgeMetaEl.textContent = `Wiek: ${moon.ageDays.toFixed(1)} d`;
  moonLitPathEl.setAttribute('d', getMoonLitSvgPath(moon.phase));
  moonPhaseNameEl.textContent = moon.name;
  moonIllumTextEl.textContent = `Oświetlenie: ${moon.illuminationPercent}% (${moon.waxing ? 'przybywa' : 'ubywa'})`;
  moonCycleProgressEl.value = Math.round(moon.phase * 100);

  moonRiseSetEl.textContent = `${formatShortTimeOrDash(lunarEvents.moonrise, timeZone)} / ${formatShortTimeOrDash(lunarEvents.moonset, timeZone)}`;
  moonTransitEl.textContent = formatShortTimeOrDash(lunarEvents.upperTransit, timeZone);

  const dateFmt = new Intl.DateTimeFormat('pl-PL', {
    timeZone,
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
  moonNextFullEl.textContent = dateFmt.format(moon.nextFullMoon);
  moonNextNewEl.textContent = dateFmt.format(moon.nextNewMoon);

  astroQthLabelEl.textContent = name;
  astroCivilDawnEl.textContent = formatShortTimeOrDash(solarEvents.civilDawn, timeZone);
  astroSunriseEl.textContent = formatShortTimeOrDash(solarEvents.sunrise, timeZone);
  astroSolarNoonEl.textContent = formatShortTimeOrDash(solarEvents.solarNoon, timeZone);
  astroSunsetEl.textContent = formatShortTimeOrDash(solarEvents.sunset, timeZone);
  astroCivilDuskEl.textContent = formatShortTimeOrDash(solarEvents.civilDusk, timeZone);

  const dlHours = Math.floor(solarEvents.dayLengthMin / 60);
  const dlMins = solarEvents.dayLengthMin % 60;
  astroDayLengthEl.textContent = `${dlHours}h ${String(dlMins).padStart(2, '0')}m · ${solarGlobals.declinationDeg.toFixed(1)}°`;

  // 8-dniowa prognoza faz Księżyca
  const stripFrag = document.createDocumentFragment();
  const shortDate = new Intl.DateTimeFormat('pl-PL', { timeZone, day: 'numeric', month: 'numeric' });
  for (let i = 0; i < 8; i++) {
    const d = new Date(now.getTime() + i * 86400000);
    const m = getMoonPhaseData(d);

    const cell = document.createElement('div');
    cell.className = 'lunar-day-cell';

    const dayLabel = document.createElement('span');
    dayLabel.textContent = i === 0 ? 'Dziś' : shortDate.format(d);

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('class', 'lunar-mini-svg');
    svg.setAttribute('aria-hidden', 'true');

    const bg = document.createElementNS(SVG_NS, 'circle');
    bg.setAttribute('cx', '50');
    bg.setAttribute('cy', '50');
    bg.setAttribute('r', '42');
    bg.setAttribute('class', 'moon-dark-limb');

    const lit = document.createElementNS(SVG_NS, 'path');
    lit.setAttribute('d', getMoonLitSvgPath(m.phase));
    lit.setAttribute('class', 'moon-lit-limb');

    const ring = document.createElementNS(SVG_NS, 'circle');
    ring.setAttribute('cx', '50');
    ring.setAttribute('cy', '50');
    ring.setAttribute('r', '42');
    ring.setAttribute('class', 'moon-outline');

    svg.append(bg, lit, ring);

    const pct = document.createElement('strong');
    pct.textContent = `${m.illuminationPercent}%`;

    cell.append(dayLabel, svg, pct);
    stripFrag.appendChild(cell);
  }
  lunarStripEl.replaceChildren(stripFrag);
}

// Główna pętla aktualizacji wszystkich widoków
function syncSliderCSS(totalMinutes) {
  timeSlider.style.setProperty('--attr-min', timeSlider.min || '0');
  timeSlider.style.setProperty('--attr-max', timeSlider.max || '1439');
  timeSlider.style.setProperty('--control-value', String(totalMinutes));
}

function updateMasterClock(now) {
  const utcHours = now.getUTCHours();
  const utcMinutes = now.getUTCMinutes();
  const utcSeconds = now.getUTCSeconds();

  const totalDaySeconds = utcHours * 3600 + utcMinutes * 60 + utcSeconds;
  const dayPercent = ((totalDaySeconds / 86400) * 100).toFixed(1);
  utcDayPercentEl.textContent = `${dayPercent}%`;
  utcProgressEl.value = totalDaySeconds;
  utcDoyEl.textContent = `DOY ${String(getDayOfYearUTC(now)).padStart(3, '0')}`;

  if (!isScrubbing) {
    const totalMinutes = utcHours * 60 + utcMinutes;
    timeSlider.value = totalMinutes;
    syncSliderCSS(totalMinutes);
    datePickerEl.value = now.toISOString().slice(0, 10);
  }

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
}

function updateWorldMapTerminator(now) {
  mapNightTerminatorEl.setAttribute('points', getNightTerminatorPolygon(now));
  const { subsolarLat, subsolarLon } = getSolarGlobals(now);
  mapSubsolarEl.setAttribute('cx', (subsolarLon + 180).toFixed(2));
  mapSubsolarEl.setAttribute('cy', (90 - subsolarLat).toFixed(2));
}

function updateAllViews() {
  const now = getCurrentActiveDate();
  updateMasterClock(now);
  updateWorldMapTerminator(now);
  updatePickedLocationPanel();
  renderClocksGrid(now);
  updateHamRadioPanel(now);
  updateAnglerPanel(now);
  updateAstroPanel(now);
}

function applySimulationFromInputs() {
  isScrubbing = true;
  liveIndicatorEl.dataset.mode = 'simulation';
  liveIndicatorTextEl.textContent = 'SYMULACJA';
  resetScrubberBtn.hidden = false;

  const totalMinutes = parseInt(timeSlider.value, 10) || 0;
  syncSliderCSS(totalMinutes);

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  const dateVal = datePickerEl.value;
  let year;
  let month;
  let day;
  if (dateVal && /^\d{4}-\d{2}-\d{2}$/.test(dateVal)) {
    const [y, m, d] = dateVal.split('-').map(Number);
    year = y;
    month = m - 1;
    day = d;
  } else {
    const ref = new Date();
    year = ref.getUTCFullYear();
    month = ref.getUTCMonth();
    day = ref.getUTCDate();
  }

  simulatedDate = new Date(Date.UTC(year, month, day, hours, minutes, 0));
  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const timeText = `${simulatedDate.toISOString().slice(0, 10)} ${hh}:${mm} UTC`;
  scrubberValueLabel.textContent = timeText;
  timeSlider.setAttribute('aria-valuetext', timeText);

  updateAllViews();
}

function setupEventListeners() {
  // Format 24H / 12H
  formatToggleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      is24HourFormat = btn.dataset.format === '24h';
      updateFormatButtons();
      saveFormat();
      updateAllViews();
    });
  });

  // Motyw
  themeToggleBtn.addEventListener('click', toggleColorScheme);
  window.addEventListener('storage', (e) => {
    if (e.key === 'color-scheme') {
      colorSchemeMeta.content = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'light dark';
    }
  });

  // Symulator czasu i daty
  timeSlider.addEventListener('input', applySimulationFromInputs);
  datePickerEl.addEventListener('change', applySimulationFromInputs);

  resetScrubberBtn.addEventListener('click', () => {
    isScrubbing = false;
    simulatedDate = null;
    liveIndicatorEl.dataset.mode = 'live';
    liveIndicatorTextEl.textContent = 'SYGNAŁ LIVE';
    resetScrubberBtn.hidden = true;
    scrubberValueLabel.textContent = 'Czas bieżący';
    timeSlider.setAttribute('aria-valuetext', 'Czas bieżący');
    updateAllViews();
  });

  // Wyszukiwarka miejscowości
  searchFormEl.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.isComposing) return;
    const firstBtn = searchResultsEl.querySelector('.search-result-pick');
    if (firstBtn) firstBtn.click();
  });

  locationSearchInput.addEventListener('input', handleSearchInput);
  locationSearchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.isComposing) e.preventDefault();
  });

  // Moje GPS (Geolocation API)
  geoLocateBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
      showToast('Twoja przeglądarka nie obsługuje geolokalizacji.', 'warning');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const zone = findNearestIanaZone(latitude, longitude);
        const userLoc = {
          name: 'Moja pozycja',
          country: zone.country,
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || zone.timeZone,
          lat: Number(latitude.toFixed(2)),
          lon: Number(longitude.toFixed(2)),
        };
        setPickedLocation(userLoc);
        setObservationPoint(userLoc);
      },
      () => {
        showToast('Brak zgody lub nie udało się pobrać pozycji GPS.', 'warning');
      },
      { timeout: 6000 }
    );
  });

  // Interakcja z mapą świata
  worldMapSvg.addEventListener('pointermove', (e) => {
    const { lat, lon } = getLatLonFromMapEvent(e);
    const nearest = findNearestIanaZone(lat, lon);
    mapHoverReadoutEl.textContent = `${formatLatLon(lat, lon)} · ${nearest.timeZone}`;
  });

  worldMapSvg.addEventListener('pointerleave', () => {
    mapHoverReadoutEl.textContent = 'Najedź kursorem na mapę';
  });

  worldMapSvg.addEventListener('click', (e) => {
    if (e.target.classList?.contains('city-pin')) return;
    const { lat, lon } = getLatLonFromMapEvent(e);
    const nearest = findNearestIanaZone(lat, lon);
    setPickedLocation(nearest);
    showToast(`Wybrano punkt na mapie: ${nearest.name} (${nearest.timeZone})`);
  });

  // Przyciski wybranego punktu (Strefy i Mapa KF) i sortowania
  pickedAddClockBtn.addEventListener('click', () => addCityToGrid(pickedLocation));
  pickedSetQthBtn.addEventListener('click', () => setObservationPoint(pickedLocation));
  pickedSortNearestBtn.addEventListener('click', () => sortCitiesByDistance(true));
  sortOriginSelectEl.addEventListener('change', () => {
    sortOriginKey = sortOriginSelectEl.value || '__picked__';
    renderClocksGrid(getCurrentActiveDate());
  });
  sortByDistanceBtn.addEventListener('click', () => sortCitiesByDistance(false));
  kfAddClockBtn.addEventListener('click', () => addCityToGrid(pickedLocation));
  kfSetQthBtn.addEventListener('click', () => setObservationPoint(pickedLocation));

  // Szybka lista wyboru miast
  quickCitySelectEl.addEventListener('change', () => {
    const idx = parseInt(quickCitySelectEl.value, 10);
    const city = quickCitySelectEl._sortedCities?.[idx];
    if (city) setPickedLocation(city);
  });

  quickAddBtn.addEventListener('click', () => {
    const idx = parseInt(quickCitySelectEl.value, 10);
    const city = quickCitySelectEl._sortedCities?.[idx];
    if (!city) {
      showToast('Wybierz miasto z listy obok przed kliknięciem.', 'warning');
      quickCitySelectEl.focus();
      return;
    }
    setPickedLocation(city);
    addCityToGrid(city);
    quickCitySelectEl.selectedIndex = 0;
  });

  // Selektory DX, szybki lokator/prefiks oraz stacje pływowe
  hamDxSelectEl.addEventListener('change', () => {
    if (hamDxSelectEl.value === '__custom__') return;
    customDxTarget = null;
    hamGridInputEl.value = '';
    selectedDxId = hamDxSelectEl.value;
    populateDxSelector();
    updateHamRadioPanel(getCurrentActiveDate());
  });

  const applyGridOrPrefix = (rawInput, announce = true) => {
    const raw = rawInput.trim().toUpperCase();
    if (!raw) return false;

    const parsedGrid = fromMaidenheadLocator(raw);
    if (parsedGrid) {
      const zone = findNearestIanaZone(parsedGrid.lat, parsedGrid.lon);
      customDxTarget = {
        name: `Lokator ${parsedGrid.grid}`,
        lat: parsedGrid.lat,
        lon: parsedGrid.lon,
        timeZone: zone.timeZone,
      };
      populateDxSelector();
      updateHamRadioPanel(getCurrentActiveDate());
      if (announce) showToast(`Namierzono lokator ${parsedGrid.grid} (${zone.timeZone})`, 'success');
      return true;
    }

    const keys = Object.keys(HAM_PREFIXES).toSorted((a, b) => b.length - a.length);
    const matchedKey = keys.find((k) => raw === k || (raw.length >= 2 && raw.startsWith(k) && /^[0-9A-Z]+$/.test(raw)));
    if (matchedKey) {
      customDxTarget = { ...HAM_PREFIXES[matchedKey] };
      populateDxSelector();
      updateHamRadioPanel(getCurrentActiveDate());
      if (announce) showToast(`Namierzono prefiks ${matchedKey}: ${customDxTarget.name}`, 'success');
      return true;
    }

    const lower = rawInput.trim().toLowerCase();
    if (lower.length >= 3) {
      const cityMatch = FEATURED_CITIES.find((c) => c.name.toLowerCase().startsWith(lower));
      if (cityMatch) {
        customDxTarget = { ...cityMatch };
        populateDxSelector();
        updateHamRadioPanel(getCurrentActiveDate());
        if (announce) showToast(`Namierzono cel DX: ${cityMatch.name}`, 'success');
        return true;
      }
    }

    return false;
  };

  hamGridInputEl.addEventListener('input', () => {
    const val = hamGridInputEl.value.trim();
    if (/^[A-Za-z]{2}[0-9]{2}([A-Za-z]{2})?$/.test(val)) {
      applyGridOrPrefix(val, false);
    }
  });

  hamLocatorFormEl.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.isComposing) return;
    if (!applyGridOrPrefix(hamGridInputEl.value, true)) {
      showToast('Podaj lokator (np. FN30as, JN48), prefiks (np. JA, VK, DL) lub miasto.', 'warning');
    }
  });

  hamGridClearBtn.addEventListener('click', () => {
    customDxTarget = null;
    hamGridInputEl.value = '';
    populateDxSelector();
    updateHamRadioPanel(getCurrentActiveDate());
  });

  tideStationSelectEl.addEventListener('change', () => {
    selectedTideStationId = tideStationSelectEl.value;
    updateAnglerPanel(getCurrentActiveDate());
  });

  // Invoker Commands (--copy i show-modal fallback)
  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    resetDefaultBtn.addEventListener('click', () => resetDialog.showModal());
  }

  if ('CommandEvent' in window) {
    document.addEventListener('command', (event) => {
      if (event.command === '--copy') copyElementText(event.source, event.target);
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

  resetDialog.addEventListener('cancel', (event) => {
    if (!supportsTopLayerExit()) {
      event.preventDefault();
      closeTopLayer(resetDialog);
    }
  });

  resetDialog.addEventListener('close', () => {
    const action = resetDialog.returnValue;
    resetDialog.returnValue = '';
    if (action === 'confirm') applyResetToDefaults();
  });

  emptyResetBtn.addEventListener('click', applyResetToDefaults);
}

function pluralizeCities(count) {
  if (count === 1) return 'strefa';
  if (count >= 2 && count <= 4) return 'strefy';
  return 'stref';
}

async function fetchSpaceWeather() {
  try {
    const [kRes, fRes] = await Promise.all([
      fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json', { signal: AbortSignal.timeout(3500) }),
      fetch('https://services.swpc.noaa.gov/json/f107_cm_flux.json', { signal: AbortSignal.timeout(3500) }),
    ]);
    let kp = '--';
    let sfi = '--';
    if (kRes.ok) {
      const kData = await kRes.json();
      if (Array.isArray(kData) && kData.length > 0) {
        const last = kData.at(-1);
        const rawKp = typeof last === 'object' && last !== null && 'Kp' in last ? last.Kp : last?.[1];
        const numKp = Number(rawKp);
        if (Number.isFinite(numKp)) kp = numKp.toFixed(1);
      }
    }
    if (fRes.ok) {
      const fData = await fRes.json();
      if (Array.isArray(fData) && fData.length > 0) {
        const numSfi = Number(fData[0]?.flux);
        if (Number.isFinite(numSfi)) sfi = Math.round(numSfi);
      }
    }
    spaceWeatherText = `SFI ${sfi} · Kp ${kp}`;
    updateHamRadioPanel(getCurrentActiveDate());
  } catch {
    spaceWeatherText = 'SFI/Kp: tryb offline';
    hamSpaceWeatherEl.textContent = spaceWeatherText;
  }
}

function init() {
  loadSettings();
  buildWorldMapBase();
  populateQuickCitySelect();
  populateDxSelector();
  populateSortOriginSelect();
  populateTideStations();
  updateQthDisplays();
  setupTabs();
  setupClocksDragAndDrop();
  setupEventListeners();
  updateAllViews();
  fetchSpaceWeather();
  setInterval(updateAllViews, 1000);
}

init();
