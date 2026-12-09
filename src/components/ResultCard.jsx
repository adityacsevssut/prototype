import React from 'react';
import { ShieldCheck, ShieldAlert, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function ResultCard({ dfaResult }) {
  const {
    password,
    length,
    currentMask,
    currentBinary,
    currentState,
    isAccepted,
    hasAllCategories,
    hasMinLength,
    missingConditions,
  } = dfaResult;

  const isPasswordEntered = password.length > 0;

  return (
    <div
      className={`card result-card ${
        !isPasswordEntered
          ? 'result-card-idle'
          : isAccepted
          ? 'result-card-accepted'
          : 'result-card-rejected'
      }`}
    >
      <div className="card-header">
        <div className="card-title-group">
          {isAccepted ? (
            <ShieldCheck size={22} className="result-icon-accepted" />
          ) : (
            <ShieldAlert size={22} className="result-icon-rejected" />
          )}
          <h2 className="card-title">DFA Verification Result</h2>
        </div>
        <div className="status-badge-container">
          {isAccepted ? (
            <span className="result-status-pill status-pill-accepted">
              ACCEPTED
            </span>
          ) : (
            <span className="result-status-pill status-pill-rejected">
              REJECTED
            </span>
          )}
        </div>
      </div>

      <div className="result-body">
        {/* Main Verdict Banner */}
        <div className="verdict-banner">
          <div className="verdict-primary">
            <span className="verdict-label">Strength Evaluation:</span>
            <span
              className={`verdict-value ${
                isAccepted ? 'text-strong' : 'text-weak'
              }`}
            >
              {isAccepted ? 'STRONG PASSWORD' : 'WEAK PASSWORD'}
            </span>
          </div>
          <div className="verdict-message">
            {isAccepted
              ? 'All password conditions are satisfied.'
              : isPasswordEntered
              ? 'Password does not satisfy all required conditions.'
              : 'Enter a password above to begin DFA evaluation.'}
          </div>
        </div>

        {/* Detailed Automaton Metrics Grid */}
        <div className="metrics-grid">
          <div className="metric-box">
            <span className="metric-label">Status</span>
            <span
              className={`metric-value ${
                isAccepted ? 'text-success' : 'text-danger'
              }`}
            >
              {isAccepted ? 'ACCEPTED' : 'REJECTED'}
            </span>
          </div>

          <div className="metric-box">
            <span className="metric-label">Final DFA State</span>
            <span className="metric-value code-font">
              {currentState}
            </span>
          </div>

          <div className="metric-box">
            <span className="metric-label">Binary State (Mask)</span>
            <span className="metric-value code-font">
              {currentBinary}
            </span>
          </div>

          <div className="metric-box">
            <span className="metric-label">Password Length</span>
            <span className="metric-value">
              {length} {length === 1 ? 'character' : 'characters'}
            </span>
          </div>
        </div>

        {/* Missing Conditions Section (When Rejected) */}
        {!isAccepted && isPasswordEntered && missingConditions.length > 0 && (
          <div className="missing-conditions-block">
            <div className="missing-title">
              <AlertTriangle size={15} className="missing-icon" />
              Missing Conditions ({missingConditions.length}):
            </div>
            <ul className="missing-list">
              {missingConditions.map((cond, idx) => (
                <li key={idx} className="missing-item">
                  {cond}
                </li>
              ))}
            </ul>

            {/* Crucial TOC Academic Highlight when categories are 15 but length < 8 */}
            {hasAllCategories && !hasMinLength && (
              <div className="special-academic-callout">
                <strong>Crucial DFA Observation:</strong> Even though the DFA category state is <code>q15</code> (Mask <code>1111</code>), the password is still <strong>REJECTED</strong> because the length is {length} (&lt; 8). The formal acceptance criteria requires: <code>(Mask == 1111) ∧ (Length ≥ 8)</code>.
              </div>
            )}
          </div>
        )}

        {isAccepted && (
          <div className="accepted-confirmation-block">
            <CheckCircle2 size={16} className="accepted-block-icon" />
            <span>
              <strong>Acceptance Verified:</strong> Machine halted in state <code>q15</code> with binary mask <code>1111</code> and length {length} ≥ 8. The password string is accepted by the DFA language <i>L(M)</i>.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
