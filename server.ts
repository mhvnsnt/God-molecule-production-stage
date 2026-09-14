import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, ThinkingLevel, Modality } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { validateWorkerReceipt } from "./src/production/receiptAuthority";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Lazy GoogleGenAI initialization
const getAi = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment variables.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Production receipt authority: accepts evidence, never fabricates it.
app.post("/api/production/receipt/validate", (req, res) => {
  const decision = validateWorkerReceipt(req.body);
  res.status(decision.accepted ? 200 : 422).json(decision);
});

// API Health
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// 1. High Thinking Mode (gemini-3.1-pro-preview with ThinkingLevel.HIGH)
app.post("/api/gemini/thinking", async (req, res) => {
  try {
    const { prompt, systemInstruction } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.HIGH,
        },
        systemInstruction: systemInstruction || 
          "You are the God Molecule Chief Architect and 3D Gaussian Splatting Mathematical Director. You calculate precise 3D spatial coordinates, atomic resonance frequencies, covalent vector orientations, spherical harmonics coefficients, and cinematic lighting setups. Provide structured and mathematically sound outputs for 3D simulation.",
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Thinking mode error:", error);
    res.status(500).json({ error: error.message || "Failed to process thinking request" });
  }
});

// 2. Low-latency fast responses (gemini-3.1-flash-lite)
app.post("/api/gemini/fast", async (req, res) => {
  try {
    const { prompt, context } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: context ? `${context}\n\nUser Command: ${prompt}` : prompt,
      config: {
        systemInstruction: "You are the Real-time 3D Scene Controller. Provide concise, ultra-fast actionable scene directives, property adjustments, and instant feedback for 3D world building.",
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Fast response error:", error);
    res.status(500).json({ error: error.message || "Failed to process fast request" });
  }
});

// 3. Multi-turn Chatbot (supports gemini-3.1-pro-preview, gemini-3.5-flash, gemini-3.1-flash-lite)
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { messages, model = "gemini-3.5-flash", role = "director" } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required" });
    }

    const ai = getAi();
    let systemInstruction = "You are the God Molecule 3D World Builder & Blender Studio AI Assistant. You assist the creator with molecular lattice physics, Gaussian splat capture, cinematography, keyframe curves, and shader nodes.";
    if (role === "physicist") {
      systemInstruction = "You are the Quantum Molecular Physicist. You specialize in the God Molecule lattice, harmonic spring constants, electrostatic tensors, atomic valence, and quantum resonance oscillations.";
    } else if (role === "splat_artist") {
      systemInstruction = "You are the Gaussian Splatting & Radiance Field Virtuoso. You explain 3D covariance, ellipsoid splat density, spherical harmonics, depth sorting, and photorealistic radiance reconstruction.";
    } else if (role === "director") {
      systemInstruction = "You are the Hollywood Cinematic Director and Blender Animator. You suggest dramatic camera movements (dolly zoom, vertigo, 360 orbit), anamorphic aspect ratios, three-point lighting, and keyframe choreography.";
    }

    // Convert messages to Gemini format
    const contents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: model || "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Chat error:", error);
    res.status(500).json({ error: error.message || "Failed to process chat message" });
  }
});

// 4. Generate High Quality Images (Skyboxes, Environment Maps, Splat textures)
// Supports aspect ratios: 1:1, 2:3, 3:2, 3:4, 4:3, 9:16, 16:9, 21:9 and imageSize: 1K, 2K, 4K
app.post("/api/gemini/generate-image", async (req, res) => {
  try {
    const { prompt, aspectRatio = "16:9", imageSize = "1K", model = "gemini-3.1-flash-image" } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const ai = getAi();
    // Valid aspect ratios for gemini-3.1-flash-image / gemini-3-pro-image
    const validRatios = ["1:1", "2:3", "3:2", "3:4", "4:3", "9:16", "16:9", "21:9"];
    const chosenRatio = validRatios.includes(aspectRatio) ? aspectRatio : "16:9";

    const response = await ai.models.generateContent({
      model: model || "gemini-3.1-flash-image",
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: chosenRatio,
          imageSize: imageSize || "1K",
        },
      },
    });

    let imageUrl = "";
    let caption = "";
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData?.data) {
          imageUrl = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
        } else if (part.text) {
          caption += part.text;
        }
      }
    }

    if (!imageUrl) {
      return res.status(500).json({ error: "No image was returned by the model" });
    }

    res.json({ imageUrl, caption });
  } catch (error: any) {
    console.error("Image generation error:", error);
    res.status(500).json({ error: error.message || "Failed to generate image" });
  }
});

// 5. Create & Edit Images (Image-to-Image / Texture refinement)
app.post("/api/gemini/edit-image", async (req, res) => {
  try {
    const { prompt, imageBase64, mimeType = "image/png" } = req.body;
    if (!prompt || !imageBase64) {
      return res.status(400).json({ error: "Prompt and base64 image are required" });
    }

    const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, "");
    const ai = getAi();

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-image",
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType,
            },
          },
          { text: prompt },
        ],
      },
    });

    let imageUrl = "";
    let caption = "";
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData?.data) {
          imageUrl = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
        } else if (part.text) {
          caption += part.text;
        }
      }
    }

    if (!imageUrl) {
      return res.status(500).json({ error: "No edited image was returned" });
    }

    res.json({ imageUrl, caption });
  } catch (error: any) {
    console.error("Edit image error:", error);
    res.status(500).json({ error: error.message || "Failed to edit image" });
  }
});

// 6. Veo Video Generation (veo-3.1-fast-generate-preview / veo-3.1-lite-generate-preview)
app.post("/api/gemini/veo-generate", async (req, res) => {
  try {
    const { prompt, aspectRatio = "16:9", imageBase64 } = req.body;
    if (!prompt && !imageBase64) {
      return res.status(400).json({ error: "Prompt or image is required" });
    }

    const ai = getAi();
    const config: any = {
      numberOfVideos: 1,
      aspectRatio: aspectRatio === "9:16" ? "9:16" : "16:9",
    };

    let operation;
    if (imageBase64) {
      const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, "");
      operation = await ai.models.generateVideos({
        model: "veo-3.1-fast-generate-preview",
        prompt: prompt || "Cinematic 3D camera pan through volumetric environment with atmospheric light rays and gaussian depth",
        image: {
          imageBytes: cleanBase64,
        },
        config,
      });
    } else {
      operation = await ai.models.generateVideos({
        model: "veo-3.1-fast-generate-preview",
        prompt,
        config,
      });
    }

    res.json({ operationName: operation.name });
  } catch (error: any) {
    console.error("Veo generate error:", error);
    res.status(500).json({ error: error.message || "Failed to initialize Veo generation" });
  }
});

// Veo Polling Status
app.get("/api/gemini/veo-status", async (req, res) => {
  try {
    const { operationName } = req.query;
    if (!operationName || typeof operationName !== "string") {
      return res.status(400).json({ error: "operationName is required" });
    }

    const ai = getAi();
    const operation = await ai.operations.getVideosOperation({
      operation: { name: operationName } as any,
    });

    if (operation.done) {
      if (operation.error) {
        return res.json({ done: true, error: operation.error });
      }
      const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
      res.json({ done: true, videoUri });
    } else {
      res.json({ done: false });
    }
  } catch (error: any) {
    console.error("Veo status error:", error);
    res.status(500).json({ error: error.message || "Failed to check Veo status" });
  }
});

// 7. Lyria Music Generation (lyria-3-clip-preview for 30s audio clips)
app.post("/api/gemini/lyria-music", async (req, res) => {
  try {
    const { prompt = "Cinematic synthwave ambient soundtrack for quantum world builder with deep sub bass and ethereal crystal bells" } = req.body;
    const ai = getAi();

    const stream = await ai.models.generateContentStream({
      model: "lyria-3-clip-preview",
      contents: prompt,
    });

    let audioBase64 = "";
    let mimeType = "audio/wav";
    let lyrics = "";

    for await (const chunk of stream) {
      const parts = chunk.candidates?.[0]?.content?.parts;
      if (!parts) continue;
      for (const part of parts) {
        if (part.inlineData?.data) {
          if (!audioBase64 && part.inlineData.mimeType) {
            mimeType = part.inlineData.mimeType;
          }
          audioBase64 += part.inlineData.data;
        }
        if (part.text && !lyrics) {
          lyrics = part.text;
        }
      }
    }

    if (!audioBase64) {
      return res.status(500).json({ error: "No audio stream returned from Lyria" });
    }

    res.json({ audioBase64, mimeType, lyrics });
  } catch (error: any) {
    console.error("Lyria error:", error);
    res.status(500).json({ error: error.message || "Failed to generate music" });
  }
});

// 8. Text-To-Speech (gemini-3.1-flash-tts-preview)
app.post("/api/gemini/tts", async (req, res) => {
  try {
    const { text, voice = "Kore" } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text is required" });
    }

    const validVoices = ["Kore", "Puck", "Charon", "Fenrir", "Zephyr"];
    const chosenVoice = validVoices.includes(voice) ? voice : "Kore";

    const ai = getAi();
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: chosenVoice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      return res.status(500).json({ error: "No audio generated" });
    }

    res.json({ base64Audio, sampleRate: 24000 });
  } catch (error: any) {
    console.error("TTS error:", error);
    res.status(500).json({ error: error.message || "Failed to generate speech" });
  }
});

// 9. Transcribe Audio (gemini-3.5-transcribe)
app.post("/api/gemini/transcribe", async (req, res) => {
  try {
    const { audioBase64, mimeType = "audio/webm" } = req.body;
    if (!audioBase64) {
      return res.status(400).json({ error: "Audio data is required" });
    }

    const cleanBase64 = audioBase64.replace(/^data:[^;]+;base64,/, "");
    const ai = getAi();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-transcribe",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          { text: "Transcribe the director's 3D scene commands and world building instructions verbatim." },
        ],
      },
    });

    res.json({ transcription: response.text });
  } catch (error: any) {
    console.error("Transcribe error:", error);
    res.status(500).json({ error: error.message || "Failed to transcribe audio" });
  }
});

// 10. Analyze Image or Video (gemini-3.1-pro-preview)
app.post("/api/gemini/analyze-media", async (req, res) => {
  try {
    const { mediaBase64, mimeType, prompt = "Analyze this image/video for 3D Gaussian splatting and world reconstruction. Identify key depth layers, spatial coordinates, color palettes, and geometry features." } = req.body;
    if (!mediaBase64 || !mimeType) {
      return res.status(400).json({ error: "Media data and mimeType are required" });
    }

    const cleanBase64 = mediaBase64.replace(/^data:[^;]+;base64,/, "");
    const ai = getAi();

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          { text: prompt },
        ],
      },
    });

    res.json({ analysis: response.text });
  } catch (error: any) {
    console.error("Media analysis error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze media" });
  }
});

// 11. Search & Maps Grounding (gemini-3.5-flash with googleSearch or googleMaps)
app.post("/api/gemini/grounding", async (req, res) => {
  try {
    const { query, type = "search" } = req.body;
    if (!query) {
      return res.status(400).json({ error: "Query is required" });
    }

    const ai = getAi();
    const tools = type === "maps" ? [{ googleMaps: {} }] : [{ googleSearch: {} }];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: query,
      config: {
        tools,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Grounding error:", error);
    res.status(500).json({ error: error.message || "Failed grounding request" });
  }
});

// Integrate Vite Middleware
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`God Molecule World Builder server running on port ${PORT}`);
  });
}

setupVite();
