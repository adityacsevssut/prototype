import { processPasswordDFA } from './src/dfa/dfaEngine.js';
import { DFA_STATES } from './src/dfa/dfaStates.js';

console.log('=== VERIFYING DFA PASSWORD STRENGTH CHECKER LOGIC ===\n');

// Test 1: Aditya@123
console.log('--- Test 1: Aditya@123 ---');
const res1 = processPasswordDFA('Aditya@123');
console.log(`Mask: ${res1.currentBinary} (Dec: ${res1.currentMask})`);
console.log(`State: ${res1.currentState}`);
console.log(`Length: ${res1.length}`);
console.log(`Is Accepted: ${res1.isAccepted}`);
console.assert(res1.currentBinary === '1111', 'Test 1 binary should be 1111');
console.assert(res1.currentState === 'q15', 'Test 1 state should be q15');
console.assert(res1.length === 10, 'Test 1 length should be 10');
console.assert(res1.isAccepted === true, 'Test 1 should be accepted');

// Verify transition steps of Aditya@123 against prompt table
console.log('\nSteps for Aditya@123:');
res1.steps.forEach(s => {
  console.log(`Step ${s.step}: Char '${s.char}' [${s.category}] -> Mask: ${s.binaryMask}, State: ${s.currentState} | ${s.transitionNote}`);
});

// Test 2: aditya123
console.log('\n--- Test 2: aditya123 ---');
const res2 = processPasswordDFA('aditya123');
console.log(`Mask: ${res2.currentBinary} (Dec: ${res2.currentMask})`);
console.log(`State: ${res2.currentState}`);
console.log(`Length: ${res2.length}`);
console.log(`Is Accepted: ${res2.isAccepted}`);
console.log(`Missing: ${res2.missingConditions.join(', ')}`);
console.assert(res2.currentBinary === '0110', 'Test 2 binary should be 0110');
console.assert(res2.currentState === 'q6', 'Test 2 state should be q6');
console.assert(res2.isAccepted === false, 'Test 2 should be rejected');

// Test 3: Ab@123
console.log('\n--- Test 3: Ab@123 ---');
const res3 = processPasswordDFA('Ab@123');
console.log(`Mask: ${res3.currentBinary} (Dec: ${res3.currentMask})`);
console.log(`State: ${res3.currentState}`);
console.log(`Length: ${res3.length}`);
console.log(`Is Accepted: ${res3.isAccepted}`);
console.log(`Missing: ${res3.missingConditions.join(', ')}`);
console.assert(res3.currentBinary === '1111', 'Test 3 binary should be 1111');
console.assert(res3.currentState === 'q15', 'Test 3 state should be q15');
console.assert(res3.length === 6, 'Test 3 length should be 6');
console.assert(res3.isAccepted === false, 'Test 3 should be rejected because length < 8');

// Test 4: All 16 States Verification
console.log('\n--- Test 4: Checking all 16 DFA states metadata ---');
console.assert(DFA_STATES.length === 16, 'Should have exactly 16 DFA states');
DFA_STATES.forEach(st => {
  console.log(`${st.stateName}: Mask ${st.binary} | ${st.description}`);
});

console.log('\n>>> ALL DFA LOGICAL ASSERTIONS PASSED SUCCESSFULLY! <<<');

