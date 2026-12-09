import React, { useState, useMemo, useRef } from 'react';
import Header from './components/Header';
import PasswordInput from './components/PasswordInput';
import RequirementChecklist from './components/RequirementChecklist';
import ResultCard from './components/ResultCard';
import DFAVisualizer from './components/DFAVisualizer';
import DFAStateMonitor from './components/DFAStateMonitor';
import TransitionHistory from './components/TransitionHistory';
import ExamplePasswords from './components/ExamplePasswords';
import AboutDFA from './components/AboutDFA';
import { processPasswordDFA } from './dfa/dfaEngine.js';

export default function App() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [hasChecked, setHasChecked] = useState(false);
  const inputRef = useRef(null);
  const resultCardRef = useRef(null);

  // Core DFA engine execution on password update (real-time live evaluation)
  const dfaResult = useMemo(() => {
    return processPasswordDFA(password);
  }, [password]);

  const handlePasswordChange = (val) => {
    setPassword(val);
  };

  const handleClear = () => {
    setPassword('');
    setHasChecked(false);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleCheck = () => {
    setHasChecked(true);
    if (resultCardRef.current) {
      resultCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleSelectExample = (exPassword) => {
    setPassword(exPassword);
    setHasChecked(true);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div className="academic-container">
      {/* Top Academic Header */}
      <Header />

      <main className="main-content">
        {/* Top Grid: Input, Requirements, Results, and Examples */}
        <div className="top-layout-grid">
          {/* Left Column: Input and Requirements Checklist */}
          <div className="layout-col left-col">
            <PasswordInput
              password={password}
              onChange={handlePasswordChange}
              onClear={handleClear}
              onCheck={handleCheck}
              showPassword={showPassword}
              setShowPassword={setShowPassword}
              inputRef={inputRef}
              dfaResult={dfaResult}
            />

            <RequirementChecklist
              dfaResult={dfaResult}
              hasChecked={hasChecked}
            />
          </div>

          {/* Right Column: Verification Result Card and Example Test Cases */}
          <div className="layout-col right-col" ref={resultCardRef}>
            <ResultCard dfaResult={dfaResult} />

            <ExamplePasswords
              onSelectExample={handleSelectExample}
              activePassword={password}
            />
          </div>
        </div>

        {/* Section: Live DFA State Transition Diagram (Real-time SVG Visualizer) */}
        <section className="section-block">
          <DFAVisualizer
            dfaResult={dfaResult}
            password={password}
          />
        </section>

        {/* Section: DFA State Transition Monitor & 16-State Grid */}
        <section className="section-block">
          <DFAStateMonitor dfaResult={dfaResult} />
        </section>

        {/* Section: Step-by-Step Processing History */}
        <section className="section-block">
          <TransitionHistory
            steps={dfaResult.steps}
            password={password}
          />
        </section>

        {/* Section: Theory of Computation Explanation */}
        <section className="section-block">
          <AboutDFA />
        </section>
      </main>

      {/* Academic Prototype Footer */}
      <footer className="academic-footer">
        <div className="footer-content">
          <div className="footer-left">
            <strong>Theory of Computation (CS501)</strong> — Innovative Assignment Prototype
            <span className="footer-sep">|</span>
            Deterministic Finite Automaton for Password Language Validation
          </div>
          <div className="footer-right">
            <span>Academic Prototype • React.js Implementation</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
