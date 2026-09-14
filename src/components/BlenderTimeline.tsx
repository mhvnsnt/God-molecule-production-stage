import React, { useRef } from "react";
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  ChevronLeft, 
  ChevronRight, 
  Key, 
  Trash2, 
  Repeat 
} from "lucide-react";
import { CameraKeyframe } from "../types";

interface BlenderTimelineProps {
  currentFrame: number;
  onSetFrame: (frame: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  keyframes: CameraKeyframe[];
  onAddKeyframe: () => void;
  onDeleteKeyframe: (id: string) => void;
  totalFrames?: number;
  fps: number;
  onSetFps: (fps: number) => void;
  isLooping: boolean;
  onToggleLoop: () => void;
}

export const BlenderTimeline: React.FC<BlenderTimelineProps> = ({
  currentFrame,
  onSetFrame,
  isPlaying,
  onTogglePlay,
  keyframes,
  onAddKeyframe,
  onDeleteKeyframe,
  totalFrames = 240,
  fps,
  onSetFps,
  isLooping,
  onToggleLoop,
}) => {
  const rulerRef = useRef<HTMLDivElement>(null);

  const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!rulerRef.current) return;
    const rect = rulerRef.current.getBoundingClientRect();
    const clickX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const targetFrame = Math.round((clickX / rect.width) * totalFrames);
    onSetFrame(targetFrame);
  };

  const currentKeyframe = keyframes.find((k) => k.frame === currentFrame);

  return (
    <div className="h-28 bg-zinc-900 border-t border-zinc-800 flex flex-col select-none text-xs text-zinc-300">
      {/* Top Controls Bar */}
      <div className="h-9 px-3 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/60">
        {/* Playback Buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => onSetFrame(0)}
            title="Jump to Start (Shift+Left)"
            className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onSetFrame(Math.max(0, currentFrame - 1))}
            title="Previous Frame (Left)"
            className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onTogglePlay}
            title="Play / Pause Animation (Space)"
            className={`p-1.5 px-3 rounded flex items-center gap-1 font-semibold ${
              isPlaying ? "bg-cyan-600 text-white shadow-sm" : "bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => onSetFrame(Math.min(totalFrames, currentFrame + 1))}
            title="Next Frame (Right)"
            className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onSetFrame(totalFrames)}
            title="Jump to End (Shift+Right)"
            className="p-1.5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Frame Numerical Counter */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded px-2 py-0.5">
            <span className="text-[10px] text-zinc-500 uppercase">Frame:</span>
            <input
              type="number"
              min={0}
              max={totalFrames}
              value={currentFrame}
              onChange={(e) => onSetFrame(parseInt(e.target.value) || 0)}
              className="w-12 bg-transparent text-center font-mono font-bold text-cyan-400 focus:outline-none"
            />
            <span className="text-zinc-600">/ {totalFrames}</span>
          </div>

          {/* FPS Selector */}
          <select
            value={fps}
            onChange={(e) => onSetFps(parseInt(e.target.value))}
            className="bg-zinc-900 border border-zinc-800 rounded px-2 py-0.5 text-zinc-300 text-[11px]"
          >
            <option value={24}>24 fps (Cinema)</option>
            <option value={30}>30 fps (Standard)</option>
            <option value={60}>60 fps (Fluid)</option>
          </select>

          {/* Loop toggle */}
          <button
            onClick={onToggleLoop}
            title="Toggle Looping"
            className={`p-1 rounded ${isLooping ? "text-cyan-400 bg-cyan-950/60" : "text-zinc-500 hover:text-zinc-300"}`}
          >
            <Repeat className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Keyframing Actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onAddKeyframe}
            className="flex items-center gap-1 px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded text-[11px] font-medium transition-colors"
            title="Insert Camera & God-Field Keyframe at Current Frame (I)"
          >
            <Key className="w-3 h-3" />
            <span>+ Keyframe</span>
          </button>
          {currentKeyframe && (
            <button
              onClick={() => onDeleteKeyframe(currentKeyframe.id)}
              className="p-1 bg-red-950/60 text-red-400 hover:text-red-300 border border-red-900/60 rounded"
              title="Delete Keyframe at Current Frame"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Dope Sheet Timeline Ruler and Tracks */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Track Labels */}
        <div className="w-40 border-r border-zinc-800 bg-zinc-950/40 divide-y divide-zinc-800/60 text-[11px]">
          <div className="h-6 px-2 flex items-center text-zinc-500 font-mono text-[10px]">Track Names</div>
          <div className="h-6 px-2 flex items-center gap-1 text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-rose-400"></span>
            <span>MARS (Gaze/Face)</span>
          </div>
          <div className="h-6 px-2 flex items-center gap-1 text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span>CineCam Frustum</span>
          </div>
          <div className="h-6 px-2 flex items-center gap-1 text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>World (Splats)</span>
          </div>
          <div className="h-6 px-2 flex items-center gap-1 text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            <span>Dialogue (Voice)</span>
          </div>
          <div className="h-6 px-2 flex items-center gap-1 text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-violet-400"></span>
            <span>Score (Lyria)</span>
          </div>
        </div>

        {/* Right Ruler and Dope Sheet Keyframes */}
        <div
          ref={rulerRef}
          onClick={handleRulerClick}
          className="flex-1 relative cursor-pointer bg-zinc-950/20 overflow-x-hidden overflow-y-auto"
        >
          {/* Timeline Frame Ticks Header */}
          <div className="h-6 border-b border-zinc-800/80 bg-zinc-900/40 relative sticky top-0 z-20">
            {Array.from({ length: 13 }).map((_, i) => {
              const frameMark = Math.round((i / 12) * totalFrames);
              const leftPercent = (frameMark / totalFrames) * 100;
              return (
                <div
                  key={i}
                  className="absolute top-0 bottom-0 flex flex-col justify-end text-[9px] text-zinc-500 font-mono"
                  style={{ left: `${leftPercent}%` }}
                >
                  <span className="px-0.5">{frameMark}</span>
                  <div className="w-px h-1.5 bg-zinc-700"></div>
                </div>
              );
            })}
          </div>

          {/* Keyframe Markers on MARS Track */}
          <div className="h-6 border-b border-zinc-800/40 relative flex items-center">
            {keyframes.map((kf) => {
              const leftPercent = (kf.frame / totalFrames) * 100;
              const isCurrent = kf.frame === currentFrame;
              return (
                <div
                  key={`mars_${kf.id}`}
                  className={`absolute w-2.5 h-2.5 -ml-1.25 rotate-45 border transition-transform ${
                    isCurrent
                      ? "bg-rose-400 border-white scale-125 z-10"
                      : "bg-rose-500/80 border-rose-300 hover:scale-110"
                  }`}
                  style={{ left: `${leftPercent}%` }}
                  title={`MARS Animation Keyframe at frame ${kf.frame}`}
                />
              );
            })}
          </div>

          {/* Keyframe Markers on CineCam Track */}
          <div className="h-6 border-b border-zinc-800/40 relative flex items-center">
            {keyframes.map((kf) => {
              const leftPercent = (kf.frame / totalFrames) * 100;
              return (
                <div
                  key={`cam_${kf.id}`}
                  className="absolute w-2 h-2 -ml-1 rotate-45 bg-cyan-400 border border-cyan-200"
                  style={{ left: `${leftPercent}%` }}
                />
              );
            })}
          </div>

          {/* Keyframe Markers on World Track */}
          <div className="h-6 border-b border-zinc-800/40 relative flex items-center">
            {keyframes.filter((_, i) => i % 3 === 0).map((kf) => {
              const leftPercent = (kf.frame / totalFrames) * 100;
              return (
                <div
                  key={`world_${kf.id}`}
                  className="absolute w-2 h-2 -ml-1 rotate-45 bg-emerald-400 border border-emerald-200"
                  style={{ left: `${leftPercent}%` }}
                />
              );
            })}
          </div>

          {/* Dialogue Asset Blocks */}
          <div className="h-6 border-b border-zinc-800/40 relative flex items-center px-1">
            <div className="absolute h-3.5 bg-amber-500/30 border border-amber-500/50 rounded flex items-center overflow-hidden" style={{ left: '20%', width: '15%' }}>
              <span className="text-[8px] text-amber-200 px-1 whitespace-nowrap">"Oh, hey."</span>
            </div>
            <div className="absolute h-3.5 bg-amber-500/30 border border-amber-500/50 rounded flex items-center overflow-hidden" style={{ left: '70%', width: '8%' }}>
              <span className="text-[8px] text-amber-200 px-1 whitespace-nowrap">"Wait."</span>
            </div>
          </div>

          {/* Lyria Asset Blocks */}
          <div className="h-6 relative flex items-center px-1">
            <div className="absolute h-3.5 bg-violet-500/30 border border-violet-500/50 rounded flex items-center overflow-hidden" style={{ left: '5%', width: '90%' }}>
              <span className="text-[8px] text-violet-200 px-1 whitespace-nowrap">Lyria Cue 01 (Cosmic Tension)</span>
            </div>
          </div>

          {/* Current Frame Scrubber Needle */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 pointer-events-none z-20 shadow-[0_0_8px_rgba(6,182,212,0.8)]"
            style={{ left: `${(currentFrame / totalFrames) * 100}%` }}
          >
            <div className="w-2.5 h-2.5 -ml-1 bg-cyan-400 rotate-45 -mt-1 shadow-md"></div>
          </div>
        </div>
      </div>
    </div>
  );
};
