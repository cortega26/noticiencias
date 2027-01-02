import { describe, expect, it } from 'vitest';

import {
  formatScientificNotation,
  toSubscript,
  toSuperscript,
} from '../scripts/utils/scientific-notation.js';

describe('formatScientificNotation', () => {
  it.each([
    ['El N2O y el CO2 suben', 'El N₂O y el CO₂ suben'],
    ['Agua H2O, metano CH4 y ozono O3', 'Agua H₂O, metano CH₄ y ozono O₃'],
    ['H2O2 y H2SO4', 'H₂O₂ y H₂SO₄'],
    ['C6H12O6 y C2H5OH', 'C₆H₁₂O₆ y C₂H₅OH'],
    ['Emisiones de CO2eq y CO2e', 'Emisiones de CO₂eq y CO₂e'],
    ['Óxidos NOx y SOx', 'Óxidos NOₓ y SOₓ'],
    ['Ca2+ y Cl- en disolución', 'Ca²⁺ y Cl⁻ en disolución'],
    ['NH4+ y H3O+', 'NH₄⁺ y H₃O⁺'],
    ['10 m2 y 25 m3', '10 m² y 25 m³'],
    ['kg/m3 y cm2', 'kg/m³ y cm²'],
    ['s^-1 y cm^3', 's⁻¹ y cm³'],
    ['10^-5 y 10^5', '10⁻⁵ y 10⁵'],
    ['N₂O y CO₂ ya formateados', 'N₂O y CO₂ ya formateados'],
  ])('formats %s', (raw, expected) => {
    expect(formatScientificNotation(raw)).toBe(expected);
  });

  it('is idempotent', () => {
    const once = formatScientificNotation('N2O, CO2, H2O, m3, 10^-5, Ca2+');
    expect(formatScientificNotation(once)).toBe(once);
  });

  it.each([
    'M72',
    'AS01E',
    'M87',
    'DP2',
    'NS1',
    'ED138',
    'Y6',
    'S8',
    'V3',
    'M31',
    'COVID-19',
    'G20',
    'O2O',
    'C3PO',
  ])('leaves unrelated code %s untouched', (token) => {
    expect(formatScientificNotation(`El código ${token} aparece aquí`)).toBe(
      `El código ${token} aparece aquí`
    );
  });

  it('protects URLs, Markdown destinations, code spans and HTML', () => {
    const text =
      'Ver https://example.com/N2O y `CO2` y ```\nN2O\n``` ' +
      'y [N2O](https://noticiencias.com/CO2/) ' +
      "y <!-- CO2 --> y <span data-formula='CH4'>" +
      'H2O</span>';
    const expected =
      'Ver https://example.com/N2O y `CO2` y ```\nN2O\n``` ' +
      'y [N₂O](https://noticiencias.com/CO2/) ' +
      "y <!-- CO2 --> y <span data-formula='CH4'>" +
      'H₂O</span>';
    expect(formatScientificNotation(text)).toBe(expected);
  });

  it('leaves empty and formula-free text unchanged', () => {
    expect(formatScientificNotation('')).toBe('');
    expect(formatScientificNotation('Texto sin fórmulas')).toBe('Texto sin fórmulas');
  });

  it('converts script helpers and leaves unsupported letters intact', () => {
    expect(toSubscript('2+')).toBe('₂₊');
    // eslint-disable-next-line no-secrets/no-secrets -- alphabet fixture, not a secret
    expect(toSubscript('abcdefghijklmnoprstuvx')).toBe('ₐbcdₑfgₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ');
    expect(toSubscript('Q')).toBe('Q');
    expect(toSuperscript('-5')).toBe('⁻⁵');
    expect(toSuperscript('−5')).toBe('⁻⁵');
    expect(toSuperscript('2+')).toBe('²⁺');
    expect(toSuperscript('q')).toBe('q');
  });
});
