import React, { useState } from "react";
import { Network, Database, Brain, Zap, Cpu, Scan, CheckCircle2, Loader2, Play } from "lucide-react";

export const TrippeddOS: React.FC<{ onApplyPlan?: (plan: any) => void }> = ({ onApplyPlan }) => {
  const [directorPrompt, setDirectorPrompt] = useState(
    "Episode 1 opening. Floating in void. Looks left, looks away, looks right, then looks at camera. 'Oh, hey.'"
  );
  
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  
  const [scenePlan, setScenePlan] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<any>(null);

  const handleGeneratePlan = () => {
    setIsGeneratingPlan(true);
    // Simulate Gemini generating a structured scene graph
    setTimeout(() => {
      setScenePlan(JSON.stringify({
        "show": "GOD MOLECULE",
        "episode": "EPISODE_001",
        "scene": "SCENE_001",
        "shot": "SHOT_001",
        "location": {
          "world": "VOID",
          "type": "GAUSSIAN_SPLAT_HYBRID",
        },
        "characters": [
          {
            "name": "MARS",
            "rig": "FLOATING_HEAD_FACE_RIG",
            "topology": "QUADRIFLOW_GNM_TEETH",
            "type": "MESH"
          }
        ],
        "camera": {
          "id": "CAM_01",
          "lens": "35mm",
          "movement": "static"
        },
        "animation": [
          { "type": "look_left", "start": 0, "end": 40 },
          { "type": "look_away", "start": 41, "end": 80 },
          { "type": "look_right", "start": 81, "end": 120 },
          { "type": "look_camera", "start": 121, "end": 200 }
        ],
        "dialogue": [
          { "character": "MARS", "line": "Oh, hey.", "frame": 130 }
        ]
      }, null, 2));
      setIsGeneratingPlan(false);
    }, 1200);
  };

  const handleDispatch = () => {
    setIsDispatching(true);
    // Simulate M. Engine dispatch to physical workers (Blender + gsplat)
    setTimeout(() => {
      setReceipt({
        operationId: "op_8f31b9c2",
        status: "COMPLETE",
        workers: ["Blender (Character/Animation)", "gsplat (World)"],
        artifacts: [
          { name: "scene.blend", sha256: "a2b9f3c1d5e6..." },
          { name: "world.splat", sha256: "b4c8d1e2f3a4..." },
          { name: "mars_walk_v012.fbx", sha256: "c6d4e2f1a3b5..." },
          { name: "render_sequence.mp4", sha256: "d8e6f4a2b1c3..." }
        ],
        timestamp: new Date().toISOString()
      });
      if (onApplyPlan && scenePlan) {
        try {
          onApplyPlan(JSON.parse(scenePlan));
        } catch (e) {}
      }
      setIsDispatching(false);
    }, 1800);
  };

  return (
    <div className="h-full flex flex-col bg-zinc-950 border-l border-zinc-800 text-xs text-zinc-300 font-mono">
      {/* Header */}
      <div className="flex items-center gap-2 p-3 border-b border-zinc-800 bg-zinc-900 shadow-sm">
        <Network className="w-4 h-4 text-emerald-400" />
        <div className="flex flex-col">
          <span className="font-bold text-zinc-100 uppercase tracking-wider">TRIPPEDD Production OS</span>
          <span className="text-[10px] text-emerald-500/80">M. Engine Dispatch Bus</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        
        {/* Step 1: Director Intent */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="flex items-center gap-1.5 font-semibold text-cyan-400 uppercase tracking-widest text-[10px]">
              <Brain className="w-3.5 h-3.5" /> Google AI Studio (Brain)
            </span>
          </div>
          <textarea
            rows={3}
            value={directorPrompt}
            onChange={(e) => setDirectorPrompt(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none focus:border-cyan-500 resize-none"
            placeholder="Describe the scene action..."
          />
          <button
            onClick={handleGeneratePlan}
            disabled={isGeneratingPlan}
            className="w-full py-1.5 bg-cyan-900/30 hover:bg-cyan-900/50 text-cyan-400 border border-cyan-800/50 rounded flex items-center justify-center gap-2 transition-all disabled:opacity-50 font-semibold"
          >
            {isGeneratingPlan ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
            Generate Scene Plan
          </button>
        </div>

        {/* Step 2: Scene Plan (Structured Graph) */}
        {scenePlan && (
          <div className="space-y-2 border-t border-zinc-800/50 pt-4 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="flex items-center gap-1.5 font-semibold text-violet-400 uppercase tracking-widest text-[10px]">
                <Database className="w-3.5 h-3.5" /> God Molecule Show Studio
              </span>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded p-2 overflow-x-auto">
              <pre className="text-[10px] text-violet-300">{scenePlan}</pre>
            </div>
            <button
              onClick={handleDispatch}
              disabled={isDispatching}
              className="w-full py-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-lg rounded flex items-center justify-center gap-2 transition-all disabled:opacity-50 font-bold"
            >
              {isDispatching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
              Dispatch to M. Engine
            </button>
          </div>
        )}

        {/* Step 3: M. Engine Execution & Receipt */}
        {receipt && (
          <div className="space-y-2 border-t border-zinc-800/50 pt-4 animate-in fade-in slide-in-from-top-2 duration-500">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="flex items-center gap-1.5 font-semibold text-emerald-400 uppercase tracking-widest text-[10px]">
                <Cpu className="w-3.5 h-3.5" /> Physical Receipt Log
              </span>
            </div>
            <div className="bg-emerald-950/20 border border-emerald-900/30 rounded p-3 space-y-3">
              <div className="flex items-center justify-between border-b border-emerald-900/30 pb-2">
                <span className="text-zinc-400">Status</span>
                <span className="flex items-center gap-1 text-emerald-400 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {receipt.status}
                </span>
              </div>
              <div className="space-y-1">
                <div className="text-zinc-500 text-[10px] uppercase">Workers</div>
                {receipt.workers.map((w: string, i: number) => (
                  <div key={i} className="text-zinc-300 flex items-center gap-2">
                    <Scan className="w-3 h-3 text-zinc-500" /> {w}
                  </div>
                ))}
              </div>
              <div className="space-y-1 pt-2">
                <div className="text-zinc-500 text-[10px] uppercase">Artifacts (SHA-256)</div>
                {receipt.artifacts.map((a: any, i: number) => (
                  <div key={i} className="flex justify-between items-center bg-zinc-900/50 p-1.5 rounded">
                    <span className="text-zinc-300">{a.name}</span>
                    <span className="text-zinc-500 text-[9px]">{a.sha256}</span>
                  </div>
                ))}
              </div>
              <div className="text-right text-[9px] text-zinc-500 pt-1">
                Op ID: {receipt.operationId} | {new Date(receipt.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
