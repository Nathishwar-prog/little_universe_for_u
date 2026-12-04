/** Locally synthesized celesta, wind and short interaction cues. */
export class Ambience {
  context = new AudioContext();
  music = this.context.createGain();
  effects = this.context.createGain();
  private timer: ReturnType<typeof setInterval>;
  private beat = 0;
  constructor() {
    this.music.gain.value = this.effects.gain.value = 0;
    this.music.connect(this.context.destination);
    this.effects.connect(this.context.destination);
    this.timer = setInterval(() => {
      if (this.music.gain.value < 0.001) return;
      const notes = [
        62, 69, 73, 76, 71, 69, 66, 64, 62, 66, 69, 74, 73, 69, 66, 61,
      ];
      this.note(notes[this.beat % notes.length], 1.9, this.music, 0.11);
      if (this.beat % 4 === 0)
        this.note(notes[this.beat % notes.length] - 12, 3.3, this.music, 0.09);
      this.beat++;
    }, 730);
  }
  note(midi: number, length: number, bus: GainNode, strength: number) {
    const c = this.context,
      o = c.createOscillator(),
      g = c.createGain(),
      now = c.currentTime;
    o.type = "sine";
    o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(strength, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + length);
    o.connect(g);
    g.connect(bus);
    o.start();
    o.stop(now + length);
    o.onended = () => {
      o.disconnect();
      g.disconnect();
    };
  }
  cue() {
    this.note(83, 0.45, this.effects, 0.18);
    this.note(90, 0.75, this.effects, 0.06);
  }
  levels(music: number, effects: number) {
    this.music.gain.setTargetAtTime(music, this.context.currentTime, 0.22);
    this.effects.gain.setTargetAtTime(effects, this.context.currentTime, 0.1);
  }
  dispose() {
    clearInterval(this.timer);
    void this.context.close();
  }
}
