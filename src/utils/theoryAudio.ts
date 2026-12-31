/**
 * 纯 Web Audio API 抽象乐理参考合成工具
 * 仅用于三类客观乐理教学演示：
 *   1. 单音参考音高（试听人声音域最低音 / 最高音的客观频率）
 *   2. 通用级数三和弦色彩（按等时拍序播放教科书通用级数柱式三和弦，不还原任何受版权保护歌曲的旋律与编配）
 *   3. 客观 BPM 节拍器脉冲（4/4 或 6/8 拍标准强弱拍点击）
 *
 * 零外部音频文件、零 HTML 媒体元素、零版权旋律，完全符合本站纯静态 CSP 与低风险合规原则。
 */

import type { TrackTheoryProfile } from '../types/archive';

let sharedCtx: AudioContext | null = null;
let activeTimeouts: number[] = [];
let activeMetronomeTimer: number | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctor();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

/** 标准十二平均律 MIDI 编号转频率 (A4 = 440 Hz) */
export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** 停止当前所有正在播放的乐理参考音 / 和声演示 / 节拍器 */
export function stopAllTheoryAudio(): void {
  for (const id of activeTimeouts) {
    window.clearTimeout(id);
  }
  activeTimeouts = [];
  if (activeMetronomeTimer !== null) {
    window.clearInterval(activeMetronomeTimer);
    activeMetronomeTimer = null;
  }
}

/** 播放单个纯净参考音高（用于人声音域低音/高音参考点） */
export function playPitchReference(midi: number): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const freq = midiToFreq(midi);
    const now = ctx.currentTime;
    const duration = 0.72;

    const oscMain = ctx.createOscillator();
    const oscOver = ctx.createOscillator();
    const gain = ctx.createGain();

    oscMain.type = 'triangle';
    oscMain.frequency.setValueAtTime(freq, now);

    oscOver.type = 'sine';
    oscOver.frequency.setValueAtTime(freq * 2, now);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.085, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    oscMain.connect(gain);
    oscOver.connect(overGain);
    overGain.connect(gain);
    gain.connect(ctx.destination);

    oscMain.start(now);
    oscOver.start(now);
    oscMain.stop(now + duration + 0.03);
    oscOver.stop(now + duration + 0.03);
  } catch {
    // 忽略浏览器自动播放策略异常
  }
}

const ROOT_BASE_MIDI: Record<TrackTheoryProfile['keyRoot'], number> = {
  C: 48, // C3
  Db: 49, // Db3 (C#3)
  D: 50, // D3
  Eb: 51, // Eb3
  E: 52, // E3
  F: 53, // F3
  'F#': 54, // F#3
  G: 55, // G3
  Ab: 56, // Ab3
  A: 57, // A3
  Bb: 58, // Bb3
  B: 59 // B3
};

/** 将通用罗马数字级数映射为相对根音的半音偏移 + 三和弦性质（纯乐理级数构造） */
function degreeToTriadOffsets(degree: string): number[] {
  switch (degree) {
    case 'I':
      return [0, 4, 7];
    case 'ii':
      return [2, 5, 9];
    case 'iii':
      return [4, 7, 11];
    case 'IV':
      return [5, 9, 12];
    case 'V':
      return [7, 11, 14];
    case 'vi':
      return [9, 12, 16];
    case 'i':
      return [0, 3, 7];
    case '♭III':
      return [3, 7, 10];
    case '♭VI':
      return [8, 12, 15];
    case '♭VII':
      return [10, 14, 17];
    default:
      return [0, 4, 7];
  }
}

function playBlockTriad(ctx: AudioContext, midiNotes: number[], durationSec: number): void {
  const now = ctx.currentTime;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(0.06, now + 0.03);
  master.gain.exponentialRampToValueAtTime(0.035, now + durationSec * 0.55);
  master.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
  master.connect(ctx.destination);

  for (const m of midiNotes) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(midiToFreq(m), now);
    osc.connect(master);
    osc.start(now);
    osc.stop(now + durationSec + 0.03);
  }
}

/**
 * 试听通用级数柱式三和弦色彩（等时距教科书演示，绝不演奏原曲旋律或节奏型）
 */
export function playGenericChordFormula(
  keyRoot: TrackTheoryProfile['keyRoot'],
  degrees: string[],
  isMinorRoot: boolean,
  onStep: (index: number | null) => void
): void {
  stopAllTheoryAudio();
  const ctx = getAudioContext();
  if (!ctx) {
    onStep(null);
    return;
  }

  // 若歌曲为大调/小调五声融合（如 Bb 大调 / G 羽调式）且级数为小调 i 起始，则以关系小调根音演示
  let baseMidi = ROOT_BASE_MIDI[keyRoot];
  if (isMinorRoot && degrees[0] === 'i' && keyRoot === 'Bb') {
    baseMidi = 55; // G3 (Gm)
  }

  const stepMs = 680;
  degrees.forEach((deg, idx) => {
    const timer = window.setTimeout(() => {
      onStep(idx);
      const offsets = degreeToTriadOffsets(deg);
      const chordBassMidi = baseMidi + offsets[0];
      // 统一将和弦置于温暖中音区（C4 附近）方便听辨和声色彩，低音与当前级数根音一致
      const triadMidis = offsets.map((off) => baseMidi + 12 + off);
      playBlockTriad(ctx, [chordBassMidi, ...triadMidis], stepMs / 1000 - 0.04);
    }, idx * stepMs);
    activeTimeouts.push(timer);
  });

  const endTimer = window.setTimeout(() => {
    onStep(null);
  }, degrees.length * stepMs + 80);
  activeTimeouts.push(endTimer);
}

/** 启动客观 BPM 节拍器（点击强弱拍脉冲） */
export function startObjectiveMetronome(
  bpm: number,
  timeSignature: '4/4' | '6/8',
  onBeat: (beatIndex: number) => void
): void {
  stopAllTheoryAudio();
  const ctx = getAudioContext();
  const beatsPerBar = timeSignature === '6/8' ? 6 : 4;
  // 6/8 拍以八分音符为一小拍，每大拍（附点四分音符）均分为 3 个八分音符
  const intervalMs =
    timeSignature === '6/8' ? Math.round(60000 / bpm / 3) : Math.round(60000 / bpm);

  let beat = 0;

  const tick = () => {
    const currentBeat = beat % beatsPerBar;
    onBeat(currentBeat);
    if (ctx) {
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const isAccent = currentBeat === 0 || (timeSignature === '6/8' && currentBeat === 3);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(currentBeat === 0 ? 1120 : isAccent ? 860 : 680, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(currentBeat === 0 ? 0.08 : 0.045, now + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.07);
      } catch {
        // 忽略音频限制
      }
    }
    beat += 1;
  };

  tick();
  activeMetronomeTimer = window.setInterval(tick, intervalMs);
}
