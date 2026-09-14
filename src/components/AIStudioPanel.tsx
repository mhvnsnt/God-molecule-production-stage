import React, { useState, useRef } from "react";
import { 
  Sparkles, 
  Brain, 
  Zap, 
  MessageSquare, 
  Image as ImageIcon, 
  Film, 
  Music, 
  Mic, 
  Volume2, 
  Scan, 
  Compass, 
  Send, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  Play, 
  Pause,
  Upload,
  RefreshCw,
  Sliders
} from "lucide-react";
import { PhysicsParams, EnvironmentSettings } from "../types";

interface AIStudioPanelProps {
  onApplySkybox: (url: string) => void;
  onUpdatePhysics: (params: Partial<PhysicsParams>) => void;
  onApplyDirective: (text: string) => void;
  viewportSnapshot: string | null;
  onTriggerSnapshot: () => void;
}

type AITab = 
  | "thinking" 
  | "fast" 
  | "chat" 
  | "image_gen" 
  | "veo_video" 
  | "lyria_music" 
  | "tts_voice" 
  | "voice_transcribe" 
  | "media_recon" 
  | "grounding";

export const AIStudioPanel: React.FC<AIStudioPanelProps> = ({
  onApplySkybox,
  onUpdatePhysics,
  onApplyDirective,
  viewportSnapshot,
  onTriggerSnapshot,
}) => {
  const [activeTab, setActiveTab] = useState<AITab>("thinking");

  // Thinking State (gemini-3.1-pro-preview with ThinkingLevel.HIGH)
  const [thinkingPrompt, setThinkingPrompt] = useState(
    "Calculate the 3D harmonic resonance coordinates and energy lattice equations for a God Molecule Buckyball interacting with a 3D Gaussian Splat singularity field."
  );
  const [thinkingResult, setThinkingResult] = useState<string | null>(null);
  const [isThinkingLoading, setIsThinkingLoading] = useState(false);

  // Fast State (gemini-3.1-flash-lite)
  const [fastPrompt, setFastPrompt] = useState("Increase bond resonance frequency by 1.5x and set sky to deep quantum void");
  const [fastResult, setFastResult] = useState<string | null>(null);
  const [isFastLoading, setIsFastLoading] = useState(false);

  // Chat State (Multi-turn)
  const [chatRole, setChatRole] = useState<"director" | "physicist" | "splat_artist">("director");
  const [chatModel, setChatModel] = useState("gemini-3.5-flash");
  const [messages, setMessages] = useState<Array<{ role: "user" | "model"; content: string }>>([
    {
      role: "model",
      content: "Greetings, Architect. I am your God Molecule 3D World Director & Gaussian Splatting Assistant. How shall we choreograph your universe today?",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Image Generation State (gemini-3-pro-image / gemini-3.1-flash-image)
  const [imagePrompt, setImagePrompt] = useState(
    "Equirectangular 360 cinematic skybox of an interstellar nebula with glowing god molecule quantum lattice constellations, photorealistic 8k, volumetric light rays"
  );
  const [aspectRatio, setAspectRatio] = useState<string>("16:9");
  const [imageSize, setImageSize] = useState<string>("1K");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [imageCaption, setImageCaption] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [editPrompt, setEditPrompt] = useState("Add vibrant cyan glowing quantum energy lines");
  const [isEditLoading, setIsEditLoading] = useState(false);

  // Veo Video Generation (veo-3.1-fast-generate-preview)
  const [veoPrompt, setVeoPrompt] = useState(
    "Cinematic camera flythrough through a luminescent God Molecule lattice surrounded by millions of 3D Gaussian splats, anamorphic bokeh, 4k"
  );
  const [veoAspectRatio, setVeoAspectRatio] = useState<"16:9" | "9:16">("16:9");
  const [useSnapshotForVeo, setUseSnapshotForVeo] = useState(true);
  const [veoOperation, setVeoOperation] = useState<string | null>(null);
  const [veoVideoUrl, setVeoVideoUrl] = useState<string | null>(null);
  const [isVeoLoading, setIsVeoLoading] = useState(false);
  const [veoStatusMsg, setVeoStatusMsg] = useState("");

  // Lyria Music Generation (lyria-3-clip-preview)
  const [musicPrompt, setMusicPrompt] = useState(
    "Deep cinematic synthwave ambient score for quantum molecular simulation, analog sub bass, ethereal crystalline bells, 30 seconds"
  );
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [isMusicLoading, setIsMusicLoading] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // TTS Voiceover (gemini-3.1-flash-tts-preview)
  const [ttsText, setTtsText] = useState(
    "Entering the God Molecule singularity. Quantum valence bonds are stabilizing across the Gaussian radiance field."
  );
  const [selectedVoice, setSelectedVoice] = useState<"Kore" | "Fenrir" | "Zephyr" | "Puck" | "Charon">("Kore");
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);
  const [isTtsLoading, setIsTtsLoading] = useState(false);

  // Audio Transcribe (gemini-3.5-transcribe)
  const [isRecording, setIsRecording] = useState(false);
  const [transcribedText, setTranscribedText] = useState<string | null>(null);
  const [isTranscribeLoading, setIsTranscribeLoading] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Media Recon (gemini-3.1-pro-preview)
  const [reconPrompt, setReconPrompt] = useState("Analyze this 3D render snapshot for depth layers, lighting setup, and molecular coordinates.");
  const [reconAnalysis, setReconAnalysis] = useState<string | null>(null);
  const [isReconLoading, setIsReconLoading] = useState(false);

  // Grounding (gemini-3.5-flash)
  const [groundingQuery, setGroundingQuery] = useState("Explain truncated icosahedron geometry in buckyballs and carbon 60 crystallography");
  const [groundingType, setGroundingType] = useState<"search" | "maps">("search");
  const [groundingResult, setGroundingResult] = useState<string | null>(null);
  const [isGroundingLoading, setIsGroundingLoading] = useState(false);

  // Common error state
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // 1. Handle Thinking
  const handleRunThinking = async () => {
    setIsThinkingLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/gemini/thinking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: thinkingPrompt }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setThinkingResult(data.text);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to execute high thinking mode");
    } finally {
      setIsThinkingLoading(false);
    }
  };

  // 2. Handle Fast Tweaks
  const handleRunFast = async () => {
    setIsFastLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/gemini/fast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: fastPrompt }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setFastResult(data.text);
      onApplyDirective(fastPrompt);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to execute fast command");
    } finally {
      setIsFastLoading(false);
    }
  };

  // 3. Handle Chat
  const handleSendChat = async () => {
    if (!chatInput.trim() || isChatLoading) return;
    const newMsgs = [...messages, { role: "user" as const, content: chatInput }];
    setMessages(newMsgs);
    setChatInput("");
    setIsChatLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMsgs,
          model: chatModel,
          role: chatRole,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setMessages([...newMsgs, { role: "model" as const, content: data.text }]);
    } catch (err: any) {
      setErrorMsg(err.message || "Chat failed");
    } finally {
      setIsChatLoading(false);
    }
  };

  // 4. Handle Image Generation
  const handleGenerateImage = async () => {
    setIsImageLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/gemini/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: imagePrompt,
          aspectRatio,
          imageSize,
          model: imageSize === "4K" ? "gemini-3-pro-image" : "gemini-3.1-flash-image",
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setGeneratedImage(data.imageUrl);
      setImageCaption(data.caption);
    } catch (err: any) {
      setErrorMsg(err.message || "Image generation failed");
    } finally {
      setIsImageLoading(false);
    }
  };

  // 4b. Handle Edit Image
  const handleEditImage = async () => {
    const baseImg = generatedImage || viewportSnapshot;
    if (!baseImg) {
      setErrorMsg("Please generate an image or capture a viewport snapshot first.");
      return;
    }
    setIsEditLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/gemini/edit-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: editPrompt,
          imageBase64: baseImg,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setGeneratedImage(data.imageUrl);
      setImageCaption(data.caption);
    } catch (err: any) {
      setErrorMsg(err.message || "Image edit failed");
    } finally {
      setIsEditLoading(false);
    }
  };

  // 5. Handle Veo Video Generation
  const handleGenerateVeo = async () => {
    setIsVeoLoading(true);
    setErrorMsg(null);
    setVeoVideoUrl(null);
    setVeoStatusMsg("Submitting scene to Veo 3 Neural Rendering Engine...");

    try {
      const res = await fetch("/api/gemini/veo-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: veoPrompt,
          aspectRatio: veoAspectRatio,
          imageBase64: useSnapshotForVeo && viewportSnapshot ? viewportSnapshot : undefined,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      const opName = data.operationName;
      setVeoOperation(opName);
      setVeoStatusMsg("Synthesizing 3D camera trajectory & volumetric radiance fields...");

      // Poll status
      const pollInterval = setInterval(async () => {
        try {
          const pollRes = await fetch(`/api/gemini/veo-status?operationName=${encodeURIComponent(opName)}`);
          const pollData = await pollRes.json();
          if (pollData.done) {
            clearInterval(pollInterval);
            setIsVeoLoading(false);
            if (pollData.error) {
              setErrorMsg(typeof pollData.error === "string" ? pollData.error : "Veo generation encountered an error");
            } else if (pollData.videoUri) {
              setVeoVideoUrl(pollData.videoUri);
              setVeoStatusMsg("Cinematic Video Render Complete!");
            }
          } else {
            setVeoStatusMsg("Denoising video frames and rendering raymarching passes...");
          }
        } catch {
          // ignore poll error
        }
      }, 5000);
    } catch (err: any) {
      setIsVeoLoading(false);
      setErrorMsg(err.message || "Failed to start Veo video generation");
    }
  };

  // 6. Handle Lyria Music
  const handleGenerateMusic = async () => {
    setIsMusicLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/gemini/lyria-music", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: musicPrompt }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setAudioBase64(`data:${data.mimeType};base64,${data.audioBase64}`);
    } catch (err: any) {
      setErrorMsg(err.message || "Lyria music generation failed");
    } finally {
      setIsMusicLoading(false);
    }
  };

  // 7. Handle TTS
  const handleGenerateTTS = async () => {
    setIsTtsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/gemini/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: ttsText, voice: selectedVoice }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      // Play audio via Web Audio API (PCM sample rate 24000) or blob
      const raw = atob(data.base64Audio);
      const rawLength = raw.length;
      const array = new Uint8Array(new ArrayBuffer(rawLength));
      for (let i = 0; i < rawLength; i++) {
        array[i] = raw.charCodeAt(i);
      }
      const blob = new Blob([array], { type: "audio/wav" });
      const url = URL.createObjectURL(blob);
      setTtsAudioUrl(url);

      const audio = new Audio(url);
      audio.play();
    } catch (err: any) {
      setErrorMsg(err.message || "TTS generation failed");
    } finally {
      setIsTtsLoading(false);
    }
  };

  // 8. Handle Microphone Audio Recording & Transcribing
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Data = reader.result as string;
          setIsTranscribeLoading(true);
          try {
            const res = await fetch("/api/gemini/transcribe", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ audioBase64: base64Data, mimeType: "audio/webm" }),
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setTranscribedText(data.transcription);
            onApplyDirective(data.transcription);
          } catch (err: any) {
            setErrorMsg(err.message || "Transcription failed");
          } finally {
            setIsTranscribeLoading(false);
          }
        };
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err: any) {
      setErrorMsg("Microphone access denied or unavailable: " + err.message);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // 9. Handle Media Recon
  const handleRunRecon = async () => {
    if (!viewportSnapshot) {
      setErrorMsg("Please take a 3D viewport snapshot first.");
      return;
    }
    setIsReconLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/gemini/analyze-media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mediaBase64: viewportSnapshot,
          mimeType: "image/png",
          prompt: reconPrompt,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setReconAnalysis(data.analysis);
    } catch (err: any) {
      setErrorMsg(err.message || "Media analysis failed");
    } finally {
      setIsReconLoading(false);
    }
  };

  // 10. Handle Grounding
  const handleRunGrounding = async () => {
    setIsGroundingLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/gemini/grounding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: groundingQuery,
          type: groundingType,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setGroundingResult(data.text);
    } catch (err: any) {
      setErrorMsg(err.message || "Grounding failed");
    } finally {
      setIsGroundingLoading(false);
    }
  };

  const tabs = [
    { id: "thinking", label: "High Thinking", icon: Brain, desc: "gemini-3.1-pro-preview" },
    { id: "fast", label: "Fast Tweaks", icon: Zap, desc: "gemini-3.1-flash-lite" },
    { id: "chat", label: "Director Chat", icon: MessageSquare, desc: "Multi-turn copilot" },
    { id: "image_gen", label: "Skybox & Textures", icon: ImageIcon, desc: "Aspect ratio & 4K" },
    { id: "veo_video", label: "Veo 3 Video", icon: Film, desc: "Cinematic rendering" },
    { id: "lyria_music", label: "Lyria Music", icon: Music, desc: "30s audio scoring" },
    { id: "tts_voice", label: "Cinematic Voice", icon: Volume2, desc: "gemini-3.1-flash-tts" },
    { id: "voice_transcribe", label: "Voice Director", icon: Mic, desc: "gemini-3.5-transcribe" },
    { id: "media_recon", label: "3D Media Recon", icon: Scan, desc: "gemini-3.1-pro" },
    { id: "grounding", label: "Grounding", icon: Compass, desc: "Search & Maps" },
  ] as const;

  return (
    <div className="h-full flex flex-col bg-zinc-900 border-l border-zinc-800 text-xs text-zinc-300">
      {/* Top Tabs Bar */}
      <div className="flex items-center gap-1 p-1 bg-zinc-950/70 border-b border-zinc-800 overflow-x-auto select-none no-scrollbar">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[11px] whitespace-nowrap transition-all ${
                isActive
                  ? "bg-gradient-to-r from-cyan-600 to-violet-600 text-white font-medium shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Error banner */}
      {errorMsg && (
        <div className="px-3 py-2 bg-red-950/80 border-b border-red-800 text-red-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-red-400 hover:text-white font-bold ml-2">
            ×
          </button>
        </div>
      )}

      {/* Tab Panels Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* TAB 1: High Thinking Mode */}
        {activeTab === "thinking" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-cyan-400 font-semibold">
                <Brain className="w-4 h-4" />
                <span>Deep Architectural Thinking (Gemini 3.1 Pro)</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/80 text-[10px] font-mono font-bold">
                ThinkingLevel.HIGH
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Formulates complex quantum lattice math, spatial covalent tensors, and 3D Gaussian Splat covariance matrices with exhaustive reasoning.
            </p>

            <textarea
              rows={3}
              value={thinkingPrompt}
              onChange={(e) => setThinkingPrompt(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-zinc-200 focus:outline-none focus:border-cyan-500 font-mono"
            />

            <button
              onClick={handleRunThinking}
              disabled={isThinkingLoading}
              className="w-full py-2 bg-gradient-to-r from-cyan-600 to-violet-600 hover:from-cyan-500 hover:to-violet-500 text-white font-semibold rounded flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-50"
            >
              {isThinkingLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Computing Quantum Lattice Reasoning...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Execute High Thinking World Synthesis</span>
                </>
              )}
            </button>

            {thinkingResult && (
              <div className="p-3 bg-zinc-950/80 rounded-lg border border-cyan-900/50 text-xs text-zinc-300 space-y-2">
                <div className="font-semibold text-cyan-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mathematical Architectural Formulation</span>
                </div>
                <div className="whitespace-pre-wrap font-mono text-[11px] text-zinc-300 max-h-64 overflow-y-auto leading-relaxed">
                  {thinkingResult}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Fast Low-Latency Responses */}
        {activeTab === "fast" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-amber-400 font-semibold">
                <Zap className="w-4 h-4" />
                <span>Instant Scene Directives (Gemini 3.1 Flash Lite)</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800/80 text-[10px] font-mono">
                Ultra Low Latency
              </span>
            </div>

            <textarea
              rows={2}
              value={fastPrompt}
              onChange={(e) => setFastPrompt(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-zinc-200 focus:outline-none focus:border-amber-500 font-mono"
            />

            <button
              onClick={handleRunFast}
              disabled={isFastLoading}
              className="w-full py-1.5 bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold rounded flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isFastLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
              <span>Dispatch Instant Command</span>
            </button>

            {fastResult && (
              <div className="p-2.5 bg-zinc-950/80 rounded border border-amber-900/40 text-xs text-zinc-300">
                <div className="font-semibold text-amber-300 mb-1">Director Response:</div>
                <div className="text-zinc-200">{fastResult}</div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Multi-turn Chatbot */}
        {activeTab === "chat" && (
          <div className="h-full flex flex-col space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-zinc-400">Persona:</span>
                <select
                  value={chatRole}
                  onChange={(e) => setChatRole(e.target.value as any)}
                  className="bg-zinc-950 border border-zinc-800 rounded px-2 py-0.5 text-xs text-zinc-200"
                >
                  <option value="director">Hollywood Director & Blender Animator</option>
                  <option value="physicist">Quantum Molecular Physicist</option>
                  <option value="splat_artist">Gaussian Splat Radiance Virtuoso</option>
                </select>
              </div>

              <select
                value={chatModel}
                onChange={(e) => setChatModel(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded px-2 py-0.5 text-xs text-zinc-200"
              >
                <option value="gemini-3.5-flash">Gemini 3.5 Flash</option>
                <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro</option>
                <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite</option>
              </select>
            </div>

            {/* Chat Thread */}
            <div className="flex-1 min-h-[220px] max-h-[320px] overflow-y-auto bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-800 space-y-2.5">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    m.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-lg px-3 py-1.5 text-xs leading-relaxed ${
                      m.role === "user"
                        ? "bg-cyan-600 text-white"
                        : "bg-zinc-800/90 text-zinc-200 border border-zinc-700/60"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="flex items-center gap-2 text-zinc-400 text-xs py-1">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                  <span>Director is formulating scene script...</span>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
                placeholder="Ask about keyframing, splat density, or molecular formulas..."
                className="flex-1 bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-cyan-500"
              />
              <button
                onClick={handleSendChat}
                disabled={isChatLoading}
                className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded font-medium disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: Skybox & Texture Generation */}
        {activeTab === "image_gen" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sky-400 font-semibold">
                <ImageIcon className="w-4 h-4" />
                <span>360 Skybox & Texture Generator</span>
              </div>
              <span className="text-[10px] text-zinc-400 font-mono">
                gemini-3-pro-image / flash-image
              </span>
            </div>

            <textarea
              rows={2}
              value={imagePrompt}
              onChange={(e) => setImagePrompt(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-zinc-200 focus:outline-none focus:border-sky-500 font-mono"
            />

            {/* Aspect Ratio & Resolution Affordances */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-zinc-400">Aspect Ratio</label>
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value)}
                  className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-200"
                >
                  <option value="16:9">16:9 (Cinematic Widescreen)</option>
                  <option value="1:1">1:1 (Square Environment)</option>
                  <option value="21:9">21:9 (Anamorphic Ultrawide)</option>
                  <option value="9:16">9:16 (Vertical Portrait)</option>
                  <option value="4:3">4:3 (Standard)</option>
                  <option value="3:2">3:2 (Classic 35mm)</option>
                  <option value="2:3">2:3 (Vertical 35mm)</option>
                  <option value="3:4">3:4 (Portrait)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] text-zinc-400">Image Resolution</label>
                <select
                  value={imageSize}
                  onChange={(e) => setImageSize(e.target.value)}
                  className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-200"
                >
                  <option value="1K">1K (Fast Preview)</option>
                  <option value="2K">2K (High-Definition)</option>
                  <option value="4K">4K (Studio Master)</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGenerateImage}
              disabled={isImageLoading}
              className="w-full py-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold rounded flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
            >
              {isImageLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Synthesizing Skybox with Nano Banana Pro...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Environment Skybox ({aspectRatio}, {imageSize})</span>
                </>
              )}
            </button>

            {/* Generated Image Preview & Apply */}
            {generatedImage && (
              <div className="space-y-2 p-2 bg-zinc-950 rounded-lg border border-zinc-800">
                <img
                  src={generatedImage}
                  alt="Generated Skybox"
                  className="w-full h-40 object-cover rounded"
                />
                {imageCaption && <p className="text-[11px] text-zinc-400">{imageCaption}</p>}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onApplySkybox(generatedImage)}
                    className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-medium flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Apply as 3D Scene Skybox</span>
                  </button>
                  <a
                    href={generatedImage}
                    download="god_molecule_skybox.png"
                    className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-center"
                  >
                    Save
                  </a>
                </div>

                {/* Edit Section */}
                <div className="pt-2 border-t border-zinc-800/80 space-y-1.5">
                  <label className="text-[10px] text-zinc-400 font-semibold uppercase">Edit / Refine Skybox Image</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editPrompt}
                      onChange={(e) => setEditPrompt(e.target.value)}
                      className="flex-1 bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-200"
                    />
                    <button
                      onClick={handleEditImage}
                      disabled={isEditLoading}
                      className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded font-medium disabled:opacity-50"
                    >
                      {isEditLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : "Refine"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: Veo 3 Video Studio */}
        {activeTab === "veo_video" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-rose-400 font-semibold">
                <Film className="w-4 h-4" />
                <span>Veo 3 Cinematic Video Generation</span>
              </div>
              <span className="text-[10px] text-zinc-400 font-mono">veo-3.1-fast-generate</span>
            </div>

            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Generates high-definition cinematic camera pans through your 3D God Molecule lattice and Gaussian radiance clouds.
            </p>

            <textarea
              rows={2}
              value={veoPrompt}
              onChange={(e) => setVeoPrompt(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-zinc-200 focus:outline-none focus:border-rose-500 font-mono"
            />

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-zinc-400">Aspect Ratio</label>
                <select
                  value={veoAspectRatio}
                  onChange={(e) => setVeoAspectRatio(e.target.value as any)}
                  className="w-full mt-1 bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-200"
                >
                  <option value="16:9">16:9 (Landscape Cinematic)</option>
                  <option value="9:16">9:16 (Portrait Reel / Shorts)</option>
                </select>
              </div>

              <div className="flex flex-col justify-end">
                <label className="flex items-center gap-2 text-[11px] text-zinc-300 cursor-pointer pb-1.5">
                  <input
                    type="checkbox"
                    checked={useSnapshotForVeo}
                    onChange={(e) => setUseSnapshotForVeo(e.target.checked)}
                    className="accent-rose-500"
                  />
                  <span>Animate current 3D viewport snapshot</span>
                </label>
              </div>
            </div>

            <button
              onClick={handleGenerateVeo}
              disabled={isVeoLoading}
              className="w-full py-2 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-semibold rounded flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
            >
              {isVeoLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Rendering Veo Video...</span>
                </>
              ) : (
                <>
                  <Film className="w-4 h-4" />
                  <span>Render Veo Cinematic Video</span>
                </>
              )}
            </button>

            {isVeoLoading && (
              <div className="p-3 bg-zinc-950/80 rounded-lg border border-rose-900/50 text-center space-y-2">
                <Loader2 className="w-6 h-6 animate-spin text-rose-400 mx-auto" />
                <div className="text-xs font-semibold text-rose-300">{veoStatusMsg}</div>
                <div className="text-[10px] text-zinc-500">Veo neural synthesis is processing ray marching passes.</div>
              </div>
            )}

            {veoVideoUrl && (
              <div className="space-y-2 p-2 bg-zinc-950 rounded-lg border border-zinc-800">
                <video
                  src={veoVideoUrl}
                  controls
                  autoPlay
                  loop
                  className="w-full rounded shadow-lg"
                />
                <div className="flex items-center justify-between text-[11px] text-zinc-400">
                  <span>Status: Rendered</span>
                  <a
                    href={veoVideoUrl}
                    download="veo_cinematic_flythrough.mp4"
                    className="text-cyan-400 hover:underline"
                  >
                    Download MP4
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: Lyria Music Generation */}
        {activeTab === "lyria_music" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-violet-400 font-semibold">
                <Music className="w-4 h-4" />
                <span>Lyria 3 Cinematic Music Generator</span>
              </div>
              <span className="text-[10px] text-zinc-400 font-mono">lyria-3-clip-preview</span>
            </div>

            <textarea
              rows={2}
              value={musicPrompt}
              onChange={(e) => setMusicPrompt(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-zinc-200 focus:outline-none focus:border-violet-500 font-mono"
            />

            <button
              onClick={handleGenerateMusic}
              disabled={isMusicLoading}
              className="w-full py-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
            >
              {isMusicLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Synthesizing Soundtrack with Lyria...</span>
                </>
              ) : (
                <>
                  <Music className="w-4 h-4" />
                  <span>Generate 30s Scene Soundtrack</span>
                </>
              )}
            </button>

            {audioBase64 && (
              <div className="p-3 bg-zinc-950 rounded-lg border border-violet-900/50 space-y-2">
                <div className="text-xs font-semibold text-violet-300">Generated Soundtrack Ready:</div>
                <audio
                  ref={audioRef}
                  src={audioBase64}
                  controls
                  className="w-full h-8"
                  onPlay={() => setIsPlayingAudio(true)}
                  onPause={() => setIsPlayingAudio(false)}
                />
              </div>
            )}
          </div>
        )}

        {/* TAB 7: TTS Voiceover */}
        {activeTab === "tts_voice" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <Volume2 className="w-4 h-4" />
                <span>Cinematic Narrator & TTS</span>
              </div>
              <span className="text-[10px] text-zinc-400 font-mono">gemini-3.1-flash-tts</span>
            </div>

            <textarea
              rows={2}
              value={ttsText}
              onChange={(e) => setTtsText(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 font-mono"
            />

            <div className="flex items-center gap-2">
              <label className="text-[11px] text-zinc-400">Voice Actor:</label>
              <select
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value as any)}
                className="flex-1 bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-200"
              >
                <option value="Kore">Kore (Warm Cinematic British)</option>
                <option value="Fenrir">Fenrir (Deep Resonant Epic)</option>
                <option value="Zephyr">Zephyr (Futuristic Crisp)</option>
                <option value="Puck">Puck (Dynamic Sci-Fi)</option>
                <option value="Charon">Charon (Dark Gravitational)</option>
              </select>
            </div>

            <button
              onClick={handleGenerateTTS}
              disabled={isTtsLoading}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
            >
              {isTtsLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Synthesizing Voiceover...</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>Narrate Scene Voiceover</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* TAB 8: Microphone Audio Transcription */}
        {activeTab === "voice_transcribe" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-cyan-400 font-semibold">
                <Mic className="w-4 h-4" />
                <span>Microphone Voice Director</span>
              </div>
              <span className="text-[10px] text-zinc-400 font-mono">gemini-3.5-transcribe</span>
            </div>

            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Dictate 3D camera directions or molecular modifications into your microphone to transcribe and apply directly to the 3D scene.
            </p>

            <div className="p-4 bg-zinc-950/80 rounded-lg border border-zinc-800 flex flex-col items-center gap-3">
              <button
                onClick={isRecording ? stopRecording : startRecording}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                  isRecording
                    ? "bg-red-600 text-white animate-ping shadow-lg shadow-red-500/50"
                    : "bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-500/30"
                }`}
              >
                <Mic className="w-6 h-6" />
              </button>
              <span className="text-xs text-zinc-300 font-medium">
                {isRecording ? "Listening... Click to Finish Recording" : "Click to Speak Director Command"}
              </span>
            </div>

            {isTranscribeLoading && (
              <div className="flex items-center justify-center gap-2 text-zinc-400 text-xs py-2">
                <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                <span>Transcribing director audio...</span>
              </div>
            )}

            {transcribedText && (
              <div className="p-3 bg-zinc-950 rounded-lg border border-cyan-900/50 space-y-1">
                <div className="text-[11px] font-semibold text-cyan-400">Transcribed Director Command:</div>
                <div className="text-xs text-zinc-200 italic font-mono">"{transcribedText}"</div>
              </div>
            )}
          </div>
        )}

        {/* TAB 9: Media 3D Recon */}
        {activeTab === "media_recon" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-violet-400 font-semibold">
                <Scan className="w-4 h-4" />
                <span>3D Spatial & Radiance Reconnaissance</span>
              </div>
              <span className="text-[10px] text-zinc-400 font-mono">gemini-3.1-pro</span>
            </div>

            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Analyzes reference images or 3D snapshots to evaluate depth planes, lighting ratios, and point cloud estimates.
            </p>

            <textarea
              rows={2}
              value={reconPrompt}
              onChange={(e) => setReconPrompt(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-zinc-200 focus:outline-none focus:border-violet-500"
            />

            <button
              onClick={handleRunRecon}
              disabled={isReconLoading}
              className="w-full py-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
            >
              {isReconLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Scan className="w-4 h-4" />}
              <span>Analyze 3D Snapshot</span>
            </button>

            {reconAnalysis && (
              <div className="p-3 bg-zinc-950/90 rounded-lg border border-violet-900/50 text-xs text-zinc-300 space-y-1 max-h-56 overflow-y-auto leading-relaxed">
                <div className="font-semibold text-violet-300">Reconnaissance Findings:</div>
                <div className="whitespace-pre-wrap">{reconAnalysis}</div>
              </div>
            )}
          </div>
        )}

        {/* TAB 10: Grounding */}
        {activeTab === "grounding" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-amber-400 font-semibold">
                <Compass className="w-4 h-4" />
                <span>Google Search & Maps Grounding</span>
              </div>
              <span className="text-[10px] text-zinc-400 font-mono">gemini-3.5-flash</span>
            </div>

            <textarea
              rows={2}
              value={groundingQuery}
              onChange={(e) => setGroundingQuery(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-zinc-200 focus:outline-none focus:border-amber-500"
            />

            <div className="flex items-center gap-2">
              <label className="text-[11px] text-zinc-400">Grounding Source:</label>
              <select
                value={groundingType}
                onChange={(e) => setGroundingType(e.target.value as any)}
                className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-200"
              >
                <option value="search">Google Search (Crystallography & Math)</option>
                <option value="maps">Google Maps (Geospatial Landscape)</option>
              </select>
            </div>

            <button
              onClick={handleRunGrounding}
              disabled={isGroundingLoading}
              className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold rounded flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
            >
              {isGroundingLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Compass className="w-4 h-4" />}
              <span>Fetch Grounded References</span>
            </button>

            {groundingResult && (
              <div className="p-3 bg-zinc-950/90 rounded-lg border border-amber-900/50 text-xs text-zinc-300 space-y-1 max-h-56 overflow-y-auto leading-relaxed">
                <div className="font-semibold text-amber-300">Grounded Intelligence:</div>
                <div className="whitespace-pre-wrap">{groundingResult}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
