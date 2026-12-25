export type Sample = {
  neutral: string | null;
  emotional: string | null;
  numbers: string | null;
};

export type Voice = {
  id: string;
  name: string;
  gender: "m" | "f" | "n"; // n = neutral/unspecified
  accent: string;
  samples: Sample;
};

/** One size or language version of a model family. The family has one page. */
export type ModelVersion = { name: string; hf_url: string; params?: string; languages?: number; license: string; note?: string };

export type Model = {
  publisher?: string;
  /** The day we last compared this entry with the publisher's own pages. */
  checked_on: string;
  /** Set at run time: the publisher's terms changed after we read them, or the page is gone. */
  terms_changed?: boolean;
  /** Our own trial of the install command and the first example. No entry means nobody here ran it. */
  /** Why we have not run it, in the reader's words; missing = no reason given. */
  not_run_reason?: string;
  ran_by_us?: { on: string; machine: string; minutes_to_first_sound: number; version?: string; note?: string; /** A story of 103 words: how long the computer worked and how long the sound is. */ story?: { seconds: number; audio_seconds: number }; memory_gb?: number; disk_mb?: number };
  versions?: ModelVersion[];
  download_bytes?: number;
  /** The page each fact was read on. */
  fact_sources?: Partial<Record<"license" | "languages" | "params" | "hardware" | "install", string>>;
  /** False keeps a page that says too little out of Google and the sitemap. */
  indexable?: boolean;
  /** The three scripts in the language of the recordings, when that is not English. */
  sample_texts?: Record<ScriptId, string>;
  /** What a visitor should know about recordings we took down. */
  samples_note?: string;
  commercial_use?: "permissive" | "conditional" | "noncommercial" | "unreviewed" | "unresolved";
  license_review?: { checked_at: string; code: string; weights: string; notes: string; sources: string[]; checkpoint?: string | null; weight_revision?: string | null };
  id: string;
  name: string;
  tagline: string;
  /** What it is, in a few sentences, shown on the model page. */
  about?: string;
  repo_url: string;
  hf_url?: string;
  license: string;
  params: string;
  vram_gb: number | null;
  languages: string[];
  voice_cloning: boolean;
  streaming: boolean;
  /** Seconds our Mac worked for each second of sound, from ran_by_us.story. */
  realtime_factor: number | null;
  install: string;
  /** A correction shown beside the command. */
  install_note?: string;
  category: string;
  default_voice: string;
  voices: Voice[];
  added_at?: string;
  reviewed_at?: string;
  release_date?: string;
  sources?: { label: string; url: string }[];
  best_for?: string;
  limitations?: string;
  hardware_notes?: string;
  quickstart?: string;
  newer_model_id?: string;
  sample_version?: string;
};

export type ScriptId = "neutral" | "emotional" | "numbers";

export type Script = {
  id: ScriptId;
  label: string;
  description: string;
  text: string;
};
