import React, { useState } from "react";
import { 
  Globe, 
  Atom, 
  Sparkles, 
  Sliders, 
  Layers, 
  Sun, 
  Video, 
  Activity, 
  ShieldAlert 
} from "lucide-react";
import { GodAtom, PhysicsParams, EnvironmentSettings, SplatPoint } from "../types";

interface BlenderPropertiesProps {
  physicsParams: PhysicsParams;
  onUpdatePhysics: (params: Partial<PhysicsParams>) => void;
  environment: EnvironmentSettings;
  onUpdateEnvironment: (env: Partial<EnvironmentSettings>) => void;
  selectedAtom: GodAtom | null;
  onUpdateAtom: (updated: GodAtom) => void;
  splatsCount: number;
  onSetSplatsCount: (count: number) => void;
}

type PropTab = "atom" | "physics" | "splats" | "world" | "render";

export const BlenderProperties: React.FC<BlenderPropertiesProps> = ({
  physicsParams,
  onUpdatePhysics,
  environment,
  onUpdateEnvironment,
  selectedAtom,
  onUpdateAtom,
  splatsCount,
  onSetSplatsCount,
}) => {
  const [activeTab, setActiveTab] = useState<PropTab>("physics");

  const tabs: { id: PropTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "atom", label: "Atom", icon: Atom },
    { id: "physics", label: "Physics", icon: Activity },
    { id: "splats", label: "Splats", icon: Sparkles },
    { id: "world", label: "World", icon: Globe },
    { id: "render", label: "Render", icon: Video },
  ];

  return (
    <div className="h-full flex flex-col bg-zinc-900 border-l border-zinc-800 text-xs text-zinc-300 select-none">
      {/* Property Tabs Header */}
      <div className="flex items-center border-b border-zinc-800 bg-zinc-950/60 px-1 py-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded text-[11px] font-medium transition-all ${
                isActive
                  ? "bg-zinc-800 text-cyan-400 font-semibold shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Property Content Area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Tab 1: Selected Atom Properties */}
        {activeTab === "atom" && (
          <div>
            <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Atom className="w-3.5 h-3.5 text-cyan-400" />
              <span>Atom Transform & Valence</span>
            </h4>
            {selectedAtom ? (
              <div className="space-y-3 bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-800">
                <div>
                  <label className="text-[11px] text-zinc-400">Atom Name / ID</label>
                  <input
                    type="text"
                    value={selectedAtom.name}
                    onChange={(e) => onUpdateAtom({ ...selectedAtom, name: e.target.value })}
                    className="w-full mt-1 bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-zinc-400">Chemical Element</label>
                  <select
                    value={selectedAtom.element}
                    onChange={(e) =>
                      onUpdateAtom({ ...selectedAtom, element: e.target.value as any })
                    }
                    className="w-full mt-1 bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="H">Hydrogen (H)</option>
                    <option value="C">Carbon (C)</option>
                    <option value="O">Oxygen (O)</option>
                    <option value="N">Nitrogen (N)</option>
                    <option value="Au">Gold Quantum (Au)</option>
                    <option value="Quantum">God Particle Singularity (Quantum)</option>
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] text-zinc-500">Pos X</label>
                    <input
                      type="number"
                      step="0.1"
                      value={selectedAtom.position[0].toFixed(2)}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        onUpdateAtom({
                          ...selectedAtom,
                          position: [val, selectedAtom.position[1], selectedAtom.position[2]],
                        });
                      }}
                      className="w-full mt-0.5 bg-zinc-900 border border-zinc-800 rounded px-1.5 py-1 text-xs text-zinc-200 text-center font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500">Pos Y</label>
                    <input
                      type="number"
                      step="0.1"
                      value={selectedAtom.position[1].toFixed(2)}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        onUpdateAtom({
                          ...selectedAtom,
                          position: [selectedAtom.position[0], val, selectedAtom.position[2]],
                        });
                      }}
                      className="w-full mt-0.5 bg-zinc-900 border border-zinc-800 rounded px-1.5 py-1 text-xs text-zinc-200 text-center font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-500">Pos Z</label>
                    <input
                      type="number"
                      step="0.1"
                      value={selectedAtom.position[2].toFixed(2)}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        onUpdateAtom({
                          ...selectedAtom,
                          position: [selectedAtom.position[0], selectedAtom.position[1], val],
                        });
                      }}
                      className="w-full mt-0.5 bg-zinc-900 border border-zinc-800 rounded px-1.5 py-1 text-xs text-zinc-200 text-center font-mono"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-zinc-400">
                    <span>Atom Radius:</span>
                    <span className="font-mono text-zinc-200">{selectedAtom.radius.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1.5"
                    step="0.05"
                    value={selectedAtom.radius}
                    onChange={(e) =>
                      onUpdateAtom({ ...selectedAtom, radius: parseFloat(e.target.value) })
                    }
                    className="w-full accent-cyan-500 mt-1"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-zinc-400">
                    <span>Quantum Energy Level:</span>
                    <span className="font-mono text-cyan-400">{selectedAtom.energyLevel.toFixed(1)} eV</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="5.0"
                    step="0.1"
                    value={selectedAtom.energyLevel}
                    onChange={(e) =>
                      onUpdateAtom({ ...selectedAtom, energyLevel: parseFloat(e.target.value) })
                    }
                    className="w-full accent-cyan-500 mt-1"
                  />
                </div>
              </div>
            ) : (
              <div className="p-4 text-center text-zinc-500 bg-zinc-950/40 rounded-lg border border-dashed border-zinc-800">
                Select an atom in the 3D viewport or Outliner to view and adjust its properties.
              </div>
            )}
          </div>
        )}

        {/* Tab 2: God Molecule Physics Simulation Parameters */}
        {activeTab === "physics" && (
          <div className="space-y-3.5">
            <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>Quantum Lattice & Spring Physics</span>
            </h4>

            <div className="bg-zinc-950/60 p-3 rounded-lg border border-zinc-800 space-y-3">
              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Bond Stiffness Multiplier:</span>
                  <span className="font-mono text-cyan-400">{physicsParams.bondStiffnessMultiplier.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="3.0"
                  step="0.1"
                  value={physicsParams.bondStiffnessMultiplier}
                  onChange={(e) => onUpdatePhysics({ bondStiffnessMultiplier: parseFloat(e.target.value) })}
                  className="w-full accent-cyan-500 mt-1"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Thermal Brownian Agitation:</span>
                  <span className="font-mono text-amber-400">{physicsParams.thermalAgitation.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="1.5"
                  step="0.05"
                  value={physicsParams.thermalAgitation}
                  onChange={(e) => onUpdatePhysics({ thermalAgitation: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500 mt-1"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Quantum Resonance Frequency:</span>
                  <span className="font-mono text-violet-400">{physicsParams.quantumResonanceFrequency.toFixed(1)} rad/s</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="10.0"
                  step="0.2"
                  value={physicsParams.quantumResonanceFrequency}
                  onChange={(e) => onUpdatePhysics({ quantumResonanceFrequency: parseFloat(e.target.value) })}
                  className="w-full accent-violet-500 mt-1"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>God-Field Singularity Power:</span>
                  <span className="font-mono text-rose-400">{physicsParams.godFieldPower.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="5.0"
                  step="0.1"
                  value={physicsParams.godFieldPower}
                  onChange={(e) => onUpdatePhysics({ godFieldPower: parseFloat(e.target.value) })}
                  className="w-full accent-rose-500 mt-1"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Harmonic Damping:</span>
                  <span className="font-mono text-zinc-300">{(physicsParams.damping * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.01"
                  max="0.2"
                  step="0.01"
                  value={physicsParams.damping}
                  onChange={(e) => onUpdatePhysics({ damping: parseFloat(e.target.value) })}
                  className="w-full accent-zinc-400 mt-1"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: 3D Gaussian Splats Parameters */}
        {activeTab === "splats" && (
          <div className="space-y-3.5">
            <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              <span>3D Gaussian Splatting Engine</span>
            </h4>

            <div className="bg-zinc-950/60 p-3 rounded-lg border border-zinc-800 space-y-3">
              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Splat Point Count:</span>
                  <span className="font-mono text-violet-300">{splatsCount.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="6000"
                  step="100"
                  value={splatsCount}
                  onChange={(e) => onSetSplatsCount(parseInt(e.target.value))}
                  className="w-full accent-violet-500 mt-1"
                />
              </div>

              <div className="p-2.5 bg-zinc-900/80 rounded border border-zinc-800/80 text-[11px] text-zinc-400 space-y-1">
                <div className="text-zinc-200 font-semibold">Gaussian Covariance Model</div>
                <p className="text-[10px] text-zinc-400 leading-relaxed">
                  Each splat evaluates 3D position $\mu$, rotation quaternion $q$, 3D scale $s$, and 0th/1st order spherical harmonics for view-dependent radiance.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: World & Atmosphere */}
        {activeTab === "world" && (
          <div className="space-y-3.5">
            <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              <span>World Sky & Atmosphere</span>
            </h4>

            <div className="bg-zinc-950/60 p-3 rounded-lg border border-zinc-800 space-y-3">
              <div>
                <label className="text-[11px] text-zinc-400">Sky Background Color</label>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="color"
                    value={environment.skyColor}
                    onChange={(e) => onUpdateEnvironment({ skyColor: e.target.value })}
                    className="w-8 h-8 rounded border border-zinc-800 cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={environment.skyColor}
                    onChange={(e) => onUpdateEnvironment({ skyColor: e.target.value })}
                    className="flex-1 bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-200 font-mono"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Atmospheric Fog Density:</span>
                  <span className="font-mono text-zinc-200">{environment.fogDensity.toFixed(3)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="0.05"
                  step="0.002"
                  value={environment.fogDensity}
                  onChange={(e) => onUpdateEnvironment({ fogDensity: parseFloat(e.target.value) })}
                  className="w-full accent-sky-500 mt-1"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Sun Key Light Intensity:</span>
                  <span className="font-mono text-amber-400">{environment.sunIntensity.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="4.0"
                  step="0.1"
                  value={environment.sunIntensity}
                  onChange={(e) => onUpdateEnvironment({ sunIntensity: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500 mt-1"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-zinc-400">Show Ground Grid</span>
                <input
                  type="checkbox"
                  checked={environment.gridVisible}
                  onChange={(e) => onUpdateEnvironment({ gridVisible: e.target.checked })}
                  className="accent-cyan-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Render & Film Settings */}
        {activeTab === "render" && (
          <div className="space-y-3.5">
            <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Video className="w-3.5 h-3.5 text-amber-400" />
              <span>Cinematic Tonemapping & Bloom</span>
            </h4>

            <div className="bg-zinc-950/60 p-3 rounded-lg border border-zinc-800 space-y-3">
              <div>
                <div className="flex justify-between text-[11px] text-zinc-400">
                  <span>Filmic Bloom Intensity:</span>
                  <span className="font-mono text-amber-400">{environment.bloomIntensity.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="3.0"
                  step="0.1"
                  value={environment.bloomIntensity}
                  onChange={(e) => onUpdateEnvironment({ bloomIntensity: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500 mt-1"
                />
              </div>

              <div className="text-[11px] text-zinc-400 space-y-1 pt-1">
                <div className="flex justify-between">
                  <span>Color Space:</span>
                  <span className="font-mono text-zinc-200">Linear sRGB / ACES</span>
                </div>
                <div className="flex justify-between">
                  <span>Tonemapper:</span>
                  <span className="font-mono text-cyan-400">ACES Filmic</span>
                </div>
                <div className="flex justify-between">
                  <span>Shadow Resolution:</span>
                  <span className="font-mono text-zinc-200">2048 x 2048</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
