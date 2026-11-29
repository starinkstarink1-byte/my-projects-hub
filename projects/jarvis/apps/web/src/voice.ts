export const JARVIS_SPEECH_LOCALE = "en-US";

export type VoiceDescriptor = { lang: string; name: string };

export function selectEnglishUsVoice(voices: VoiceDescriptor[]) {
  return voices.find(voice => voice.lang.toLowerCase() === "en-us");
}
