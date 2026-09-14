import { GodAtom, GodBond, SplatPoint, WorldPreset } from "../types";

// Element color and radius definitions
export const ELEMENT_PRESETS = {
  H: { color: "#ffffff", radius: 0.25, mass: 1, charge: 0 },
  C: { color: "#333338", radius: 0.45, mass: 12, charge: 0 },
  O: { color: "#ef4444", radius: 0.4, mass: 16, charge: -0.2 },
  N: { color: "#3b82f6", radius: 0.42, mass: 14, charge: -0.1 },
  Au: { color: "#eab308", radius: 0.55, mass: 197, charge: +0.3 },
  Quantum: { color: "#06b6d4", radius: 0.5, mass: 5, charge: +1.0 },
};

// 1. Generate God Molecule: C60 Fullerene Buckyball
export function generateBuckyball(): { atoms: GodAtom[]; bonds: GodBond[] } {
  const phi = (1 + Math.sqrt(5)) / 2; // Golden ratio
  const rawCoords: [number, number, number][] = [];

  // Standard 60 vertices coordinates of a truncated icosahedron
  const permutations = [
    [0, 1, 3 * phi],
    [1, 2 + phi, 2 * phi],
    [phi, 2, 2 * phi + 1],
  ];

  // We can procedurally generate a spherical geodesic fullerene
  const count = 60;
  const radius = 2.5;
  const atoms: GodAtom[] = [];

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2; // y goes from 1 to -1
    const radiusAtY = Math.sqrt(1 - y * y);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const theta = goldenAngle * i;

    const x = Math.cos(theta) * radiusAtY;
    const z = Math.sin(theta) * radiusAtY;

    atoms.push({
      id: `atom_${i}`,
      name: `C_${i + 1}`,
      element: "C",
      position: [x * radius, y * radius, z * radius],
      velocity: [0, 0, 0],
      mass: 12,
      charge: 0,
      color: i % 5 === 0 ? "#06b6d4" : "#e2e8f0",
      radius: 0.22,
      energyLevel: 1.0 + (i % 3) * 0.2,
    });
  }

  // Connect nearest neighbors to form fullerene bond network
  const bonds: GodBond[] = [];
  let bondId = 0;
  for (let i = 0; i < atoms.length; i++) {
    const p1 = atoms[i].position;
    for (let j = i + 1; j < atoms.length; j++) {
      const p2 = atoms[j].position;
      const dist = Math.hypot(p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]);
      if (dist > 0.8 && dist < 1.45) {
        bonds.push({
          id: `bond_${bondId++}`,
          atomAId: atoms[i].id,
          atomBId: atoms[j].id,
          order: bondId % 3 === 0 ? 2 : 1,
          equilibriumDist: dist,
          stiffness: 0.85,
          color: bondId % 4 === 0 ? "#38bdf8" : "#94a3b8",
        });
      }
    }
  }

  return { atoms, bonds };
}

// 2. Generate DNA Quantum Double Helix
export function generateDNAHelix(): { atoms: GodAtom[]; bonds: GodBond[] } {
  const atoms: GodAtom[] = [];
  const bonds: GodBond[] = [];
  const pairs = 16;
  const radius = 1.6;
  const heightStep = 0.35;
  const twistStep = 0.42;

  let atomId = 0;
  let bondId = 0;

  for (let i = 0; i < pairs; i++) {
    const y = (i - pairs / 2) * heightStep;
    const angle1 = i * twistStep;
    const angle2 = angle1 + Math.PI;

    const x1 = Math.cos(angle1) * radius;
    const z1 = Math.sin(angle1) * radius;
    const x2 = Math.cos(angle2) * radius;
    const z2 = Math.sin(angle2) * radius;

    const id1 = `dna_a_${atomId++}`;
    const id2 = `dna_b_${atomId++}`;

    atoms.push({
      id: id1,
      name: `Base_A${i}`,
      element: i % 2 === 0 ? "N" : "O",
      position: [x1, y, z1],
      velocity: [0, 0, 0],
      mass: 14,
      charge: 0.1,
      color: "#38bdf8",
      radius: 0.28,
      energyLevel: 1.2,
    });

    atoms.push({
      id: id2,
      name: `Base_B${i}`,
      element: i % 2 === 0 ? "C" : "Au",
      position: [x2, y, z2],
      velocity: [0, 0, 0],
      mass: 16,
      charge: -0.1,
      color: "#f43f5e",
      radius: 0.28,
      energyLevel: 1.2,
    });

    // Cross rungs (hydrogen / quantum bond)
    bonds.push({
      id: `dna_rung_${bondId++}`,
      atomAId: id1,
      atomBId: id2,
      order: 4, // Quantum resonance
      equilibriumDist: radius * 2,
      stiffness: 0.6,
      color: "#c084fc",
    });

    // Backbone vertical bonds
    if (i > 0) {
      bonds.push({
        id: `backbone_1_${bondId++}`,
        atomAId: `dna_a_${atomId - 4}`,
        atomBId: id1,
        order: 1,
        equilibriumDist: 1.1,
        stiffness: 0.9,
        color: "#60a5fa",
      });
      bonds.push({
        id: `backbone_2_${bondId++}`,
        atomAId: `dna_b_${atomId - 3}`,
        atomBId: id2,
        order: 1,
        equilibriumDist: 1.1,
        stiffness: 0.9,
        color: "#fb7185",
      });
    }
  }

  return { atoms, bonds };
}

// 3. Generate Quantum Superconductor Torus Lattice
export function generateQuantumTorus(): { atoms: GodAtom[]; bonds: GodBond[] } {
  const atoms: GodAtom[] = [];
  const bonds: GodBond[] = [];
  const majorRadius = 2.4;
  const minorRadius = 0.8;
  const majorSegments = 16;
  const minorSegments = 8;

  let atomId = 0;
  let bondId = 0;

  for (let i = 0; i < majorSegments; i++) {
    const u = (i / majorSegments) * Math.PI * 2;
    for (let j = 0; j < minorSegments; j++) {
      const v = (j / minorSegments) * Math.PI * 2;

      const x = (majorRadius + minorRadius * Math.cos(v)) * Math.cos(u);
      const y = minorRadius * Math.sin(v);
      const z = (majorRadius + minorRadius * Math.cos(v)) * Math.sin(u);

      const isNode = (i + j) % 3 === 0;
      atoms.push({
        id: `torus_${atomId++}`,
        name: `Node_${i}_${j}`,
        element: isNode ? "Quantum" : "Au",
        position: [x, y, z],
        velocity: [0, 0, 0],
        mass: isNode ? 8 : 4,
        charge: isNode ? 1.5 : -0.5,
        color: isNode ? "#22d3ee" : "#f59e0b",
        radius: isNode ? 0.3 : 0.2,
        energyLevel: 1.5,
      });
    }
  }

  // Connect adjacent rings and segments
  for (let i = 0; i < majorSegments; i++) {
    const nextI = (i + 1) % majorSegments;
    for (let j = 0; j < minorSegments; j++) {
      const nextJ = (j + 1) % minorSegments;
      const currentIdx = i * minorSegments + j;
      const rightIdx = nextI * minorSegments + j;
      const upIdx = i * minorSegments + nextJ;

      bonds.push({
        id: `tbond_${bondId++}`,
        atomAId: atoms[currentIdx].id,
        atomBId: atoms[rightIdx].id,
        order: 1,
        equilibriumDist: 0.95,
        stiffness: 0.8,
        color: "#38bdf8",
      });

      bonds.push({
        id: `tbond_${bondId++}`,
        atomAId: atoms[currentIdx].id,
        atomBId: atoms[upIdx].id,
        order: 1,
        equilibriumDist: 0.65,
        stiffness: 0.8,
        color: "#f59e0b",
      });
    }
  }

  return { atoms, bonds };
}

// 4. Generate Procedural 3D Gaussian Splats Cloud
export function generateGaussianSplatCloud(
  type: "cyberpunk" | "nebula" | "temple" | "quantum",
  count: number = 2200
): SplatPoint[] {
  const splats: SplatPoint[] = [];

  for (let i = 0; i < count; i++) {
    let x = 0, y = 0, z = 0;
    let r = 1, g = 1, b = 1;
    let sx = 0.15, sy = 0.15, sz = 0.15;
    let opacity = 0.75;

    if (type === "cyberpunk") {
      // Futuristic city corridor with neon street splats
      const t = (Math.random() - 0.5) * 12;
      const lane = (Math.random() > 0.5 ? 1 : -1) * (2.2 + Math.random() * 2);
      const height = Math.random() * 6 - 1;
      
      x = lane + (Math.random() - 0.5) * 0.5;
      y = height;
      z = t;

      if (Math.random() > 0.4) {
        // Neon Cyan / Magenta
        if (Math.random() > 0.5) {
          r = 0.05 + Math.random() * 0.1;
          g = 0.75 + Math.random() * 0.25;
          b = 0.95;
        } else {
          r = 0.95;
          g = 0.1 + Math.random() * 0.2;
          b = 0.75 + Math.random() * 0.25;
        }
      } else {
        // Wet asphalt / concrete dark glow
        r = 0.2 + Math.random() * 0.2;
        g = 0.25 + Math.random() * 0.2;
        b = 0.35 + Math.random() * 0.2;
      }
      sx = 0.12 + Math.random() * 0.15;
      sy = 0.08 + Math.random() * 0.2;
      sz = 0.18 + Math.random() * 0.3;
      opacity = 0.65 + Math.random() * 0.3;
    } else if (type === "nebula") {
      // Cosmic volumetric spiral nebula
      const theta = Math.random() * Math.PI * 6;
      const radius = 0.4 + Math.pow(Math.random(), 1.6) * 5.5;
      const armOffset = (Math.floor(Math.random() * 2) * Math.PI);
      const angle = theta * 0.7 + armOffset;

      x = Math.cos(angle) * radius + (Math.random() - 0.5) * 0.8;
      y = (Math.random() - 0.5) * (1.2 + radius * 0.4);
      z = Math.sin(angle) * radius + (Math.random() - 0.5) * 0.8;

      const normDist = radius / 5.5;
      r = Math.max(0.1, 1.0 - normDist * 0.7);
      g = 0.2 + Math.sin(radius * 2) * 0.25;
      b = 0.6 + normDist * 0.4;
      sx = 0.18 + Math.random() * 0.25;
      sy = 0.18 + Math.random() * 0.25;
      sz = 0.18 + Math.random() * 0.25;
      opacity = 0.4 + Math.random() * 0.5;
    } else if (type === "quantum") {
      // Spherical harmonic electron cloud & probability density
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r_dist = 1.0 + Math.pow(Math.random(), 2.0) * 3.2;

      // Add harmonic lobe perturbation (d-orbital / f-orbital)
      const harmonic = 1.0 + 0.35 * (3 * Math.pow(Math.cos(phi), 2) - 1);
      const rad = r_dist * harmonic;

      x = rad * Math.sin(phi) * Math.cos(theta);
      y = rad * Math.cos(phi);
      z = rad * Math.sin(phi) * Math.sin(theta);

      // Bioluminescent electric cyan and violet
      r = 0.1 + (y > 0 ? 0.8 : 0.05);
      g = 0.8 + Math.random() * 0.2;
      b = 0.95;
      sx = 0.14 + Math.random() * 0.2;
      sy = 0.14 + Math.random() * 0.2;
      sz = 0.14 + Math.random() * 0.2;
      opacity = 0.55 + Math.random() * 0.4;
    } else {
      // Ancient stone monument temple
      const tier = Math.floor(Math.random() * 4);
      const tierWidth = 4.5 - tier * 0.8;
      x = (Math.random() - 0.5) * tierWidth * 2;
      y = tier * 0.9 + Math.random() * 0.7;
      z = (Math.random() - 0.5) * tierWidth * 2;

      // Mossy limestone colors
      const isMoss = Math.random() > 0.65;
      if (isMoss) {
        r = 0.25 + Math.random() * 0.15;
        g = 0.55 + Math.random() * 0.2;
        b = 0.2 + Math.random() * 0.1;
      } else {
        r = 0.65 + Math.random() * 0.15;
        g = 0.62 + Math.random() * 0.15;
        b = 0.55 + Math.random() * 0.15;
      }
      sx = 0.12 + Math.random() * 0.12;
      sy = 0.12 + Math.random() * 0.12;
      sz = 0.12 + Math.random() * 0.12;
      opacity = 0.7 + Math.random() * 0.3;
    }

    splats.push({
      id: `splat_${i}`,
      position: [x, y, z],
      scale: [sx, sy, sz],
      rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
      color: [r, g, b],
      opacity,
    });
  }

  return splats;
}

// Preset worlds bundling atoms, bonds, splats
export const PRESET_WORLDS: WorldPreset[] = [
  {
    id: "god_molecule_fullerene",
    name: "God Molecule: Fullerene C60",
    category: "God Molecule",
    description: "Harmonic buckyball lattice surrounded by quantum energy orbitals and glowing valence electron bonds.",
    shadingMode: "quantum",
    ...generateBuckyball(),
    splats: generateGaussianSplatCloud("quantum", 1600),
  },
  {
    id: "dna_quantum_helix",
    name: "DNA Quantum Double Helix",
    category: "God Molecule",
    description: "Biomolecular double helix with resonance hydrogen bonds and bioluminescent spatial splats.",
    shadingMode: "material",
    ...generateDNAHelix(),
    splats: generateGaussianSplatCloud("nebula", 1400),
  },
  {
    id: "superconductor_torus",
    name: "Superconducting Torus Lattice",
    category: "God Molecule",
    description: "Magnetic flux quantum lattice with zero-resistance valence current and energetic magnetic pinch.",
    shadingMode: "cinematic",
    ...generateQuantumTorus(),
    splats: generateGaussianSplatCloud("quantum", 2000),
  },
  {
    id: "cyberpunk_splat_alley",
    name: "Cyberpunk 3D Splat Alley",
    category: "Gaussian Splat",
    description: "High-density photorealistic Gaussian splat capture of a rainy neon sci-fi alleyway.",
    shadingMode: "splats",
    atoms: [],
    bonds: [],
    splats: generateGaussianSplatCloud("cyberpunk", 2600),
  },
  {
    id: "nebula_void_sanctuary",
    name: "Cosmic Nebula Splat Void",
    category: "Gaussian Splat",
    description: "Astrophotography volumetric Gaussian radiance cloud with deep interstellar dust lanes.",
    shadingMode: "cinematic",
    atoms: [],
    bonds: [],
    splats: generateGaussianSplatCloud("nebula", 2800),
  },
  {
    id: "god_molecule_hybrid_world",
    name: "MARS God Molecule Hybrid World",
    category: "Cinematic Hybrid",
    description: "A seamless world blending high-density Gaussian splat environments with physical deform mesh characters.",
    shadingMode: "cinematic",
    atoms: [],
    bonds: [],
    splats: generateGaussianSplatCloud("cyberpunk", 3000),
  }
];

// Helper: Export Splats to standard 3D PLY format string
export function exportSplatsToPLY(splats: SplatPoint[]): string {
  const header = `ply
format ascii 1.0
element vertex ${splats.length}
property float x
property float y
property float z
property float scale_0
property float scale_1
property float scale_2
property uchar red
property uchar green
property uchar blue
property float opacity
end_header
`;

  const lines = splats.map((s) => {
    const r = Math.round(s.color[0] * 255);
    const g = Math.round(s.color[1] * 255);
    const b = Math.round(s.color[2] * 255);
    return `${s.position[0].toFixed(4)} ${s.position[1].toFixed(4)} ${s.position[2].toFixed(4)} ${s.scale[0].toFixed(4)} ${s.scale[1].toFixed(4)} ${s.scale[2].toFixed(4)} ${r} ${g} ${b} ${s.opacity.toFixed(3)}`;
  });

  return header + lines.join("\n");
}
