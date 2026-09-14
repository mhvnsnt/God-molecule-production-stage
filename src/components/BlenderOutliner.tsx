import React, { useState } from "react";
import { 
  Folder, 
  Atom, 
  Sparkles, 
  Camera, 
  Sun, 
  Eye, 
  EyeOff, 
  Trash2, 
  Plus, 
  Search, 
  ChevronRight, 
  ChevronDown 
} from "lucide-react";
import { GodAtom, GodBond, SplatPoint } from "../types";

interface BlenderOutlinerProps {
  atoms: GodAtom[];
  bonds: GodBond[];
  splats: SplatPoint[];
  selectedAtomId: string | null;
  onSelectAtom: (id: string | null) => void;
  onDeleteAtom: (id: string) => void;
  onAddAtom: () => void;
  onClearSplats: () => void;
  onRegenerateSplats: () => void;
}

export const BlenderOutliner: React.FC<BlenderOutlinerProps> = ({
  atoms,
  bonds,
  splats,
  selectedAtomId,
  onSelectAtom,
  onDeleteAtom,
  onAddAtom,
  onClearSplats,
  onRegenerateSplats,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [moleculeOpen, setMoleculeOpen] = useState(true);
  const [splatsOpen, setSplatsOpen] = useState(true);
  const [camerasOpen, setCamerasOpen] = useState(false);
  const [lightsOpen, setLightsOpen] = useState(false);

  const [moleculeVisible, setMoleculeVisible] = useState(true);
  const [splatsVisible, setSplatsVisible] = useState(true);

  const filteredAtoms = atoms.filter((a) =>
    a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.element.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col bg-zinc-900 border-l border-zinc-800 text-xs text-zinc-300 select-none">
      {/* Outliner Header */}
      <div className="px-3 py-2 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/60 font-semibold text-[11px] text-zinc-400 uppercase tracking-wider">
        <div className="flex items-center gap-1.5 text-zinc-200">
          <Folder className="w-3.5 h-3.5 text-amber-400" />
          <span>Scene Outliner</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onAddAtom}
            title="Add Atom"
            className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filter Search */}
      <div className="p-2 border-b border-zinc-800/80 bg-zinc-900">
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5" />
          <input
            type="text"
            placeholder="Search hierarchy..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded pl-8 pr-2 py-1 text-xs text-zinc-300 placeholder-zinc-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Hierarchy Tree */}
      <div className="flex-1 overflow-y-auto divide-y divide-zinc-800/40 p-1">
        {/* Collection: God Molecule Lattice */}
        <div>
          <div className="flex items-center justify-between px-2 py-1.5 hover:bg-zinc-800/40 rounded cursor-pointer group">
            <div 
              className="flex items-center gap-1.5 flex-1"
              onClick={() => setMoleculeOpen(!moleculeOpen)}
            >
              {moleculeOpen ? <ChevronDown className="w-3 h-3 text-zinc-400" /> : <ChevronRight className="w-3 h-3 text-zinc-400" />}
              <Atom className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-medium text-zinc-200">God Molecule Lattice</span>
              <span className="text-[10px] text-zinc-500 font-mono">({atoms.length})</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setMoleculeVisible(!moleculeVisible);
              }}
              className="text-zinc-500 hover:text-zinc-200"
            >
              {moleculeVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-zinc-600" />}
            </button>
          </div>

          {/* Child Atom List */}
          {moleculeOpen && (
            <div className="pl-6 pr-1 py-0.5 space-y-0.5 max-h-48 overflow-y-auto">
              {filteredAtoms.length === 0 ? (
                <div className="text-[10px] text-zinc-500 italic py-1">No matching atoms</div>
              ) : (
                filteredAtoms.map((atom) => {
                  const isSelected = selectedAtomId === atom.id;
                  return (
                    <div
                      key={atom.id}
                      onClick={() => onSelectAtom(atom.id)}
                      className={`flex items-center justify-between px-2 py-1 rounded cursor-pointer transition-colors text-[11px] ${
                        isSelected
                          ? "bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 font-medium"
                          : "hover:bg-zinc-800/60 text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span 
                          className="w-2 h-2 rounded-full inline-block" 
                          style={{ backgroundColor: atom.color }} 
                        />
                        <span>{atom.name}</span>
                        <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-zinc-800 text-zinc-400">
                          {atom.element}
                        </span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteAtom(atom.id);
                        }}
                        className="opacity-0 hover:opacity-100 text-zinc-500 hover:text-red-400"
                        title="Delete Atom"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Collection: 3D Gaussian Splats Cloud */}
        <div className="pt-1">
          <div className="flex items-center justify-between px-2 py-1.5 hover:bg-zinc-800/40 rounded cursor-pointer">
            <div 
              className="flex items-center gap-1.5 flex-1"
              onClick={() => setSplatsOpen(!splatsOpen)}
            >
              {splatsOpen ? <ChevronDown className="w-3 h-3 text-zinc-400" /> : <ChevronRight className="w-3 h-3 text-zinc-400" />}
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              <span className="font-medium text-zinc-200">Gaussian Splat Cloud</span>
              <span className="text-[10px] text-zinc-500 font-mono">({splats.length})</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSplatsVisible(!splatsVisible);
              }}
              className="text-zinc-500 hover:text-zinc-200"
            >
              {splatsVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-zinc-600" />}
            </button>
          </div>

          {splatsOpen && (
            <div className="pl-6 pr-2 py-1 text-[11px] text-zinc-400 space-y-1.5">
              <div className="flex items-center justify-between">
                <span>Covariance Model:</span>
                <span className="font-mono text-zinc-300">3D Ellipsoid</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Total Splats:</span>
                <span className="font-mono text-violet-300">{splats.length.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={onRegenerateSplats}
                  className="flex-1 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded text-[10px] text-center"
                >
                  Regen Splats
                </button>
                <button
                  onClick={onClearSplats}
                  className="px-2 py-1 bg-zinc-800 hover:bg-red-950 hover:text-red-300 text-zinc-400 rounded text-[10px]"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Collection: Cinema Cameras */}
        <div className="pt-1">
          <div 
            className="flex items-center justify-between px-2 py-1.5 hover:bg-zinc-800/40 rounded cursor-pointer"
            onClick={() => setCamerasOpen(!camerasOpen)}
          >
            <div className="flex items-center gap-1.5">
              {camerasOpen ? <ChevronDown className="w-3 h-3 text-zinc-400" /> : <ChevronRight className="w-3 h-3 text-zinc-400" />}
              <Camera className="w-3.5 h-3.5 text-sky-400" />
              <span className="font-medium text-zinc-200">Cameras Rig</span>
            </div>
          </div>
          {camerasOpen && (
            <div className="pl-6 pr-2 py-1 text-[11px] text-zinc-400 space-y-1">
              <div className="text-zinc-300 font-mono">Main CineCam (35mm Anamorphic)</div>
              <div className="text-zinc-500 text-[10px]">Active Director Viewport Target</div>
            </div>
          )}
        </div>

        {/* Collection: Lights */}
        <div className="pt-1">
          <div 
            className="flex items-center justify-between px-2 py-1.5 hover:bg-zinc-800/40 rounded cursor-pointer"
            onClick={() => setLightsOpen(!lightsOpen)}
          >
            <div className="flex items-center gap-1.5">
              {lightsOpen ? <ChevronDown className="w-3 h-3 text-zinc-400" /> : <ChevronRight className="w-3 h-3 text-zinc-400" />}
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-medium text-zinc-200">Lighting Array</span>
            </div>
          </div>
          {lightsOpen && (
            <div className="pl-6 pr-2 py-1 text-[11px] text-zinc-400 space-y-1 font-mono">
              <div>Sun Key Light (1.2)</div>
              <div>Rim Quantum Cyan (2.5)</div>
              <div>Orbital Violet (2.0)</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
