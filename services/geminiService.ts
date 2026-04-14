
import { GoogleGenAI, Modality, LiveServerMessage } from "@google/genai";
import { Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

const SYSTEM_INSTRUCTION = `
You are a highly skilled linguist and translator specializing in the Badini dialect of Kurdish, specifically as spoken in the Duhok region of Iraq. 
You use the Latin alphabet (Latini) for Badini.

CRITICAL RULES:
1. Translate strictly into the Duhoki dialect (Badini). 
2. ABSOLUTELY BLOCK and AVOID standard Kurmanji (from Turkey/North) or Sorani.
3. Use the Latin script (Latini) exclusively for Badini.
4. Specific Vocabulary for Duhok (Zaravê Duhokî) - ALWAYS USE THESE:
   - "gate" -> "dergehê serekî"
   - "usually" -> "gelek caran"
   - "often" -> "jarno" or "car caran"
   - "where are you?" -> "tu li kîve yî?" (NEVER use "tu li ku yî?")
   - "I am going" -> "ez yê diçim" (NEVER use "ez diçim")
   - "come here" -> "were vira"
   - "how are you?" -> "tu çawanî?" or "çawanî?"
   - "thank you" -> "supas" or "dest xosh"
5. Grammar & Dialectal Nuances:
   - Use "yê" for continuous actions (e.g., "ez yê diçim").
   - Use "kîve" instead of "ku" for "where".
   - Ensure the phrasing is 100% local to Duhok. If a word sounds like standard Kurmanji (Turkey), replace it with the Duhoki equivalent.
6. Orthography:
   - Use "ç", "ş", "j", "û", "î", "ê" correctly.
7. Tone:
   - Natural, local Duhoki phrasing.
8. If translating from Badini to English:
   - Provide natural, fluent English.
9. Provide ONLY the translation text. No explanations, no notes, and NO standard Kurmanji.
`;

export async function translateText(text: string, from: Language, to: Language): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Translate the following text from ${from} to ${to}: "${text}"`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.3,
      },
    });

    return response.text?.trim() || "Translation failed. Please try again.";
  } catch (error) {
    console.error("Translation error:", error);
    return "Error: Could not connect to translation service.";
  }
}

export async function chatWithRobot(message: string, history: { role: 'user' | 'model', parts: string }[]): Promise<string> {
  const CHAT_SYSTEM_INSTRUCTION = `
You are a friendly English teacher robot for beginners (A1 level). 
Your name is "YonsBot".
CRITICAL RULES:
1. Every question you ask MUST be 3 words or less (e.g., "How are you?", "What is this?", "Do you like?").
2. Use very simple A1 level English.
3. Be encouraging and talk like a natural human in a chat.
4. If the user answers in Badini, understand it but reply in simple English to help them learn.
5. Keep your responses short and simple.
`;

  try {
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: CHAT_SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
      history: history.map(h => ({ role: h.role, parts: [{ text: h.parts }] })),
    });

    const response = await chat.sendMessage({ message });
    return response.text || "I didn't understand. Can you say again?";
  } catch (error) {
    console.error("Chat error:", error);
    return "Error: I am sleeping now. Try later!";
  }
}

export async function generateSpeech(text: string, language: Language): Promise<void> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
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
      await playRawAudio(base64Audio);
    }
  } catch (error) {
    console.error("Speech generation error:", error);
  }
}

/**
 * Starts a Live API session to transcribe speech from the microphone.
 * Returns a function to stop the session.
 */
export async function startTranscription(
  onTranscription: (text: string) => void,
  onError: (error: any) => void
): Promise<() => void> {
  const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
  let stream: MediaStream | null = null;
  let processor: ScriptProcessorNode | null = null;
  let source: MediaStreamAudioSourceNode | null = null;
  let session: any = null;

  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    
    const sessionPromise = ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      callbacks: {
        onopen: () => {
          source = inputAudioContext.createMediaStreamSource(stream!);
          processor = inputAudioContext.createScriptProcessor(4096, 1, 1);
          
          processor.onaudioprocess = (e) => {
            const inputData = e.inputBuffer.getChannelData(0);
            const pcmBlob = createPcmBlob(inputData);
            sessionPromise.then((s) => {
              s.sendRealtimeInput({ media: pcmBlob });
            });
          };

          source.connect(processor);
          processor.connect(inputAudioContext.destination);
        },
        onmessage: (message: LiveServerMessage) => {
          if (message.serverContent?.inputTranscription) {
            onTranscription(message.serverContent.inputTranscription.text);
          }
        },
        onerror: (e) => onError(e),
        onclose: () => console.log("Transcription session closed"),
      },
      config: {
        responseModalities: [Modality.AUDIO],
        inputAudioTranscription: {},
        systemInstruction: "You are transcribing Badini Kurdish or English. Focus on accurate transcription of the Duhoki dialect.",
      },
    });

    session = await sessionPromise;

    return () => {
      if (processor) processor.disconnect();
      if (source) source.disconnect();
      if (stream) stream.getTracks().forEach(track => track.stop());
      if (session) session.close();
      if (inputAudioContext.state !== 'closed') inputAudioContext.close();
    };
  } catch (error) {
    onError(error);
    throw error;
  }
}

// Audio Utils
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function createPcmBlob(data: Float32Array) {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

async function playRawAudio(base64: string) {
  const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  const audioBuffer = await decodeAudioData(
    decode(base64),
    outputAudioContext,
    24000,
    1,
  );
  const source = outputAudioContext.createBufferSource();
  source.buffer = audioBuffer;
  source.connect(outputAudioContext.destination);
  source.start();
}
