import { describe, expect, it } from "vitest";
import { JARVIS_SPEECH_LOCALE, selectEnglishVoice } from "./voice.js";

describe("JARVIS English voice", () => {
  it("uses en-US and prefers an exact US voice", () => {
    const voice = selectEnglishVoice([
      { lang: "fr-CA", name: "French Canada" },
      { lang: "en-GB", name: "Google UK English" },
      { lang: "en-US", name: "Microsoft US English" }
    ]);
    expect(JARVIS_SPEECH_LOCALE).toBe("en-US");
    expect(voice?.lang).toBe("en-US");
  });

  it("falls back only to another English voice when en-US is unavailable", () => {
    const voice = selectEnglishVoice([
      { lang: "fr-CA", name: "French Canada" },
      { lang: "en-GB", name: "English UK" }
    ]);
    expect(voice?.lang).toBe("en-GB");
  });

  it("never selects a non-English voice", () => {
    expect(selectEnglishVoice([{ lang: "fr-CA", name: "French Canada" }])).toBeUndefined();
  });
});
