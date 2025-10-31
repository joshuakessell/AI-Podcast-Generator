
export interface PodcastTurn {
  speaker: string;
  dialogue: string;
}

export const PREBUILT_VOICES = {
  // Male Voices
  'Puck': 'Male - Energetic',
  'Charon': 'Male - Deep',
  'Fenrir': 'Male - Authoritative',
  'Zephyr': 'Male - Calm',
  'Orus': 'Male - Clear',
  'Gacrux': 'Male - Storyteller',
  
  // Female Voices
  'Kore': 'Female - Warm',
  'Leda': 'Female - Bright',
  'Umbriel': 'Female - Gentle',
  'Aoede': 'Female - Expressive',
  'Despina': 'Female - Professional',
  'Pulcherrima': 'Female - Smooth',
} as const;

export type VoiceName = keyof typeof PREBUILT_VOICES;

export interface HostProfile {
  name: string;
  personality: string;
  voice: VoiceName;
}