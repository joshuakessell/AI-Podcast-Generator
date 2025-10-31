
import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { PodcastTurn, HostProfile } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generatePodcastScript(
  context: string,
  host1: HostProfile,
  host2: HostProfile
): Promise<PodcastTurn[]> {
  const model = "gemini-2.5-pro";
  const prompt = `You are a scriptwriter for an NPR-style podcast called "AI Unpacked". 
  Create a comprehensive and in-depth conversation between two hosts, '${host1.name}' and '${host2.name}', about the following topic.
  The tone should be curious, informative, and conversational, reflecting the hosts' personalities.
  
  Host Personalities:
  - ${host1.name}: ${host1.personality}
  - ${host2.name}: ${host2.personality}
  
  Topic: "${context}"
  
  The script should be substantial, resulting in a podcast that is approximately 15 to 30 minutes long. Aim for a total word count between 2500 and 4500 words.
  Return the script as a valid JSON array where each object has a "speaker" (either "${host1.name}" or "${host2.name}") and a "dialogue" string.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              speaker: {
                type: Type.STRING,
                description: `The speaker's name, either '${host1.name}' or '${host2.name}'.`,
              },
              dialogue: {
                type: Type.STRING,
                description: "The line of dialogue spoken by the character.",
              },
            },
            required: ["speaker", "dialogue"],
          },
        },
      },
    });

    const jsonText = response.text.trim();
    const script = JSON.parse(jsonText) as PodcastTurn[];
    return script;
  } catch (error) {
    console.error("Error generating podcast script:", error);
    throw new Error("Failed to generate the podcast script. The model might have returned an invalid format.");
  }
}


export async function generatePodcastAudio(
  script: PodcastTurn[],
  host1: HostProfile,
  host2: HostProfile
): Promise<string> {
  const model = "gemini-2.5-flash-preview-tts";

  const fullTranscript = script
    .map(turn => `${turn.speaker}: ${turn.dialogue}`)
    .join('\n');
    
  const prompt = `TTS the following conversation between ${host1.name} and ${host2.name}:\n${fullTranscript}`;
    
  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          multiSpeakerVoiceConfig: {
            speakerVoiceConfigs: [
              {
                speaker: host1.name,
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: host1.voice } 
                }
              },
              {
                speaker: host2.name,
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: host2.voice } 
                }
              }
            ]
          }
        }
      }
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No audio data received from the API.");
    }

    return base64Audio;
  } catch (error) {
    console.error("Error generating podcast audio:", error);
    throw new Error("Failed to generate the podcast audio.");
  }
}
