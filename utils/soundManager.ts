
// Sound URLs (Direct reliable links)
const SOUNDS = {
  click: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3', // Mechanical Click
  correct: 'https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3', // Success Trumpet/Chime
  wrong: 'https://assets.mixkit.co/active_storage/sfx/2032/2032-preview.mp3', // Negative Buzzer
  tick: 'https://assets.mixkit.co/active_storage/sfx/2578/2578-preview.mp3', // Clock tick
  win: 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3', // Victory
  timeUp: 'https://assets.mixkit.co/active_storage/sfx/2572/2572-preview.mp3', // Fail
  lifeline: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3', // Swoosh
};

class SoundManager {
  private audioCache: Record<string, HTMLAudioElement> = {};
  private muted: boolean = false;

  constructor() {
    // Preload sounds
    if (typeof window !== 'undefined') {
      Object.entries(SOUNDS).forEach(([key, url]) => {
        const audio = new Audio(url);
        audio.volume = 0.5;
        this.audioCache[key] = audio;
      });
    }
  }

  play(key: keyof typeof SOUNDS) {
    if (this.muted) return;
    
    try {
      const audio = this.audioCache[key];
      if (audio) {
        // Reset time to allow rapid re-play
        audio.currentTime = 0;
        const playPromise = audio.play();
        
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.warn(`Audio play failed for ${key}:`, error);
          });
        }
      }
    } catch (e) {
      console.error("Sound Error:", e);
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}

export const soundManager = new SoundManager();
