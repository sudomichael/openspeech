import data from "@/data/guides.json";

/** What a page says beyond the facts of the entry: setup per system, faults with the way around them, voices. Only for models people look for most. */
export type Setup = { system: "Mac" | "Windows" | "Linux"; code: string; /** True only when we ran exactly these lines on such a computer. */ ran: boolean; note?: string };
export type Problem = { what: string; fix: string; source?: string; /** It happened to us, not only to others. */ seen_by_us?: boolean };
export type Guide = { title?: string; description?: string; answer: string; setup?: Setup[]; problems?: Problem[]; voices?: { name: string; about: string; /** Ready voices to hear: each reads the first of our sentences in its own language. */ hear?: { name: string; src: string }[] }[]; voices_note?: string; limits?: string[]; updated: string };

export const guides = data as unknown as Record<string, Guide>;
export const guideFor = (id: string): Guide | undefined => guides[id];
