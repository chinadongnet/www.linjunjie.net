/**
 * 纯 Web Audio API 典藏微声效合成器（默认关闭，用户主动开启后生效）
 * 零外部音频文件、零 HTML 媒体元素、完全符合严苛纯静态 CSP 与零版权风险原则。
 */

export type SoundKind = 'check' | 'favorite' | 'star' | 'nav' | 'vinyl' | 'theme';

let sharedCtx: AudioContext | null = null;
let soundEnabledFlag = false;

export function setSoundFxEnabled(enabled: boolean): void {
  soundEnabledFlag = enabled;
}

export function isSoundFxEnabled(): boolean {
  return soundEnabledFlag;
}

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

function playNote(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  peakGain: number,
  type: OscillatorType = 'sine'
): void {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** 播放轻柔的五声音阶钢琴泛音或黑胶触碰微声效 */
export function playSoundFx(kind: SoundKind, forcePlay = false): void {
  if (!soundEnabledFlag && !forcePlay) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    switch (kind) {
      case 'check':
        // 清脆温暖 C5 -> G5 打卡双音
        playNote(ctx, 523.25, 0, 0.16, 0.055, 'triangle');
        playNote(ctx, 783.99, 0.055, 0.24, 0.05, 'sine');
        break;
      case 'favorite':
        // 星标收藏：E5 -> A5 -> C#6 轻亮三音
        playNote(ctx, 659.25, 0, 0.14, 0.045, 'sine');
        playNote(ctx, 880.0, 0.05, 0.22, 0.05, 'triangle');
        break;
      case 'star':
        // 点亮星光：C 大调九和弦五声琶音（C5-D5-E5-G5-C6）
        playNote(ctx, 523.25, 0, 0.24, 0.045, 'sine');
        playNote(ctx, 587.33, 0.045, 0.24, 0.042, 'sine');
        playNote(ctx, 659.25, 0.09, 0.26, 0.045, 'triangle');
        playNote(ctx, 783.99, 0.135, 0.3, 0.048, 'sine');
        playNote(ctx, 1046.5, 0.19, 0.42, 0.05, 'sine');
        break;
      case 'vinyl':
        // 黑胶开启：温暖大五度低泛音（D4 + A4）
        playNote(ctx, 293.66, 0, 0.26, 0.042, 'triangle');
        playNote(ctx, 440.0, 0.035, 0.32, 0.038, 'sine');
        break;
      case 'theme':
        // 主题波纹切换：柔和上升滑音泛音
        playNote(ctx, 440.0, 0, 0.18, 0.038, 'sine');
        playNote(ctx, 659.25, 0.06, 0.24, 0.036, 'sine');
        break;
      case 'nav':
      default:
        // 地图点选 / 命令面板确认：极轻短键音
        playNote(ctx, 587.33, 0, 0.11, 0.032, 'sine');
        break;
    }
  } catch {
    // 忽略浏览器自动播放策略限制
  }
}
