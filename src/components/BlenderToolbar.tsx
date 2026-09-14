import React from "react";
import { 
  MousePointer, 
  Move, 
  Rotate3d, 
  Scaling, 
  PlusCircle, 
  Brush, 
  Eraser, 
  Play, 
  Pause, 
  Radio, 
  Sparkles 
} from "lucide-react";

export type ToolType = "select" | "move" | "rotate" | "add_atom" | "splat_brush" | "laser_probe";

interface BlenderToolbarProps {
  activeTool: ToolType;
  onSelectTool: (tool: ToolType) => void;
  isPlayingSimulation: boolean;
  onToggleSimulation: () => void;
}

export const BlenderToolbar: React.FC<BlenderToolbarProps> = ({
  activeTool,
  onSelectTool,
  isPlayingSimulation,
  onToggleSimulation,
}) => {
  const tools: { id: ToolType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "select", label: "Select (W)", icon: MousePointer },
    { id: "move", label: "Translate (G)", icon: Move },
    { id: "rotate", label: "Rotate (R)", icon: Rotate3d },
    { id: "add_atom", label: "Add God Atom (Shift+A)", icon: PlusCircle },
    { id: "splat_brush", label: "3D Splat Brush (B)", icon: Brush },
    { id: "laser_probe", label: "Quantum Energy Probe (L)", icon: Radio },
  ];

  return (
    <aside className="w-11 bg-zinc-900 border-r border-zinc-800 flex flex-col items-center py-2.5 gap-1.5 z-10 select-none">
      {tools.map((t) => {
        const Icon = t.icon;
        const isActive = activeTool === t.id;
        return (
          <button
            key={t.id}
            onClick={() => onSelectTool(t.id)}
            title={t.label}
            className={`w-8 h-8 rounded flex items-center justify-center transition-all ${
              isActive
                ? "bg-cyan-600 text-white shadow-md shadow-cyan-600/30"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
            }`}
          >
            <Icon className="w-4 h-4" />
          </button>
        );
      })}

      <div className="w-6 h-px bg-zinc-800 my-1"></div>

      {/* Physics Simulation Toggle Button */}
      <button
        onClick={onToggleSimulation}
        title={isPlayingSimulation ? "Pause God Molecule Physics (Space)" : "Run God Molecule Physics (Space)"}
        className={`w-8 h-8 rounded flex items-center justify-center transition-all ${
          isPlayingSimulation
            ? "bg-emerald-600 text-white animate-pulse"
            : "text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800"
        }`}
      >
        {isPlayingSimulation ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
      </button>
    </aside>
  );
};
