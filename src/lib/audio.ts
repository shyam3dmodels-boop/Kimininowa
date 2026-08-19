export class ShinkaiAudioEngine {
  private ctx: AudioContext | null = null;

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
  }

  playChime(frequency: number, duration = 1.2) {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
    
    gainNode.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
    
    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playKeyTap(keyType: 'number' | 'operator' | 'action') {
    // B Major Pentatonic (The key of 'Sparkle')
    const scale = [493.88, 554.37, 622.25, 739.99, 830.61]; // B4, C#5, D#5, F#5, G#5
    const index = Math.floor(Math.random() * scale.length);
    let freq = scale[index];
    if (keyType === 'operator') freq *= 1.5;
    if (keyType === 'action') freq *= 0.5; // deeper tone
    this.playChime(freq, 1.5);
  }

  playAnimeTheme() {
    this.init();
    // The recognizable piano sequence from "Kataware-doki"
    // G5, D5, C5, D5, B4, G4
    const sequence: [number, number][] = [
      [783.99, 0],    // G5
      [587.33, 0.4],  // D5
      [523.25, 0.8],  // C5
      [587.33, 1.2],  // D5
      [493.88, 1.6],  // B4
      [392.00, 2.0]   // G4
    ];
    
    sequence.forEach(([freq, delay]) => {
      setTimeout(() => this.playChime(freq, 2.5), delay * 1000);
    });
  }

  playWipeSFX() {
    this.playChime(150, 0.4);
  }
}

export const audio = new ShinkaiAudioEngine();