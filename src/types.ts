export type ShadingMode = 
  | "wireframe" 
  | "solid" 
  | "material" 
  | "splats" 
  | "quantum" 
  | "cinematic";

export type WorkspaceTab = 
  | "layout" 
  | "modeling" 
  | "splatting" 
  | "shading" 
  | "animation" 
  | "ai_director" 
  | "rendering"
  | "trippedd"
  | "bible";

export interface GodAtom {
  id: string;
  name: string;
  element: "H" | "C" | "O" | "N" | "Au" | "Quantum";
  position: [number, number, number];
  velocity: [number, number, number];
  mass: number;
  charge: number;
  color: string;
  radius: number;
  energyLevel: number;
}

export interface GodBond {
  id: string;
  atomAId: string;
  atomBId: string;
  order: 1 | 2 | 3 | 4; // 4 = resonance quantum bond
  equilibriumDist: number;
  stiffness: number;
  color?: string;
}

export interface SplatPoint {
  id: string;
  position: [number, number, number];
  scale: [number, number, number];
  rotation: [number, number, number]; // Euler angles
  color: [number, number, number]; // 0-1 RGB
  opacity: number;
}

export interface CameraKeyframe {
  id: string;
  frame: number;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  godResonance: number;
}

export interface SceneCamera {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  near: number;
  far: number;
}

export interface EnvironmentSettings {
  skyColor: string;
  groundColor: string;
  ambientIntensity: number;
  sunIntensity: number;
  bloomIntensity: number;
  skyboxUrl: string | null;
  fogDensity: number;
  gridVisible: boolean;
}

export interface PhysicsParams {
  gravity: number;
  thermalAgitation: number;
  bondStiffnessMultiplier: number;
  quantumResonanceFrequency: number;
  damping: number;
  godFieldPower: number;
  isPlayingSimulation: boolean;
}

export interface WorldPreset {
  id: string;
  name: string;
  category: "God Molecule" | "Gaussian Splat" | "Cinematic Hybrid";
  description: string;
  shadingMode: ShadingMode;
  atoms: GodAtom[];
  bonds: GodBond[];
  splats: SplatPoint[];
}
