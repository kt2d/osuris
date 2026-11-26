/**
 * SoundSystem provides provisional FM-synthesized sound effects.
 *
 * Added as an outside-workflow contribution (provisional / 仮実装): the
 * sounds are generated with the Web Audio API's FM synthesis (a modulator
 * oscillator driving a carrier oscillator's frequency), so no audio files
 * and no external libraries are needed (Constraint-001).
 *
 * The AudioContext is created lazily on the first play() call, never in
 * the constructor, so page load stays silent and browser autoplay policies
 * are respected (the first key-driven play creates/resumes the context).
 *
 * When no AudioContext is available (e.g. the Node.js test environment),
 * every method is a safe no-op, so the system is inert under tests and
 * the game logic never depends on it.
 */

/** Names of the sound effects in the provisional set. */
export type SoundName =
  | 'rotate'
  | 'shift'
  | 'lock'
  | 'compress'
  | 'gameover'
  | 'restart';

/**
 * One FM voice preset.
 *
 * The modulator runs at carrier * ratio and drives the carrier frequency
 * with a peak deviation of carrier * index, decaying over the duration:
 * a high index sounds metallic/bright, a low index sounds like a plain
 * beep with a pitch envelope.
 */
interface FmPreset {
  /** Carrier frequency in Hz. */
  carrier: number;
  /** Modulator-to-carrier frequency ratio. */
  ratio: number;
  /** Modulation index (peak deviation in units of the carrier frequency). */
  index: number;
  /** Voice length in seconds. */
  duration: number;
  /** Carrier waveform. */
  type: OscillatorType;
  /** Optional carrier frequency (Hz) to sweep to over the duration. */
  sweepTo?: number;
}

/** The provisional effect set, one FM preset per game event. */
const PRESETS: Record<SoundName, FmPreset> = {
  // Short bright blip: the piece turned.
  rotate: { carrier: 740, ratio: 2, index: 1.5, duration: 0.08, type: 'triangle' },
  // Lower blip: the right wall moved.
  shift: { carrier: 392, ratio: 1.5, index: 2, duration: 0.06, type: 'triangle' },
  // Dull thud (high index, low carrier): a piece fixed to the field.
  lock: { carrier: 196, ratio: 1, index: 4, duration: 0.14, type: 'sine' },
  // Crunching sweep down: the compression cycle packed the field.
  compress: { carrier: 220, ratio: 3, index: 5, duration: 0.28, type: 'sawtooth', sweepTo: 55 },
  // Long descending tone: no new piece could be spawned.
  gameover: { carrier: 523, ratio: 1, index: 2.5, duration: 0.7, type: 'triangle', sweepTo: 98 },
  // Rising tone: a fresh game started.
  restart: { carrier: 330, ratio: 2, index: 2, duration: 0.18, type: 'triangle', sweepTo: 660 },
};

export class SoundSystem {
  /** Master output level (kept low: effects are feedback, not music). */
  static readonly MASTER_VOLUME = 0.15;

  /** Envelope attack time in seconds (short, avoids clicks). */
  static readonly ATTACK_S = 0.005;

  private ctx: AudioContext | null;

  private master: GainNode | null;

  private enabled: boolean;

  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
  }

  /** Whether sound output is enabled (default: enabled). */
  isEnabled(): boolean {
    return this.enabled;
  }

  /** Enable or disable all sound output. */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  /**
   * Play one effect from the provisional set.
   *
   * Safe to call in any environment: with sound disabled, or where no
   * AudioContext exists (tests), this does nothing.
   */
  play(name: SoundName): void {
    if (!this.enabled) {
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.master) {
      return;
    }
    const preset = PRESETS[name];
    const t = ctx.currentTime;

    // Modulator: sine at carrier * ratio, deviation envelope decaying
    // from carrier * index toward zero over the voice's duration.
    const modulator = ctx.createOscillator();
    modulator.type = 'sine';
    modulator.frequency.setValueAtTime(preset.carrier * preset.ratio, t);
    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(preset.carrier * preset.index, t);
    modGain.gain.exponentialRampToValueAtTime(1, t + preset.duration);
    modulator.connect(modGain);

    // Carrier: FM input from the modulator, optional pitch sweep.
    const carrier = ctx.createOscillator();
    carrier.type = preset.type;
    carrier.frequency.setValueAtTime(preset.carrier, t);
    if (preset.sweepTo !== undefined) {
      carrier.frequency.exponentialRampToValueAtTime(
        preset.sweepTo,
        t + preset.duration
      );
    }
    modGain.connect(carrier.frequency);

    // Amplitude envelope: fast attack, exponential decay.
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(1, t + SoundSystem.ATTACK_S);
    amp.gain.exponentialRampToValueAtTime(0.001, t + preset.duration);
    carrier.connect(amp);
    amp.connect(this.master);

    modulator.start(t);
    carrier.start(t);
    modulator.stop(t + preset.duration);
    carrier.stop(t + preset.duration);
  }

  /**
   * Return the shared AudioContext, creating it on first use.
   *
   * Returns null where Web Audio is unavailable (Node.js tests), which
   * makes play() a no-op there. A suspended context (autoplay policy) is
   * asked to resume; the first user-gesture-driven play unlocks it.
   */
  private ensureContext(): AudioContext | null {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    }
    if (typeof window === 'undefined') {
      return null;
    }
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) {
      return null;
    }
    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = SoundSystem.MASTER_VOLUME;
    this.master.connect(this.ctx.destination);
    return this.ctx;
  }
}
