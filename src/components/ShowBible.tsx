import React, { useState } from "react";
import { Book, Eye, Smile, Video, MessageSquare, Map, Activity, Palette } from "lucide-react";

export const ShowBible: React.FC = () => {
  const [activeSection, setActiveSection] = useState<"canon" | "episode_01" | "characters" | "visual_bible">("canon");

  return (
    <div className="h-full flex flex-col bg-zinc-950 border-l border-zinc-800 text-xs text-zinc-300 font-mono overflow-hidden">
      <div className="flex items-center gap-2 p-3 border-b border-zinc-800 bg-zinc-900 shadow-sm shrink-0">
        <Book className="w-4 h-4 text-amber-400" />
        <span className="font-bold text-zinc-100 uppercase tracking-wider">God Molecule Show Bible</span>
      </div>
      
      <div className="flex border-b border-zinc-800 bg-zinc-900/50 shrink-0">
        <button 
          onClick={() => setActiveSection("canon")}
          className={`flex-1 p-2 text-center transition-colors ${activeSection === "canon" ? "bg-amber-900/30 text-amber-400 border-b-2 border-amber-400 font-bold" : "hover:bg-zinc-800"}`}
        >
          Canon
        </button>
        <button 
          onClick={() => setActiveSection("characters")}
          className={`flex-1 p-2 text-center transition-colors ${activeSection === "characters" ? "bg-amber-900/30 text-amber-400 border-b-2 border-amber-400 font-bold" : "hover:bg-zinc-800"}`}
        >
          Characters
        </button>
        <button 
          onClick={() => setActiveSection("episode_01")}
          className={`flex-1 p-2 text-center transition-colors ${activeSection === "episode_01" ? "bg-amber-900/30 text-amber-400 border-b-2 border-amber-400 font-bold" : "hover:bg-zinc-800"}`}
        >
          Ep 1 Staging
        </button>
        <button 
          onClick={() => setActiveSection("visual_bible")}
          className={`flex-1 p-2 text-center transition-colors ${activeSection === "visual_bible" ? "bg-amber-900/30 text-amber-400 border-b-2 border-amber-400 font-bold" : "hover:bg-zinc-800"}`}
        >
          Visual Bible
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {activeSection === "canon" && (
          <div className="space-y-4 animate-in fade-in">
            <h2 className="text-amber-400 font-bold text-sm flex items-center gap-2"><Map className="w-4 h-4" /> Core Visual Philosophy</h2>
            <div className="bg-zinc-900/50 border border-zinc-800 p-3 rounded space-y-2">
              <p><strong>MARS is a floating head.</strong> Not a humanoid. He does not have a body, arms, or legs. He is a disembodied consciousness.</p>
              <p><strong>The Environment is Consciousness.</strong> The Gaussian Splat world isn't just a background; it is a manifestation of thoughts, memories, dimensions, or cosmic scales.</p>
              <p><strong>Macro ↔ Microcosm.</strong> The world can transform from his physical head, into internal spaces, into molecular lattices, into cosmic structures seamlessly.</p>
            </div>
            
            <h2 className="text-amber-400 font-bold text-sm flex items-center gap-2 mt-6"><Activity className="w-4 h-4" /> Production Hierarchy</h2>
            <div className="bg-zinc-900/50 border border-zinc-800 p-3 rounded space-y-2">
              <p>1. <strong>Show Authority:</strong> The storyboard, the dialogue, the canonical blocking.</p>
              <p>2. <strong>AI Director:</strong> Orchestrates the scene logic and translates intention into production graph.</p>
              <p>3. <strong>Physical Authority:</strong> The Blender meshes, Splats, rendering pixels, and provenance hashes.</p>
            </div>
          </div>
        )}

        {activeSection === "characters" && (
          <div className="space-y-4 animate-in fade-in">
            <h2 className="text-emerald-400 font-bold text-sm flex items-center gap-2"><Smile className="w-4 h-4" /> MARS</h2>
            <div className="bg-zinc-900/50 border border-zinc-800 p-3 rounded space-y-2">
              <ul className="list-disc pl-4 space-y-1 text-zinc-400">
                <li><strong className="text-zinc-300">Identity:</strong> Protagonist, narrator, prisoner, creator, idiot, god.</li>
                <li><strong className="text-zinc-300">Form:</strong> Floating head. Cobalt/electric-blue skin, indigo/violet dreads, glowing white eyes.</li>
                <li><strong className="text-zinc-300">The Door:</strong> The symbol on his forehead is a literal portal/transition point to other worlds or characters.</li>
                <li><strong className="text-zinc-300">Animation Priorities:</strong> Gaze, eye direction, facial expressions, micro-topology deformations (GNM teeth/tongue).</li>
              </ul>
            </div>

            <h2 className="text-emerald-400 font-bold text-sm flex items-center gap-2 mt-6"><Smile className="w-4 h-4" /> KEVIN</h2>
            <div className="bg-zinc-900/50 border border-zinc-800 p-3 rounded space-y-2">
              <ul className="list-disc pl-4 space-y-1 text-zinc-400">
                <li><strong className="text-zinc-300">Identity:</strong> A canonical, essential character, not a generated afterthought.</li>
                <li><strong className="text-zinc-300">Staging:</strong> Ep 1 specific entrance: Kevin appears from behind/through the symbol on MARS's forehead after the world shifts.</li>
                <li><strong className="text-zinc-300">Narrative Role:</strong> Has his own parallel arcs and comedic pacing that run concurrently with MARS.</li>
              </ul>
            </div>
          </div>
        )}

        {activeSection === "episode_01" && (
          <div className="space-y-4 animate-in fade-in">
            <h2 className="text-cyan-400 font-bold text-sm flex items-center gap-2"><Video className="w-4 h-4" /> Scene 001 - The Void</h2>
            <div className="bg-zinc-900/50 border border-zinc-800 p-3 rounded space-y-3">
              <div className="flex items-start gap-3">
                <span className="text-[9px] bg-zinc-800 px-1 py-0.5 rounded shrink-0">BEAT 01</span>
                <span>MARS floating in absolute dark stillness.</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[9px] bg-zinc-800 px-1 py-0.5 rounded shrink-0">BEAT 02</span>
                <span className="text-violet-300">Animation: Looks Left.</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[9px] bg-zinc-800 px-1 py-0.5 rounded shrink-0">BEAT 03</span>
                <span className="text-violet-300">Animation: Looks Right / Away.</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[9px] bg-zinc-800 px-1 py-0.5 rounded shrink-0">BEAT 04</span>
                <span className="text-violet-300">Animation: Looks directly at the camera.</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[9px] bg-zinc-800 px-1 py-0.5 rounded shrink-0">BEAT 05</span>
                <span className="text-amber-300 font-bold">Dialogue (MARS): "Oh, hey."</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[9px] bg-zinc-800 px-1 py-0.5 rounded shrink-0">BEAT 06</span>
                <span>Fourth-wall interaction establishes audience relationship.</span>
              </div>
            </div>

            <h2 className="text-cyan-400 font-bold text-sm flex items-center gap-2 mt-6"><Video className="w-4 h-4" /> Scene 002 - The Door</h2>
            <div className="bg-zinc-900/50 border border-zinc-800 p-3 rounded space-y-3">
              <div className="flex items-start gap-3">
                <span className="text-[9px] bg-zinc-800 px-1 py-0.5 rounded shrink-0">BEAT 01</span>
                <span>Reality begins responding. The void reorganizes into Gaussian Splats / molecular space.</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[9px] bg-zinc-800 px-1 py-0.5 rounded shrink-0">BEAT 02</span>
                <span>The symbol on MARS's forehead activates as a physical threshold.</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-[9px] bg-zinc-800 px-1 py-0.5 rounded shrink-0">BEAT 03</span>
                <span className="text-emerald-400 font-bold">KEVIN appears from behind the symbol / out of the door.</span>
              </div>
            </div>
          </div>
        )}

        {activeSection === "visual_bible" && (
          <div className="space-y-4 animate-in fade-in">
            <h2 className="text-rose-400 font-bold text-sm flex items-center gap-2"><Palette className="w-4 h-4" /> Visual Identity Engine</h2>
            
            <div className="bg-zinc-900/50 border border-zinc-800 p-3 rounded space-y-2">
              <h3 className="text-rose-300 font-bold text-[10px] uppercase">Color & Light</h3>
              <ul className="list-disc pl-4 space-y-1 text-zinc-400">
                <li><strong className="text-zinc-300">Character Colors:</strong> MARS is Cobalt/Electric Blue & Indigo. The world responds to him.</li>
                <li><strong className="text-zinc-300">Lighting Language:</strong> Key, Fill, Rim, Practical, Volumetric, Supernatural/Molecular.</li>
              </ul>
            </div>

            <div className="bg-zinc-900/50 border border-zinc-800 p-3 rounded space-y-2">
              <h3 className="text-rose-300 font-bold text-[10px] uppercase">Materials & Shaders</h3>
              <ul className="list-disc pl-4 space-y-1 text-zinc-400">
                <li><strong className="text-zinc-300">Organic:</strong> Skin, teeth, gums, tongue, hair.</li>
                <li><strong className="text-zinc-300">World:</strong> Gaussian radiance, molecular lattice, cosmic/quantum effects, transformation shaders.</li>
              </ul>
            </div>

            <div className="bg-zinc-900/50 border border-zinc-800 p-3 rounded space-y-2">
              <h3 className="text-rose-300 font-bold text-[10px] uppercase">Camera & Grade</h3>
              <ul className="list-disc pl-4 space-y-1 text-zinc-400">
                <li><strong className="text-zinc-300">Camera Language:</strong> Fourth-wall, intimate, observational, surreal, macro, cosmic.</li>
                <li><strong className="text-zinc-300">Grades:</strong> Base Show, Ep01 Void, Cosmic, Dream, Night, Comedy.</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
