/* Keep prices current between Toss releases: the bundle is a dated fallback, the daily public file wins. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { root.GasTossPrices = api; api.start(); }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const SOURCE = 'https://raw.githubusercontent.com/pcwin21-alt/gwangju-gas-map/main/output/gas_prices.json';
  const MAX_AGE_DAYS = 3; // Same rule as scripts/sync_prices.py on the public site.
  const koreanDay = now => new Date(now.getTime() + 9 * 3600000).toISOString().slice(0, 10).replace(/-/g, '');
  function ageInDays(sourceDate, now) {
    const time = day => /^\d{8}$/.test(day) ? Date.UTC(+day.slice(0, 4), +day.slice(4, 6) - 1, +day.slice(6)) : NaN;
    return (time(koreanDay(now)) - time(String(sourceDate))) / 86400000;
  }
  const isFresh = (sourceDate, now) => { const age = ageInDays(sourceDate, now); return age >= 0 && age <= MAX_AGE_DAYS; };
  /** Returns {prices, info} for usable rows; throws when the payload is not the expected file. */
  function select(raw, now) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Unexpected price payload');
    const rows = Object.entries(raw).filter(([, row]) => row?.schema_version === 2);
    if (!rows.length) throw new Error('No supported price rows');
    const prices = {}, info = {};
    for (const [id, row] of rows) {
      const valid = {}, dates = new Set();
      for (const [fuel, price] of Object.entries(row.prices || {})) {
        const date = row.price_evidence?.[fuel]?.source_date;
        if (!isFresh(date, now) || typeof price !== 'number' || !(price > 0 && price < 10000)) continue;
        valid[fuel] = price; dates.add(String(date));
      }
      if (dates.size) { prices[id] = valid; info[id] = {checked_at: row.checked_at, source_dates: [...dates].sort()}; }
    }
    return {prices, info};
  }
  /** Bundled prices carry only the dates per station, so one old date hides that station. */
  function dropStale(prices, info, now) {
    for (const id of Object.keys(prices)) {
      const dates = info[id]?.source_dates || [];
      if (!dates.length || !dates.every(date => isFresh(date, now))) { delete prices[id]; delete info[id]; }
    }
  }
  function replace(target, next) {
    for (const key of Object.keys(target)) delete target[key];
    Object.assign(target, next);
  }
  function refreshScreen() {
    for (const fuel of Object.keys(PRICE_RANGE)) {
      const values = Object.values(PRICES).map(price => price[fuel]).filter(Boolean);
      PRICE_RANGE[fuel] = values.length ? {min: Math.min(...values), max: Math.max(...values)} : null;
    }
    window.dispatchEvent(new Event('gas:locationchange')); // Existing hook that redraws the result list.
  }
  let lastSuccess = 0, pending = null;
  async function update() {
    try {
      const response = await fetch(SOURCE, {credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-cache', signal: AbortSignal.timeout(6000)});
      if (!response.ok) throw new Error('Prices unavailable');
      const next = select(await response.json(), new Date());
      replace(PRICES, next.prices); replace(PRICE_INFO, next.info);
      lastSuccess = Date.now();
      document.documentElement.dataset.priceSource = 'published';
    } catch (_) {
      dropStale(PRICES, PRICE_INFO, new Date());
      if (!lastSuccess) document.documentElement.dataset.priceSource = 'bundled';
    }
    refreshScreen();
  }
  const run = () => pending ||= update().finally(() => { pending = null; });
  function start() {
    run();
    // Re-check when a long-lived session returns to the front.
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - lastSuccess > 3600000) run(); });
  }
  return {select, dropStale, isFresh, start};
});
