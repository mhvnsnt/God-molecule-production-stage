import React from "react";
import { 
  Atom, 
  Sparkles, 
  Camera, 
  Download, 
  Maximize2, 
  RotateCw, 
  Layers, 
  Box, 
  Sliders, 
  Film, 
  Clapperboard, 
  Zap,
  Globe,
  Network,
  Book
} from "lucide-react";
import { ShadingMode, WorkspaceTab, WorldPreset } from "../types";

interface BlenderHeaderProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  shadingMode: ShadingMode;
  onSelectShading: (mode: ShadingMode) => void;
  presets: WorldPreset[];
  currentPresetId: string;
  onSelectPreset: (presetId: string) => void;
  onTakeSnapshot: () => void;
  onExportPLY: () => void;
  onExportJSON: () => void;
  onImportSplat?: (file: File) => void;
}

export const BlenderHeader: React.FC<BlenderHeaderProps> = ({
  activeTab,
  onSelectTab,
  shadingMode,
  onSelectShading,
  presets,
  currentPresetId,
  onSelectPreset,
  onTakeSnapshot,
  onExportPLY,
  onExportJSON,
  onImportSplat,
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  return (
    <header className="h-12 bg-zinc-900 border-b border-zinc-800 px-3 flex items-center justify-between select-none text-zinc-300 text-xs">
      {/* Left: Brand & World Preset Switcher */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 font-bold text-sm tracking-tight text-white pr-2 border-r border-zinc-800">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-violet-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
            <Atom className="w-4 h-4 animate-spin-slow" />
          </div>
          <span className="bg-gradient-to-r from-cyan-300 via-sky-200 to-white bg-clip-text text-transparent">
            God Molecule
          </span>
          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
            Studio
          </span>
        </div>

        {/* Preset Selector */}
        <div className="flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5 text-zinc-400" />
          <select
            value={currentPresetId}
            onChange={(e) => onSelectPreset(e.target.value)}
            className="bg-zinc-950 border border-zinc-700/80 rounded px-2.5 py-1 text-xs text-zinc-200 focus:outline-none focus:border-cyan-500 hover:border-zinc-600 transition-colors"
          >
            {presets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.category}: {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Center: Blender Workspace Tabs */}
      <nav className="flex items-center gap-0.5 bg-zinc-950/70 p-0.5 rounded-lg border border-zinc-800/80">
        {(
          [
            { id: "layout", label: "Layout", icon: Box, special: false },
            { id: "modeling", label: "Modeling", icon: Layers, special: false },
            { id: "splatting", label: "Splatting", icon: Atom, special: false },
            { id: "shading", label: "Shading", icon: Sliders, special: false },
            { id: "animation", label: "Animation", icon: Film, special: false },
            { id: "ai_director", label: "AI Director", icon: Sparkles, special: true },
            { id: "trippedd", label: "TRIPPEDD OS", icon: Network, special: true },
            { id: "bible", label: "Show Bible", icon: Book, special: true },
            { id: "rendering", label: "Rendering", icon: Clapperboard, special: false },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-all ${
                isActive
                  ? tab.special
                    ? "bg-gradient-to-r from-cyan-600 to-violet-600 text-white shadow-sm"
                    : "bg-zinc-800 text-white shadow-sm"
                  : tab.special
                  ? "text-cyan-400 hover:text-cyan-300 hover:bg-zinc-800/50"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${tab.special && !isActive ? "text-cyan-400" : ""}`} />
              <span>{tab.label}</span>
              {tab.special && (
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Right: Shading Modes & Export Tools */}
      <div className="flex items-center gap-3">
        {/* Shading Mode Toggle Cluster */}
        <div className="flex items-center bg-zinc-950 p-0.5 rounded-md border border-zinc-800">
          {(
            [
              { id: "wireframe", label: "Wireframe", title: "Wireframe mode" },
              { id: "solid", label: "Solid", title: "Solid clay matcap" },
              { id: "material", label: "Material", title: "PBR Material Preview" },
              { id: "splats", label: "Splats", title: "Gaussian Splatting Radiance" },
              { id: "quantum", label: "Quantum", title: "God Molecule Quantum Field" },
              { id: "cinematic", label: "Cinematic", title: "Cinematic Filmic Render" },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              onClick={() => onSelectShading(mode.id)}
              title={mode.title}
              className={`px-2 py-1 rounded text-[11px] font-medium capitalize transition-all ${
                shadingMode === mode.id
                  ? "bg-cyan-600 text-white font-semibold"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {/* Snapshot / Capture Camera button */}
        <button
          onClick={onTakeSnapshot}
          className="flex items-center gap-1.5 px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded border border-zinc-700 transition-colors shadow-sm"
          title="Take 3D Viewport Snapshot for Veo & AI Studio"
        >
          <Camera className="w-3.5 h-3.5 text-amber-400" />
          <span>Snapshot</span>
        </button>

        {/* Import / Export options */}
        <div className="flex items-center gap-1">
          {onImportSplat && (
            <>
              <input 
                type="file" 
                accept=".ply,.splat" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    onImportSplat(e.target.files[0]);
                  }
                  e.target.value = ''; // Reset
                }}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-cyan-400 rounded border border-zinc-700 transition-colors text-[11px]"
                title="Import 3D Gaussian Splats (.PLY or .SPLAT)"
              >
                Import SPLAT
              </button>
            </>
          )}
          <button
            onClick={onExportPLY}
            className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded border border-zinc-700 transition-colors text-[11px]"
            title="Export 3D Gaussian Splats to .PLY format"
          >
            .PLY
          </button>
          <button
            onClick={onExportJSON}
            className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded border border-zinc-700 transition-colors text-[11px]"
            title="Export Scene JSON"
          >
            JSON
          </button>
        </div>
      </div>
    </header>
  );
};
