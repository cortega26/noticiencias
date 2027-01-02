/**
 * Deterministic Unicode sub/superscript formatting for public article text.
 *
 * Social networks accept plain text only (no HTML <sub>/<sup> or Markdown in
 * posts), so common chemical formulas and unit exponents are rewritten to
 * Unicode: N2O -> N₂O, CO2 -> CO₂, m3 -> m³, 10^-5 -> 10⁻⁵.
 *
 * Pure, idempotent and Markdown-aware: URLs, link destinations, code spans,
 * HTML comments/tags and unrelated codes/acronyms (M72, AS01E, M87, DP2, NS1,
 * O2O) are preserved untouched. Keep in parity with the backend formatter
 * `news_collector/editorial/scientific_notation.py`.
 */

const SUBSCRIPT_MAP = new Map([
  ['0', '₀'],
  ['1', '₁'],
  ['2', '₂'],
  ['3', '₃'],
  ['4', '₄'],
  ['5', '₅'],
  ['6', '₆'],
  ['7', '₇'],
  ['8', '₈'],
  ['9', '₉'],
  ['+', '₊'],
  ['-', '₋'],
  ['=', '₌'],
  ['(', '₍'],
  [')', '₎'],
  ['a', 'ₐ'],
  ['e', 'ₑ'],
  ['h', 'ₕ'],
  ['i', 'ᵢ'],
  ['j', 'ⱼ'],
  ['k', 'ₖ'],
  ['l', 'ₗ'],
  ['m', 'ₘ'],
  ['n', 'ₙ'],
  ['o', 'ₒ'],
  ['p', 'ₚ'],
  ['r', 'ᵣ'],
  ['s', 'ₛ'],
  ['t', 'ₜ'],
  ['u', 'ᵤ'],
  ['v', 'ᵥ'],
  ['x', 'ₓ'],
]);

const SUPERSCRIPT_MAP = new Map([
  ['0', '⁰'],
  ['1', '¹'],
  ['2', '²'],
  ['3', '³'],
  ['4', '⁴'],
  ['5', '⁵'],
  ['6', '⁶'],
  ['7', '⁷'],
  ['8', '⁸'],
  ['9', '⁹'],
  ['+', '⁺'],
  ['-', '⁻'],
  ['=', '⁼'],
  ['(', '⁽'],
  [')', '⁾'],
  ['a', 'ᵃ'],
  ['b', 'ᵇ'],
  ['c', 'ᶜ'],
  ['d', 'ᵈ'],
  ['e', 'ᵉ'],
  ['f', 'ᶠ'],
  ['g', 'ᵍ'],
  ['h', 'ʰ'],
  ['i', 'ⁱ'],
  ['j', 'ʲ'],
  ['k', 'ᵏ'],
  ['l', 'ˡ'],
  ['m', 'ᵐ'],
  ['n', 'ⁿ'],
  ['o', 'ᵒ'],
  ['p', 'ᵖ'],
  ['r', 'ʳ'],
  ['s', 'ˢ'],
  ['t', 'ᵗ'],
  ['u', 'ᵘ'],
  ['v', 'ᵛ'],
  ['w', 'ʷ'],
  ['x', 'ˣ'],
  ['y', 'ʸ'],
  ['z', 'ᶻ'],
]);

export function toSubscript(value) {
  return [...String(value)].map((ch) => SUBSCRIPT_MAP.get(ch) ?? ch).join('');
}

export function toSuperscript(value) {
  return [...String(value).replaceAll('−', '-')]
    .map((ch) => SUPERSCRIPT_MAP.get(ch) ?? ch)
    .join('');
}

// Curated formulas/ions only: a generic element-shaped pattern would rewrite
// vaccine/world codes (M72, AS01E), galaxy names (M87), study ids (NS1, DP2)
// and business terms (O2O).
export const SCIENTIFIC_TOKENS = Object.freeze({
  C6H12O6: 'C₆H₁₂O₆',
  C2H5OH: 'C₂H₅OH',
  CH3OH: 'CH₃OH',
  H2SO4: 'H₂SO₄',
  CaCO3: 'CaCO₃',
  Na2CO3: 'Na₂CO₃',
  NaHCO3: 'NaHCO₃',
  CO2eq: 'CO₂eq',
  CO2e: 'CO₂e',
  N2O5: 'N₂O₅',
  H2O2: 'H₂O₂',
  HNO3: 'HNO₃',
  C2H6: 'C₂H₆',
  C3H8: 'C₃H₈',
  C4H10: 'C₄H₁₀',
  C6H6: 'C₆H₆',
  CH4: 'CH₄',
  NH3: 'NH₃',
  H2O: 'H₂O',
  N2O: 'N₂O',
  CO2: 'CO₂',
  NO2: 'NO₂',
  NO3: 'NO₃',
  NOx: 'NOₓ',
  SOx: 'SOₓ',
  SO2: 'SO₂',
  SO3: 'SO₃',
  SO4: 'SO₄',
  H2S: 'H₂S',
  SF6: 'SF₆',
  CF4: 'CF₄',
  H2: 'H₂',
  N2: 'N₂',
  O2: 'O₂',
  O3: 'O₃',
  Cl2: 'Cl₂',
  F2: 'F₂',
  'Ca2+': 'Ca²⁺',
  'Mg2+': 'Mg²⁺',
  'Fe2+': 'Fe²⁺',
  'Fe3+': 'Fe³⁺',
  'NH4+': 'NH₄⁺',
  'H3O+': 'H₃O⁺',
  'OH-': 'OH⁻',
  'Na+': 'Na⁺',
  'K+': 'K⁺',
  'Cl-': 'Cl⁻',
});

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const TOKEN_KEYS = Object.keys(SCIENTIFIC_TOKENS).sort((a, b) => b.length - a.length);
const TOKEN_RE = new RegExp(
  `(?<![A-Za-z0-9_])(?:${TOKEN_KEYS.map(escapeRegExp).join('|')})(?![A-Za-z0-9_])`,
  'g'
);
const UNIT_EXPONENT_RE = /(?<![A-Za-z0-9_])(km|hm|dam|dm|cm|mm|µm|μm|nm|m)([23])(?![A-Za-z0-9_])/g;
const CARET_UNIT_RE = /(?<![A-Za-z0-9_])([A-Za-zµμ]+)\^([+\-−]?\d+)(?![A-Za-z0-9_])/g;
const NUMERIC_POWER_RE = /(?<![0-9.,])10\^([+\-−]?\d+)(?![0-9A-Za-z_])/g;
const PROTECTED_RE =
  /(```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]*`|<!--[\s\S]*?-->|<[^>\n]+>|\]\([^)\n]*\)|https?:\/\/[^\s<>'"`)\]]+)/gi;

function formatSegment(segment) {
  if (!segment) return segment;
  return segment
    .replace(TOKEN_RE, (token) => SCIENTIFIC_TOKENS[token])
    .replace(UNIT_EXPONENT_RE, (_m, unit, digit) => `${unit}${toSuperscript(digit)}`)
    .replace(CARET_UNIT_RE, (_m, unit, exponent) => `${unit}${toSuperscript(exponent)}`)
    .replace(NUMERIC_POWER_RE, (_m, exponent) => `10${toSuperscript(exponent)}`);
}

export function formatScientificNotation(text) {
  if (typeof text !== 'string' || text.length === 0) return text;
  let output = '';
  let last = 0;
  for (const match of text.matchAll(PROTECTED_RE)) {
    const start = match.index ?? 0;
    if (start > last) output += formatSegment(text.slice(last, start));
    output += match[0];
    last = start + match[0].length;
  }
  if (last < text.length) output += formatSegment(text.slice(last));
  return output;
}
