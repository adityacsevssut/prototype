import React from 'react';
import { Activity, ArrowRight, Info, CheckCircle2 } from 'lucide-react';
import { DFA_STATES } from '../dfa/dfaStates';

export default function DFAStateMonitor({ dfaResult }) {
  const {
    currentState,
    currentMask,
    currentBinary,
    lastProcessedChar,
    lastCategory,
    previousState,
    nextState,
    length,
  } = dfaResult;

  return (
    <div className="card monitor-card">
      <div className="card-header">
        <div className="card-title-group">
          <Activity size={18} className="card-icon" />
          <h2 className="card-title">DFA State Transition Monitor</h2>
        </div>
        <span className="card-badge">Deterministic Runtime Telemetry</span>
      </div>

      <div className="monitor-body">
        {/* Dynamic Transition Dashboard */}
        <div className="telemetry-dashboard">
          <div className="telemetry-box highlight-state">
            <span className="telemetry-label">Current State</span>
            <span className="telemetry-val-primary code-font">{currentState}</span>
            <span className="telemetry-sub">Mask: {currentBinary} (Dec: {currentMask})</span>
          </div>

          <div className="telemetry-box">
            <span className="telemetry-label">Char Processed</span>
            <span className="telemetry-val-char code-font">
              {lastProcessedChar === ' ' ? '␣ (Space)' : lastProcessedChar}
            </span>
            <span className="telemetry-sub">Symbol: Σ</span>
          </div>

          <div className="telemetry-box">
            <span className="telemetry-label">Character Category</span>
            <span className="telemetry-val category-badge">
              {lastCategory}
            </span>
            <span className="telemetry-sub">Classification</span>
          </div>

          <div className="telemetry-box transition-flow-box">
            <span className="telemetry-label">Step Transition (δ)</span>
            <div className="transition-flow">
              <span className="flow-state code-font">{previousState}</span>
              <ArrowRight size={14} className="flow-arrow" />
              <span className="flow-state flow-next code-font">{nextState}</span>
            </div>
            <span className="telemetry-sub">
              {previousState === nextState ? 'Self-Loop' : 'State Advance'}
            </span>
          </div>
        </div>

        {/* 16-State Automaton Visualization Grid */}
        <div className="automaton-visual-section">
          <div className="visual-header">
            <h3 className="visual-title">16-State Automaton Grid (Q = {'{q0 ... q15}'})</h3>
            <div className="visual-legend">
              <span className="legend-item">
                <span className="legend-dot dot-start"></span> Start State (q0)
              </span>
              <span className="legend-item">
                <span className="legend-dot dot-current"></span> Current State ({currentState})
              </span>
              <span className="legend-item">
                <span className="legend-dot dot-accepting"></span> Category Accepting (q15)
              </span>
            </div>
          </div>

          <div className="states-grid">
            {DFA_STATES.map((state) => {
              const isCurrent = state.stateIndex === currentMask;
              const isStart = state.isStart;
              const isAccepting = state.isCategoryAccepting;

              let stateClass = 'state-cell';
              if (isCurrent) stateClass += ' state-cell-current';
              if (isStart) stateClass += ' state-cell-start';
              if (isAccepting) stateClass += ' state-cell-accepting';

              return (
                <div
                  key={state.stateIndex}
                  className={stateClass}
                  title={`State ${state.stateName} | Mask ${state.binary} | Categories: ${state.description}`}
                >
                  <div className="state-cell-top">
                    <span className="state-cell-name code-font">{state.stateName}</span>
                    {isCurrent && <span className="active-tag">Active</span>}
                    {isStart && !isCurrent && <span className="start-tag">Start</span>}
                    {isAccepting && !isCurrent && <span className="accept-tag">F</span>}
                  </div>
                  <div className="state-cell-binary code-font">{state.binary}</div>
                  <div className="state-cell-cats">
                    {state.satisfiedCategories.length > 0 ? (
                      state.satisfiedCategories.map((c) => (
                        <span key={c} className="cat-chip">
                          {c}
                        </span>
                      ))
                    ) : (
                      <span className="cat-chip-empty">∅</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Academic Note Required in Section 6 */}
          <div className="monitor-academic-note">
            <Info size={16} className="note-icon" />
            <div className="note-content">
              <strong>Formal Verification Note:</strong> State <code>q15</code> (binary <code>1111</code>) represents the category-accepting state where all four character sets [U, L, D, S] have been observed. However, per the formal definition of our password language, final acceptance strictly mandates the conjunction:
              <div className="formula-callout code-font">
                Acceptance = (DFA_State == q15) ∧ (Length ≥ 8)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
