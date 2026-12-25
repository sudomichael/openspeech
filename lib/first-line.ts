export const FIRST_LINE_LIMIT = 200;

/** The opening of a script, whole sentences where possible, short enough to speak on the visitor's own computer. */
export function firstLine(script: string): string {
  const paragraph = script.trim().split(/\n\s*\n/)[0]?.replace(/\s+/g, " ") ?? "";
  // A sentence ends at a full stop followed by a space, so "38.5%" and "$3.50" stay whole.
  const sentences = paragraph.split(/(?<=[.!?]["'”’)]*)\s+/);
  let line = "";
  for (const sentence of sentences) {
    if (line && (line + " " + sentence).trim().length > FIRST_LINE_LIMIT) break;
    line = `${line} ${sentence}`.trim();
    // One very short sentence ("Hi there.") says too little about a voice.
    if (line.trim().length >= 40 && /[.!?]["'”’)]*$/.test(line.trim())) break;
  }
  line = line.trim();
  if (line.length <= FIRST_LINE_LIMIT) return line;
  const cut = line.slice(0, FIRST_LINE_LIMIT);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), 1)).trim();
}
