'use client';

// Sound manager for game audio effects
// Uses Web Audio API for lightweight, preloaded sounds

class SoundManager {
  private audioContext: AudioContext | null = null;
  private sounds: Map<string, AudioBuffer> = new Map();
  private initialized = false;

  async init() {
    if (this.initialized) return;
    try {
      this.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      this.initialized = true;
    } catch {
      console.warn('Web Audio API not supported');
    }
  }

  private createTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.3): void {
    if (!this.audioContext) return;
    
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
    
    gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
    
    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  playClick() {
    this.init();
    this.createTone(800, 0.08, 'square', 0.1);
    setTimeout(() => this.createTone(1200, 0.05, 'square', 0.08), 30);
  }

  playAlert() {
    this.init();
    this.createTone(400, 0.15, 'sawtooth', 0.15);
    setTimeout(() => this.createTone(300, 0.2, 'sawtooth', 0.12), 100);
    setTimeout(() => this.createTone(200, 0.3, 'sawtooth', 0.1), 200);
  }

  playSuccess() {
    this.init();
    this.createTone(523, 0.15, 'sine', 0.2);
    setTimeout(() => this.createTone(659, 0.15, 'sine', 0.2), 100);
    setTimeout(() => this.createTone(784, 0.15, 'sine', 0.2), 200);
    setTimeout(() => this.createTone(1047, 0.3, 'sine', 0.25), 300);
  }

  playDrop() {
    this.init();
    if (!this.audioContext) return;
    
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(80, this.audioContext.currentTime + 0.5);
    
    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
    
    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.5);
  }

  playTurnAlert() {
    this.init();
    this.createTone(600, 0.1, 'sine', 0.15);
    setTimeout(() => this.createTone(800, 0.12, 'sine', 0.15), 80);
  }
}

export const soundManager = new SoundManager();
