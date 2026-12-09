import React from 'react';
import { BookOpen, Cpu, ShieldCheck } from 'lucide-react';

export default function Header() {
  return (
    <header className="academic-header">
      <div className="header-top-banner">
        <span className="badge-academic">
          <BookOpen size={13} className="badge-icon" />
          TOC Innovative Assignment | DFA-Based Validation
        </span>
        <span className="badge-meta">
          Course: Theory of Computation (CS501) • Semester 5
        </span>
      </div>

      <div className="header-main">
        <div className="header-title-group">
          <div className="header-icon-box">
            <Cpu size={28} className="header-icon" />
          </div>
          <div>
            <h1 className="header-title">Smart Password Strength Checker</h1>
            <p className="header-subtitle">
              Password Validation Using Deterministic Finite Automata (DFA)
            </p>
          </div>
        </div>

        <div className="header-academic-tag">
          <div className="tag-line">
            <strong>Model:</strong> 16-State Deterministic Automaton (4-Bit Power Set)
          </div>
          <div className="tag-subline">
            Formal Grammar & Language Theory Application
          </div>
        </div>
      </div>
    </header>
  );
}

