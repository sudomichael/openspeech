export type Comparison = {
  slug: string;
  ids: [string, string];
  title: string;
  /** For the search result. */
  description: string;
  summary: string;
  left: string;
  right: string;
  test: string;
};

/** Facts side by side. We never say which one sounds better. */
export const comparisons: Comparison[] = [
  {
    slug: "kokoro-vs-piper",
    ids: ["kokoro-82m", "piper"],
    title: "Kokoro vs Piper",
    description: "Kokoro and Piper side by side: the same three sentences read by both, languages, voices, speed and memory on the same Mac, and what each licence allows.",
    summary: "Both read text aloud on an ordinary computer, without internet and without a graphics card. Neither can copy a voice. They differ in the number of languages, the size and the licence.",
    left: "You want English, Japanese, Mandarin, Spanish, French, Hindi, Italian or Portuguese, and a licence that is simple for paid work. All 54 voices come with one download and one set of terms.",
    right: "You need another language, German for example: Piper has voices in 59 languages. Or your computer is very small; the publisher runs it on a Raspberry Pi. Check two licences: the program is GPL-3.0, and each voice has its own terms.",
    test: "Kokoro speaks with its voice Bella, Piper with the voice LJ Speech. Other voices of both sound different, so listen to a few before you decide.",
  },
  {
    slug: "kokoro-vs-chatterbox-turbo",
    ids: ["kokoro-82m", "chatterbox-turbo"],
    title: "Kokoro vs Chatterbox Turbo",
    description: "Kokoro and Chatterbox Turbo side by side: recordings of the same sentences, voice copying, languages and what each licence allows.",
    summary: "Kokoro is a small model with ready voices. Chatterbox Turbo is bigger, copies a voice from a recording and understands tags such as [laugh]. Both may be used for paid work.",
    left: "You want to turn text into speech with a ready voice on a normal computer, in one of eight languages.",
    right: "You want a certain voice, copied from a recording of about ten seconds, or laughs and coughs in the text. English only. Every file carries a watermark that you cannot hear.",
    test: "Kokoro speaks with its voice Bella, Turbo with Andy. With your own recording Turbo would sound like that recording.",
  },
  {
    slug: "qwen3-tts-vs-chatterbox",
    ids: ["qwen3-tts", "chatterbox"],
    title: "Qwen3-TTS vs Chatterbox",
    description: "Qwen3-TTS and Chatterbox side by side: the same sentences read by both, languages, ready voices, voice copying and licences.",
    summary: "Both can copy a voice from a short recording, and both may be used for paid work. Qwen3-TTS adds ready voices and voices made from a description. Chatterbox lets you set how strongly it acts.",
    left: "You want nine ready voices, or a voice made from a description, in ten languages. Each of these ways is a separate download.",
    right: "You want one simple English model with a dial for the acting. For other languages there is a multilingual version with 23 of them. Every file carries a watermark that you cannot hear.",
    test: "Qwen3-TTS speaks with its ready voice Serena, Chatterbox with the one voice that is built in. A copied voice will sound different in both.",
  },
  {
    slug: "qwen3-tts-vs-kokoro",
    ids: ["qwen3-tts", "kokoro-82m"],
    title: "Qwen3-TTS vs Kokoro",
    description: "Qwen3-TTS and Kokoro side by side: recordings of the same sentences, voices, languages, voice copying, speed and memory on the same Mac, and licences.",
    summary: "Kokoro is small and quick on any computer, with ready voices only. Qwen3-TTS is much bigger, can also copy or invent a voice, and is made for a graphics card. Both may be used for paid work.",
    left: "You have a graphics card, or time to wait, and want to copy a voice, describe a new one, or need German, Korean or Russian.",
    right: "You want speech at once on a normal computer and one of the 54 ready voices is enough.",
    test: "Qwen3-TTS speaks with its ready voice Serena, Kokoro with Bella.",
  },
  {
    slug: "kokoro-vs-xtts-v2",
    ids: ["kokoro-82m", "xtts-v2"],
    title: "Kokoro vs XTTS v2",
    description: "Kokoro and XTTS v2 (Coqui) side by side: recordings of the same sentences, languages, voice copying, and which of the two you may use for paid work.",
    summary: "Kokoro has ready voices and may be used for paid work. XTTS v2 copies a voice and speaks 17 languages with it, but its model is for non-commercial use only.",
    left: "You earn money with the result, or a ready voice is enough. It runs on a normal computer.",
    right: "You want a copied voice to speak several languages, for private use or research. The company behind it has closed; the program is looked after by others under the name coqui-tts.",
    test: "Kokoro speaks with its voice Bella. XTTS v2 copies a voice that was made by a computer.",
  },
  {
    slug: "orpheus-vs-chatterbox-turbo",
    ids: ["orpheus-tts", "chatterbox-turbo"],
    title: "Orpheus vs Chatterbox Turbo",
    description: "Orpheus and Chatterbox Turbo side by side: the same sentences read by both, tags for laughing and sighing, ready voices, voice copying and licences.",
    summary: "Both speak English and can laugh or cough when you write it into the text. Orpheus has eight ready voices. Turbo copies a voice from a recording.",
    left: "You want to choose a ready voice and use tags such as <laugh>, <sigh>, <yawn> or <gasp>. Its terms include those of Meta's Llama.",
    right: "You want a certain voice from a recording of about ten seconds and a simple licence for paid work. Every file carries a watermark that you cannot hear.",
    test: "Orpheus speaks with its voice Tara, Turbo with Andy.",
  },
];

export const comparisonFor = (a: string, b: string) =>
  comparisons.find((c) => c.ids.includes(a) && c.ids.includes(b));
