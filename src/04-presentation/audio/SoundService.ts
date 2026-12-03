// Web Audio API 기반 절차적 사운드 신시사이저 & 멀티 트랙 멜로디 BGM 시퀀서
// 외부 오디오 파일 없이도 작동하는 5종 테마 배경음악(실시간 곡 전환·시대 구역 동조 지원) 및 효과음(SFX)

export type BgmTrackId =
  | 'ROYAL_CHRONICLE'
  | 'MOONLIGHT_GAYAGEUM'
  | 'LABYRINTH_CHASE'
  | 'STARLIGHT_ARCHIVE'
  | 'ERA_ZONE_DYNAMIC';

export interface BgmTrackMeta {
  id: BgmTrackId;
  title: string;
  subtitle: string;
}

export const BGM_TRACKS: BgmTrackMeta[] = [
  {
    id: 'ROYAL_CHRONICLE',
    title: '황실 연대기의 서곡',
    subtitle: '경쾌하고 웅장한 역사 탐험 오케스트레이션',
  },
  {
    id: 'MOONLIGHT_GAYAGEUM',
    title: '달빛 고궁의 가야금',
    subtitle: '한국 전통 5음계 현악과 편경의 서정 선율',
  },
  {
    id: 'LABYRINTH_CHASE',
    title: '시공간 미궁의 맥박',
    subtitle: '긴장감 넘치는 방탈출 미스터리 리듬 테마',
  },
  {
    id: 'STARLIGHT_ARCHIVE',
    title: '집현전 별밤의 오르골',
    subtitle: '차분하고 지적인 서재의 왈츠 오르골 선율',
  },
  {
    id: 'ERA_ZONE_DYNAMIC',
    title: '시대 구역 자동 동조',
    subtitle: '입장한 시대 전시관(1~10관)에 맞춰 선율 자동 변화',
  },
];

// MIDI 노트 번호 -> 주파수(Hz) 변환 (A4 = 69 = 440Hz, 0은 쉼표)
function midiToFreq(midi: number): number {
  if (midi <= 0) return 0;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface SequencePattern {
  stepMs: number;
  lead: number[];
  arp: number[];
  bass: number[];
  leadWave: OscillatorType;
  arpWave: OscillatorType;
  percussion: boolean;
}

const TRACK_PATTERNS: Record<Exclude<BgmTrackId, 'ERA_ZONE_DYNAMIC'>, SequencePattern> = {
  // 1) 황실 연대기의 서곡 (Am -> F -> C -> G -> Dm -> Am -> F -> E)
  ROYAL_CHRONICLE: {
    stepMs: 240,
    leadWave: 'triangle',
    arpWave: 'sine',
    percussion: true,
    lead: [
      69, 0, 72, 76, 81, 0, 79, 76,
      77, 0, 76, 72, 74, 0, 72, 69,
      72, 0, 76, 79, 84, 0, 83, 79,
      79, 77, 76, 74, 76, 0, 0, 0,
      74, 0, 77, 81, 83, 0, 81, 77,
      76, 0, 72, 69, 72, 0, 76, 0,
      77, 76, 74, 72, 71, 0, 74, 76,
      69, 0, 69, 0, 0, 0, 0, 0,
    ],
    arp: [
      57, 60, 64, 69, 57, 60, 64, 69,
      53, 57, 60, 65, 53, 57, 60, 65,
      60, 64, 67, 72, 60, 64, 67, 72,
      55, 59, 62, 67, 55, 59, 62, 67,
      62, 65, 69, 74, 62, 65, 69, 74,
      57, 60, 64, 69, 57, 60, 64, 69,
      53, 57, 60, 65, 52, 56, 59, 64,
      57, 60, 64, 69, 64, 60, 57, 0,
    ],
    bass: [
      45, 0, 0, 45, 0, 0, 45, 0,
      41, 0, 0, 41, 0, 0, 41, 0,
      48, 0, 0, 48, 0, 0, 48, 0,
      43, 0, 0, 43, 0, 0, 43, 0,
      50, 0, 0, 50, 0, 0, 50, 0,
      45, 0, 0, 45, 0, 0, 45, 0,
      41, 0, 41, 0, 40, 0, 40, 0,
      45, 0, 0, 45, 45, 0, 0, 0,
    ],
  },

  // 2) 달빛 고궁의 가야금 (전통 5음계 궁상각치우: C-D-E-G-A)
  MOONLIGHT_GAYAGEUM: {
    stepMs: 310,
    leadWave: 'sawtooth',
    arpWave: 'triangle',
    percussion: false,
    lead: [
      72, 0, 74, 76, 79, 0, 81, 0,
      79, 76, 74, 0, 72, 0, 0, 0,
      81, 0, 84, 81, 79, 0, 76, 74,
      76, 0, 79, 0, 76, 0, 0, 0,
      84, 0, 81, 79, 76, 0, 74, 72,
      74, 0, 76, 79, 74, 0, 69, 0,
      72, 74, 76, 0, 79, 76, 74, 0,
      72, 0, 0, 0, 0, 0, 0, 0,
    ],
    arp: [
      60, 64, 67, 72, 69, 67, 64, 62,
      57, 60, 64, 69, 67, 64, 60, 57,
      62, 67, 69, 74, 72, 69, 67, 64,
      60, 64, 67, 72, 67, 64, 62, 60,
      64, 67, 72, 76, 74, 72, 69, 67,
      57, 62, 64, 69, 67, 64, 62, 57,
      60, 62, 64, 67, 69, 67, 64, 62,
      60, 64, 67, 72, 67, 64, 60, 0,
    ],
    bass: [
      48, 0, 0, 0, 55, 0, 0, 0,
      45, 0, 0, 0, 52, 0, 0, 0,
      50, 0, 0, 0, 57, 0, 0, 0,
      48, 0, 0, 0, 55, 0, 0, 0,
      52, 0, 0, 0, 55, 0, 0, 0,
      45, 0, 0, 0, 50, 0, 0, 0,
      48, 0, 0, 0, 43, 0, 0, 0,
      48, 0, 0, 0, 0, 0, 0, 0,
    ],
  },

  // 3) 시공간 미궁의 맥박 (D 도리안/마이너 긴장감 리듬)
  LABYRINTH_CHASE: {
    stepMs: 205,
    leadWave: 'square',
    arpWave: 'triangle',
    percussion: true,
    lead: [
      74, 0, 77, 0, 81, 79, 77, 74,
      76, 0, 72, 0, 74, 0, 0, 0,
      74, 0, 77, 0, 82, 81, 79, 77,
      81, 0, 79, 76, 77, 0, 0, 0,
      86, 0, 84, 81, 79, 0, 77, 74,
      76, 0, 79, 76, 74, 0, 72, 0,
      70, 74, 77, 82, 81, 77, 76, 73,
      74, 0, 74, 0, 0, 0, 0, 0,
    ],
    arp: [
      62, 65, 69, 65, 62, 65, 69, 74,
      60, 64, 67, 64, 60, 64, 67, 72,
      58, 62, 65, 62, 58, 62, 65, 70,
      57, 61, 64, 61, 57, 61, 64, 69,
      62, 65, 69, 74, 69, 65, 62, 65,
      60, 64, 67, 72, 67, 64, 60, 64,
      58, 62, 65, 70, 57, 61, 64, 69,
      62, 69, 74, 69, 62, 0, 0, 0,
    ],
    bass: [
      38, 38, 0, 38, 50, 0, 38, 0,
      36, 36, 0, 36, 48, 0, 36, 0,
      34, 34, 0, 34, 46, 0, 34, 0,
      33, 33, 0, 33, 45, 0, 33, 0,
      38, 38, 0, 38, 50, 0, 38, 0,
      36, 36, 0, 36, 48, 0, 36, 0,
      34, 0, 34, 0, 33, 0, 33, 0,
      38, 0, 38, 0, 38, 0, 0, 0,
    ],
  },

  // 4) 집현전 별밤의 오르골 (3/4박자 24스텝x2 서정 왈츠)
  STARLIGHT_ARCHIVE: {
    stepMs: 275,
    leadWave: 'sine',
    arpWave: 'sine',
    percussion: false,
    lead: [
      79, 0, 83, 81, 0, 79,
      76, 0, 79, 74, 0, 0,
      72, 0, 76, 79, 0, 76,
      74, 0, 78, 81, 0, 0,
      83, 0, 86, 84, 0, 81,
      79, 0, 76, 74, 0, 72,
      71, 0, 74, 79, 0, 78,
      79, 0, 0, 0, 0, 0,
    ],
    arp: [
      55, 62, 67, 54, 62, 66,
      52, 59, 64, 50, 57, 62,
      48, 55, 60, 52, 59, 64,
      50, 57, 62, 54, 62, 66,
      55, 62, 67, 57, 64, 69,
      52, 59, 64, 48, 55, 60,
      50, 55, 59, 50, 57, 66,
      55, 62, 67, 62, 59, 0,
    ],
    bass: [
      43, 0, 0, 42, 0, 0,
      40, 0, 0, 38, 0, 0,
      36, 0, 0, 40, 0, 0,
      38, 0, 0, 42, 0, 0,
      43, 0, 0, 45, 0, 0,
      40, 0, 0, 36, 0, 0,
      38, 0, 0, 38, 0, 0,
      43, 0, 0, 0, 0, 0,
    ],
  },
};

function buildDynamicEraPattern(zoneNumber: number): SequencePattern {
  // 구역(0=중앙 성소, 1~10=10대 시대 전시관)에 따라 조옮김(semitone)과 음색·템포 변화를 부여
  const zoneConfigs: Array<{
    transpose: number;
    stepMs: number;
    base: Exclude<BgmTrackId, 'ERA_ZONE_DYNAMIC'>;
  }> = [
    { transpose: 0, stepMs: 245, base: 'ROYAL_CHRONICLE' }, // 0: 중앙 대광장·성소
    { transpose: -3, stepMs: 320, base: 'MOONLIGHT_GAYAGEUM' }, // 1: 석기시대관 (깊고 신비로운 고대 선율)
    { transpose: -1, stepMs: 285, base: 'MOONLIGHT_GAYAGEUM' }, // 2: 고조선관 (청동 제천 선율)
    { transpose: 2, stepMs: 235, base: 'ROYAL_CHRONICLE' }, // 3: 삼국·가야관 (기마·황금 활기찬 선율)
    { transpose: 0, stepMs: 205, base: 'LABYRINTH_CHASE' }, // 4: 후삼국관 (긴박한 전략 선율)
    { transpose: 4, stepMs: 295, base: 'MOONLIGHT_GAYAGEUM' }, // 5: 고려시대관 (비색 청자 맑은 5음계)
    { transpose: 0, stepMs: 265, base: 'STARLIGHT_ARCHIVE' }, // 6: 조선시대관 (집현전 별밤 선율)
    { transpose: 3, stepMs: 255, base: 'STARLIGHT_ARCHIVE' }, // 7: 대한제국관 (석조전 클래식 왈츠)
    { transpose: -2, stepMs: 215, base: 'LABYRINTH_CHASE' }, // 8: 독립운동관 (비장한 지하 암호망 리듬)
    { transpose: 5, stepMs: 230, base: 'ROYAL_CHRONICLE' }, // 9: 위인 명예의 전당 (영웅 행진곡)
    { transpose: 7, stepMs: 225, base: 'ROYAL_CHRONICLE' }, // 10: 국보 최심부 수장고 (화려한 피날레)
  ];

  const cfg = zoneConfigs[zoneNumber] || zoneConfigs[0];
  const src = TRACK_PATTERNS[cfg.base];
  const shift = (n: number) => (n > 0 ? n + cfg.transpose : 0);

  return {
    stepMs: cfg.stepMs,
    leadWave: src.leadWave,
    arpWave: src.arpWave,
    percussion: src.percussion,
    lead: src.lead.map(shift),
    arp: src.arp.map(shift),
    bass: src.bass.map(shift),
  };
}

class ProceduralSoundService {
  private ctx: AudioContext | null = null;
  private bgmMasterGain: GainNode | null = null;
  private bgmDelayNode: DelayNode | null = null;
  private bgmTimerId: number | null = null;
  private bgmStepIndex = 0;
  private isBgmPlaying = false;
  private currentTrackId: BgmTrackId = 'ROYAL_CHRONICLE';
  private currentDynamicZone = 0;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // 발소리 SFX (블록 석재 스텝감: 보행·질주·숙이기 페이스 반영)
  playFootstep(pace: 'WALK' | 'SPRINT' | 'CROUCH' = 'WALK') {
    const ctx = this.getContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const baseFreq = pace === 'SPRINT' ? 136 : pace === 'CROUCH' ? 84 : 110;
    const peakGain = pace === 'SPRINT' ? 0.042 : pace === 'CROUCH' ? 0.016 : 0.03;

    osc.type = 'square';
    osc.frequency.setValueAtTime(baseFreq + Math.random() * 26, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(38, ctx.currentTime + 0.06);

    gain.gain.setValueAtTime(peakGain, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  }

  // 곡괭이 허공 스윙 SFX
  playPickaxeSwing() {
    const ctx = this.getContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(95, ctx.currentTime + 0.09);

    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  }

  // 곡괭이 암석·광석 타격 SFX (균열 단계에 따라 피치 상승)
  playPickaxeHit(crackStage = 1) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const baseFreq = 240 + crackStage * 55;

    const bufferSize = Math.floor(ctx.sampleRate * 0.065);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900 + crackStage * 220, now);
    filter.Q.setValueAtTime(2.2, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.18, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.075);

    oscGain.gain.setValueAtTime(0.11, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  // 블록 완전 파쇄 & 아이템 팝업 SFX
  playBlockBreak() {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const bufferSize = Math.floor(ctx.sampleRate * 0.16);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(260, now + 0.16);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.24, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);

    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(380, now + 0.05);
    popOsc.frequency.exponentialRampToValueAtTime(760, now + 0.13);

    popGain.gain.setValueAtTime(0.14, now + 0.05);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    popOsc.connect(popGain);
    popGain.connect(ctx.destination);
    popOsc.start(now + 0.05);
    popOsc.stop(now + 0.16);
  }

  // 원목·목상자 벌목 타격/파쇄 묵직한 나무 울림 SFX
  playWoodChop(isBreak = false) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isBreak ? 210 : 175, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + (isBreak ? 0.16 : 0.1));
    gain.gain.setValueAtTime(isBreak ? 0.2 : 0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isBreak ? 0.16 : 0.1));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (isBreak ? 0.17 : 0.11));

    if (isBreak) {
      const pop = ctx.createOscillator();
      const popGain = ctx.createGain();
      pop.type = 'sine';
      pop.frequency.setValueAtTime(320, now + 0.04);
      pop.frequency.exponentialRampToValueAtTime(590, now + 0.14);
      popGain.gain.setValueAtTime(0.11, now + 0.04);
      popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      pop.connect(popGain);
      popGain.connect(ctx.destination);
      pop.start(now + 0.04);
      pop.stop(now + 0.16);
    }
  }

  // 고대 토기 단지 경쾌한 도자기 파쇄 SFX
  playUrnShatter() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [980, 1340, 1720].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.025;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.45, t + 0.11);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  // 비취·황금·공명 수정 채굴 영롱한 크리스탈 차임 SFX
  playCrystalChime() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [659.25, 880, 1174.66, 1567.98].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.045;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.35);
    });
  }

  // 모루 단조 강화(곡괭이·등불 업그레이드) 금속 타격 + 상승 화음 SFX
  playAnvilUpgrade() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [0, 0.13].forEach((delay, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(idx === 0 ? 620 : 880, now + delay);
      osc.frequency.exponentialRampToValueAtTime(240, now + delay + 0.12);
      gain.gain.setValueAtTime(0.13, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.13);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.14);
    });

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + 0.24 + idx * 0.055;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  // 유물·광맥 공명 탐색 레이더 소나 핑 SFX
  playRadarPulse() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [0, 0.22].forEach((delay, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 740 : 1108.73, now + delay);
      osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 587.33 : 880, now + delay + 0.38);
      gain.gain.setValueAtTime(0.11, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.44);
    });
  }

  // 고대 성화 봉화대 점화 불꽃 점화음 SFX
  playBrazierIgnite() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const bufferSize = Math.floor(ctx.sampleRate * 0.28);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(1100, now + 0.25);
    filter.Q.setValueAtTime(1.4, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.18, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    [440, 659.25, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + 0.06 + idx * 0.06;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  // 아이템 획득 / 상호작용 청명한 종소리
  playItemPickup() {
    const ctx = this.getContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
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

    const notes = [587.33, 739.99, 880.0, 1174.66];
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

  // 책장 넘김 / 고서 열람 사운드
  playBookPageTurn() {
    const ctx = this.getContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(450, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  }

  // 배치된 가구 / 사물 수색 및 열기 사운드
  playFurnitureInspect(kind: 'WOOD' | 'METAL' | 'BOARD' | 'SOFT' = 'WOOD') {
    const ctx = this.getContext();
    if (!ctx) return;

    if (kind === 'METAL') {
      [0, 0.06].forEach((delay, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(idx === 0 ? 520 : 760, ctx.currentTime + delay);
        osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + delay + 0.07);
        gain.gain.setValueAtTime(0.08, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.08);
      });
      return;
    }

    if (kind === 'BOARD') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.09);
      gain.gain.setValueAtTime(0.09, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
      return;
    }

    if (kind === 'SOFT') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.07, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.14);
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(270, ctx.currentTime + 0.08);
    osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.16);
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

  // 시점 전환(1인칭/2.5D) 기계식 렌즈 클릭음
  playCameraSwitch() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(480, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(760, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  }

  // 점프 도약음
  playJump() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.13);
  }

  // 점프 낙하 강타(Jump Smash) 묵직한 하중 충격음
  playJumpSmash() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 저음 펀치
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.18);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);

    // 파쇄 크런치 노이즈
    const bufferSize = Math.floor(ctx.sampleRate * 0.14);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.14);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.2, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
  }

  // 바닥 가시 함정 격발 철컹 음
  playTrapTrigger() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(580, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.16);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  // 착지 발구름음
  playLand() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(52, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  }

  // 순간 대시 바람 가르기 효과음
  playDash() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(340, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.09, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.14);
  }

  // 스태미나 고갈 거친 숨소리 효과음
  playExhaustedBreath() {
    const ctx = this.getContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(125, ctx.currentTime + 0.22);
    gain.gain.setValueAtTime(0.07, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.24);
  }

  // 활력(스태미나) 회복 청량 화음
  playStaminaRefresh() {
    const ctx = this.getContext();
    if (!ctx) return;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + i * 0.05;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.22);
    });
  }

  // 왈순 공 차기(슛) 및 굴림 탄성 타격음
  playBallKick(isHardKick = true) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isHardKick ? 195 : 145, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + (isHardKick ? 0.14 : 0.08));
    gain.gain.setValueAtTime(isHardKick ? 0.22 : 0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isHardKick ? 0.15 : 0.09));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  // 왈순 골인 폭죽 연속 발사 & 축하 팡파르 효과음
  playFireworkCelebration() {
    const ctx = this.getContext();
    if (!ctx) return;
    const base = ctx.currentTime;

    // 1) 상승 휘슬 + 3연발 폭죽 폭발 노이즈 버스트
    const burstOffsets = [0.05, 0.42, 0.85, 1.32];
    burstOffsets.forEach((offset, idx) => {
      const t = base + offset;

      // 짧은 상승 휘슬
      const whistle = ctx.createOscillator();
      const wGain = ctx.createGain();
      whistle.type = 'sine';
      whistle.frequency.setValueAtTime(520 + idx * 90, t);
      whistle.frequency.exponentialRampToValueAtTime(1480 + idx * 140, t + 0.14);
      wGain.gain.setValueAtTime(0.035, t);
      wGain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      whistle.connect(wGain);
      wGain.connect(ctx.destination);
      whistle.start(t);
      whistle.stop(t + 0.16);

      // 폭죽 폭발 붐 + 파직 노이즈
      const boomTime = t + 0.14;
      const boomOsc = ctx.createOscillator();
      const boomGain = ctx.createGain();
      boomOsc.type = 'triangle';
      boomOsc.frequency.setValueAtTime(135, boomTime);
      boomOsc.frequency.exponentialRampToValueAtTime(34, boomTime + 0.24);
      boomGain.gain.setValueAtTime(0.22, boomTime);
      boomGain.gain.exponentialRampToValueAtTime(0.001, boomTime + 0.26);
      boomOsc.connect(boomGain);
      boomGain.connect(ctx.destination);
      boomOsc.start(boomTime);
      boomOsc.stop(boomTime + 0.27);

      const sampleRate = ctx.sampleRate;
      const noiseLen = Math.floor(sampleRate * 0.28);
      const buffer = ctx.createBuffer(1, noiseLen, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < noiseLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.09));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1800 + idx * 350, boomTime);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.18, boomTime);
      nGain.gain.exponentialRampToValueAtTime(0.001, boomTime + 0.28);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(boomTime);
    });

    // 2) 골인 환호 브라스/벨 아르페지오 팡파르
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = base + 0.08 + i * 0.075;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.44);
    });
  }

  // 실험대 시약 기포 반응 & 결정 공명 화음
  playLabExperiment(isFirstDiscovery = false) {
    const ctx = this.getContext();
    if (!ctx) return;

    // 1) 플라스크 기포 상승음
    const bubbleFreqs = [310, 420, 560, 740];
    bubbleFreqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + idx * 0.048;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.32, t + 0.065);
      gain.gain.setValueAtTime(0.065, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.08);
    });

    // 2) 반응 완료 공명 크리스탈 화음
    const chord = isFirstDiscovery
      ? [587.33, 739.99, 880.0, 1174.66]
      : [523.25, 659.25, 987.77];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + 0.19 + idx * 0.045;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(isFirstDiscovery ? 0.095 : 0.075, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.35);
    });
  }

  private scheduleSynthVoice(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    wave: OscillatorType,
    peakGain: number,
    durationSec: number,
    cutoffHz = 2200
  ) {
    if (freq <= 0) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffHz, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(260, cutoffHz * 0.42), now + durationSec);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(env);
    env.connect(dest);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  private scheduleSoftPulse(ctx: AudioContext, dest: AudioNode, isStrongBeat: boolean) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(isStrongBeat ? 115 : 175, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.075);

    gain.gain.setValueAtTime(isStrongBeat ? 0.045 : 0.02, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

    osc.connect(gain);
    gain.connect(dest);

    osc.start(now);
    osc.stop(now + 0.085);
  }

  private getActivePattern(): SequencePattern {
    if (this.currentTrackId === 'ERA_ZONE_DYNAMIC') {
      return buildDynamicEraPattern(this.currentDynamicZone);
    }
    return TRACK_PATTERNS[this.currentTrackId];
  }

  private startSequencerLoop() {
    const ctx = this.getContext();
    if (!ctx) return;

    this.bgmMasterGain = ctx.createGain();
    this.bgmMasterGain.gain.setValueAtTime(0.55, ctx.currentTime);
    this.bgmMasterGain.connect(ctx.destination);

    // 은은한 공간 잔향(Echo Delay)으로 풍성한 어쿠스틱 질감 형성
    this.bgmDelayNode = ctx.createDelay(0.6);
    this.bgmDelayNode.delayTime.setValueAtTime(0.26, ctx.currentTime);
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.setValueAtTime(0.24, ctx.currentTime);
    const delayWet = ctx.createGain();
    delayWet.gain.setValueAtTime(0.22, ctx.currentTime);

    this.bgmDelayNode.connect(delayFeedback);
    delayFeedback.connect(this.bgmDelayNode);
    this.bgmDelayNode.connect(delayWet);
    delayWet.connect(this.bgmMasterGain);

    const runStep = () => {
      if (!this.isBgmPlaying || !this.bgmMasterGain) return;
      const audioCtx = this.getContext();
      if (!audioCtx) return;

      const pattern = this.getActivePattern();
      const len = pattern.lead.length;
      const idx = this.bgmStepIndex % len;

      const leadMidi = pattern.lead[idx] || 0;
      const arpMidi = pattern.arp[idx % pattern.arp.length] || 0;
      const bassMidi = pattern.bass[idx % pattern.bass.length] || 0;
      const stepSec = pattern.stepMs / 1000;

      if (leadMidi > 0) {
        const f = midiToFreq(leadMidi);
        const cutoff = pattern.leadWave === 'sawtooth' ? 1650 : pattern.leadWave === 'square' ? 1450 : 2800;
        const peak = pattern.leadWave === 'sine' ? 0.095 : 0.072;
        this.scheduleSynthVoice(audioCtx, this.bgmMasterGain, f, pattern.leadWave, peak, stepSec * 1.65, cutoff);
        if (this.bgmDelayNode) {
          this.scheduleSynthVoice(audioCtx, this.bgmDelayNode, f, 'sine', 0.04, stepSec * 1.4, 2000);
        }
      }

      if (arpMidi > 0) {
        const f = midiToFreq(arpMidi);
        this.scheduleSynthVoice(audioCtx, this.bgmMasterGain, f, pattern.arpWave, 0.042, stepSec * 1.15, 1800);
      }

      if (bassMidi > 0) {
        const f = midiToFreq(bassMidi);
        this.scheduleSynthVoice(audioCtx, this.bgmMasterGain, f, 'triangle', 0.078, stepSec * 2.1, 650);
      }

      if (pattern.percussion && idx % 4 === 0) {
        this.scheduleSoftPulse(audioCtx, this.bgmMasterGain, idx % 8 === 0);
      }

      this.bgmStepIndex = (idx + 1) % len;
      this.bgmTimerId = window.setTimeout(runStep, pattern.stepMs);
    };

    runStep();
  }

  /**
   * 선택한 테마 곡(BgmTrackId) 재생 시작
   */
  playBgmTrack(trackId: BgmTrackId, isMuted: boolean, eraZoneNumber = 0) {
    this.currentDynamicZone = eraZoneNumber;

    if (isMuted) {
      this.currentTrackId = trackId;
      this.stopBgm();
      return;
    }

    if (this.isBgmPlaying && this.currentTrackId === trackId) {
      return;
    }

    this.stopBgm();
    this.currentTrackId = trackId;
    this.bgmStepIndex = 0;
    this.isBgmPlaying = true;
    this.startSequencerLoop();
  }

  /**
   * 플레이어가 이동한 시대 전시관 구역 번호(0~10) 갱신 (시대 구역 자동 동조 모드용)
   */
  setDynamicEraZone(eraZoneNumber: number) {
    this.currentDynamicZone = eraZoneNumber;
  }

  /**
   * 기존 호출부 호환 래퍼
   */
  startEraBgm(_stageNumber: number, isMuted: boolean) {
    this.playBgmTrack(this.currentTrackId, isMuted, this.currentDynamicZone);
  }

  // 옷장 문 열기/닫기(숨기) 묵직한 나무 삐걱임 + 걸쇠 SFX
  playWardrobeDoor(entering: boolean) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(entering ? 190 : 120, now);
    osc.frequency.exponentialRampToValueAtTime(entering ? 95 : 210, now + 0.18);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, now);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);

    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(110, now + 0.14);
    thud.frequency.exponentialRampToValueAtTime(42, now + 0.24);
    thudGain.gain.setValueAtTime(0.18, now + 0.14);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now + 0.14);
    thud.stop(now + 0.26);
  }

  // 글리치 괴물 근접 지지직 정전기 경고음
  playGlitchPulse(intensity = 0.5) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = Math.max(0.03, Math.min(0.16, intensity * 0.15));

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(75 + Math.random() * 140, now);
    osc.frequency.setValueAtTime(280 + Math.random() * 340, now + 0.04);
    osc.frequency.setValueAtTime(52, now + 0.08);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  // 글리치 괴물이 등불 빛을 보고 비명을 지르며 도주할 때 SFX
  playMonsterFlee() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [880, 620, 410].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.06;
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.45, t + 0.12);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  // 글리치 괴물 피격 충격 SFX
  playMonsterHit() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.32);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);

    const screech = ctx.createOscillator();
    const scGain = ctx.createGain();
    screech.type = 'square';
    screech.frequency.setValueAtTime(1120, now);
    screech.frequency.setValueAtTime(340, now + 0.06);
    screech.frequency.setValueAtTime(890, now + 0.12);
    scGain.gain.setValueAtTime(0.14, now);
    scGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    screech.connect(scGain);
    scGain.connect(ctx.destination);
    screech.start(now);
    screech.stop(now + 0.23);
  }

  // 플레이어 사망 글리치 붕괴 SFX
  playPlayerDeath() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [420, 310, 195, 92, 48].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.11;
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(28, freq * 0.52), t + 0.22);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }

  stopBgm() {
    if (this.bgmTimerId !== null) {
      window.clearTimeout(this.bgmTimerId);
      this.bgmTimerId = null;
    }
    if (this.bgmMasterGain) {
      try {
        this.bgmMasterGain.disconnect();
      } catch {
        // 이미 연결 해제된 경우 무시
      }
      this.bgmMasterGain = null;
    }
    this.bgmDelayNode = null;
    this.isBgmPlaying = false;
  }
}

export const soundService = new ProceduralSoundService();
