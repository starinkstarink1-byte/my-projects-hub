export const JARVIS_SPEECH_LOCALE = "en-US";

export type VoiceDescriptor = { lang: string; name: string };

export function selectEnglishVoice(voices: VoiceDescriptor[]) {
  return voices.find(voice => voice.lang.toLowerCase() === "en-us")
    || voices.find(voice => voice.lang.toLowerCase().startsWith("en") && /google|microsoft/i.test(voice.name))
    || voices.find(voice => voice.lang.toLowerCase().startsWith("en"));
}
