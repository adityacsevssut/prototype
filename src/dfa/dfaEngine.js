import { CATEGORY_MASKS, DFA_STATES } from './dfaStates.js';

/**
 * Classifies a single character into one of the 4 DFA alphabet categories.
 *
 * Bit 0: Uppercase (U) = 1 (0001)
 * Bit 1: Lowercase (L) = 2 (0010)
 * Bit 2: Digit (D)     = 4 (0100)
 * Bit 3: Special (S)   = 8 (1000)
 */
export function classifyCharacter(char) {
  if (CATEGORY_MASKS.UPPERCASE.pattern.test(char)) {
    return CATEGORY_MASKS.UPPERCASE;
  }
  if (CATEGORY_MASKS.LOWERCASE.pattern.test(char)) {
    return CATEGORY_MASKS.LOWERCASE;
  }
  if (CATEGORY_MASKS.DIGIT.pattern.test(char)) {
    return CATEGORY_MASKS.DIGIT;
  }
  return CATEGORY_MASKS.SPECIAL;
}

/**
 * Executes the Deterministic Finite Automaton (DFA) on a given password string.
 *
 * Formal Definition:
 * M = (Q, Σ, δ, q0, F)
 * Q  = { q0, q1, ..., q15 } (16 states tracking the 4-bit power set)
 * Σ  = ASCII characters
 * δ  = Transition function: δ(qi, c) = q(i | mask(c))
 * q0 = Start state (mask 0000)
 * F  = Category accepting state q15 (mask 1111) with length constraint L >= 8
 */
export function processPasswordDFA(password = '') {
  const steps = [];
  let currentMask = 0;

  // Step 0: Start state
  steps.push({
    step: 0,
    char: '—',
    category: 'Start',
    charMask: 0,
    charBinary: '0000',
    previousMask: 0,
    previousState: 'q0',
    currentMask: 0,
    currentState: 'q0',
    binaryMask: '0000',
    isSelfLoop: false,
    transitionNote: 'Initial State (q0)',
  });

  const chars = Array.from(password);
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    const categoryInfo = classifyCharacter(char);
    const prevMask = currentMask;
    const prevState = `q${prevMask}`;

    // Bitwise OR transition: newMask = currentMask | characterMask
    currentMask = prevMask | categoryInfo.mask;
    const nextState = `q${currentMask}`;
    const binaryMask = currentMask.toString(2).padStart(4, '0');
    const isSelfLoop = prevMask === currentMask;

    steps.push({
      step: i + 1,
      char,
      category: categoryInfo.shortLabel,
      charMask: categoryInfo.mask,
      charBinary: categoryInfo.binary,
      previousMask: prevMask,
      previousState: prevState,
      currentMask,
      currentState: nextState,
      binaryMask,
      isSelfLoop,
      transitionNote: isSelfLoop
        ? `${prevState} → ${prevState} (Category already present)`
        : `${prevState} → ${nextState} (Bit ${categoryInfo.bit} set)`,
    });
  }

  const length = chars.length;
  const hasUppercase = (currentMask & CATEGORY_MASKS.UPPERCASE.mask) !== 0;
  const hasLowercase = (currentMask & CATEGORY_MASKS.LOWERCASE.mask) !== 0;
  const hasDigit = (currentMask & CATEGORY_MASKS.DIGIT.mask) !== 0;
  const hasSpecial = (currentMask & CATEGORY_MASKS.SPECIAL.mask) !== 0;
  const hasMinLength = length >= 8;

  const hasAllCategories = currentMask === 15;
  // Strict acceptance: All 4 character categories satisfied AND minimum length 8
  const isAccepted = hasAllCategories && hasMinLength;

  const missingConditions = [];
  if (!hasUppercase) missingConditions.push('Uppercase letter (A–Z)');
  if (!hasLowercase) missingConditions.push('Lowercase letter (a–z)');
  if (!hasDigit) missingConditions.push('Number (0–9)');
  if (!hasSpecial) missingConditions.push('Special character (@, #, $, !)');
  if (!hasMinLength) {
    missingConditions.push(`Minimum length (8 characters) [Current: ${length}]`);
  }

  const lastStep = steps[steps.length - 1];
  const previousStep = steps.length > 1 ? steps[steps.length - 2] : null;

  return {
    password,
    length,
    steps,
    currentMask,
    currentBinary: currentMask.toString(2).padStart(4, '0'),
    currentState: `q${currentMask}`,
    stateMetadata: DFA_STATES[currentMask],
    hasUppercase,
    hasLowercase,
    hasDigit,
    hasSpecial,
    hasMinLength,
    hasAllCategories,
    isAccepted,
    missingConditions,
    lastProcessedChar: steps.length > 1 ? lastStep.char : '—',
    lastCategory: steps.length > 1 ? lastStep.category : '—',
    previousState: previousStep ? previousStep.currentState : 'q0',
    nextState: `q${currentMask}`,
  };
}
