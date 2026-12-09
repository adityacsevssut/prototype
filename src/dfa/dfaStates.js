// 16-State DFA Specification for Password Validation
// 4-bit mask: [Special (bit 3), Digit (bit 2), Lowercase (bit 1), Uppercase (bit 0)]
// Bit values:
// Uppercase (U) = 1 (0001)
// Lowercase (L) = 2 (0010)
// Digit (D)     = 4 (0100)
// Special (S)   = 8 (1000)

export const CATEGORY_MASKS = {
  UPPERCASE: {
    bit: 0,
    mask: 1,
    binary: '0001',
    symbol: 'U',
    label: 'Uppercase Letter (A–Z)',
    shortLabel: 'Uppercase',
    pattern: /[A-Z]/,
  },
  LOWERCASE: {
    bit: 1,
    mask: 2,
    binary: '0010',
    symbol: 'L',
    label: 'Lowercase Letter (a–z)',
    shortLabel: 'Lowercase',
    pattern: /[a-z]/,
  },
  DIGIT: {
    bit: 2,
    mask: 4,
    binary: '0100',
    symbol: 'D',
    label: 'Digit / Number (0–9)',
    shortLabel: 'Digit',
    pattern: /[0-9]/,
  },
  SPECIAL: {
    bit: 3,
    mask: 8,
    binary: '1000',
    symbol: 'S',
    label: 'Special Character (@, #, $, !, etc.)',
    shortLabel: 'Special',
    // Any character not alphanumeric
    pattern: /[^A-Za-z0-9]/,
  },
};

// Generate metadata for all 16 states (q0 to q15)
export const DFA_STATES = Array.from({ length: 16 }, (_, i) => {
  const binary = i.toString(2).padStart(4, '0');
  const hasU = (i & 1) !== 0;
  const hasL = (i & 2) !== 0;
  const hasD = (i & 4) !== 0;
  const hasS = (i & 8) !== 0;

  const satisfiedCategories = [];
  if (hasU) satisfiedCategories.push('U');
  if (hasL) satisfiedCategories.push('L');
  if (hasD) satisfiedCategories.push('D');
  if (hasS) satisfiedCategories.push('S');

  const description =
    satisfiedCategories.length === 0
      ? 'Start State (None)'
      : satisfiedCategories.join(' + ');

  return {
    stateIndex: i,
    stateName: `q${i}`,
    mask: i,
    binary,
    hasU,
    hasL,
    hasD,
    hasS,
    satisfiedCategories,
    description,
    isStart: i === 0,
    isCategoryAccepting: i === 15,
  };
});

