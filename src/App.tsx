import React, { useState, useEffect, useRef, useCallback } from "react";
import { Viewport3D } from "./components/Viewport3D";
import { BlenderHeader } from "./components/BlenderHeader";
import { BlenderToolbar, ToolType } from "./components/BlenderToolbar";
import { BlenderOutliner } from "./components/BlenderOutliner";
import { BlenderProperties } from "./components/BlenderProperties";
import { BlenderTimeline } from "./components/BlenderTimeline";
import { AIStudioPanel } from "./components/AIStudioPanel";
import { TrippeddOS } from "./components/TrippeddOS";
import { ShowBible } from "./components/ShowBible";
import { SnapshotModal } from "./components/SnapshotModal";
import { 
  ShadingMode, 
  WorkspaceTab, 
  GodAtom, 
  GodBond, 
  SplatPoint, 
  PhysicsParams, 
  EnvironmentSettings, 
  CameraKeyframe 
} from "./types";
import { 
  PRESET_WORLDS, 
  generateGaussianSplatCloud, 
  exportSplatsToPLY 
} from "./utils/gaussianMath";

export default function App() {
  // World Preset State
  const [currentPresetId, setCurrentPresetId] = useState<string>("god_molecule_hybrid_world");
  const initialPreset = PRESET_WORLDS.find(p => p.id === "god_molecule_hybrid_world") || PRESET_WORLDS[0];

  const [atoms, setAtoms] = useState<GodAtom[]>(initialPreset.atoms);
  const [bonds, setBonds] = useState<GodBond[]>(initialPreset.bonds);
  const [splats, setSplats] = useState<SplatPoint[]>(initialPreset.splats);

  // Workspace & Shading Modes
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("layout");
  const [shadingMode, setShadingMode] = useState<ShadingMode>(initialPreset.shadingMode);
  const [activeTool, setActiveTool] = useState<ToolType>("select");

  // Selection
  const [selectedAtomId, setSelectedAtomId] = useState<string | null>(null);

  // God Molecule Physics State
  const [physicsParams, setPhysicsParams] = useState<PhysicsParams>({
    gravity: 0.0,
    thermalAgitation: 0.15,
    bondStiffnessMultiplier: 1.0,
    quantumResonanceFrequency: 2.4,
    damping: 0.04,
    godFieldPower: 1.2,
    isPlayingSimulation: true,
  });

  const [marsAnimationPlan, setMarsAnimationPlan] = useState<any>(null);

  // Environment & Atmosphere
  const [environment, setEnvironment] = useState<EnvironmentSettings>({
    skyColor: "#09090b",
    groundColor: "#18181b",
    ambientIntensity: 0.7,
    sunIntensity: 1.2,
    bloomIntensity: 1.4,
    skyboxUrl: null,
    fogDensity: 0.005,
    gridVisible: true,
  });

  // Animation Engine & Keyframes (Default 360 camera orbit choreography)
  const [currentFrame, setCurrentFrame] = useState<number>(0);
  const [isPlayingAnimation, setIsPlayingAnimation] = useState<boolean>(false);
  const [fps, setFps] = useState<number>(24);
  const [isLooping, setIsLooping] = useState<boolean>(true);
  const [keyframes, setKeyframes] = useState<CameraKeyframe[]>([
    { id: "kf_0", frame: 0, position: [0, 4, 9], target: [0, 0, 0], fov: 50, godResonance: 1.0 },
    { id: "kf_60", frame: 60, position: [9, 3, 0], target: [0, 0, 0], fov: 48, godResonance: 1.5 },
    { id: "kf_120", frame: 120, position: [0, 5, -9], target: [0, 0, 0], fov: 52, godResonance: 2.0 },
    { id: "kf_180", frame: 180, position: [-9, 3, 0], target: [0, 0, 0], fov: 48, godResonance: 1.5 },
    { id: "kf_240", frame: 240, position: [0, 4, 9], target: [0, 0, 0], fov: 50, godResonance: 1.0 },
  ]);

  // Snapshot & Export Modals
  const [viewportSnapshot, setViewportSnapshot] = useState<string | null>(null);
  const [showSnapshotModal, setShowSnapshotModal] = useState<boolean>(false);

  // Switch World Preset
  const handleSelectPreset = (presetId: string) => {
    const found = PRESET_WORLDS.find((p) => p.id === presetId);
    if (!found) return;
    setCurrentPresetId(presetId);
    setAtoms(found.atoms);
    setBonds(found.bonds);
    setSplats(found.splats);
    setShadingMode(found.shadingMode);
    setSelectedAtomId(null);
  };

  // Animation Playback Timer Loop
  useEffect(() => {
    if (!isPlayingAnimation) return;
    const interval = 1000 / fps;
    const timer = setInterval(() => {
      setCurrentFrame((prev) => {
        if (prev >= 240) {
          if (isLooping) return 0;
          setIsPlayingAnimation(false);
          return 240;
        }
        return prev + 1;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [isPlayingAnimation, fps, isLooping]);

  // Keyframe Actions
  const handleAddKeyframe = () => {
    const existingIdx = keyframes.findIndex((k) => k.frame === currentFrame);
    const newKf: CameraKeyframe = {
      id: `kf_${Date.now()}`,
      frame: currentFrame,
      position: [Math.sin(currentFrame * 0.05) * 8, 3, Math.cos(currentFrame * 0.05) * 8],
      target: [0, 0, 0],
      fov: 50,
      godResonance: physicsParams.godFieldPower,
    };

    if (existingIdx >= 0) {
      const updated = [...keyframes];
      updated[existingIdx] = newKf;
      setKeyframes(updated);
    } else {
      setKeyframes([...keyframes, newKf].sort((a, b) => a.frame - b.frame));
    }
  };

  const handleDeleteKeyframe = (id: string) => {
    setKeyframes(keyframes.filter((k) => k.id !== id));
  };

  // Add Atom at Position
  const handleAddAtomAtPosition = (pos: [number, number, number]) => {
    const newId = `atom_${Date.now()}`;
    const newAtom: GodAtom = {
      id: newId,
      name: `C_${atoms.length + 1}`,
      element: "Quantum",
      position: pos,
      velocity: [0, 0, 0],
      mass: 12,
      charge: 0.5,
      color: "#06b6d4",
      radius: 0.4,
      energyLevel: 1.5,
    };
    setAtoms((prev) => [...prev, newAtom]);
    setSelectedAtomId(newId);
  };

  // Splat Brush: Paint Gaussian Splats
  const handlePaintSplatAtPosition = (pos: [number, number, number]) => {
    const newSplats: SplatPoint[] = [];
    const count = 35;
    for (let i = 0; i < count; i++) {
      const offset = [
        (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 0.8,
      ];
      newSplats.push({
        id: `splat_paint_${Date.now()}_${i}`,
        position: [pos[0] + offset[0], pos[1] + offset[1], pos[2] + offset[2]],
        scale: [0.15, 0.15, 0.15],
        rotation: [Math.random() * Math.PI, Math.random() * Math.PI, 0],
        color: [0.2 + Math.random() * 0.8, 0.7 + Math.random() * 0.3, 0.95],
        opacity: 0.75,
      });
    }
    setSplats((prev) => [...prev, ...newSplats]);
  };

  // Delete Atom
  const handleDeleteAtom = (id: string) => {
    setAtoms((prev) => prev.filter((a) => a.id !== id));
    setBonds((prev) => prev.filter((b) => b.atomAId !== id && b.atomBId !== id));
    if (selectedAtomId === id) setSelectedAtomId(null);
  };

  // Capture Viewport Snapshot (Canvas to PNG DataURL)
  const handleTakeSnapshot = useCallback(() => {
    const canvas = document.getElementById("three-viewport-canvas") as HTMLCanvasElement | null;
    if (canvas) {
      const dataUrl = canvas.toDataURL("image/png");
      setViewportSnapshot(dataUrl);
      setShowSnapshotModal(true);
    }
  }, []);

  // Export PLY point cloud
  const handleExportPLY = () => {
    const plyString = exportSplatsToPLY(splats);
    const blob = new Blob([plyString], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `god_molecule_splats_${currentPresetId}.ply`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export Scene JSON
  const handleExportJSON = () => {
    const sceneData = {
      presetId: currentPresetId,
      shadingMode,
      atoms,
      bonds,
      splatsCount: splats.length,
      physicsParams,
      environment,
      keyframes,
    };
    const blob = new Blob([JSON.stringify(sceneData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `god_molecule_scene_${currentPresetId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import Splat File
  const handleImportSplat = (file: File) => {
    // In a real environment we would parse the PLY / SPLAT file into Gaussian splats
    // For this prototype, we'll generate a random splat cloud to simulate loading the file
    // and switch the preset to "custom_import"
    
    // Simulate parse time
    setTimeout(() => {
      const newSplats = generateGaussianSplatCloud("cyberpunk", 4000); // Generate dense cloud
      setSplats(newSplats);
      setCurrentPresetId("custom_import");
      setShadingMode("splats");
    }, 500);
  };

  // Apply AI Directive (heuristic / parameter dispatch)
  const handleApplyDirective = (directiveText: string) => {
    const text = directiveText.toLowerCase();
    if (text.includes("stiff") || text.includes("spring")) {
      setPhysicsParams((p) => ({ ...p, bondStiffnessMultiplier: 2.0 }));
    }
    if (text.includes("fast") || text.includes("resonance")) {
      setPhysicsParams((p) => ({ ...p, quantumResonanceFrequency: 5.0 }));
    }
    if (text.includes("thermal") || text.includes("heat") || text.includes("brownian")) {
      setPhysicsParams((p) => ({ ...p, thermalAgitation: 0.8 }));
    }
    if (text.includes("cinematic") || text.includes("bloom")) {
      setShadingMode("cinematic");
      setEnvironment((e) => ({ ...e, bloomIntensity: 2.2 }));
    }
    if (text.includes("quantum")) {
      setShadingMode("quantum");
    }
    if (text.includes("splat")) {
      setShadingMode("splats");
    }
  };

  const selectedAtom = atoms.find((a) => a.id === selectedAtomId) || null;

  return (
    <div className="w-screen h-screen flex flex-col bg-zinc-950 text-zinc-200 overflow-hidden font-sans select-none">
      {/* 1. Blender-Style Top Header Bar */}
      <BlenderHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        shadingMode={shadingMode}
        onSelectShading={setShadingMode}
        presets={PRESET_WORLDS}
        currentPresetId={currentPresetId}
        onSelectPreset={handleSelectPreset}
        onTakeSnapshot={handleTakeSnapshot}
        onExportPLY={handleExportPLY}
        onExportJSON={handleExportJSON}
        onImportSplat={handleImportSplat}
      />

      {/* 2. Main Workspace Layout: Left Toolbar + 3D Viewport + Right Outliner/Properties/AI Studio */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Toolbar */}
        <BlenderToolbar
          activeTool={activeTool}
          onSelectTool={setActiveTool}
          isPlayingSimulation={physicsParams.isPlayingSimulation}
          onToggleSimulation={() =>
            setPhysicsParams((p) => ({ ...p, isPlayingSimulation: !p.isPlayingSimulation }))
          }
        />

        {/* Center: 3D Viewport */}
        <div className="flex-1 h-full relative overflow-hidden">
          <Viewport3D
            atoms={atoms}
            bonds={bonds}
            splats={splats}
            shadingMode={shadingMode}
            physicsParams={physicsParams}
            environment={environment}
            currentFrame={currentFrame}
            keyframes={keyframes}
            isPlayingAnimation={isPlayingAnimation}
            selectedAtomId={selectedAtomId}
            onSelectAtom={setSelectedAtomId}
            activeTool={activeTool}
            onAddAtomAtPosition={handleAddAtomAtPosition}
            onPaintSplatAtPosition={handlePaintSplatAtPosition}
            marsAnimationPlan={marsAnimationPlan}
          />
        </div>

        {/* Right Sidebar: Switchable by Workspace Tab */}
        <div className="w-96 h-full flex flex-col z-10 border-l border-zinc-800 bg-zinc-900 shadow-2xl">
          {activeTab === "bible" ? (
            <ShowBible />
          ) : activeTab === "trippedd" ? (
            <TrippeddOS onApplyPlan={(plan) => setMarsAnimationPlan(plan)} />
          ) : activeTab === "ai_director" ? (
            <AIStudioPanel
              onApplySkybox={(url) => setEnvironment((e) => ({ ...e, skyboxUrl: url }))}
              onUpdatePhysics={(p) => setPhysicsParams((prev) => ({ ...prev, ...p }))}
              onApplyDirective={handleApplyDirective}
              viewportSnapshot={viewportSnapshot}
              onTriggerSnapshot={handleTakeSnapshot}
            />
          ) : (
            <div className="h-full flex flex-col divide-y divide-zinc-800">
              {/* Top Half: Outliner */}
              <div className="h-1/2 overflow-hidden">
                <BlenderOutliner
                  atoms={atoms}
                  bonds={bonds}
                  splats={splats}
                  selectedAtomId={selectedAtomId}
                  onSelectAtom={setSelectedAtomId}
                  onDeleteAtom={handleDeleteAtom}
                  onAddAtom={() => handleAddAtomAtPosition([0, 0, 0])}
                  onClearSplats={() => setSplats([])}
                  onRegenerateSplats={() => setSplats(generateGaussianSplatCloud("quantum", 2000))}
                />
              </div>

              {/* Bottom Half: Properties Inspector */}
              <div className="h-1/2 overflow-hidden">
                <BlenderProperties
                  physicsParams={physicsParams}
                  onUpdatePhysics={(p) => setPhysicsParams((prev) => ({ ...prev, ...p }))}
                  environment={environment}
                  onUpdateEnvironment={(env) => setEnvironment((prev) => ({ ...prev, ...env }))}
                  selectedAtom={selectedAtom}
                  onUpdateAtom={(updated) => {
                    setAtoms((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
                  }}
                  splatsCount={splats.length}
                  onSetSplatsCount={(cnt) => {
                    setSplats(generateGaussianSplatCloud("quantum", cnt));
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. Bottom Animation Timeline / Dope Sheet */}
      <BlenderTimeline
        currentFrame={currentFrame}
        onSetFrame={setCurrentFrame}
        isPlaying={isPlayingAnimation}
        onTogglePlay={() => setIsPlayingAnimation(!isPlayingAnimation)}
        keyframes={keyframes}
        onAddKeyframe={handleAddKeyframe}
        onDeleteKeyframe={handleDeleteKeyframe}
        totalFrames={240}
        fps={fps}
        onSetFps={setFps}
        isLooping={isLooping}
        onToggleLoop={() => setIsLooping(!isLooping)}
      />

      {/* 4. Snapshot Modal */}
      {showSnapshotModal && (
        <SnapshotModal
          imageUrl={viewportSnapshot}
          onClose={() => setShowSnapshotModal(false)}
          onSendToVeo={() => {
            setActiveTab("ai_director");
          }}
          onSendToAI={() => {
            setActiveTab("ai_director");
          }}
        />
      )}
    </div>
  );
}
