import React, { useState } from "react";
import { Network, Database, Brain, Zap, Cpu, Scan, CheckCircle2, Loader2, Play, Video, AlertTriangle, ShieldCheck, History } from "lucide-react";

export const TrippeddOS: React.FC<{ onApplyPlan?: (plan: any) => void }> = ({ onApplyPlan }) => {
  const [activeTab, setActiveTab] = useState<"director" | "continuity" | "lineage" | "recovery">("director");
  
  const [directorPrompt, setDirectorPrompt] = useState(
    "Build the next shot according to Episode 1 canon."
  );
  
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  
  const [scenePlan, setScenePlan] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<any>(null);

  const handleGeneratePlan = () => {
    setIsGeneratingPlan(true);
    // Simulate AI Director checking canon and outputting production graph
    setTimeout(() => {
      setScenePlan(JSON.stringify({
        "scene": "SCENE_001",
        "shots": ["SHOT_001", "SHOT_002", "SHOT_003", "SHOT_004", "SHOT_005", "SHOT_006", "SHOT_007"],
        "characters": [
          {
            "name": "MARS",
            "canonical_form": "FLOATING_HEAD",
            "rig": "FACIAL_SYSTEM_GNM",
            "type": "MESH"
          }
        ],
        "location": {
          "world": "VOID",
          "type": "GAUSSIAN_SPLAT_HYBRID",
        },
        "camera": [
          { "id": "CAM_01", "type": "observational", "movement": "static" }
        ],
        "lighting": [
          { "type": "key", "color": "cool_white" },
          { "type": "ambient", "color": "absolute_dark" }
        ],
        "animation": [
          { "type": "look_left", "start": 0, "end": 40 },
          { "type": "look_away", "start": 41, "end": 80 },
          { "type": "look_right", "start": 81, "end": 120 },
          { "type": "look_camera", "start": 121, "end": 200 }
        ],
        "dialogue": [
          { "character": "MARS", "line": "Oh, hey.", "frame": 130 }
        ],
        "state_context": {
          "previous": "null",
          "current": "Mars floating alone",
          "next_expected": "Kevin enters via forehead door"
        }
      }, null, 2));
      setIsGeneratingPlan(false);
    }, 1200);
  };

  const handleDispatch = () => {
    setIsDispatching(true);
    // This UI must never fabricate physical execution, worker completion, or SHA-256 receipts.
    // Until a real execution endpoint returns a receipt, this operation remains PLAN_ONLY.
    setTimeout(() => {
      setReceipt({
        operationId: "PLAN_ONLY",
        status: "PHYSICAL_EXECUTION_NOT_CLAIMED",
        workers: [],
        artifacts: [],
        timestamp: new Date().toISOString()
      });
      if (onApplyPlan && scenePlan) {
        try {
          onApplyPlan(JSON.parse(scenePlan));
        } catch (e) {}
      }
      setIsDispatching(false);
    }, 250);
  };

  return (
    <div className="h-full flex flex-col bg-zinc-950 border-l border-zinc-800 text-xs text-zinc-300 font-mono">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-zinc-800 bg-zinc-900 shadow-sm shrink-0">
        <div className="flex items-center gap-2">
          <Video className="w-4 h-4 text-emerald-400" />
          <div className="flex flex-col">
            <span className="font-bold text-zinc-100 uppercase tracking-wider">AI Director Engine</span>
            <span className="text-[10px] text-emerald-500/80">Scene Execution & Verification</span>
          </div>
        </div>
      </div>

      <div className="flex border-b border-zinc-800 bg-zinc-900/50 shrink-0">
        <button 
          onClick={() => setActiveTab("director")}
          className={`flex-1 py-2 px-1 text-center text-[10px] uppercase font-bold transition-colors ${activeTab === "director" ? "bg-cyan-900/30 text-cyan-400 border-b-2 border-cyan-400" : "text-zinc-500 hover:bg-zinc-800"}`}
        >
          Director
        </button>
        <button 
          onClick={() => setActiveTab("continuity")}
          className={`flex-1 py-2 px-1 text-center text-[10px] uppercase font-bold transition-colors ${activeTab === "continuity" ? "bg-emerald-900/30 text-emerald-400 border-b-2 border-emerald-400" : "text-zinc-500 hover:bg-zinc-800"}`}
        >
          Continuity Gate
        </button>
        <button 
          onClick={() => setActiveTab("lineage")}
          className={`flex-1 py-2 px-1 text-center text-[10px] uppercase font-bold transition-colors ${activeTab === "lineage" ? "bg-violet-900/30 text-violet-400 border-b-2 border-violet-400" : "text-zinc-500 hover:bg-zinc-800"}`}
        >
          Lineage
        </button>
        <button 
          onClick={() => setActiveTab("recovery")}
          className={`flex-1 py-2 px-1 text-center text-[10px] uppercase font-bold transition-colors ${activeTab === "recovery" ? "bg-rose-900/30 text-rose-400 border-b-2 border-rose-400" : "text-zinc-500 hover:bg-zinc-800"}`}
        >
          Recovery
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        
        {/* TAB: DIRECTOR */}
        {activeTab === "director" && (
          <div className="space-y-4 animate-in fade-in">
            {/* Step 1: Director Intent */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-zinc-400">
                <span className="flex items-center gap-1.5 font-semibold text-cyan-400 uppercase tracking-widest text-[10px]">
                  <Brain className="w-3.5 h-3.5" /> Prompt Instruction
                </span>
              </div>
              <textarea
                rows={3}
                value={directorPrompt}
                onChange={(e) => setDirectorPrompt(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-zinc-200 focus:outline-none focus:border-cyan-500 resize-none"
                placeholder="Director instruction..."
              />
              <button
                onClick={handleGeneratePlan}
                disabled={isGeneratingPlan}
                className="w-full py-1.5 bg-cyan-900/30 hover:bg-cyan-900/50 text-cyan-400 border border-cyan-800/50 rounded flex items-center justify-center gap-2 transition-all disabled:opacity-50 font-semibold"
              >
                {isGeneratingPlan ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                Build Scene Plan
              </button>
            </div>

            {/* Step 2: Scene Plan (Structured Graph) */}
            {scenePlan && (
              <div className="space-y-2 border-t border-zinc-800/50 pt-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="flex items-center gap-1.5 font-semibold text-violet-400 uppercase tracking-widest text-[10px]">
                    <Database className="w-3.5 h-3.5" /> Production Graph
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
                  Dispatch to Execution (Render/QA)
                </button>
              </div>
            )}

            {/* Step 3: M. Engine Execution & Receipt */}
            {receipt && (
              <div className="space-y-2 border-t border-zinc-800/50 pt-4 animate-in fade-in slide-in-from-top-2 duration-500">
                <div className="flex items-center justify-between text-zinc-400">
                  <span className="flex items-center gap-1.5 font-semibold text-emerald-400 uppercase tracking-widest text-[10px]">
                    <Cpu className="w-3.5 h-3.5" /> Execution Receipt (Authority Gate)
                  </span>
                </div>
                <div className="bg-emerald-950/20 border border-emerald-900/30 rounded p-3 space-y-3">
                  <div className="flex items-center justify-between border-b border-emerald-900/30 pb-2">
                    <span className="text-zinc-400">Status</span>
                    <span className="flex items-center gap-1 text-emerald-400 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {receipt.status}
                    </span>
                  </div>
                  {receipt.status === "PHYSICAL_EXECUTION_NOT_CLAIMED" && (
                    <div className="bg-amber-950/30 border border-amber-900/50 rounded p-2 text-amber-300 text-[10px]">
                      Plan accepted locally. No Blender, Gaussian, audio worker, artifact bytes, or SHA-256 receipt has been claimed.
                    </div>
                  )}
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
        )}

        {/* TAB: CONTINUITY GATE */}
        {activeTab === "continuity" && (
          <div className="space-y-4 animate-in fade-in">
            <h3 className="text-emerald-400 font-bold uppercase tracking-wider text-[11px] flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" /> Canon Inspection Gate
            </h3>
            <p className="text-[10px] text-zinc-400">All generated candidate assets must pass continuity verification against the Show Bible before finalization.</p>
            
            <div className="space-y-2">
              <div className="bg-emerald-950/30 border border-emerald-900/50 p-2 rounded flex items-center justify-between">
                <span className="text-zinc-300">CHARACTER CHECK (MARS)</span>
                <span className="text-emerald-400"><CheckCircle2 className="w-3.5 h-3.5" /></span>
              </div>
              <div className="bg-emerald-950/30 border border-emerald-900/50 p-2 rounded flex items-center justify-between">
                <span className="text-zinc-300">WORLD STATE CHECK</span>
                <span className="text-emerald-400"><CheckCircle2 className="w-3.5 h-3.5" /></span>
              </div>
              <div className="bg-amber-950/30 border border-amber-900/50 p-2 rounded flex items-center justify-between">
                <span className="text-zinc-300">DIALOGUE CONTINUITY</span>
                <span className="text-amber-400 text-[10px] uppercase font-bold">Pending Review</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB: LINEAGE */}
        {activeTab === "lineage" && (
          <div className="space-y-4 animate-in fade-in">
            <h3 className="text-violet-400 font-bold uppercase tracking-wider text-[11px] flex items-center gap-1">
              <History className="w-4 h-4" /> Asset Lineage & Provenance
            </h3>
            
            <div className="bg-zinc-900/50 border border-zinc-800 rounded p-3 space-y-3 relative">
              <div className="absolute left-4 top-4 bottom-4 w-px bg-zinc-800"></div>
              
              <div className="relative pl-6">
                <div className="absolute left-[-5px] top-1.5 w-2 h-2 rounded-full bg-violet-400"></div>
                <div className="text-[10px] text-violet-300 font-bold uppercase">Prompt (Director)</div>
                <div className="text-[10px] text-zinc-500 font-mono">id: pr_7x9a</div>
              </div>
              
              <div className="relative pl-6">
                <div className="absolute left-[-5px] top-1.5 w-2 h-2 rounded-full bg-cyan-400"></div>
                <div className="text-[10px] text-cyan-300 font-bold uppercase">Model Generation</div>
                <div className="text-[10px] text-zinc-500 font-mono">gemini-3.1-pro-preview</div>
              </div>

              <div className="relative pl-6">
                <div className="absolute left-[-5px] top-1.5 w-2 h-2 rounded-full bg-emerald-400"></div>
                <div className="text-[10px] text-amber-300 font-bold uppercase">Worker Execution (awaiting receipt)</div>
                <div className="text-[10px] text-zinc-500 font-mono">No physical execution claimed</div>
              </div>

              <div className="relative pl-6">
                <div className="absolute left-[-5px] top-1.5 w-2 h-2 rounded-full bg-amber-400"></div>
                <div className="text-[10px] text-amber-300 font-bold uppercase">Final Artifact (awaiting verified bytes)</div>
                <div className="text-[10px] text-zinc-500 font-mono">SHA-256: not claimed</div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: RECOVERY CONSOLE */}
        {activeTab === "recovery" && (
          <div className="space-y-4 animate-in fade-in">
            <h3 className="text-rose-400 font-bold uppercase tracking-wider text-[11px] flex items-center gap-1">
              <AlertTriangle className="w-4 h-4" /> Production Recovery Console
            </h3>
            <p className="text-[10px] text-zinc-400">Manage failed worker dispatches and selectively regenerate isolated assets.</p>
            
            <div className="bg-rose-950/20 border border-rose-900/30 rounded p-3 space-y-2">
              <div className="flex items-start gap-2 text-rose-300">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <div className="text-[11px] font-bold">Recovery example / no live failure claimed</div>
                  <div className="text-[10px] text-zinc-400">Connect a real worker receipt before presenting a production failure.</div>
                  <div className="text-[9px] text-zinc-500 font-mono mt-1">Last valid state: scene_014.v12</div>
                </div>
              </div>
              <div className="pt-2 flex gap-2">
                <button className="flex-1 py-1.5 bg-rose-900/40 hover:bg-rose-900/60 text-rose-300 border border-rose-800 rounded text-[10px] font-bold uppercase">
                  Retry Worker
                </button>
                <button className="flex-1 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 rounded text-[10px] font-bold uppercase">
                  Restore Last Receipt
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
