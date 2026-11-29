export interface AppConfig {
  birthdayName: string;
  age: number;
  title: string;
  locale: string;
  photosPerSession: number;
  countdownSeconds: number;
  output: { width: number; height: number; quality: number };
  soundOn: boolean;
  voiceOn: boolean;
  /** Gallery and "Voir les photos" require the parent gate. */
  galleryLocked: boolean;
  /** Return to home 30 s after a successful save (never while sharing). */
  autoReturn: boolean;
  autoReturnSeconds: number;
  defaultTheme: string;
}

export const DEFAULT_CONFIG: AppConfig = {
  birthdayName: 'Romy',
  age: 6,
  title: 'Romy Photo Party',
  locale: 'fr-FR',
  photosPerSession: 4,
  countdownSeconds: 3,
  output: { width: 1800, height: 2400, quality: 0.92 },
  soundOn: true,
  voiceOn: true,
  galleryLocked: true,
  autoReturn: true,
  autoReturnSeconds: 30,
  defaultTheme: 'anniversaire',
};

const KEY = 'romy-photo-party:settings:v1';

/** URL flags for simulated testing: ?simcam=1 (fake camera), ?fast=1 (fast 3-2-1 countdown). */
export const URL_FLAGS = (() => {
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
  return { simcam: q.has('simcam'), fast: q.has('fast'), nosw: q.has('nosw') };
})();

export function loadConfig(): AppConfig {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_CONFIG };
    const saved = JSON.parse(raw) as Partial<AppConfig>;
    return { ...DEFAULT_CONFIG, ...saved, output: { ...DEFAULT_CONFIG.output, ...(saved.output ?? {}) } };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export function saveConfig(c: AppConfig) {
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    /* private mode: keep in memory */
  }
}
