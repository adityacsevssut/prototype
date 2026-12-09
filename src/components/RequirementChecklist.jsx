import React from 'react';
import { Check, X, Circle, ListChecks } from 'lucide-react';

export default function RequirementChecklist({ dfaResult, hasChecked }) {
  const {
    hasUppercase,
    hasLowercase,
    hasDigit,
    hasSpecial,
    hasMinLength,
    length,
    password,
  } = dfaResult;

  const isPasswordEntered = password.length > 0;

  const conditions = [
    {
      id: 'uppercase',
      title: 'Uppercase Letter',
      sample: 'A–Z',
      bit: 'Bit 0 (0001)',
      satisfied: hasUppercase,
    },
    {
      id: 'lowercase',
      title: 'Lowercase Letter',
      sample: 'a–z',
      bit: 'Bit 1 (0010)',
      satisfied: hasLowercase,
    },
    {
      id: 'digit',
      title: 'Number / Digit',
      sample: '0–9',
      bit: 'Bit 2 (0100)',
      satisfied: hasDigit,
    },
    {
      id: 'special',
      title: 'Special Character',
      sample: '@, #, $, !, etc.',
      bit: 'Bit 3 (1000)',
      satisfied: hasSpecial,
    },
    {
      id: 'length',
      title: 'Minimum Length',
      sample: '8+ characters',
      bit: `Length Counter (Current: ${length}/8)`,
      satisfied: hasMinLength,
    },
  ];

  return (
    <div className="card requirements-card">
      <div className="card-header">
        <div className="card-title-group">
          <ListChecks size={18} className="card-icon" />
          <h2 className="card-title">Password Requirements (DFA Criteria)</h2>
        </div>
        <span className="card-badge">
          {conditions.filter((c) => c.satisfied).length} / 5 Satisfied
        </span>
      </div>

      <div className="requirements-list">
        {conditions.map((item, index) => {
          let statusClass = 'status-neutral';
          let icon = <Circle size={15} className="req-icon req-icon-neutral" />;

          if (item.satisfied) {
            statusClass = 'status-satisfied';
            icon = <Check size={16} strokeWidth={2.6} className="req-icon req-icon-success" />;
          } else if (hasChecked || isPasswordEntered) {
            // When checked or user is typing, missing conditions show red cross indicator as requested
            statusClass = 'status-unsatisfied';
            icon = <X size={16} strokeWidth={2.6} className="req-icon req-icon-danger" />;
          }

          return (
            <div key={item.id} className={`requirement-item ${statusClass}`}>
              <div className="req-status-icon">{icon}</div>
              <div className="req-details">
                <div className="req-main-line">
                  <span className="req-index">{index + 1}.</span>
                  <span className="req-title">{item.title}</span>
                  <span className="req-sample">({item.sample})</span>
                </div>
                <div className="req-bit-meta">{item.bit}</div>
              </div>
              <div className="req-badge-state">
                {item.satisfied ? (
                  <span className="badge-chip chip-green">Satisfied</span>
                ) : isPasswordEntered ? (
                  <span className="badge-chip chip-red">Missing</span>
                ) : (
                  <span className="badge-chip chip-grey">Pending</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="requirements-footer">
        <p className="note-text">
          <strong>Academic Note:</strong> All 4 category bits must evaluate to 1 (Mask <code>1111</code> = state <code>q15</code>) <strong>and</strong> the separate length counter must be ≥ 8 for DFA acceptance.
        </p>
      </div>
    </div>
  );
}
