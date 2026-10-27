// Web Audio API 기반 절차적 사운드 신시사이저
// 외부 오디오 파일 없이도 완벽히 작동하는 시대별 앰비언트 BGM 및 SFX

class ProceduralSoundService {
  private ctx: AudioContext | null = null;
  private bgmOscillators: OscillatorNode[] = [];
  private bgmGain: GainNode | null = null;
  private isBgmPlaying = false;
  private currentTrack = '';

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // 발소리 SFX
  playFootstep() {
    const ctx = this.getContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(90 + Math.random() * 20, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  }

  // 아이템 획득 / 상호작용 청명한 종소리
  playItemPickup() {
    const ctx = this.getContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.06);

      gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.06 + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + idx * 0.06);
      osc.stop(ctx.currentTime + idx * 0.06 + 0.5);
    });
  }

  // 퀴즈 정답 팡파르
  playQuizCorrect() {
    const ctx = this.getContext();
    if (!ctx) return;

    const notes = [587.33, 739.99, 880.0, 1174.66]; // D5, F#5, A5, D6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);

      gain.gain.setValueAtTime(0.15, ctx.currentTime + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + idx * 0.08);
      osc.stop(ctx.currentTime + idx * 0.08 + 0.6);
    });
  }

  // 퀴즈 오답 / 오류 버저
  playQuizWrong() {
    const ctx = this.getContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, ctx.currentTime);
    osc.frequency.setValueAtTime(130, ctx.currentTime + 0.15);

    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  }

  // 제작대 망치질 / 조립 사운드
  playCrafting() {
    const ctx = this.getContext();
    if (!ctx) return;

    [0, 0.15, 0.3].forEach((delay, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(320 + i * 80, ctx.currentTime + delay);
      osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + delay + 0.1);

      gain.gain.setValueAtTime(0.15, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.12);
    });
  }

  // 열쇠 인양 및 자물쇠 해제 사운드
  playKeyUnlock() {
    const ctx = this.getContext();
    if (!ctx) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(880, ctx.currentTime);
    osc2.frequency.setValueAtTime(1320, ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(ctx.currentTime + 0.4);
    osc2.stop(ctx.currentTime + 0.4);
  }

  // 타이머 10초 미만 째깍째깍 경고음
  playTimerTick() {
    const ctx = this.getContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, ctx.currentTime);

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  }

  // 시대별 절차적 앰비언트 BGM 루프
  startEraBgm(stageNumber: number, isMuted: boolean) {
    if (isMuted) {
      this.stopBgm();
      return;
    }

    const trackKey = `BGM_STAGE_${stageNumber}`;
    if (this.isBgmPlaying && this.currentTrack === trackKey) return;

    this.stopBgm();
    const ctx = this.getContext();
    if (!ctx) return;

    this.currentTrack = trackKey;
    this.isBgmPlaying = true;

    // 한국 전통 5음계 (궁상각치우: C, D, E, G, A 또는 Eb 계열)
    const baseFreqs = [
      [130.81, 196.0, 261.63], // 석기: 원초적 저음 앰비언트
      [146.83, 220.0, 293.66], // 고조선: 청동 제기 웅장한 화음
      [164.81, 246.94, 329.63], // 삼국: 기마 가야금 공명
      [174.61, 261.63, 349.23], // 후삼국: 긴박한 대금 화음
      [196.0, 293.66, 392.0], // 고려: 비색 청자 편경
      [220.0, 329.63, 440.0], // 조선: 종묘제례악 정악
      [246.94, 369.99, 493.88], // 대한제국: 황실 실내악
      [261.63, 392.0, 523.25], // 일제강점기: 비장한 레퀴엠
      [293.66, 440.0, 587.33], // 마스터 1: 영웅 팡파르
      [329.63, 493.88, 659.25], // 마스터 2: 천제 지보 오케스트라
    ];

    const freqs = baseFreqs[(stageNumber - 1) % baseFreqs.length];

    this.bgmGain = ctx.createGain();
    this.bgmGain.gain.setValueAtTime(0.04, ctx.currentTime);
    this.bgmGain.connect(ctx.destination);

    this.bgmOscillators = freqs.map((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, ctx.currentTime);

      // 미세한 비브라토/울림
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.2 + idx * 0.1, ctx.currentTime);
      lfoGain.gain.setValueAtTime(1.5, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start();

      osc.connect(this.bgmGain!);
      osc.start();
      return osc;
    });
  }

  stopBgm() {
    this.bgmOscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // 이미 중지된 경우
      }
    });
    this.bgmOscillators = [];
    this.isBgmPlaying = false;
    this.currentTrack = '';
  }
}

export const soundService = new ProceduralSoundService();
