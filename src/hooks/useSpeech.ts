// French speech synthesis with a hard timeout so the flow never waits forever.
let enabled = true;
let voice: SpeechSynthesisVoice | null = null;
let token = 0;

const synth = (): SpeechSynthesis | null => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);

function pickVoice() {
  const s = synth();
  if (!s) return;
  const voices = s.getVoices();
  voice =
    voices.find((v) => v.lang === 'fr-FR' && /amélie|amelie|audrey|marie|thomas/i.test(v.name)) ??
    voices.find((v) => v.lang === 'fr-FR') ??
    voices.find((v) => v.lang?.toLowerCase().startsWith('fr')) ??
    null;
}

if (synth()) {
  pickVoice();
  synth()!.addEventListener?.('voiceschanged', pickVoice);
}

export function setVoiceEnabled(v: boolean) {
  enabled = v;
  if (!v) cancelSpeech();
}

export function cancelSpeech() {
  token++;
  try {
    synth()?.cancel();
  } catch {
    /* ignore */
  }
}

/** iOS needs a first utterance inside a user gesture. */
export function unlockSpeech() {
  const s = synth();
  if (!s || !enabled) return;
  try {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    s.speak(u);
  } catch {
    /* ignore */
  }
}

/** Speaks text; resolves on end, on error, or after a timeout proportional to its length. */
export function speak(text: string, maxMs?: number): Promise<void> {
  const s = synth();
  if (!s || !enabled) return Promise.resolve();
  const my = ++token;
  try {
    s.cancel();
  } catch {
    /* ignore */
  }
  return new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        clearTimeout(timer);
        resolve();
      }
    };
    const timer = setTimeout(finish, maxMs ?? Math.min(7000, 1200 + text.length * 75));
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'fr-FR';
      if (voice) u.voice = voice;
      u.rate = 1;
      u.pitch = 1.15;
      u.onend = finish;
      u.onerror = finish;
      if (my === token) s.speak(u);
      else finish();
    } catch {
      finish();
    }
  });
}
