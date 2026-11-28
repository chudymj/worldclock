// Silnik obliczeń astronomicznych, pływowych i krótkofalarskich (czysty JS, bez zależności)

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;
const EARTH_RADIUS_KM = 6371;
const SYNODIC_MONTH = 29.530588853;
// Znany nów referencyjny: 2000-01-06 18:14 UTC (JD 2451550.1)
const KNOWN_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14, 0);

// Międzynarodowa sieć radiolatarni NCDXF / IARU (18 stacji × 10 s = cykl 3-minutowy)
export const NCDXF_BEACONS = [
  { call: '4U1UN', qth: 'New York, USA', grid: 'FN30as', lat: 40.75, lon: -73.97 },
  { call: 'XJ/VE8AT', qth: 'Eureka, Kanada', grid: 'EQ79ax', lat: 79.98, lon: -85.93 },
  { call: 'W6WX', qth: 'Mt. Umunhum, USA', grid: 'CM97bd', lat: 37.16, lon: -121.90 },
  { call: 'KH6RS', qth: 'Maui, Hawaje', grid: 'BL10ts', lat: 20.75, lon: -156.45 },
  { call: 'ZL6B', qth: 'Masterton, Nowa Zelandia', grid: 'RE78tw', lat: -40.95, lon: 175.65 },
  { call: 'VK6RBP', qth: 'Rolystone, Australia', grid: 'OF87av', lat: -32.12, lon: 116.07 },
  { call: 'JA2IGY', qth: 'Mt. Asama, Japonia', grid: 'PM84jk', lat: 34.46, lon: 136.79 },
  { call: 'RR9O', qth: 'Nowosybirsk, Rosja', grid: 'NO14kx', lat: 55.02, lon: 82.92 },
  { call: 'VR2B', qth: 'Hongkong', grid: 'OL72bg', lat: 22.28, lon: 114.15 },
  { call: '4S7B', qth: 'Kolombo, Sri Lanka', grid: 'MJ96wv', lat: 6.90, lon: 79.86 },
  { call: 'ZS6DN', qth: 'Johannesburg, RPA', grid: 'KG44dc', lat: -26.15, lon: 28.25 },
  { call: '5Z4B', qth: 'Kariobangi, Kenia', grid: 'KI88jr', lat: -1.25, lon: 36.88 },
  { call: '4X6TU', qth: 'Tel Awiw, Izrael', grid: 'KM72jb', lat: 32.11, lon: 34.80 },
  { call: 'OH2B', qth: 'Espoo, Finlandia', grid: 'KP20ef', lat: 60.20, lon: 24.65 },
  { call: 'CS3B', qth: 'Madera, Portugalia', grid: 'IM12or', lat: 32.65, lon: -16.90 },
  { call: 'LU4AA', qth: 'Buenos Aires, Argentyna', grid: 'GF05tj', lat: -34.60, lon: -58.38 },
  { call: 'OA4B', qth: 'Lima, Peru', grid: 'FH17mw', lat: -12.05, lon: -77.03 },
  { call: 'YV5B', qth: 'Caracas, Wenezuela', grid: 'FK60nl', lat: 10.50, lon: -66.90 },
];

export function toJulianDate(date) {
  return date.getTime() / 86400000 + 2440587.5;
}

export function getDayOfYearUTC(date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  return Math.floor((Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - start) / 86400000) + 1;
}

/**
 * Pozycja Słońca (deklinacja, równanie czasu, punkt pod-słoneczny).
 */
export function getSolarGlobals(date) {
  const jd = toJulianDate(date);
  const n = jd - 2451545.0; // dni od J2000.0
  const L = ((280.460 + 0.9856474 * n) % 360 + 360) % 360;
  const g = (((357.528 + 0.9856003 * n) % 360 + 360) % 360) * DEG;
  const lambda = (L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * DEG;
  const epsilon = (23.439 - 0.0000004 * n) * DEG;

  const decl = Math.asin(Math.sin(epsilon) * Math.sin(lambda));
  const ra = Math.atan2(Math.cos(epsilon) * Math.sin(lambda), Math.cos(lambda));
  let raDeg = ra * RAD;
  if (raDeg < 0) raDeg += 360;

  // Równanie czasu w minutach
  let eqDiff = L - raDeg;
  if (eqDiff > 180) eqDiff -= 360;
  if (eqDiff < -180) eqDiff += 360;
  const eqTimeMin = eqDiff * 4;

  const utcHours =
    date.getUTCHours() +
    date.getUTCMinutes() / 60 +
    date.getUTCSeconds() / 3600;

  // Długość geograficzna punktu podsłonecznego (-180..180)
  let subsolarLon = (12 - utcHours) * 15 - eqTimeMin / 4;
  subsolarLon = ((subsolarLon + 540) % 360) - 180;

  return {
    declinationRad: decl,
    declinationDeg: decl * RAD,
    eqTimeMin,
    subsolarLat: decl * RAD,
    subsolarLon,
  };
}

/**
 * Generuje punkty poligonu cienia nocnego na mapie equirectangular 360x180 (x=lon+180, y=90-lat).
 */
export function getNightTerminatorPolygon(date) {
  const { declinationRad, subsolarLon } = getSolarGlobals(date);
  const tanDecl = Math.tan(declinationRad);
  const safeTan = Math.abs(tanDecl) < 1e-4 ? (tanDecl >= 0 ? 1e-4 : -1e-4) : tanDecl;

  const points = [];
  for (let lon = -180; lon <= 180; lon += 3) {
    const ha = (lon - subsolarLon) * DEG;
    const lat = Math.atan(-Math.cos(ha) / safeTan) * RAD;
    const x = lon + 180;
    const y = 90 - lat;
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  // Zamknięcie wielokąta po stronie nocy (biegun zimowy w danym momencie)
  const nightPoleY = declinationRad >= 0 ? 180 : 0;
  points.push(`360,${nightPoleY}`, `0,${nightPoleY}`);
  return points.join(' ');
}

/**
 * Elewacja i azymut Słońca dla punktu (lat, lon) w danym momencie.
 */
export function getSolarPositionAt(date, lat, lon) {
  const { declinationRad, eqTimeMin } = getSolarGlobals(date);
  const utcMin = date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;
  const trueSolarMin = ((utcMin + eqTimeMin + 4 * lon) % 1440 + 1440) % 1440;
  const hourAngleDeg = trueSolarMin / 4 - 180;
  const ha = hourAngleDeg * DEG;
  const latRad = lat * DEG;

  const sinAlt =
    Math.sin(latRad) * Math.sin(declinationRad) +
    Math.cos(latRad) * Math.cos(declinationRad) * Math.cos(ha);
  const altitudeDeg = Math.asin(Math.max(-1, Math.min(1, sinAlt))) * RAD;

  const cosAz =
    (Math.sin(declinationRad) - Math.sin(latRad) * sinAlt) /
    (Math.cos(latRad) * Math.cos(altitudeDeg * DEG) || 1e-6);
  let azimuthDeg = Math.acos(Math.max(-1, Math.min(1, cosAz))) * RAD;
  if (Math.sin(ha) > 0) azimuthDeg = 360 - azimuthDeg;

  return { altitudeDeg, azimuthDeg, hourAngleDeg };
}

/**
 * Wschód, zachód, południe słoneczne i długość dnia (w minutach UTC dla danej daty).
 */
export function getSolarEventsUTC(date, lat, lon) {
  const { declinationRad, eqTimeMin } = getSolarGlobals(date);
  const latRad = lat * DEG;
  const solarNoonMin = 720 - 4 * lon - eqTimeMin;

  const calcHourAngleForZenith = (zenithDeg) => {
    const cosH =
      (Math.cos(zenithDeg * DEG) - Math.sin(latRad) * Math.sin(declinationRad)) /
      (Math.cos(latRad) * Math.cos(declinationRad) || 1e-6);
    if (cosH > 1) return null; // noc polarna
    if (cosH < -1) return 180; // dzień polarny
    return Math.acos(cosH) * RAD;
  };

  const haSunrise = calcHourAngleForZenith(90.833);
  const haCivil = calcHourAngleForZenith(96);

  const dayStartUTC = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const minToDate = (mins) => (mins === null ? null : new Date(dayStartUTC + mins * 60000));

  let sunriseMin = null;
  let sunsetMin = null;
  let dayLengthMin = 0;

  if (haSunrise === 180) {
    dayLengthMin = 1440;
  } else if (haSunrise !== null) {
    sunriseMin = solarNoonMin - 4 * haSunrise;
    sunsetMin = solarNoonMin + 4 * haSunrise;
    dayLengthMin = 8 * haSunrise;
  }

  const dawnMin = haCivil !== null && haCivil !== 180 ? solarNoonMin - 4 * haCivil : null;
  const duskMin = haCivil !== null && haCivil !== 180 ? solarNoonMin + 4 * haCivil : null;

  return {
    solarNoon: minToDate(solarNoonMin),
    sunrise: minToDate(sunriseMin),
    sunset: minToDate(sunsetMin),
    civilDawn: minToDate(dawnMin),
    civilDusk: minToDate(duskMin),
    dayLengthMin: Math.round(dayLengthMin),
    polarDay: haSunrise === 180,
    polarNight: haSunrise === null,
  };
}

/**
 * Obliczenia fazy i wieku Księżyca oraz najbliższych syzygii.
 */
export function getMoonPhaseData(date) {
  const diffDays = (date.getTime() - KNOWN_NEW_MOON_MS) / 86400000;
  const cycles = diffDays / SYNODIC_MONTH;
  const phase = ((cycles % 1) + 1) % 1; // 0 = nów, 0.5 = pełnia
  const ageDays = phase * SYNODIC_MONTH;
  const illumination = (1 - Math.cos(2 * Math.PI * phase)) / 2;

  let name = 'Nów';
  if (phase < 0.03 || phase >= 0.97) name = 'Nów';
  else if (phase < 0.22) name = 'Sierp przybywający';
  else if (phase < 0.28) name = 'Pierwsza kwadra';
  else if (phase < 0.47) name = 'Księżyc garbaty przybywający';
  else if (phase < 0.53) name = 'Pełnia';
  else if (phase < 0.72) name = 'Księżyc garbaty ubywający';
  else if (phase < 0.78) name = 'Ostatnia kwadra';
  else name = 'Sierp ubywający';

  const daysToNew = ((1 - phase) % 1 || 1) * SYNODIC_MONTH;
  const daysToFull = (((0.5 - phase) % 1 + 1) % 1 || 1) * SYNODIC_MONTH;

  const nextNewMoon = new Date(date.getTime() + daysToNew * 86400000);
  const nextFullMoon = new Date(date.getTime() + daysToFull * 86400000);

  return {
    phase,
    phaseAngleDeg: phase * 360,
    ageDays,
    illumination,
    illuminationPercent: Math.round(illumination * 100),
    name,
    waxing: phase < 0.5,
    nextNewMoon,
    nextFullMoon,
  };
}

/**
 * Przybliżona wysokość i tranzyt Księżyca (do pływów i okresów solunarnych).
 */
export function getLunarPosition(date, lat, lon) {
  const jd = toJulianDate(date);
  const d = jd - 2451543.5;

  // Elementy orbitalne Księżyca (przybliżenie średnie o dokładności ~1-2°)
  const N = (125.1228 - 0.0529538083 * d) * DEG;
  const i = 5.1454 * DEG;
  const w = (318.0634 + 0.1643573223 * d) * DEG;
  const M = (((115.3654 + 13.0649929509 * d) % 360 + 360) % 360) * DEG;

  const E = M + 0.0549 * Math.sin(M) * (1 + 0.0549 * Math.cos(M));
  const xv = Math.cos(E) - 0.0549;
  const yv = Math.sqrt(1 - 0.0549 * 0.0549) * Math.sin(E);
  const v = Math.atan2(yv, xv);
  const r = Math.hypot(xv, yv);

  const xh = r * (Math.cos(N) * Math.cos(v + w) - Math.sin(N) * Math.sin(v + w) * Math.cos(i));
  const yh = r * (Math.sin(N) * Math.cos(v + w) + Math.cos(N) * Math.sin(v + w) * Math.cos(i));
  const zh = r * (Math.sin(v + w) * Math.sin(i));

  const eclLon = Math.atan2(yh, xh);
  const eclLat = Math.atan2(zh, Math.hypot(xh, yh));

  const eps = 23.4393 * DEG;
  const xe = Math.cos(eclLon) * Math.cos(eclLat);
  const ye = Math.sin(eclLon) * Math.cos(eclLat);
  const ze = Math.sin(eclLat);

  const xeq = xe;
  const yeq = ye * Math.cos(eps) - ze * Math.sin(eps);
  const zeq = ye * Math.sin(eps) + ze * Math.cos(eps);

  const ra = Math.atan2(yeq, xeq);
  const decl = Math.atan2(zeq, Math.hypot(xeq, yeq));

  // Czas gwiazdowy Greenwich (GMST)
  const gmstDeg = (280.46061837 + 360.98564736629 * (jd - 2451545.0)) % 360;
  const lst = (((gmstDeg + lon) % 360 + 360) % 360) * DEG;
  const ha = lst - ra;

  const latRad = lat * DEG;
  const sinAlt =
    Math.sin(latRad) * Math.sin(decl) +
    Math.cos(latRad) * Math.cos(decl) * Math.cos(ha);
  const altitudeDeg = Math.asin(Math.max(-1, Math.min(1, sinAlt))) * RAD;

  return {
    altitudeDeg,
    hourAngleRad: ha,
    declinationDeg: decl * RAD,
  };
}

/**
 * Oblicza wschód, zachód, górowanie (Major 1) i dołowanie (Major 2) Księżyca w danym dniu lokalnym.
 */
export function getLunarDailyEvents(date, lat, lon, timeZone) {
  // Próbkowanie co 10 minut w obrębie doby lokalnej wokół refDate
  const baseMs = date.getTime();
  // Wyznacz początek doby UTC lub przybliżoną dobę lokalną
  const offsetMin = getOffsetMinutesQuick(timeZone, date);
  const localMidnightUtcMs =
    Math.floor((baseMs + offsetMin * 60000) / 86400000) * 86400000 - offsetMin * 60000;

  let prevAlt = getLunarPosition(new Date(localMidnightUtcMs), lat, lon).altitudeDeg;
  let maxAlt = -999;
  let minAlt = 999;
  let upperTransit = null;
  let lowerTransit = null;
  let moonrise = null;
  let moonset = null;

  for (let m = 10; m <= 1440; m += 10) {
    const t = new Date(localMidnightUtcMs + m * 60000);
    const { altitudeDeg } = getLunarPosition(t, lat, lon);

    if (altitudeDeg > maxAlt) {
      maxAlt = altitudeDeg;
      upperTransit = t;
    }
    if (altitudeDeg < minAlt) {
      minAlt = altitudeDeg;
      lowerTransit = t;
    }
    if (prevAlt <= 0 && altitudeDeg > 0 && !moonrise) {
      moonrise = t;
    }
    if (prevAlt >= 0 && altitudeDeg < 0 && !moonset) {
      moonset = t;
    }
    prevAlt = altitudeDeg;
  }

  return {
    localMidnightUtcMs,
    upperTransit,
    lowerTransit,
    moonrise,
    moonset,
  };
}

function getOffsetMinutesQuick(timeZone, date) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
    }).formatToParts(date);
    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    const wall = Date.UTC(+map.year, +map.month - 1, +map.day, +map.hour, +map.minute);
    return Math.round((wall - date.getTime()) / 60000);
  } catch {
    return 0;
  }
}

/**
 * Oblicza prognozę aktywności solunarnej dla wędkarzy.
 */
export function getSolunarData(date, lat, lon, timeZone) {
  const events = getLunarDailyEvents(date, lat, lon, timeZone);
  const moon = getMoonPhaseData(date);

  const makeWindow = (center, halfMinutes, type, label) => {
    if (!center) return null;
    const start = new Date(center.getTime() - halfMinutes * 60000);
    const end = new Date(center.getTime() + halfMinutes * 60000);
    const active = date.getTime() >= start.getTime() && date.getTime() <= end.getTime();
    return { type, label, center, start, end, active };
  };

  const periods = [
    makeWindow(events.upperTransit, 60, 'major', 'Okres główny (górowanie)'),
    makeWindow(events.lowerTransit, 60, 'major', 'Okres główny (dołowanie)'),
    makeWindow(events.moonrise, 30, 'minor', 'Okres poboczny (wschód Księżyca)'),
    makeWindow(events.moonset, 30, 'minor', 'Okres poboczny (zachód Księżyca)'),
  ]
    .filter(Boolean)
    .toSorted((a, b) => a.start.getTime() - b.start.getTime());

  // Ocena dnia 1-4 (syzygia nów/pełnia daje najsilniejsze pływy solunarne)
  const syzygyStrength = Math.abs(Math.cos(2 * Math.PI * moon.phase)); // 1 przy nowiu/pełni, 0 w kwadrach
  let rating = 1;
  if (syzygyStrength > 0.85) rating = 4;
  else if (syzygyStrength > 0.55) rating = 3;
  else if (syzygyStrength > 0.25) rating = 2;

  const solar = getSolarEventsUTC(date, lat, lon);

  return {
    rating,
    syzygyPercent: Math.round(syzygyStrength * 100),
    periods,
    solar,
    moon,
  };
}

/**
 * Harmoniczny model pływów M2 (12.42h) + S2 (12.00h) dla wybranej stacji brzegowej.
 */
export function getTideSeries(date, timeZone, station) {
  const offsetMin = getOffsetMinutesQuick(timeZone, date);
  const localMidnightUtcMs =
    Math.floor((date.getTime() + offsetMin * 60000) / 86400000) * 86400000 - offsetMin * 60000;

  const moon = getMoonPhaseData(date);
  // Modulacja syzygijno-kwadraturowa: pływ wiosenny (spring) przy nowiu/pełni, neap przy kwadrach
  const springFactor = 0.72 + 0.28 * Math.cos(4 * Math.PI * moon.phase);
  const phaseLagRad = (station.phaseLagHours * Math.PI) / 6.2103;
  const maxAmp = station.rangeMeters / 2;

  const evalTide = (ms) => {
    const { hourAngleRad } = getLunarPosition(new Date(ms), station.lat, station.lon);
    // Składowa główna księżycowa półdobowa (M2) + słoneczna (S2) poprzez fazę Księżyca
    const m2 = Math.cos(2 * hourAngleRad - phaseLagRad);
    const s2Weight = 0.35;
    const s2 = s2Weight * Math.cos(2 * hourAngleRad - 4 * Math.PI * moon.phase - phaseLagRad);
    const normalized = (m2 + s2) / (1 + s2Weight);
    const meters = maxAmp * springFactor * (normalized + 1);
    return { normalized, meters };
  };

  const samples = [];
  const highs = [];
  const lows = [];
  for (let m = 0; m <= 1440; m += 15) {
    const ms = localMidnightUtcMs + m * 60000;
    const val = evalTide(ms);
    samples.push({ minute: m, ms, ...val });
  }

  for (let i = 1; i < samples.length - 1; i++) {
    const prev = samples[i - 1].meters;
    const curr = samples[i].meters;
    const next = samples[i + 1].meters;
    if (curr > prev && curr >= next) highs.push(samples[i]);
    if (curr < prev && curr <= next) lows.push(samples[i]);
  }

  const nowEval = evalTide(date.getTime());
  const nextEval = evalTide(date.getTime() + 10 * 60000);
  const rising = nextEval.meters >= nowEval.meters;
  const currentMinute = Math.max(0, Math.min(1440, (date.getTime() - localMidnightUtcMs) / 60000));

  return {
    samples,
    highs,
    lows,
    currentMeters: nowEval.meters,
    currentPercent: Math.round(((nowEval.normalized + 1) / 2) * 100),
    rising,
    springType: Math.cos(4 * Math.PI * moon.phase) >= 0 ? 'Syzygijny (silniejszy)' : 'Kwadraturowy (słabszy)',
    currentMinute,
    maxScaleMeters: Math.max(station.rangeMeters * 1.05, 0.2),
  };
}

/**
 * Konwersja (lat, lon) na 6-znakowy lokator QTH Maidenhead.
 */
export function toMaidenheadLocator(lat, lon) {
  const clampedLat = Math.max(-89.999, Math.min(89.999, lat));
  const normLon = ((lon + 180) % 360 + 360) % 360;
  const adjLat = clampedLat + 90;

  const fieldLon = Math.floor(normLon / 20);
  const fieldLat = Math.floor(adjLat / 10);

  const squareLon = Math.floor((normLon % 20) / 2);
  const squareLat = Math.floor(adjLat % 10);

  const subLon = Math.floor(((normLon % 2) * 60) / 5);
  const subLat = Math.floor(((adjLat % 1) * 60) / 2.5);

  const A = 'A'.charCodeAt(0);
  const a = 'a'.charCodeAt(0);
  return (
    String.fromCharCode(A + fieldLon) +
    String.fromCharCode(A + fieldLat) +
    String(squareLon) +
    String(squareLat) +
    String.fromCharCode(a + subLon) +
    String.fromCharCode(a + subLat)
  );
}

/**
 * Konwersja lokatora Maidenhead (4 lub 6 znaków) na współrzędne (lat, lon).
 */
export function fromMaidenheadLocator(raw) {
  const clean = String(raw || '').trim().toUpperCase();
  const match = clean.match(/^([A-R]{2})([0-9]{2})([A-X]{2})?$/);
  if (!match) return null;

  const A = 'A'.charCodeAt(0);
  const fLon = match[1].charCodeAt(0) - A;
  const fLat = match[1].charCodeAt(1) - A;
  const sLon = parseInt(match[2][0], 10);
  const sLat = parseInt(match[2][1], 10);

  let lon = -180 + fLon * 20 + sLon * 2;
  let lat = -90 + fLat * 10 + sLat * 1;

  if (match[3]) {
    const subLon = match[3].charCodeAt(0) - A;
    const subLat = match[3].charCodeAt(1) - A;
    lon += (subLon + 0.5) * (2 / 24);
    lat += (subLat + 0.5) * (1 / 24);
  } else {
    lon += 1.0;
    lat += 0.5;
  }

  return {
    grid: match[3] ? `${match[1]}${match[2]}${match[3].toLowerCase()}` : `${match[1]}${match[2]}`,
    lat: Number(lat.toFixed(2)),
    lon: Number(lon.toFixed(2)),
  };
}

export const HAM_PREFIXES = {
  SP: { name: 'Polska (SP)', lat: 52.23, lon: 21.01, timeZone: 'Europe/Warsaw' },
  SQ: { name: 'Polska (SQ)', lat: 52.23, lon: 21.01, timeZone: 'Europe/Warsaw' },
  DL: { name: 'Niemcy (DL)', lat: 51.16, lon: 10.45, timeZone: 'Europe/Berlin' },
  OK: { name: 'Czechy (OK)', lat: 50.08, lon: 14.44, timeZone: 'Europe/Prague' },
  OM: { name: 'Słowacja (OM)', lat: 48.15, lon: 17.11, timeZone: 'Europe/Bratislava' },
  G: { name: 'Anglia (G)', lat: 51.51, lon: -0.13, timeZone: 'Europe/London' },
  F: { name: 'Francja (F)', lat: 48.86, lon: 2.35, timeZone: 'Europe/Paris' },
  I: { name: 'Włochy (I)', lat: 41.90, lon: 12.50, timeZone: 'Europe/Rome' },
  EA: { name: 'Hiszpania (EA)', lat: 40.42, lon: -3.70, timeZone: 'Europe/Madrid' },
  CT: { name: 'Portugalia (CT)', lat: 38.72, lon: -9.14, timeZone: 'Europe/Lisbon' },
  OH: { name: 'Finlandia (OH)', lat: 60.17, lon: 24.94, timeZone: 'Europe/Helsinki' },
  SM: { name: 'Szwecja (SM)', lat: 59.33, lon: 18.07, timeZone: 'Europe/Stockholm' },
  LA: { name: 'Norwegia (LA)', lat: 59.91, lon: 10.75, timeZone: 'Europe/Oslo' },
  TF: { name: 'Islandia (TF)', lat: 64.15, lon: -21.94, timeZone: 'Atlantic/Reykjavik' },
  UR: { name: 'Ukraina (UR)', lat: 50.45, lon: 30.52, timeZone: 'Europe/Kyiv' },
  W: { name: 'USA Wschód (W/K)', lat: 40.71, lon: -74.01, timeZone: 'America/New_York' },
  K: { name: 'USA Wschód (K)', lat: 40.71, lon: -74.01, timeZone: 'America/New_York' },
  W6: { name: 'USA Zachód (W6)', lat: 37.77, lon: -122.42, timeZone: 'America/Los_Angeles' },
  KH6: { name: 'Hawaje (KH6)', lat: 21.31, lon: -157.86, timeZone: 'Pacific/Honolulu' },
  VE: { name: 'Kanada (VE)', lat: 43.65, lon: -79.38, timeZone: 'America/Toronto' },
  PY: { name: 'Brazylia (PY)', lat: -22.91, lon: -43.17, timeZone: 'America/Sao_Paulo' },
  LU: { name: 'Argentyna (LU)', lat: -34.60, lon: -58.38, timeZone: 'America/Argentina/Buenos_Aires' },
  ZS: { name: 'RPA (ZS)', lat: -26.20, lon: 28.05, timeZone: 'Africa/Johannesburg' },
  '4X': { name: 'Izrael (4X)', lat: 32.08, lon: 34.78, timeZone: 'Asia/Jerusalem' },
  A6: { name: 'ZEA (A6)', lat: 25.20, lon: 55.27, timeZone: 'Asia/Dubai' },
  VU: { name: 'Indie (VU)', lat: 28.61, lon: 77.21, timeZone: 'Asia/Kolkata' },
  JA: { name: 'Japonia (JA)', lat: 35.68, lon: 139.69, timeZone: 'Asia/Tokyo' },
  HL: { name: 'Korea Płd. (HL)', lat: 37.57, lon: 126.98, timeZone: 'Asia/Seoul' },
  VK: { name: 'Australia (VK)', lat: -33.87, lon: 151.21, timeZone: 'Australia/Sydney' },
  ZL: { name: 'Nowa Zelandia (ZL)', lat: -36.85, lon: 174.76, timeZone: 'Pacific/Auckland' },
};

/**
 * Analiza propagacji i oświetlenia na trasie ortodromicznej QTH ↔ DX.
 */
export function analyzeHfPath(date, lat1, lon1, lat2, lon2) {
  const p1 = lat1 * DEG;
  const l1 = lon1 * DEG;
  const p2 = lat2 * DEG;
  const l2 = lon2 * DEG;

  const v1 = [Math.cos(p1) * Math.cos(l1), Math.cos(p1) * Math.sin(l1), Math.sin(p1)];
  const v2 = [Math.cos(p2) * Math.cos(l2), Math.cos(p2) * Math.sin(l2), Math.sin(p2)];
  const dot = Math.max(-1, Math.min(1, v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]));
  const omega = Math.acos(dot);

  const samplePoints = [];
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let lat = lat1;
    let lon = lon1;
    if (omega > 1e-4) {
      const sinO = Math.sin(omega);
      const a = Math.sin((1 - t) * omega) / sinO;
      const b = Math.sin(t * omega) / sinO;
      const x = a * v1[0] + b * v2[0];
      const y = a * v1[1] + b * v2[1];
      const z = a * v1[2] + b * v2[2];
      lat = Math.atan2(z, Math.hypot(x, y)) * RAD;
      lon = Math.atan2(y, x) * RAD;
    }
    samplePoints.push(getSolarPositionAt(date, lat, lon).altitudeDeg);
  }

  const sunlitCount = samplePoints.filter((alt) => alt > 0).length;
  const daySharePct = Math.round((sunlitCount / samplePoints.length) * 100);
  const qthAlt = samplePoints[0];
  const midAlt = samplePoints[Math.floor(samplePoints.length / 2)];
  const dxAlt = samplePoints[samplePoints.length - 1];

  const qthGreyline = Math.abs(qthAlt) <= 6;
  const dxGreyline = Math.abs(dxAlt) <= 6;

  let pathCondition = 'Mieszana (dzień/noc)';
  let bandsHint = '20m · 30m · 40m';

  if (qthGreyline || dxGreyline) {
    pathCondition = qthGreyline && dxGreyline ? 'Podwójny Greyline!' : 'Okno Greyline (DX)';
    bandsHint = '20m · 40m · 80m';
  } else if (daySharePct >= 75) {
    pathCondition = 'Trasa dzienna (F2)';
    bandsHint = '10m · 12m · 15m · 20m';
  } else if (daySharePct <= 25) {
    pathCondition = 'Trasa nocna';
    bandsHint = '40m · 80m · 160m';
  }

  // Najbliższe przejście terminatora na QTH lub DX (w ciągu najbliższych 24h)
  const nextEvents = [];
  for (const [label, lt, ln] of [['QTH', lat1, lon1], ['DX', lat2, lon2]]) {
    for (let dayOffset = 0; dayOffset <= 1; dayOffset++) {
      const ref = new Date(date.getTime() + dayOffset * 86400000);
      const ev = getSolarEventsUTC(ref, lt, ln);
      if (ev.sunrise && ev.sunrise > date) nextEvents.push({ label: `${label} wschód`, at: ev.sunrise });
      if (ev.sunset && ev.sunset > date) nextEvents.push({ label: `${label} zachód`, at: ev.sunset });
    }
  }
  nextEvents.sort((a, b) => a.at.getTime() - b.at.getTime());
  const nextGreyline = nextEvents[0] || null;

  return {
    daySharePct,
    midAlt,
    pathCondition,
    bandsHint,
    nextGreyline,
  };
}

/**
 * Odległość ortodromiczna (km) i azymut Short/Long Path dla krótkofalowców.
 */
export function getBearingAndDistance(lat1, lon1, lat2, lon2) {
  const phi1 = lat1 * DEG;
  const phi2 = lat2 * DEG;
  const dPhi = (lat2 - lat1) * DEG;
  const dLambda = (lon2 - lon1) * DEG;

  const a =
    Math.sin(dPhi / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(EARTH_RADIUS_KM * c);

  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
  const shortPathDeg = Math.round(((Math.atan2(y, x) * RAD) % 360 + 360) % 360);
  const longPathDeg = (shortPathDeg + 180) % 360;

  return { distanceKm, shortPathDeg, longPathDeg };
}

/**
 * Aktualny slot międzynarodowej sieci radiolatarni NCDXF/IARU (cykl 3-minutowy).
 */
export function getNcdxfActiveBeacon(date) {
  const cycleSeconds = (date.getUTCMinutes() % 3) * 60 + date.getUTCSeconds();
  const slotIndex = Math.floor(cycleSeconds / 10); // 0..17
  const secondsLeftInSlot = 10 - (cycleSeconds % 10);
  const nextIndex = (slotIndex + 1) % NCDXF_BEACONS.length;

  return {
    slotIndex,
    secondsLeftInSlot,
    currentOn14100: NCDXF_BEACONS[slotIndex],
    nextOn14100: NCDXF_BEACONS[nextIndex],
    bandMap: [
      { band: '20m (14.100 MHz)', beacon: NCDXF_BEACONS[slotIndex] },
      { band: '17m (18.110 MHz)', beacon: NCDXF_BEACONS[(slotIndex + 17) % 18] },
      { band: '15m (21.150 MHz)', beacon: NCDXF_BEACONS[(slotIndex + 16) % 18] },
      { band: '12m (24.930 MHz)', beacon: NCDXF_BEACONS[(slotIndex + 15) % 18] },
      { band: '10m (28.200 MHz)', beacon: NCDXF_BEACONS[(slotIndex + 14) % 18] },
    ],
  };
}

/**
 * Generuje dokładną ścieżkę SVG oświetlonej tarczy Księżyca (w układzie 0..100).
 */
export function getMoonLitSvgPath(phase) {
  // phase 0 = nów, 0.25 = I kwadra (prawa połowa), 0.5 = pełnia, 0.75 = III kwadra (lewa połowa)
  const r = 42;
  const cx = 50;
  const cy = 50;
  const top = cy - r;
  const bottom = cy + r;

  // Zakres cos(2π * phase): +1 (nów), 0 (kwadra), -1 (pełnia)
  const k = Math.cos(2 * Math.PI * phase);
  const rx = Math.abs(k) * r;

  if (phase < 0.015 || phase > 0.985) {
    return ''; // Nów — brak oświetlonej powierzchni
  }
  if (Math.abs(phase - 0.5) < 0.015) {
    return `M ${cx} ${top} A ${r} ${r} 0 1 1 ${cx} ${bottom} A ${r} ${r} 0 1 1 ${cx} ${top} Z`;
  }

  if (phase < 0.5) {
    // Przybywający (oświetlona prawa strona)
    const sweepInner = phase < 0.25 ? 0 : 1;
    return `M ${cx} ${top} A ${r} ${r} 0 0 1 ${cx} ${bottom} A ${rx.toFixed(2)} ${r} 0 0 ${sweepInner} ${cx} ${top} Z`;
  }
  // Ubywający (oświetlona lewa strona)
  const sweepInner = phase < 0.75 ? 0 : 1;
  return `M ${cx} ${top} A ${r} ${r} 0 0 0 ${cx} ${bottom} A ${rx.toFixed(2)} ${r} 0 0 ${sweepInner} ${cx} ${top} Z`;
}
