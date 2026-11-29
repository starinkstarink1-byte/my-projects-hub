export const JARVIS_SPEECH_LOCALE = "en-US";

export type VoiceDescriptor = { lang: string; name: string };

export function selectEnglishUsVoice<T extends VoiceDescriptor>(voices: T[]): T | undefined {
  return voices.find(voice => voice.lang.toLowerCase() === "en-us");
}
