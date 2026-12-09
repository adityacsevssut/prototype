import React, { useState } from 'react';
import { GitCommit, ArrowRight, RotateCcw, CheckCircle2, Layers, Cpu, Maximize2 } from 'lucide-react';
import { DFA_STATES } from '../dfa/dfaStates.js';
import { STATE_COORDINATES, DFA_EDGES } from '../dfa/dfaGraphData.js';

export default function InlineDFATransitionDiagram({ dfaResult, password }) {
  // Default to 'full' 16-state transition diagram as requested by the user
  const [viewMode, setViewMode] = useState('full'); // 'full' | 'focused' | 'chain'
  const [hoveredState, setHoveredState] = useState(null);

  const {
    steps,
    currentState,
    currentMask,
    currentBinary,
    lastProcessedChar,
    lastCategory,
    previousState,
    nextState,
  } = dfaResult;

  const isPasswordEntered = password && password.length > 0;
  const lastStep = steps[steps.length - 1];
  const isSelfLoop = lastStep ? lastStep.isSelfLoop : false;
  const isCurrentAccepting = currentState === 'q15';

  const prevStateMeta = DFA_STATES.find((s) => s.stateName === previousState) || DFA_STATES[0];
  const currStateMeta = DFA_STATES.find((s) => s.stateName === currentState) || DFA_STATES[0];

  // Set of states and edges visited
  const visitedStateIndices = new Set();
  const traversedEdges = new Set(); // format: `${from}->${to}`

  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    visitedStateIndices.add(s.currentMask);
    if (i > 0 && s.previousMask !== s.currentMask) {
      traversedEdges.add(`${s.previousMask}->${s.currentMask}`);
    }
  }

  // Identify current active edge
  const activeEdgeKey =
    steps.length > 1 && lastStep.previousMask !== lastStep.currentMask
      ? `${lastStep.previousMask}->${lastStep.currentMask}`
      : null;

  return (
    <div className="inline-dfa-diagram-card">
      {/* Top Header Bar with Tabs */}
      <div className="diagram-top-bar">
        <div className="diagram-title-group">
          <GitCommit size={15} className="diagram-icon" />
          <span className="diagram-heading">DFA State Transition Diagram (Live)</span>
        </div>

        <div className="diagram-view-tabs">
          <button
            type="button"
            className={`diagram-tab-btn ${viewMode === 'full' ? 'tab-btn-active' : ''}`}
            onClick={() => setViewMode('full')}
            title="Show full 16-state automaton graph with all transitions and active path"
          >
            Full 16-State Diagram
          </button>
          <button
            type="button"
            className={`diagram-tab-btn ${viewMode === 'focused' ? 'tab-btn-active' : ''}`}
            onClick={() => setViewMode('focused')}
            title="Show focused state-to-state closeup for the latest input symbol"
          >
            Step Transition
          </button>
          <button
            type="button"
            className={`diagram-tab-btn ${viewMode === 'chain' ? 'tab-btn-active' : ''}`}
            onClick={() => setViewMode('chain')}
            title="Show complete sequence path of states traversed so far"
            disabled={!isPasswordEntered}
          >
            Path Chain ({steps.length - 1})
          </button>
        </div>
      </div>

      {/* Prominent Live Transition Status Banner with Proper Input Label */}
      <div className="inline-live-transition-banner">
        <div className="live-banner-item">
          <span className="banner-sub-label">Input Symbol (&Sigma;):</span>
          <span className="banner-symbol-val code-font">
            {isPasswordEntered
              ? lastProcessedChar === ' '
                ? '␣ (Space)'
                : `'${lastProcessedChar}'`
              : '— (Start)'}
          </span>
          <span className="banner-sub-tag">
            {isPasswordEntered ? lastCategory : 'Awaiting input'}
          </span>
        </div>

        <div className="live-banner-item live-banner-formula">
          <span className="banner-sub-label">Transition Function &delta;:</span>
          <div className="banner-formula-text code-font">
            {!isPasswordEntered ? (
              <span className="text-muted">&delta;(Start) &rarr; <strong>q0</strong> (Initial State)</span>
            ) : isSelfLoop ? (
              <span className="text-amber">
                &delta;({previousState}, <strong className="text-symbol">'{lastProcessedChar}'</strong>) ={' '}
                <strong className="text-state">{currentState}</strong> ↺{' '}
                <span className="formula-desc">[Self-Loop: Category already present &bull; Mask {currentBinary}]</span>
              </span>
            ) : (
              <span className="text-blue">
                &delta;({previousState}, <strong className="text-symbol">'{lastProcessedChar}'</strong>) &rarr;{' '}
                <strong className="text-state">{currentState}</strong>{' '}
                <span className="formula-desc">[State Advance &bull; New Mask: {currentBinary}]</span>
              </span>
            )}
          </div>
        </div>

        <div className="live-banner-item live-banner-state">
          <span className="banner-sub-label">Current DFA State:</span>
          <span className={`banner-current-state code-font ${isCurrentAccepting ? 'state-accepted' : ''}`}>
            {currentState}
          </span>
          <span className="banner-mask-sub code-font">({currentBinary})</span>
        </div>
      </div>

      {/* VIEW 1: FULL 16-STATE TRANSITION DIAGRAM */}
      {viewMode === 'full' && (
        <div className="full-automaton-inline-canvas">
          <svg
            className="full-inline-svg"
            viewBox="0 0 740 380"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              {/* Markers */}
              <marker
                id="inline-arrow-faint"
                viewBox="0 0 10 10"
                refX="25"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#cbd5e1" />
              </marker>

              <marker
                id="inline-arrow-traversed"
                viewBox="0 0 10 10"
                refX="26"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7" />
              </marker>

              <marker
                id="inline-arrow-active"
                viewBox="0 0 10 10"
                refX="27"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#1e3a8a" />
              </marker>

              <marker
                id="inline-arrow-start-full"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f2b48" />
              </marker>

              <filter id="inline-glow-full" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Layer Column Divider Guides */}
            {[
              { x: 65, label: 'Layer 0: 0 Bits' },
              { x: 205, label: 'Layer 1: 1 Bit' },
              { x: 365, label: 'Layer 2: 2 Bits' },
              { x: 525, label: 'Layer 3: 3 Bits' },
              { x: 675, label: 'Layer 4: 4 Bits (q15)' },
            ].map((col, idx) => (
              <g key={idx}>
                <line
                  x1={col.x}
                  y1={20}
                  x2={col.x}
                  y2={365}
                  stroke="#f1f5f9"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                />
                <text
                  x={col.x}
                  y={13}
                  textAnchor="middle"
                  fontSize="8.5"
                  fill="#94a3b8"
                  fontWeight="600"
                >
                  {col.label}
                </text>
              </g>
            ))}

            {/* 1. Structural Faint Edges */}
            <g className="structural-edges">
              {DFA_EDGES.map((edge, idx) => {
                const fromCoord = STATE_COORDINATES[edge.from];
                const toCoord = STATE_COORDINATES[edge.to];
                const key = `${edge.from}->${edge.to}`;
                const isTraversed = traversedEdges.has(key);
                const isActive = activeEdgeKey === key;

                if (isTraversed || isActive) return null;

                const dx = toCoord.x - fromCoord.x;
                const cx1 = fromCoord.x + dx * 0.45;
                const cy1 = fromCoord.y;
                const cx2 = fromCoord.x + dx * 0.55;
                const cy2 = toCoord.y;

                return (
                  <path
                    key={idx}
                    d={`M ${fromCoord.x} ${fromCoord.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${toCoord.x} ${toCoord.y}`}
                    stroke="#e2e8f0"
                    strokeWidth="1.1"
                    fill="none"
                    markerEnd="url(#inline-arrow-faint)"
                  />
                );
              })}
            </g>

            {/* 2. Traversed Path Edges (Blue History Trail) */}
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
                    markerEnd="url(#inline-arrow-traversed)"
                  />
                );
              })}
            </g>

            {/* 3. Active Forward Transition Edge with PROPER INPUT LABEL */}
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
              const midY = (fromCoord.y + toCoord.y) / 2 - 12;

              return (
                <g className="active-edge-group">
                  {/* Glowing background stroke */}
                  <path
                    d={`M ${fromCoord.x} ${fromCoord.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${toCoord.x} ${toCoord.y}`}
                    stroke="#93c5fd"
                    strokeWidth="6"
                    strokeOpacity="0.6"
                    fill="none"
                    filter="url(#inline-glow-full)"
                  />
                  {/* Foreground active stroke */}
                  <path
                    d={`M ${fromCoord.x} ${fromCoord.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${toCoord.x} ${toCoord.y}`}
                    stroke="#1e3a8a"
                    strokeWidth="3.2"
                    fill="none"
                    markerEnd="url(#inline-arrow-active)"
                    className="animated-active-edge"
                  />
                  {/* PROPER INPUT LABEL BADGE ON ACTIVE TRANSITION */}
                  <g transform={`translate(${midX}, ${midY})`}>
                    <rect
                      x="-38"
                      y="-11"
                      width="76"
                      height="20"
                      rx="3"
                      fill="#1e3a8a"
                      stroke="#3b82f6"
                      strokeWidth="1.2"
                    />
                    <text
                      x="0"
                      y="3"
                      textAnchor="middle"
                      fontSize="9"
                      fill="#ffffff"
                      fontWeight="800"
                      fontFamily="monospace"
                    >
                      '{lastProcessedChar}' [{lastCategory.charAt(0)}]
                    </text>
                  </g>
                </g>
              );
            })()}

            {/* 4. Active Self-Loop Arc with PROPER INPUT LABEL */}
            {isPasswordEntered && isSelfLoop && (() => {
              const activeNodeCoord = STATE_COORDINATES[currentMask];
              if (!activeNodeCoord) return null;
              const { x, y } = activeNodeCoord;

              return (
                <g className="inline-self-loop-group">
                  {/* Looping Arc */}
                  <path
                    d={`M ${x - 12} ${y - 18} C ${x - 26} ${y - 50}, ${x + 26} ${y - 50}, ${x + 12} ${y - 18}`}
                    fill="none"
                    stroke="#b45309"
                    strokeWidth="2.8"
                    strokeDasharray="4 2"
                    markerEnd="url(#inline-arrow-active)"
                  />
                  {/* PROPER INPUT LABEL BADGE FOR SELF LOOP */}
                  <g transform={`translate(${x}, ${y - 54})`}>
                    <rect
                      x="-42"
                      y="-10"
                      width="84"
                      height="18"
                      rx="3"
                      fill="#fffbeb"
                      stroke="#f59e0b"
                      strokeWidth="1.2"
                    />
                    <text
                      x="0"
                      y="2"
                      textAnchor="middle"
                      fontSize="8.5"
                      fill="#92400e"
                      fontWeight="800"
                      fontFamily="monospace"
                    >
                      '{lastProcessedChar}' ↺ [{lastCategory}]
                    </text>
                  </g>
                </g>
              );
            })()}

            {/* Start Arrow into q0 */}
            <g className="start-arrow-group">
              <line
                x1="18"
                y1="195"
                x2="42"
                y2="195"
                stroke="#0f2b48"
                strokeWidth="2.5"
                markerEnd="url(#inline-arrow-start-full)"
              />
              <text
                x="28"
                y="187"
                textAnchor="middle"
                fontSize="9"
                fontWeight="800"
                fill="#0f2b48"
              >
                Start
              </text>
            </g>

            {/* 5. All 16 Automaton State Nodes (q0 to q15) */}
            {Object.entries(STATE_COORDINATES).map(([stateKey, coord]) => {
              const stateIndex = parseInt(stateKey, 10);
              const isCurrent = currentMask === stateIndex;
              const isVisited = visitedStateIndices.has(stateIndex);
              const isStart = stateIndex === 0;
              const isAccepting = stateIndex === 15;

              let fillColor = '#ffffff';
              let strokeColor = '#cbd5e1';
              let textColor = '#1e293b';
              let strokeWidth = 1.6;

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
                strokeWidth = 2.8;
              }

              return (
                <g
                  key={stateIndex}
                  className="inline-state-node"
                  onMouseEnter={() => setHoveredState(stateIndex)}
                  onMouseLeave={() => setHoveredState(null)}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Beacon pulse ring for Current State */}
                  {isCurrent && (
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r="28"
                      fill="none"
                      stroke="#60a5fa"
                      strokeWidth="2.2"
                      className="beacon-animated-ring"
                    />
                  )}

                  {/* Concentric Double Circle if Accepting q15 */}
                  {isAccepting && (
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r="25"
                      fill="none"
                      stroke={isCurrent ? '#86efac' : '#15803d'}
                      strokeWidth={isCurrent ? '2.5' : '2'}
                    />
                  )}

                  {/* Main Node Circle */}
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r="20"
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    filter={isCurrent ? 'url(#inline-glow-full)' : undefined}
                  />

                  {/* State Name */}
                  <text
                    x={coord.x}
                    y={coord.y - 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="11"
                    fontWeight="800"
                    fontFamily="monospace"
                    fill={textColor}
                  >
                    {coord.name}
                  </text>

                  {/* Binary mask underneath */}
                  <text
                    x={coord.x}
                    y={coord.y + 10}
                    textAnchor="middle"
                    fontSize="7"
                    fontWeight="600"
                    fontFamily="monospace"
                    fill={isCurrent ? '#93c5fd' : '#64748b'}
                  >
                    {coord.binary}
                  </text>

                  {/* Category label */}
                  <text
                    x={coord.x}
                    y={coord.y + 30}
                    textAnchor="middle"
                    fontSize="7.5"
                    fontWeight="700"
                    fill={isCurrent ? '#0f2b48' : '#64748b'}
                  >
                    {coord.label}
                  </text>

                  {/* Active Tag */}
                  {isCurrent && (
                    <g transform={`translate(${coord.x}, ${coord.y - 30})`}>
                      <rect
                        x="-20"
                        y="-9"
                        width="40"
                        height="13"
                        rx="2"
                        fill="#2563eb"
                      />
                      <text
                        x="0"
                        y="0"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize="7"
                        fontWeight="800"
                        fill="#ffffff"
                      >
                        ACTIVE
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {/* VIEW 2: FOCUSED 2-NODE / SELF-LOOP STEP TRANSITION */}
      {viewMode === 'focused' && (
        <div className="focused-transition-canvas">
          {!isPasswordEntered ? (
            <svg
              className="diagram-svg"
              viewBox="0 0 540 130"
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                <marker
                  id="inline-arrow-start"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f2b48" />
                </marker>
              </defs>

              <line
                x1="140"
                y1="65"
                x2="225"
                y2="65"
                stroke="#0f2b48"
                strokeWidth="2.5"
                markerEnd="url(#inline-arrow-start)"
              />
              <text
                x="175"
                y="55"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#0f2b48"
              >
                Start
              </text>

              <circle
                cx="270"
                cy="65"
                r="28"
                fill="#0f2b48"
                stroke="#3b82f6"
                strokeWidth="2.5"
              />
              <text
                x="270"
                y="62"
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="14"
                fontWeight="800"
                fontFamily="monospace"
                fill="#ffffff"
              >
                q0
              </text>
              <text
                x="270"
                y="77"
                textAnchor="middle"
                fontSize="9"
                fontWeight="600"
                fontFamily="monospace"
                fill="#93c5fd"
              >
                0000
              </text>

              <text
                x="270"
                y="112"
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fill="#64748b"
              >
                Initial State (Awaiting input symbol &Sigma;)
              </text>
            </svg>
          ) : isSelfLoop ? (
            <svg
              className="diagram-svg"
              viewBox="0 0 540 145"
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                <marker
                  id="loop-arrow"
                  viewBox="0 0 10 10"
                  refX="7"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#b45309" />
                </marker>
              </defs>

              <path
                d="M 248 70 C 215 15, 325 15, 292 70"
                fill="none"
                stroke="#b45309"
                strokeWidth="2.8"
                strokeDasharray="4 2"
                markerEnd="url(#loop-arrow)"
              />

              <g transform="translate(270, 22)">
                <rect
                  x="-135"
                  y="-14"
                  width="270"
                  height="26"
                  rx="4"
                  fill="#fffbeb"
                  stroke="#f59e0b"
                  strokeWidth="1.2"
                />
                <text
                  x="0"
                  y="2"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fill="#92400e"
                  fontFamily="sans-serif"
                >
                  Input Label: <tspan fontFamily="monospace" fontWeight="800">'{lastProcessedChar}'</tspan> [{lastCategory}] &bull; Self-Loop (&delta;({currentState}, '{lastProcessedChar}') = {currentState})
                </text>
              </g>

              {isCurrentAccepting && (
                <circle
                  cx="270"
                  cy="96"
                  r="34"
                  fill="none"
                  stroke="#15803d"
                  strokeWidth="2.5"
                />
              )}

              <circle
                cx="270"
                cy="96"
                r="28"
                fill="#0f2b48"
                stroke="#3b82f6"
                strokeWidth="2.5"
              />
              <text
                x="270"
                y="93"
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="14"
                fontWeight="800"
                fontFamily="monospace"
                fill="#ffffff"
              >
                {currentState}
              </text>
              <text
                x="270"
                y="108"
                textAnchor="middle"
                fontSize="9"
                fontWeight="600"
                fontFamily="monospace"
                fill="#93c5fd"
              >
                {currentBinary}
              </text>

              <text
                x="270"
                y="136"
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="600"
                fill="#64748b"
              >
                Category already satisfied &bull; State remains {currentState} ({currStateMeta.description})
              </text>
            </svg>
          ) : (
            <svg
              className="diagram-svg"
              viewBox="0 0 540 145"
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                <marker
                  id="advance-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto"
                >
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#1e3a8a" />
                </marker>
              </defs>

              <g className="prev-node-group">
                <circle
                  cx="95"
                  cy="75"
                  r="26"
                  fill="#ffffff"
                  stroke="#0284c7"
                  strokeWidth="2"
                />
                <text
                  x="95"
                  y="72"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="13"
                  fontWeight="800"
                  fontFamily="monospace"
                  fill="#0369a1"
                >
                  {previousState}
                </text>
                <text
                  x="95"
                  y="86"
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight="600"
                  fontFamily="monospace"
                  fill="#64748b"
                >
                  {prevStateMeta.binary}
                </text>
                <text
                  x="95"
                  y="116"
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="600"
                  fill="#64748b"
                >
                  {prevStateMeta.description || 'Start'}
                </text>
              </g>

              <line
                x1="126"
                y1="75"
                x2="406"
                y2="75"
                stroke="#1e3a8a"
                strokeWidth="2.8"
                markerEnd="url(#advance-arrow)"
              />

              <g transform="translate(268, 75)">
                <rect
                  x="-125"
                  y="-34"
                  width="250"
                  height="30"
                  rx="4"
                  fill="#eff6ff"
                  stroke="#3b82f6"
                  strokeWidth="1.2"
                />
                <text
                  x="0"
                  y="-22"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="800"
                  fill="#1e3a8a"
                >
                  Input Label: <tspan fontFamily="monospace" fontSize="11" fill="#0f172a">'{lastProcessedChar}'</tspan> &bull; Category: {lastCategory}
                </text>
                <text
                  x="0"
                  y="-10"
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="600"
                  fontFamily="monospace"
                  fill="#1d4ed8"
                >
                  &delta;({previousState}, '{lastProcessedChar}') &rarr; {currentState} &bull; Mask {currentBinary}
                </text>
              </g>

              <g className="curr-node-group">
                {isCurrentAccepting && (
                  <circle
                    cx="440"
                    cy="75"
                    r="34"
                    fill="none"
                    stroke="#15803d"
                    strokeWidth="2.5"
                  />
                )}

                <circle
                  cx="440"
                  cy="75"
                  r="28"
                  fill="#0f2b48"
                  stroke="#3b82f6"
                  strokeWidth="2.5"
                />
                <text
                  x="440"
                  y="72"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="14"
                  fontWeight="800"
                  fontFamily="monospace"
                  fill="#ffffff"
                >
                  {currentState}
                </text>
                <text
                  x="440"
                  y="87"
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="600"
                  fontFamily="monospace"
                  fill="#93c5fd"
                >
                  {currentBinary}
                </text>

                <text
                  x="440"
                  y="116"
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="700"
                  fill={isCurrentAccepting ? '#15803d' : '#0f2b48'}
                >
                  {currStateMeta.description} {isCurrentAccepting ? '(Accepting F)' : ''}
                </text>
              </g>
            </svg>
          )}
        </div>
      )}

      {/* VIEW 3: FULL PATH CHAIN */}
      {viewMode === 'chain' && (
        <div className="chain-transition-wrapper">
          <div className="chain-scroll-row">
            {steps.map((st, idx) => {
              const isLast = idx === steps.length - 1;

              return (
                <React.Fragment key={idx}>
                  <div className={`chain-state-bubble ${isLast ? 'chain-state-active' : ''} ${st.currentState === 'q15' ? 'chain-state-15' : ''}`}>
                    <span className="bubble-name code-font">{st.currentState}</span>
                    <span className="bubble-mask code-font">{st.binaryMask}</span>
                    {st.currentState === 'q15' && <span className="bubble-tag-f">F</span>}
                  </div>

                  {idx < steps.length - 1 && (
                    <div className="chain-transition-arrow">
                      <div className="arrow-input-tag code-font">
                        '{steps[idx + 1].char}'
                        <span className="arrow-cat-sub">{steps[idx + 1].category.charAt(0)}</span>
                      </div>
                      <div className="arrow-line">
                        <ArrowRight size={13} className="arrow-head-icon" />
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      {/* Diagram Legend & Telemetry Footer */}
      <div className="diagram-footer-bar">
        <div className="footer-metric">
          <span className="f-label">Current State:</span>
          <span className="f-val code-font font-bold text-navy">{currentState}</span>
          <span className="f-sub code-font">[{currentBinary}]</span>
        </div>

        <div className="footer-metric">
          <span className="f-label">Input Label (Symbol):</span>
          <span className="f-val code-font font-bold">
            {lastProcessedChar === '—' ? '— (None)' : `'${lastProcessedChar}'`}
          </span>
          <span className="f-sub">[{lastCategory}]</span>
        </div>

        <div className="footer-metric f-metric-formula">
          <span className="f-label">Transition Function &delta;:</span>
          <span className="f-val code-font text-blue">
            {isPasswordEntered
              ? isSelfLoop
                ? `δ(${previousState}, '${lastProcessedChar}') = ${currentState} ↺`
                : `δ(${previousState}, '${lastProcessedChar}') = ${currentState} →`
              : 'δ(Start) = q0'}
          </span>
        </div>

        <div className="footer-metric">
          <span className="f-label">Automaton Type:</span>
          <span className="f-val">Deterministic (16-State DFA)</span>
        </div>
      </div>
    </div>
  );
}
