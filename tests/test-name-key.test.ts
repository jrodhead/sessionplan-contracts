/**
 * When two test names mean the same test — the shared rule (exercise-test-results).
 *
 * The case tables are the contract: the API's test status and duplicate check,
 * and the app's log editor, all match names with this.
 */
import { describe, it, expect } from 'vitest';
import { testNameKey } from '../src/index.js';

describe('testNameKey', () => {
  const same: Array<[string, string, string]> = [
    ['case and the kind of dash', 'Side Plank — Right', 'side plank - right'],
    ['spacing', 'Max  hang ', 'max hang'],
    ['a no-break space and a tab', 'Max\u00a0\thang', 'Max hang'],
    ['an en dash and a hyphen', 'Four–Bar Loop', 'Four-Bar Loop'],
    ['a non-breaking hyphen', 'Four\u2011Bar Loop', 'Four-Bar Loop'],
    ['a minus sign and a hyphen', '\u221210 kg', '-10 kg'],
    ['full-width letters', 'Ｇ１ Loop', 'G1 Loop'],
    ['an accent typed as one character or two', 'Entr\u00e9e', 'Entre\u0301e'],
  ];
  it.each(same)('the same test: %s', (_, a, b) => {
    expect(testNameKey(a)).toBe(testNameKey(b));
  });

  const different: Array<[string, string, string]> = [
    ['a sharp', 'C major scale', 'C# major scale'],
    ['plus and minus', '+10 kg', '-10 kg'],
    ['the two sides', 'Side Plank — Right', 'Side Plank — Left'],
    ['an accent', 'Entrée', 'Entree'],
    ['two Japanese names', '懸垂', '片足立ち'],
    ['a long vowel mark, which is not a dash', 'スキー', 'スキ-'],
  ];
  it.each(different)('different tests: %s', (_, a, b) => {
    expect(testNameKey(a)).not.toBe(testNameKey(b));
  });

  it('a name with no Latin letters still has a key', () => {
    expect(testNameKey('懸垂')).toBe('懸垂');
    expect(testNameKey('片足立ち')).toBe('片足立ち');
  });

  it('a key is its own key', () => {
    for (const [, a, b] of [...same, ...different]) {
      for (const name of [a, b]) expect(testNameKey(testNameKey(name))).toBe(testNameKey(name));
    }
  });
});
