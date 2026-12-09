import React from 'react';
import { Eye, EyeOff, CheckCircle2, RotateCcw, KeyRound } from 'lucide-react';
import InlineDFATransitionDiagram from './InlineDFATransitionDiagram.jsx';

export default function PasswordInput({
  password,
  onChange,
  onClear,
  onCheck,
  showPassword,
  setShowPassword,
  inputRef,
  dfaResult,
}) {
  return (
    <div className="card input-card">
      <div className="card-header">
        <div className="card-title-group">
          <KeyRound size={18} className="card-icon" />
          <h2 className="card-title">Enter Your Password</h2>
        </div>
        <span className="card-badge">Live Input Processing</span>
      </div>

      <div className="input-container">
        <label htmlFor="password-field" className="input-label">
          Password Input (Live Automaton Feeder):
        </label>

        <div className="input-group">
          <input
            id="password-field"
            ref={inputRef}
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Enter a password to test DFA validation..."
            className="academic-input"
            autoComplete="off"
            spellCheck="false"
          />
          <button
            type="button"
            className="btn-icon-toggle"
            onClick={() => setShowPassword(!showPassword)}
            title={showPassword ? 'Hide password' : 'Show password'}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {/* Live State Diagram & Transition with Proper Input Label */}
        <InlineDFATransitionDiagram
          dfaResult={dfaResult}
          password={password}
        />

        <div className="input-actions-bar">
          <div className="actions-left">
            <button
              type="button"
              className="btn btn-primary"
              onClick={onCheck}
              title="Verify DFA state against acceptance criteria"
            >
              <CheckCircle2 size={16} />
              Check Password
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClear}
              title="Reset automaton to initial state q0"
            >
              <RotateCcw size={16} />
              Clear
            </button>
          </div>

          <div className="input-stats">
            <span className="stat-pill">
              Length: <strong>{password.length}</strong> chars
            </span>
            <span className="stat-pill">
              Stream: {password.length > 0 ? (
                <span className="status-active">● Active Keystroke Feeder</span>
              ) : (
                <span className="status-idle">○ Empty (q0)</span>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
