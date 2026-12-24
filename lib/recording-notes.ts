import notes from "@/data/recording-notes.json";

export type RecordingNote = { label: string; heard: string };
/** Recordings in which an automatic transcription heard something other than the script. */
export const recordingNote = (src: string | null | undefined): RecordingNote | undefined =>
  src ? (notes as Record<string, RecordingNote>)[src] : undefined;
