import React from 'react';
import { BookOpen, GraduationCap, Cpu, Binary, Layers } from 'lucide-react';

export default function AboutDFA() {
  return (
    <div className="card about-card">
      <div className="card-header">
        <div className="card-title-group">
          <GraduationCap size={20} className="card-icon" />
          <h2 className="card-title">How Does the DFA Work? (Theory of Computation)</h2>
        </div>
        <span className="card-badge">Formal Language & Automata Theory</span>
      </div>

      <div className="about-body">
        <div className="about-intro">
          <p>
            In standard password policy validation, regular expressions often suffer from high backtracking costs. By modeling the validation as a <strong>Deterministic Finite Automaton (DFA)</strong>, the password stream is processed in strict <strong>O(n) time complexity</strong> with <strong>O(1) memory space</strong>, guaranteeing no backtracking or state explosion.
          </p>
        </div>

        {/* Core Mathematical Formulations */}
        <div className="formulas-highlight-box">
          <div className="formula-item">
            <span className="formula-title">Total Category States</span>
            <div className="formula-code code-font">
              Total DFA Category States = 2⁴ = 16 states (q0 to q15)
            </div>
          </div>
          <div className="formula-item">
            <span className="formula-title">Formal Acceptance Condition</span>
            <div className="formula-code code-font highlight-formula">
              Final Acceptance = (Mask == 1111) ∧ (Length ≥ 8)
            </div>
          </div>
        </div>

        {/* 4-Bit Mask Mapping Table */}
        <div className="theory-section">
          <h3 className="section-subtitle">
            <Binary size={16} /> 4-Bit Category State Representation
          </h3>
          <p className="theory-text">
            Each password condition corresponds to a dedicated bit flag within a 4-bit binary register [b₃, b₂, b₁, b₀]:
          </p>

          <div className="table-responsive">
            <table className="academic-table mini-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Symbol</th>
                  <th>Bit Position</th>
                  <th>Decimal Mask</th>
                  <th>Binary Mask</th>
                  <th>Character Alphabet (Σ)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Uppercase Letter</strong></td>
                  <td><span className="cat-chip">U</span></td>
                  <td className="code-font">Bit 0 (LSB)</td>
                  <td className="code-font">1</td>
                  <td className="code-font">0001</td>
                  <td className="code-font">[A–Z]</td>
                </tr>
                <tr>
                  <td><strong>Lowercase Letter</strong></td>
                  <td><span className="cat-chip">L</span></td>
                  <td className="code-font">Bit 1</td>
                  <td className="code-font">2</td>
                  <td className="code-font">0010</td>
                  <td className="code-font">[a–z]</td>
                </tr>
                <tr>
                  <td><strong>Digit / Number</strong></td>
                  <td><span className="cat-chip">D</span></td>
                  <td className="code-font">Bit 2</td>
                  <td className="code-font">4</td>
                  <td className="code-font">0100</td>
                  <td className="code-font">[0–9]</td>
                </tr>
                <tr>
                  <td><strong>Special Character</strong></td>
                  <td><span className="cat-chip">S</span></td>
                  <td className="code-font">Bit 3 (MSB)</td>
                  <td className="code-font">8</td>
                  <td className="code-font">1000</td>
                  <td className="code-font">[@, #, $, !, %, ^, &, *, etc.]</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Formal Automaton Tuple & Transitions */}
        <div className="theory-section">
          <h3 className="section-subtitle">
            <Cpu size={16} /> Formal 5-Tuple Automaton Specification: M = (Q, Σ, δ, q0, F)
          </h3>
          <div className="formal-tuple-grid">
            <div className="tuple-box">
              <span className="tuple-sym code-font">Q</span>
              <span className="tuple-desc">
                Set of 16 internal states: <code>{'{q0, q1, q2, ..., q15}'}</code>, representing the power set <i>P</i>({'{U, L, D, S}'}).
              </span>
            </div>
            <div className="tuple-box">
              <span className="tuple-sym code-font">Σ</span>
              <span className="tuple-desc">
                Alphabet of all printable ASCII characters.
              </span>
            </div>
            <div className="tuple-box">
              <span className="tuple-sym code-font">δ</span>
              <span className="tuple-desc">
                Deterministic transition function: <code>δ(qi, c) = q(i | mask(c))</code> computed via bitwise OR.
              </span>
            </div>
            <div className="tuple-box">
              <span className="tuple-sym code-font">q0</span>
              <span className="tuple-desc">
                Start state (mask <code>0000</code>), meaning no conditions are yet satisfied.
              </span>
            </div>
            <div className="tuple-box">
              <span className="tuple-sym code-font">F</span>
              <span className="tuple-desc">
                Accepting category state <code>{'{q15}'}</code> (mask <code>1111</code>), governed by the auxiliary counter condition <code>Length ≥ 8</code>.
              </span>
            </div>
          </div>
        </div>

        {/* Deterministic Transition Rules */}
        <div className="theory-section">
          <h3 className="section-subtitle">
            <Layers size={16} /> Bitwise State Transition Mechanism
          </h3>
          <ul className="academic-bullets">
            <li>
              <strong>Initial State:</strong> The machine begins at <code>q0</code> (mask <code>0000</code>).
            </li>
            <li>
              <strong>State Advance:</strong> For each character <i>c</i>, its category bitmask is computed and combined:
              <br />
              <code className="inline-code">newMask = currentMask | characterMask</code>
            </li>
            <li>
              <strong>Idempotence & Self-Loops:</strong> If a character belongs to an already recognized category, <code>currentMask | charMask = currentMask</code>. The automaton executes a deterministic self-loop without altering the state.
            </li>
            <li>
              <strong>Monotonic Progression:</strong> The state integer <i>i</i> is strictly non-decreasing (<i>i</i><sub>t+1</sub> ≥ <i>i</i><sub>t</sub>), transitioning monotonically toward <code>q15</code>.
            </li>
            <li>
              <strong>Two-Phase Final Acceptance:</strong> Even if the machine reaches category state <code>q15</code>, the string is accepted if and only if the separate length counter also fulfills <i>L</i> ≥ 8.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
