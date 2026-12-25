/** The eight Kokoro voices that the page, the browser and the paid studio all offer. */
export const KOKORO_VOICES = [
  { id: "af_bella", name: "Bella", accent: "American English" },
  { id: "af_nicole", name: "Nicole", accent: "American English" },
  { id: "am_michael", name: "Michael", accent: "American English" },
  { id: "am_adam", name: "Adam", accent: "American English" },
  { id: "bf_emma", name: "Emma", accent: "British English" },
  { id: "bm_george", name: "George", accent: "British English" },
  { id: "af_sky", name: "Sky", accent: "American English" },
  { id: "am_onyx", name: "Onyx", accent: "American English" },
] as const;
export const kokoroVoice = (id?: string) => KOKORO_VOICES.find((v) => v.id === id);
