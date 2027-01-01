import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../src/information-prices.js', import.meta.url), 'utf8');
const module = { exports: {} };
new Function('module', source)(module);
const { select, dropStale, isFresh } = module.exports;
const now = new Date('2027-01-04T00:30:00+09:00');
const row = (date, price = 1700) => ({schema_version: 2, checked_at: 'x', prices: {경유: price}, price_evidence: {경유: {source_date: date}}});

test('freshness follows the Korean day and the public three-day rule', () => {
  assert.equal(isFresh('20270104', now), true);
  assert.equal(isFresh('20270101', now), true);
  assert.equal(isFresh('20261231', now), false);
  assert.equal(isFresh('20270105', now), false);
  assert.equal(isFresh(undefined, now), false);
});
test('only dated, plausible prices are published with their source date', () => {
  const out = select({a: row('20270103'), old: row('20261108'), bad: row('20270103', -1), v1: {schema_version: 1}}, now);
  assert.deepEqual(out.prices, {a: {경유: 1700}});
  assert.deepEqual(out.info.a.source_dates, ['20270103']);
});
test('an unexpected payload is rejected instead of clearing prices', () => {
  for (const bad of [null, [], {}, {a: {schema_version: 9}}]) assert.throws(() => select(bad, now));
});
test('offline fallback never shows a months-old bundled price', () => {
  const prices = {a: {경유: 1}, b: {경유: 2}}, info = {a: {source_dates: ['20270103']}, b: {source_dates: ['20261108']}};
  dropStale(prices, info, now);
  assert.deepEqual(Object.keys(prices), ['a']);
});
