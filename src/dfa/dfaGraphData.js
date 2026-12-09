// Graph Layout & Geometry for 16-State DFA Boolean Hypercube Lattice
// 5 Layers based on Hamming weight (number of categories discovered: 0 to 4)

export const STATE_COORDINATES = {
  // Layer 0: 0 conditions (Start)
  0: { x: 65, y: 200, name: 'q0', binary: '0000', label: 'Start (∅)', layer: 0 },

  // Layer 1: 1 condition (U, L, D, S)
  1: { x: 205, y: 70, name: 'q1', binary: '0001', label: 'U', layer: 1 },
  2: { x: 205, y: 155, name: 'q2', binary: '0010', label: 'L', layer: 1 },
  4: { x: 205, y: 245, name: 'q4', binary: '0100', label: 'D', layer: 1 },
  8: { x: 205, y: 330, name: 'q8', binary: '1000', label: 'S', layer: 1 },

  // Layer 2: 2 conditions (UL, UD, LD, US, LS, DS)
  3: { x: 365, y: 45, name: 'q3', binary: '0011', label: 'U+L', layer: 2 },
  5: { x: 365, y: 105, name: 'q5', binary: '0101', label: 'U+D', layer: 2 },
  6: { x: 365, y: 165, name: 'q6', binary: '0110', label: 'L+D', layer: 2 },
  9: { x: 365, y: 235, name: 'q9', binary: '1001', label: 'U+S', layer: 2 },
  10: { x: 365, y: 295, name: 'q10', binary: '1010', label: 'L+S', layer: 2 },
  12: { x: 365, y: 355, name: 'q12', binary: '1100', label: 'D+S', layer: 2 },

  // Layer 3: 3 conditions (ULD, ULS, UDS, LDS)
  7: { x: 525, y: 70, name: 'q7', binary: '0111', label: 'U+L+D', layer: 3 },
  11: { x: 525, y: 155, name: 'q11', binary: '1011', label: 'U+L+S', layer: 3 },
  13: { x: 525, y: 245, name: 'q13', binary: '1101', label: 'U+D+S', layer: 3 },
  14: { x: 525, y: 330, name: 'q14', binary: '1110', label: 'L+D+S', layer: 3 },

  // Layer 4: 4 conditions (Category Accepting)
  15: { x: 675, y: 200, name: 'q15', binary: '1111', label: 'U+L+D+S', layer: 4 },
};

// 32 Structural Forward Edges of the 4D Hypercube
export const DFA_EDGES = [
  // From q0 (Layer 0 -> Layer 1)
  { from: 0, to: 1, trigger: 'U', mask: 1 },
  { from: 0, to: 2, trigger: 'L', mask: 2 },
  { from: 0, to: 4, trigger: 'D', mask: 4 },
  { from: 0, to: 8, trigger: 'S', mask: 8 },

  // From Layer 1 -> Layer 2
  // From q1 (has U)
  { from: 1, to: 3, trigger: 'L', mask: 2 },
  { from: 1, to: 5, trigger: 'D', mask: 4 },
  { from: 1, to: 9, trigger: 'S', mask: 8 },
  // From q2 (has L)
  { from: 2, to: 3, trigger: 'U', mask: 1 },
  { from: 2, to: 6, trigger: 'D', mask: 4 },
  { from: 2, to: 10, trigger: 'S', mask: 8 },
  // From q4 (has D)
  { from: 4, to: 5, trigger: 'U', mask: 1 },
  { from: 4, to: 6, trigger: 'L', mask: 2 },
  { from: 4, to: 12, trigger: 'S', mask: 8 },
  // From q8 (has S)
  { from: 8, to: 9, trigger: 'U', mask: 1 },
  { from: 8, to: 10, trigger: 'L', mask: 2 },
  { from: 8, to: 12, trigger: 'D', mask: 4 },

  // From Layer 2 -> Layer 3
  // From q3 (UL)
  { from: 3, to: 7, trigger: 'D', mask: 4 },
  { from: 3, to: 11, trigger: 'S', mask: 8 },
  // From q5 (UD)
  { from: 5, to: 7, trigger: 'L', mask: 2 },
  { from: 5, to: 13, trigger: 'S', mask: 8 },
  // From q6 (LD)
  { from: 6, to: 7, trigger: 'U', mask: 1 },
  { from: 6, to: 14, trigger: 'S', mask: 8 },
  // From q9 (US)
  { from: 9, to: 11, trigger: 'L', mask: 2 },
  { from: 9, to: 13, trigger: 'D', mask: 4 },
  // From q10 (LS)
  { from: 10, to: 11, trigger: 'U', mask: 1 },
  { from: 10, to: 14, trigger: 'D', mask: 4 },
  // From q12 (DS)
  { from: 12, to: 13, trigger: 'U', mask: 1 },
  { from: 12, to: 14, trigger: 'L', mask: 2 },

  // From Layer 3 -> Layer 4 (to q15)
  { from: 7, to: 15, trigger: 'S', mask: 8 },
  { from: 11, to: 15, trigger: 'D', mask: 4 },
  { from: 13, to: 15, trigger: 'L', mask: 2 },
  { from: 14, to: 15, trigger: 'U', mask: 1 },
];

