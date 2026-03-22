import { GoogleGenAI, Modality } from "@google/genai";

let currentAudio: HTMLAudioElement | null = null;
const audioCache = new Map<string, string>(); // text -> base64
let isGeminiDisabled = false;
let disableTimeout: NodeJS.Timeout | null = null;

export interface AudioOptions {
  speed?: number;
  volume?: number;
}

export function stopAllAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function handleQuotaError(error: any) {
  const errorMessage = error?.message?.toLowerCase() || "";
  if (errorMessage.includes("quota") || errorMessage.includes("429") || errorMessage.includes("limit")) {
    console.warn("Gemini API Quota Exceeded. Switching to fallback voice.");
    isGeminiDisabled = true;
    
    // Re-enable after 5 minutes
    if (disableTimeout) clearTimeout(disableTimeout);
    disableTimeout = setTimeout(() => {
      isGeminiDisabled = false;
      console.log("Gemini API re-enabled for retry.");
    }, 5 * 60 * 1000);
    return true;
  }
  return false;
}

export async function preloadKoreanAudio(text: string) {
  const key = process.env.GEMINI_API_KEY;
  if (!key || audioCache.has(text) || isGeminiDisabled) return;

  try {
    const ai = new GoogleGenAI({ apiKey: key });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      audioCache.set(text, base64Audio);
    }
  } catch (error) {
    handleQuotaError(error);
  }
}

export async function speakKorean(text: string, options: AudioOptions = {}) {
  const { speed = 1, volume = 1 } = options;
  stopAllAudio();

  const key = process.env.GEMINI_API_KEY;
  const cachedBase64 = audioCache.get(text);

  // Try Gemini TTS (Cached or New)
  if ((key && !isGeminiDisabled) || cachedBase64) {
    try {
      let base64Audio = cachedBase64;
      
      if (!base64Audio && key) {
        const ai = new GoogleGenAI({ apiKey: key });
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash-preview-tts",
          contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Kore' },
              },
            },
          },
        });
        base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (base64Audio) audioCache.set(text, base64Audio);
      }

      if (base64Audio) {
        const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
        audio.playbackRate = speed;
        audio.volume = volume;
        currentAudio = audio;
        await audio.play();
        return true;
      }
    } catch (error) {
      const isQuota = handleQuotaError(error);
      if (isQuota) {
        // Fall through to browser TTS
      } else {
        console.error("Gemini TTS Error:", error);
      }
    }
  }

  // Fallback to Browser SpeechSynthesis API
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ko-KR';
    utterance.rate = speed;
    utterance.volume = volume;
    
    const voices = window.speechSynthesis.getVoices();
    const koreanVoice = voices.find(v => v.lang === 'ko-KR' || v.lang.startsWith('ko'));
    if (koreanVoice) {
      utterance.voice = koreanVoice;
    }
    
    window.speechSynthesis.speak(utterance);
    return false; // Indicates fallback used
  } else {
    console.warn("Speech synthesis not supported.");
    return null; // Indicates total failure
  }
}
