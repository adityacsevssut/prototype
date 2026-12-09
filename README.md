# Smart Password Strength Checker Using DFA
**Theory of Computation (CS501) — Innovative Academic Prototype**

A complete, responsive React.js academic prototype that models password strength verification as a **16-State Deterministic Finite Automaton (DFA)** using a 4-bit power set state space and an auxiliary length counter.

---

## 1. Project Overview & Formal Automaton Specification

In regular password verification, regular expressions often introduce non-deterministic backtracking costs $O(2^n)$. In contrast, this project formulates password strength validation as a deterministic finite-state machine $M = (Q, \Sigma, \delta, q_0, F)$:

- **States ($Q$):** $\{q_0, q_1, q_2, \dots, q_{15}\}$, representing the power set $\mathcal{P}(\{U, L, D, S\})$.
- **Alphabet ($\Sigma$):** All printable ASCII characters.
- **Initial State ($q_0$):** Binary mask `0000` (no requirements yet observed).
- **Transition Function ($\delta$):** 
  $$\delta(q_i, c) = q_{i \lor \text{mask}(c)}$$
  Where bitwise OR updates the 4-bit state register. Repeated characters of an existing category produce deterministic self-loops without state changes.
- **Accepting Category State ($F$):** $\{q_{15}\}$ (Binary mask `1111`).
- **Two-Phase Final Acceptance Criteria:**
  $$\text{Acceptance} = (\text{DFA\_State} == q_{15}) \land (\text{Length} \ge 8)$$

---

## 2. 4-Bit Category State Masking

| Category | Symbol | Bit Position | Decimal Mask | Binary Mask | Character Alphabet |
|---|---|---|---|---|---|
| **Uppercase Letter** | $U$ | Bit 0 (LSB) | 1 | `0001` | `[A–Z]` |
| **Lowercase Letter** | $L$ | Bit 1 | 2 | `0010` | `[a–z]` |
| **Number / Digit** | $D$ | Bit 2 | 4 | `0100` | `[0–9]` |
| **Special Character** | $S$ | Bit 3 (MSB) | 8 | `1000` | `[@, #, $, !, %, etc.]` |

$$\text{Total DFA Category States} = 2^4 = 16 \text{ states } (q_0 \dots q_{15})$$

## 3. Real-Time DFA Visualization Features

- **Live Keystroke Sync:** The state diagram updates synchronously as characters are typed into the password input.
- **Input Tape Reader ($\Sigma^*$ stream):** Renders characters in discrete automata tape cells with a pointer head indicating the active symbol being consumed.
- **4D Boolean Hypercube State Lattice:** All 16 states are arranged into 5 layers according to Hamming weight (0 to 4 conditions satisfied):
  - Layer 0: $q_0$ (Start state with incoming pointer)
  - Layer 1: $q_1, q_2, q_4, q_8$ (1 category discovered)
  - Layer 2: $q_3, q_5, q_6, q_9, q_{10}, q_{12}$ (2 categories discovered)
  - Layer 3: $q_7, q_{11}, q_{13}, q_{14}$ (3 categories discovered)
  - Layer 4: $q_{15}$ (Category accepting state with double concentric circles)
- **Traversed Trail & Active Glowing Edge:** Shows the historical path in blue and highlights the current transition with an animated directional dash-flow.
- **Self-Loop Indicator:** Distinct looping arc on top of the node whenever the input character belongs to an already identified category.
- **Step-by-Step Playback Stepper:** Includes Play/Pause, Rewind, Step-forward, Step-backward, and configurable playback speed (0.5x, 1x, 2x).

---

## 4. Architecture & Components

```
src/
├── main.jsx                     # React entry point
├── App.jsx                      # Root container & live state orchestration
├── index.css                    # Academic stylesheet (Navy/White/Grey theme)
├── dfa/
│   ├── dfaStates.js             # 16 DFA states metadata & category definitions
│   ├── dfaGraphData.js          # 4D Hypercube lattice coordinates & 32 directed edges
│   └── dfaEngine.js             # Pure mathematical bitwise DFA transition engine
└── components/
    ├── Header.jsx               # Academic project title, subtitle, and badges
    ├── PasswordInput.jsx        # Password input field with live keystroke feedback
    ├── RequirementChecklist.jsx # 5 live requirement status indicators
    ├── ResultCard.jsx           # Verdict card (ACCEPTED / REJECTED) with metrics
    ├── DFAVisualizer.jsx        # Live SVG Automaton Diagram & Input Tape Reader
    ├── DFAStateMonitor.jsx      # Telemetry dashboard & 16-state interactive visualizer
    ├── TransitionHistory.jsx    # Character-by-character step trace table
    ├── ExamplePasswords.jsx     # Pre-configured test cases for professor demonstration
    └── AboutDFA.jsx             # Formal theory, 5-tuple specs, and mathematical rules
```

---

## 4. Test Cases Included in Prototype

1. **Example 1: Strong Password (`Aditya@123`)**
   - Mask: `1111`
   - State: $q_{15}$
   - Length: 10
   - Verdict: **ACCEPTED**

2. **Example 2: Missing Uppercase & Special (`aditya123`)**
   - Mask: `0110`
   - State: $q_6$
   - Length: 9
   - Missing: Uppercase letter ($U$), Special character ($S$)
   - Verdict: **REJECTED**

3. **Example 3: Insufficient Length (`Ab@123`)**
   - Mask: `1111`
   - State: $q_{15}$
   - Length: 6 ($< 8$)
   - Verdict: **REJECTED** (Crucial DFA demonstration: All 4 categories satisfied, yet rejected due to length)

---

## 5. How to Run the Prototype Locally

### Prerequisites
- Node.js (v18 or higher recommended)
- npm

### Launch Dev Server
```bash
npm run dev
```
Open your browser at `http://localhost:5173`.

### Production Build & Preview
```bash
npm run build
npm run preview
```

