import React from 'react';
import { History, Table, Terminal } from 'lucide-react';

export default function TransitionHistory({ steps, password }) {
  return (
    <div className="card history-card">
      <div className="card-header">
        <div className="card-title-group">
          <History size={18} className="card-icon" />
          <h2 className="card-title">Password Processing History</h2>
        </div>
        <span className="card-badge">
          {steps.length - 1} Transitions Evaluated
        </span>
      </div>

      <div className="history-body">
        <div className="history-description">
          <p>
            The table below documents the deterministic character-by-character state transitions δ(<i>q</i><sub>curr</sub>, <i>c</i>) → <i>q</i><sub>next</sub> computed for string: <code>"{password || '—'}"</code>.
          </p>
        </div>

        <div className="table-responsive">
          <table className="academic-table">
            <thead>
              <tr>
                <th style={{ width: '8%' }}>Step</th>
                <th style={{ width: '14%' }}>Character</th>
                <th style={{ width: '18%' }}>Category</th>
                <th style={{ width: '18%' }}>Binary Mask</th>
                <th style={{ width: '18%' }}>DFA State</th>
                <th style={{ width: '24%' }}>Transition Details</th>
              </tr>
            </thead>
            <tbody>
              {steps.map((row, index) => {
                const isStart = row.step === 0;
                const isFinal = index === steps.length - 1 && steps.length > 1;
                const isAcceptingState = row.currentState === 'q15';

                let rowClass = '';
                if (isStart) rowClass = 'row-start';
                else if (isFinal && isAcceptingState) rowClass = 'row-final-accept';
                else if (isFinal) rowClass = 'row-final';

                return (
                  <tr key={index} className={rowClass}>
                    <td className="code-font text-center font-bold">
                      {row.step}
                    </td>
                    <td className="code-font text-center">
                      {row.char === '—' ? (
                        <span className="text-muted">—</span>
                      ) : row.char === ' ' ? (
                        <span className="char-badge char-space">␣ (Space)</span>
                      ) : (
                        <span className="char-badge">{row.char}</span>
                      )}
                    </td>
                    <td>
                      <span className={`cat-pill cat-${row.category.toLowerCase()}`}>
                        {row.category}
                      </span>
                    </td>
                    <td className="code-font text-center font-semibold">
                      {row.binaryMask}
                    </td>
                    <td className="code-font text-center">
                      <span
                        className={`state-pill ${
                          row.currentState === 'q15' ? 'state-pill-15' : ''
                        }`}
                      >
                        {row.currentState}
                      </span>
                    </td>
                    <td className="transition-note-cell">
                      {isStart ? (
                        <span className="note-start">Start state initialized</span>
                      ) : row.isSelfLoop ? (
                        <span className="note-selfloop">
                          {row.previousState} ↺ (Self-loop: Category already set)
                        </span>
                      ) : (
                        <span className="note-advance">
                          {row.previousState} → <strong>{row.currentState}</strong> (+Bit {Math.log2(row.charMask)})
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {steps.length === 1 && (
          <div className="empty-history-hint">
            <Terminal size={16} />
            <span>Type any character in the input above to trace live DFA state transitions.</span>
          </div>
        )}
      </div>
    </div>
  );
}
