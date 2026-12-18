import { describe, it, expect } from 'vitest';
import { en, ta, t, translateVerdict, VERDICT_KEY_MAP } from './i18n.js';

describe('i18n dictionaries and helpers', () => {
  it('both dictionaries have exactly the same keys', () => {
    const enKeys = Object.keys(en).sort();
    const taKeys = Object.keys(ta).sort();
    expect(taKeys).toEqual(enKeys);
  });

  it('no Tamil key is empty', () => {
    for (const [key, value] of Object.entries(ta)) {
      expect(typeof value, `Key ${key} should be string`).toBe('string');
      expect(value.trim().length, `Key ${key} should not be empty`).toBeGreaterThan(0);
    }
  });

  it('t() returns the English string for an unknown language', () => {
    expect(t('nav.attack', 'fr')).toBe(en['nav.attack']);
    expect(t('safety.understand', 'unknown_lang')).toBe(en['safety.understand']);
  });

  it('the verdict mapping covers all four API verdict strings', () => {
    const apiVerdicts = [
      'possible higher risk',
      'possible lower risk',
      'no clear pattern',
      'not enough data to judge this factor yet'
    ];
    for (const v of apiVerdicts) {
      expect(VERDICT_KEY_MAP[v]).toBeTruthy();
      expect(en[VERDICT_KEY_MAP[v]]).toBeTruthy();
      expect(ta[VERDICT_KEY_MAP[v]]).toBeTruthy();
      expect(translateVerdict(v, 'en')).toBe(en[VERDICT_KEY_MAP[v]]);
      expect(translateVerdict(v, 'ta')).toBe(ta[VERDICT_KEY_MAP[v]]);
    }
  });
});
