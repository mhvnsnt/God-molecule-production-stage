import React from "react";
import { Camera, Download, Sparkles, Film, X } from "lucide-react";

interface SnapshotModalProps {
  imageUrl: string | null;
  onClose: () => void;
  onSendToVeo: () => void;
  onSendToAI: () => void;
}

export const SnapshotModal: React.FC<SnapshotModalProps> = ({
  imageUrl,
  onClose,
  onSendToVeo,
  onSendToAI,
}) => {
  if (!imageUrl) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl max-w-2xl w-full overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/60">
          <div className="flex items-center gap-2 text-zinc-200 font-semibold text-sm">
            <Camera className="w-4 h-4 text-amber-400" />
            <span>3D Viewport Render Snapshot</span>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white p-1 rounded hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Snapshot Image Preview */}
        <div className="p-4 bg-zinc-950 flex items-center justify-center">
          <img
            src={imageUrl}
            alt="3D Scene Snapshot"
            className="max-h-[60vh] object-contain rounded-lg border border-zinc-800 shadow-lg"
          />
        </div>

        {/* Actions Footer */}
        <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-900 flex items-center justify-between gap-3 text-xs">
          <a
            href={imageUrl}
            download="god_molecule_render.png"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded font-medium border border-zinc-700"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Save PNG</span>
          </a>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onSendToAI();
                onClose();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded font-medium shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Use in AI Studio</span>
            </button>
            <button
              onClick={() => {
                onSendToVeo();
                onClose();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white rounded font-semibold shadow-md"
            >
              <Film className="w-3.5 h-3.5" />
              <span>Animate with Veo 3</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
