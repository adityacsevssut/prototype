import React from 'react';
import { Play, Sparkles, Check, X, AlertTriangle } from 'lucide-react';

export default function ExamplePasswords({ onSelectExample, activePassword }) {
  const examples = [
    {
      id: 1,
      title: 'Example 1: Strong Password',
      password: 'Aditya@123',
      badge: 'ACCEPTED',
      badgeClass: 'badge-accepted',
      icon: <Check size={14} />,
      expectedMask: '1111',
      expectedState: 'q15',
      expectedLength: 10,
      description: 'Satisfies all 4 character categories (U, L, D, S) and Length (10 >= 8).',
    },
    {
      id: 2,
      title: 'Example 2: Missing Uppercase & Special',
      password: 'aditya123',
      badge: 'REJECTED',
      badgeClass: 'badge-rejected',
      icon: <X size={14} />,
      expectedMask: '0110',
      expectedState: 'q6',
      expectedLength: 9,
      description: 'Contains Lowercase and Digits only. Lacks Uppercase (bit 0) & Special (bit 3).',
    },
    {
      id: 3,
      title: 'Example 3: Insufficient Length',
      password: 'Ab@123',
      badge: 'REJECTED',
      badgeClass: 'badge-warning',
      icon: <AlertTriangle size={14} />,
      expectedMask: '1111',
      expectedState: 'q15',
      expectedLength: 6,
      description: 'Satisfies all 4 character categories (q15) BUT fails length requirement (6 < 8).',
    },
  ];

  return (
    <div className="card examples-card">
      <div className="card-header">
        <div className="card-title-group">
          <Sparkles size={18} className="card-icon" />
          <h2 className="card-title">Example Password Testing</h2>
        </div>
        <span className="card-badge">Academic Test Cases</span>
      </div>

      <div className="examples-body">
        <p className="examples-intro">
          Click any test case to load it into the DFA execution engine and observe state transitions:
        </p>

        <div className="examples-grid">
          {examples.map((ex) => {
            const isSelected = activePassword === ex.password;

            return (
              <button
                key={ex.id}
                type="button"
                className={`example-btn-card ${isSelected ? 'example-active' : ''}`}
                onClick={() => onSelectExample(ex.password)}
              >
                <div className="example-top-row">
                  <span className="example-title">{ex.title}</span>
                  <span className={`example-verdict-pill ${ex.badgeClass}`}>
                    {ex.icon}
                    {ex.badge}
                  </span>
                </div>

                <div className="example-password-display code-font">
                  <code>{ex.password}</code>
                </div>

                <div className="example-metrics">
                  <span className="metric-chip">
                    Mask: <strong>{ex.expectedMask}</strong>
                  </span>
                  <span className="metric-chip">
                    State: <strong>{ex.expectedState}</strong>
                  </span>
                  <span className="metric-chip">
                    Len: <strong>{ex.expectedLength}</strong>
                  </span>
                </div>

                <p className="example-desc">{ex.description}</p>

                <div className="example-click-hint">
                  <Play size={12} />
                  <span>{isSelected ? 'Currently Loaded' : 'Click to Load & Test'}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

