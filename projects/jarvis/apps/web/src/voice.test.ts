import { describe, expect, it } from "vitest";
import { JARVIS_SPEECH_LOCALE, selectEnglishUsVoice } from "./voice.js";

describe("JARVIS English voice", () => {
  it("uses en-US and prefers an exact US voice", () => {
    const voice = selectEnglishUsVoice([
      { lang: "fr-CA", name: "French Canada" },
      { lang: "en-GB", name: "Google UK English" },
      { lang: "en-US", name: "Microsoft US English" }
    ]);
    expect(JARVIS_SPEECH_LOCALE).toBe("en-US");
    expect(voice?.lang).toBe("en-US");
  });

  it("does not select another locale when en-US is unavailable", () => {
    expect(selectEnglishUsVoice([
      { lang: "fr-CA", name: "French Canada" },
      { lang: "en-GB", name: "English UK" }
    ])).toBeUndefined();
  });

  it("never selects a non-English voice", () => {
    expect(selectEnglishUsVoice([{ lang: "fr-CA", name: "French Canada" }])).toBeUndefined();
  });
});
