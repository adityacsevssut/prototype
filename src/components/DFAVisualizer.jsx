import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Sparkles,
  Info,
  Layers,
  Compass,
  ArrowRight,
  Maximize2
} from 'lucide-react';
import { STATE_COORDINATES, DFA_EDGES } from '../dfa/dfaGraphData.js';

export default function DFAVisualizer({ dfaResult, password }) {
  const { steps, isAccepted, currentMask } = dfaResult;
  const totalSteps = steps.length - 1;

  // Active step index being visualized (0 to steps.length - 1)
  const [activeStep, setActiveStep] = useState(totalSteps);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState(800); // ms per step
  const [isAutoSync, setIsAutoSync] = useState(true);
  const [hoveredState, setHoveredState] = useState(null);
  const timerRef = useRef(null);

  // When password updates in real-time while inputting:
  useEffect(() => {
    if (isAutoSync) {
      setActiveStep(steps.length - 1);
    }
  }, [steps.length, isAutoSync]);

  // If activeStep exceeds steps length after backspace
  useEffect(() => {
    if (activeStep > steps.length - 1) {
      setActiveStep(Math.max(0, steps.length - 1));
    }
  }, [steps.length, activeStep]);

  // Stepper Autoplay Timer
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setActiveStep((prev) => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, playSpeed);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, steps.length, playSpeed]);

  const currentStepData = steps[activeStep] || steps[0];

  // Set of states and edges visited up to the current active step
  const visitedStateIndices = new Set();
  const traversedEdges = new Set(); // format: `${from}->${to}`

  for (let i = 0; i <= activeStep; i++) {
    const s = steps[i];
    visitedStateIndices.add(s.currentMask);
    if (i > 0 && s.previousMask !== s.currentMask) {
      traversedEdges.add(`${s.previousMask}->${s.currentMask}`);
    }
  }

  // Identify current active edge
  const activeEdgeKey =
    activeStep > 0 && currentStepData.previousMask !== currentStepData.currentMask
      ? `${currentStepData.previousMask}->${currentStepData.currentMask}`
      : null;

  // Stepper control handlers
  const handleRewind = () => {
    setIsPlaying(false);
    setIsAutoSync(false);
    setActiveStep(0);
  };

  const handleStepPrev = () => {
    setIsPlaying(false);
    setIsAutoSync(false);
    setActiveStep((prev) => Math.max(0, prev - 1));
  };

  const handleTogglePlay = () => {
    if (activeStep >= steps.length - 1) {
      setActiveStep(0);
    }
    setIsAutoSync(false);
    setIsPlaying(!isPlaying);
  };

  const handleStepNext = () => {
    setIsPlaying(false);
    setIsAutoSync(false);
    setActiveStep((prev) => Math.min(steps.length - 1, prev + 1));
  };

  const handleFastForward = () => {
    setIsPlaying(false);
    setIsAutoSync(true);
    setActiveStep(steps.length - 1);
  };

  return (
    <div className="card dfa-visualizer-card">
      <div className="card-header">
        <div className="card-title-group">
          <Compass size={20} className="card-icon" />
          <div>
            <h2 className="card-title">Live DFA State Transition Diagram</h2>
            <p className="card-subtitle-small">
              Real-time 16-State Boolean Hypercube Lattice Visualizer (Updates as you type)
            </p>
          </div>
        </div>
        <div className="visualizer-header-badges">
          <span className="live-indicator-pill">
            <span className="live-pulse-dot"></span>
            {isAutoSync ? 'Live Keystroke Sync' : 'Manual Inspection Mode'}
          </span>
        </div>
      </div>

      <div className="visualizer-body">
        {/* Dynamic Character Tape (Input Stream) */}
        <div className="tape-container">
          <div className="tape-header-bar">
            <span className="tape-title">Automaton Input Tape (&Sigma;* Stream):</span>
            <span className="tape-counter">
              Step {activeStep} / {totalSteps}
            </span>
          </div>

          <div className="tape-scroll-wrapper">
            <div className="tape-cells-row">
              {steps.map((st, idx) => {
                const isActive = idx === activeStep;
                const isPassed = idx < activeStep;
                const charDisplay =
                  st.step === 0 ? 'q₀' : st.char === ' ' ? '␣' : st.char;

                let catClass = 'tape-cat-neutral';
                if (st.category === 'Uppercase') catClass = 'tape-cat-upper';
                else if (st.category === 'Lowercase') catClass = 'tape-cat-lower';
                else if (st.category === 'Digit') catClass = 'tape-cat-digit';
                else if (st.category === 'Special') catClass = 'tape-cat-special';

                return (
                  <button
                    key={idx}
                    type="button"
                    className={`tape-cell ${isActive ? 'tape-cell-active' : ''} ${
                      isPassed ? 'tape-cell-passed' : ''
                    } ${catClass}`}
                    onClick={() => {
                      setIsPlaying(false);
                      setIsAutoSync(idx === steps.length - 1);
                      setActiveStep(idx);
                    }}
                    title={`Step ${st.step}: '${st.char}' (${st.category}) -> ${st.currentState}`}
                  >
                    {isActive && <div className="tape-head-marker">▼</div>}
                    <span className="tape-char-symbol code-font">{charDisplay}</span>
                    <span className="tape-step-index">{st.step === 0 ? 'Start' : st.step}</span>
                    <span className="tape-cell-state code-font">{st.currentState}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Playback Controls & Transition Status Bar */}
        <div className="visualizer-controls-bar">
          <div className="playback-buttons">
            <button
              type="button"
              className="ctrl-btn"
              onClick={handleRewind}
              title="Rewind to Step 0 (Start State q0)"
              disabled={activeStep === 0}
            >
              <SkipBack size={15} />
            </button>
            <button
              type="button"
              className="ctrl-btn"
              onClick={handleStepPrev}
              title="Step backward 1 character"
              disabled={activeStep === 0}
            >
              ◀
            </button>
            <button
              type="button"
              className={`ctrl-btn ctrl-btn-play ${isPlaying ? 'ctrl-btn-active' : ''}`}
              onClick={handleTogglePlay}
              title={isPlaying ? 'Pause Stepper' : 'Play Step-by-Step DFA Walkthrough'}
            >
              {isPlaying ? <Pause size={15} /> : <Play size={15} />}
              <span>{isPlaying ? 'Pause' : 'Play Walkthrough'}</span>
            </button>
            <button
              type="button"
              className="ctrl-btn"
              onClick={handleStepNext}
              title="Step forward 1 character"
              disabled={activeStep >= steps.length - 1}
            >
              ▶
            </button>
            <button
              type="button"
              className="ctrl-btn"
              onClick={handleFastForward}
              title="Jump to current latest character"
              disabled={activeStep === steps.length - 1 && isAutoSync}
            >
              <SkipForward size={15} />
            </button>
          </div>

          <div className="stepper-speed-group">
            <span className="speed-label">Speed:</span>
            {[
              { label: '0.5x', ms: 1200 },
              { label: '1x', ms: 800 },
              { label: '2x', ms: 400 },
            ].map((spd) => (
              <button
                key={spd.label}
                type="button"
                className={`speed-pill ${playSpeed === spd.ms ? 'speed-pill-active' : ''}`}
                onClick={() => setPlaySpeed(spd.ms)}
              >
                {spd.label}
              </button>
            ))}
          </div>

          {!isAutoSync && (
            <button
              type="button"
              className="btn-sync-live"
              onClick={handleFastForward}
              title="Re-synchronize with live input keystrokes"
            >
              <RotateCcw size={13} />
              Sync to Live Input
            </button>
          )}
        </div>

        {/* Live Step Transition Banner */}
        <div className="active-transition-banner">
          <div className="banner-segment">
            <span className="seg-label">Reading Symbol:</span>
            <span className="seg-val-char code-font">
              {currentStepData.step === 0 ? '— (Start)' : `'${currentStepData.char}'`}
            </span>
          </div>

          <div className="banner-segment">
            <span className="seg-label">Category Classification:</span>
            <span className="seg-val-cat">
              {currentStepData.category}
            </span>
          </div>

          <div className="banner-segment flex-2">
            <span className="seg-label">DFA Transition δ:</span>
            <div className="seg-val-formula code-font">
              {currentStepData.step === 0 ? (
                <span>&delta;(Start) &rarr; <strong>q0</strong> (0000)</span>
              ) : currentStepData.isSelfLoop ? (
                <span className="text-amber">
                  &delta;({currentStepData.previousState}, '{currentStepData.char}') ={' '}
                  <strong>{currentStepData.currentState}</strong> ↺ (Self-loop: Category already set)
                </span>
              ) : (
                <span className="text-blue">
                  &delta;({currentStepData.previousState}, '{currentStepData.char}') ={' '}
                  <strong>{currentStepData.currentState}</strong> &rarr; Mask {currentStepData.binaryMask}
                </span>
              )}
            </div>
          </div>

          <div className="banner-segment">
            <span className="seg-label">Machine State:</span>
            <span
              className={`seg-val-state code-font ${
                currentStepData.currentState === 'q15'
                  ? 'state-text-accepting'
                  : 'state-text-regular'
              }`}
            >
              {currentStepData.currentState}
            </span>
          </div>
        </div>

        {/* SVG Automaton State Graph */}
        <div className="svg-diagram-wrapper">
          <div className="svg-legend-bar">
            <div className="legend-items-left">
              <span className="svg-leg-item">
                <span className="leg-node leg-start"></span> q0: Start State
              </span>
              <span className="svg-leg-item">
                <span className="leg-node leg-active"></span> Active State ({currentStepData.currentState})
              </span>
              <span className="svg-leg-item">
                <span className="leg-node leg-traversed"></span> Traversed State
              </span>
              <span className="svg-leg-item">
                <span className="leg-node leg-accept"></span> q15: Category Accepting (F)
              </span>
            </div>
            <div className="legend-items-right">
              <span className="leg-edge-sample leg-edge-traversed"></span> Active Path
              <span className="leg-edge-sample leg-edge-structural"></span> Structural Transition
            </div>
          </div>

          <svg
            className="automaton-svg"
            viewBox="0 0 750 410"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              {/* Arrow Marker: Structural Faint */}
              <marker
                id="arrow-structural"
                viewBox="0 0 10 10"
                refX="25"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#cbd5e1" />
              </marker>

              {/* Arrow Marker: Traversed Path */}
              <marker
                id="arrow-traversed"
                viewBox="0 0 10 10"
                refX="26"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
              </marker>

              {/* Arrow Marker: Active Transition */}
              <marker
                id="arrow-active"
                viewBox="0 0 10 10"
                refX="28"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#1e3a8a" />
              </marker>

              {/* Start Arrow Marker */}
              <marker
                id="arrow-start"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f2b48" />
              </marker>

              {/* Gradient for Active Transition Edge */}
              <linearGradient id="activeEdgeGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#1e3a8a" />
              </linearGradient>

              {/* Filter for glowing effect */}
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Layer Background Guides */}
            {[
              { x: 65, label: 'Layer 0: 0 Bits (Start)' },
              { x: 205, label: 'Layer 1: 1 Bit (U, L, D, S)' },
              { x: 365, label: 'Layer 2: 2 Bits' },
              { x: 525, label: 'Layer 3: 3 Bits' },
              { x: 675, label: 'Layer 4: 4 Bits (q15)' },
            ].map((col, idx) => (
              <g key={idx} className="svg-layer-guide">
                <line
                  x1={col.x}
                  y1={20}
                  x2={col.x}
                  y2={390}
                  stroke="#f1f5f9"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <text
                  x={col.x}
                  y={14}
                  textAnchor="middle"
                  fontSize="9.5"
                  fill="#94a3b8"
                  fontWeight="600"
                >
                  {col.label}
                </text>
              </g>
            ))}

            {/* 1. Structural Edges (Faint Background) */}
            <g className="structural-edges">
              {DFA_EDGES.map((edge, idx) => {
                const fromCoord = STATE_COORDINATES[edge.from];
                const toCoord = STATE_COORDINATES[edge.to];
                const key = `${edge.from}->${edge.to}`;
                const isTraversed = traversedEdges.has(key);
                const isActive = activeEdgeKey === key;

                // Don't draw faint if traversed or active (will draw on top layer)
                if (isTraversed || isActive) return null;

                // Curved bezier path
                const dx = toCoord.x - fromCoord.x;
                const dy = toCoord.y - fromCoord.y;
                const cx1 = fromCoord.x + dx * 0.45;
                const cy1 = fromCoord.y;
                const cx2 = fromCoord.x + dx * 0.55;
                const cy2 = toCoord.y;

                return (
                  <path
                    key={idx}
                    d={`M ${fromCoord.x} ${fromCoord.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${toCoord.x} ${toCoord.y}`}
                    stroke="#e2e8f0"
                    strokeWidth="1.2"
                    fill="none"
                    markerEnd="url(#arrow-structural)"
                  />
                );
              })}
            </g>

            {/* 2. Traversed Historical Edges (Blue Path) */}
            <g className="traversed-edges">
              {DFA_EDGES.map((edge, idx) => {
                const key = `${edge.from}->${edge.to}`;
                const isTraversed = traversedEdges.has(key);
                const isActive = activeEdgeKey === key;

                if (!isTraversed || isActive) return null;

                const fromCoord = STATE_COORDINATES[edge.from];
                const toCoord = STATE_COORDINATES[edge.to];
                const dx = toCoord.x - fromCoord.x;
                const cx1 = fromCoord.x + dx * 0.45;
                const cy1 = fromCoord.y;
                const cx2 = fromCoord.x + dx * 0.55;
                const cy2 = toCoord.y;

                return (
                  <path
                    key={`trav-${idx}`}
                    d={`M ${fromCoord.x} ${fromCoord.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${toCoord.x} ${toCoord.y}`}
                    stroke="#0284c7"
                    strokeWidth="2.2"
                    fill="none"
                    markerEnd="url(#arrow-traversed)"
                  />
                );
              })}
            </g>

            {/* 3. Active Transition Edge (Prominent & Glowing) */}
            {activeEdgeKey && (() => {
              const [fromStr, toStr] = activeEdgeKey.split('->');
              const fromCoord = STATE_COORDINATES[parseInt(fromStr, 10)];
              const toCoord = STATE_COORDINATES[parseInt(toStr, 10)];
              const dx = toCoord.x - fromCoord.x;
              const cx1 = fromCoord.x + dx * 0.45;
              const cy1 = fromCoord.y;
              const cx2 = fromCoord.x + dx * 0.55;
              const cy2 = toCoord.y;
              const midX = (fromCoord.x + toCoord.x) / 2;
              const midY = (fromCoord.y + toCoord.y) / 2 - 10;

              return (
                <g className="active-edge-group">
                  {/* Glowing background stroke */}
                  <path
                    d={`M ${fromCoord.x} ${fromCoord.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${toCoord.x} ${toCoord.y}`}
                    stroke="#93c5fd"
                    strokeWidth="6"
                    strokeOpacity="0.6"
                    fill="none"
                    filter="url(#glow)"
                  />
                  {/* Foreground active stroke */}
                  <path
                    d={`M ${fromCoord.x} ${fromCoord.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${toCoord.x} ${toCoord.y}`}
                    stroke="#1e3a8a"
                    strokeWidth="3.2"
                    fill="none"
                    markerEnd="url(#arrow-active)"
                    className="animated-active-edge"
                  />
                  {/* Transition symbol tag on edge */}
                  <rect
                    x={midX - 16}
                    y={midY - 8}
                    width="32"
                    height="16"
                    rx="3"
                    fill="#1e3a8a"
                  />
                  <text
                    x={midX}
                    y={midY + 4}
                    textAnchor="middle"
                    fontSize="9.5"
                    fill="#ffffff"
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    +{currentStepData.category.charAt(0)}
                  </text>
                </g>
              );
            })()}

            {/* 4. Self-Loop Indicator (When active transition is a self-loop) */}
            {currentStepData.step > 0 && currentStepData.isSelfLoop && (() => {
              const activeNodeCoord = STATE_COORDINATES[currentStepData.currentMask];
              const { x, y } = activeNodeCoord;
              // Arc above node
              return (
                <g className="self-loop-group">
                  <path
                    d={`M ${x - 12} ${y - 18} C ${x - 24} ${y - 48}, ${x + 24} ${y - 48}, ${x + 12} ${y - 18}`}
                    fill="none"
                    stroke="#b45309"
                    strokeWidth="2.5"
                    strokeDasharray="3 3"
                    markerEnd="url(#arrow-active)"
                  />
                  <rect
                    x={x - 26}
                    y={y - 54}
                    width="52"
                    height="14"
                    rx="3"
                    fill="#fef3c7"
                    stroke="#f59e0b"
                    strokeWidth="1"
                  />
                  <text
                    x={x}
                    y={y - 43}
                    textAnchor="middle"
                    fontSize="8"
                    fill="#92400e"
                    fontWeight="700"
                  >
                    ↺ Self-Loop
                  </text>
                </g>
              );
            })()}

            {/* Start Arrow into q0 */}
            <g className="start-arrow-pointer">
              <line
                x1="18"
                y1="200"
                x2="42"
                y2="200"
                stroke="#0f2b48"
                strokeWidth="2.5"
                markerEnd="url(#arrow-start)"
              />
              <text
                x="28"
                y="192"
                textAnchor="middle"
                fontSize="10"
                fontWeight="800"
                fill="#0f2b48"
              >
                Start
              </text>
            </g>

            {/* 5. Automaton State Nodes (q0 to q15) */}
            {Object.entries(STATE_COORDINATES).map(([stateKey, coord]) => {
              const stateIndex = parseInt(stateKey, 10);
              const isCurrent = currentStepData.currentMask === stateIndex;
              const isVisited = visitedStateIndices.has(stateIndex);
              const isStart = stateIndex === 0;
              const isAccepting = stateIndex === 15;
              const isHovered = hoveredState === stateIndex;

              let fillColor = '#ffffff';
              let strokeColor = '#cbd5e1';
              let textColor = '#1e293b';
              let strokeWidth = 1.8;

              if (isVisited) {
                fillColor = '#f0f9ff';
                strokeColor = '#0284c7';
                textColor = '#0369a1';
                strokeWidth = 2;
              }

              if (isCurrent) {
                fillColor = '#0f2b48';
                strokeColor = '#3b82f6';
                textColor = '#ffffff';
                strokeWidth = 3;
              }

              return (
                <g
                  key={stateIndex}
                  className="state-node-group"
                  onMouseEnter={() => setHoveredState(stateIndex)}
                  onMouseLeave={() => setHoveredState(null)}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Animated Beacon Ring around Current State */}
                  {isCurrent && (
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r="29"
                      fill="none"
                      stroke="#60a5fa"
                      strokeWidth="2.5"
                      className="beacon-animated-ring"
                    />
                  )}

                  {/* Accepting State Outer Concentric Ring (Double Circle) */}
                  {isAccepting && (
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r="26"
                      fill="none"
                      stroke={isCurrent ? '#86efac' : '#15803d'}
                      strokeWidth={isCurrent ? '2.5' : '2'}
                      strokeDasharray={isCurrent ? 'none' : 'none'}
                    />
                  )}

                  {/* Main Node Circle */}
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r="21"
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    filter={isCurrent ? 'url(#glow)' : undefined}
                  />

                  {/* Node Name */}
                  <text
                    x={coord.x}
                    y={coord.y - 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="11.5"
                    fontWeight="800"
                    fontFamily="monospace"
                    fill={textColor}
                  >
                    {coord.name}
                  </text>

                  {/* Node Binary Mask Label underneath */}
                  <text
                    x={coord.x}
                    y={coord.y + 11}
                    textAnchor="middle"
                    fontSize="7.5"
                    fontWeight="600"
                    fontFamily="monospace"
                    fill={isCurrent ? '#93c5fd' : '#64748b'}
                  >
                    {coord.binary}
                  </text>

                  {/* Category chip label outside */}
                  <text
                    x={coord.x}
                    y={coord.y + 32}
                    textAnchor="middle"
                    fontSize="8"
                    fontWeight="700"
                    fill={isCurrent ? '#0f2b48' : '#64748b'}
                  >
                    {coord.label}
                  </text>

                  {/* Hover or Current Status Badge */}
                  {isCurrent && (
                    <g transform={`translate(${coord.x}, ${coord.y - 33})`}>
                      <rect
                        x="-24"
                        y="-10"
                        width="48"
                        height="14"
                        rx="3"
                        fill="#2563eb"
                      />
                      <text
                        x="0"
                        y="0"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize="7.5"
                        fontWeight="800"
                        fill="#ffffff"
                      >
                        CURRENT
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Academic Exploration Footnote */}
        <div className="visualizer-footer-note">
          <Info size={15} className="note-icon" />
          <p>
            <strong>Live Graph Interpretation:</strong> As you type in the password input above, the automaton evaluates each character symbol <i>c</i> &isin; &Sigma;, identifies its category, and advances along the directed lattice edges &delta;(<i>q</i><sub>prev</sub>, <i>c</i>) &rarr; <i>q</i><sub>next</sub>. When symbols from an already discovered category recur, the automaton executes a deterministic <strong>self-loop</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}
