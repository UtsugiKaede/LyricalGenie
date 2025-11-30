import { GoogleGenAI } from "@google/genai";
import { fileToBase64 } from "../utils/fileUtils";

export const generateLrc = async (audioFile: File, lyricsText?: string): Promise<string> => {
  try {
    const base64Data = await fileToBase64(audioFile);
    
    // Initialize Gemini client
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const modelId = "gemini-2.5-flash"; // Excellent speed/quality balance for audio analysis

    let systemInstruction = `You are an expert audio transcription system specialized in creating LRC format subtitle files for music.
        
    Your Goal:
    1. Listen to the provided audio file carefully.
    2. Transcribe the lyrics exactly as heard. The lyrics can be in any language (e.g. Japanese, English).
    3. Synchronize each line with a precise timestamp in the format [mm:ss.xx].
    4. If there are instrumental sections, you may skip them or mark them sparingly.
    5. Output ONLY the raw LRC file content. 
    6. Do not wrap the output in markdown code blocks (like \`\`\`). 
    7. Do not include introductory text or explanations. 
    8. Ensure the timestamps are chronologically ordered.`;

    if (lyricsText) {
      systemInstruction = `You are an expert audio synchronization system.
      
      Your Goal:
      1. You are provided with an Audio file and a Text of the lyrics.
      2. Your task is to align the PROVIDED TEXT to the AUDIO to create an LRC file.
      3. Use the exact text provided in the user prompt, do not hallucinate new lyrics.
      4. Assign a precise timestamp [mm:ss.xx] to each line of the provided text based on when it is sung in the audio.
      5. Output ONLY the raw LRC file content.
      6. Do not wrap output in markdown.
      7. Ensure timestamps are chronologically ordered.`;
    }

    const parts: any[] = [
      {
        inlineData: {
          mimeType: audioFile.type,
          data: base64Data
        }
      },
      {
        text: lyricsText 
          ? `Here is the lyrics text to synchronize:\n\n${lyricsText}\n\nGenerate the LRC file.` 
          : "Generate the LRC file for this audio track."
      }
    ];

    const response = await ai.models.generateContent({
      model: modelId,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.3,
      },
      contents: {
        parts: parts
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No content generated from the model.");
    }
    
    // Cleanup simple markdown if the model accidentally includes it
    let cleanText = text.trim();
    if (cleanText.startsWith("```lrc")) {
        cleanText = cleanText.replace(/^```lrc/, "").replace(/```$/, "");
    } else if (cleanText.startsWith("```")) {
        cleanText = cleanText.replace(/^```/, "").replace(/```$/, "");
    }

    return cleanText.trim();

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};