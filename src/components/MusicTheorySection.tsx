import {
  Activity,
  ExternalLink,
  Music2,
  Play,
  ShieldCheck,
  Sliders,
  Square,
  Volume2
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { STUDIO_ALBUMS } from '../data/discography';
import { HARMONY_FORMULA_LABELS, TRACK_THEORY_PROFILES } from '../data/musicTheory';
import { ERA_LABELS, SITE_META } from '../data/profile';
import { STANDALONE_SINGLES } from '../data/singles';
import type { EraId, HarmonyFormulaId, TheoryMode, TrackTheoryProfile } from '../types/archive';
import { buildLicensedSearchLinks } from '../utils/platformLinks';
import { normalizeForSearch } from '../utils/textNormalize';
import {
  playGenericChordFormula,
  playPitchReference,
  startObjectiveMetronome,
  stopAllTheoryAudio
} from '../utils/theoryAudio';

interface MusicTheorySectionProps {
  initialFocusId?: string;
  initialQuery?: string;
  t: (text: string) => string;
}

interface EnrichedTheoryEntry {
  profile: TrackTheoryProfile;
  title: string;
  englishTitle?: string;
  sourceDisplay: string;
  year: number;
  era: EraId;
  accentHue: string;
  featuring?: string;
  isStandalone: boolean;
  semitoneSpan: number;
}

const MODE_LABELS: Record<TheoryMode, string> = {
  major: '大调体系',
  minor: '小调体系',
  'pentatonic-fusion': '五声调式融合'
};

const PITCH_RULER_MIN = 48; // C3
const PITCH_RULER_MAX = 77; // F5
const PITCH_RULER_TICKS = [
  { midi: 48, label: 'C3' },
  { midi: 55, label: 'G3' },
  { midi: 60, label: 'C4 (中央C)' },
  { midi: 67, label: 'G4' },
  { midi: 72, label: 'C5 (High C)' },
  { midi: 76, label: 'E5' }
];

const SINGLE_ERA_HUE: Record<EraId, string> = {
  'pre-debut': '#6C584C',
  'ocean-butterflies': '#2E6B5E',
  warner: '#3B5978',
  independent: '#9C6615'
};

function buildEnrichedEntries(): EnrichedTheoryEntry[] {
  const trackMap = new Map<
    string,
    {
      title: string;
      englishTitle?: string;
      sourceDisplay: string;
      year: number;
      era: EraId;
      accentHue: string;
      featuring?: string;
      isStandalone: boolean;
    }
  >();

  for (const album of STUDIO_ALBUMS) {
    for (const tr of album.tracks) {
      trackMap.set(tr.id, {
        title: tr.title,
        englishTitle: tr.englishTitle,
        sourceDisplay: `《${album.title}》`,
        year: album.year,
        era: album.era,
        accentHue: album.accentHue,
        featuring: tr.featuring,
        isStandalone: false
      });
    }
  }

  for (const sg of STANDALONE_SINGLES) {
    if (trackMap.has(sg.id)) continue;
    trackMap.set(sg.id, {
      title: sg.title,
      sourceDisplay: sg.albumNote === '非专辑单曲' ? '非专辑单曲' : sg.albumNote,
      year: sg.year,
      era: sg.era,
      accentHue: SINGLE_ERA_HUE[sg.era],
      featuring: sg.featuring,
      isStandalone: true
    });
  }

  return TRACK_THEORY_PROFILES.map((profile) => {
    const meta = trackMap.get(profile.trackId);
    return {
      profile,
      title: meta?.title ?? profile.trackId,
      englishTitle: meta?.englishTitle,
      sourceDisplay: meta?.sourceDisplay ?? '',
      year: meta?.year ?? 2004,
      era: meta?.era ?? 'warner',
      accentHue: meta?.accentHue ?? 'var(--accent)',
      featuring: meta?.featuring,
      isStandalone: meta?.isStandalone ?? false,
      semitoneSpan: profile.vocalRange.highMidi - profile.vocalRange.lowMidi
    };
  });
}

function formatOctaveSpan(semitones: number): string {
  const octaves = (semitones / 12).toFixed(1);
  return `${semitones} 半音 · ${octaves} 八度`;
}

export function MusicTheorySection({
  initialFocusId,
  initialQuery = '',
  t
}: MusicTheorySectionProps) {
  const allEntries = useMemo(() => buildEnrichedEntries(), []);
  const [query, setQuery] = useState(initialQuery);
  const [eraFilter, setEraFilter] = useState<'all' | EraId>('all');
  const [modeFilter, setModeFilter] = useState<'all' | TheoryMode>('all');
  const [tempoFilter, setTempoFilter] = useState<'all' | 'slow' | 'mid' | 'upbeat'>('all');
  const [formulaFilter, setFormulaFilter] = useState<'all' | HarmonyFormulaId>('all');
  const [sortBy, setSortBy] = useState<'year-desc' | 'year-asc' | 'high-desc' | 'bpm-asc'>('year-desc');
  const [showAllChartRows, setShowAllChartRows] = useState(false);
  const [focusedTrackId, setFocusedTrackId] = useState<string | null>(initialFocusId ?? null);

  // Web Audio 抽象乐理演示状态（同一时间只运行一个音频演示）
  const [playingChordTrackId, setPlayingChordTrackId] = useState<string | null>(null);
  const [activeChordStep, setActiveChordStep] = useState<number | null>(null);
  const [metronomeTrackId, setMetronomeTrackId] = useState<string | null>(null);
  const [activeBeat, setActiveBeat] = useState<number>(-1);
  const [activePitchFlash, setActivePitchFlash] = useState<string | null>(null);

  useEffect(() => {
    if (initialFocusId) {
      setFocusedTrackId(initialFocusId);
      const timer = window.setTimeout(() => {
        const el = document.getElementById(`theory-card-${initialFocusId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 120);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [initialFocusId]);

  useEffect(() => {
    return () => {
      stopAllTheoryAudio();
    };
  }, []);

  const stopAudioState = () => {
    stopAllTheoryAudio();
    setPlayingChordTrackId(null);
    setActiveChordStep(null);
    setMetronomeTrackId(null);
    setActiveBeat(-1);
  };

  const handleToggleChordDemo = (entry: EnrichedTheoryEntry) => {
    if (playingChordTrackId === entry.profile.trackId) {
      stopAudioState();
      return;
    }
    stopAudioState();
    setPlayingChordTrackId(entry.profile.trackId);
    playGenericChordFormula(
      entry.profile.keyRoot,
      entry.profile.harmonyFormula.degrees,
      entry.profile.mode !== 'major',
      (stepIdx) => {
        if (stepIdx === null) {
          setPlayingChordTrackId(null);
          setActiveChordStep(null);
        } else {
          setActiveChordStep(stepIdx);
        }
      }
    );
  };

  const handleToggleMetronome = (entry: EnrichedTheoryEntry) => {
    if (metronomeTrackId === entry.profile.trackId) {
      stopAudioState();
      return;
    }
    stopAudioState();
    setMetronomeTrackId(entry.profile.trackId);
    startObjectiveMetronome(entry.profile.bpm, entry.profile.timeSignature, (beat) => {
      setActiveBeat(beat);
    });
  };

  const handlePlayPitch = (trackId: string, which: 'low' | 'high', midi: number) => {
    playPitchReference(midi);
    const key = `${trackId}:${which}`;
    setActivePitchFlash(key);
    window.setTimeout(() => {
      setActivePitchFlash((prev) => (prev === key ? null : prev));
    }, 650);
  };

  const handleJumpToCard = (trackId: string) => {
    setEraFilter('all');
    setModeFilter('all');
    setTempoFilter('all');
    setFormulaFilter('all');
    setQuery('');
    setFocusedTrackId(trackId);
    window.setTimeout(() => {
      const el = document.getElementById(`theory-card-${trackId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const formulaStats = useMemo(() => {
    const counts = new Map<HarmonyFormulaId, number>();
    for (const e of allEntries) {
      const id = e.profile.harmonyFormula.id;
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([id, count]) => ({
        id,
        count,
        ...HARMONY_FORMULA_LABELS[id]
      }))
      .sort((a, b) => b.count - a.count);
  }, [allEntries]);

  const vocalChartRows = useMemo(() => {
    const sorted = [...allEntries].sort(
      (a, b) =>
        b.profile.vocalRange.highMidi - a.profile.vocalRange.highMidi ||
        b.semitoneSpan - a.semitoneSpan
    );
    if (showAllChartRows) return sorted;
    const top16 = sorted.slice(0, 16);
    if (focusedTrackId && !top16.some((e) => e.profile.trackId === focusedTrackId)) {
      const focused = sorted.find((e) => e.profile.trackId === focusedTrackId);
      if (focused) return [...top16.slice(0, 15), focused];
    }
    return top16;
  }, [allEntries, showAllChartRows, focusedTrackId]);

  const filtered = useMemo(() => {
    const q = normalizeForSearch(query);
    const items = allEntries.filter((e) => {
      if (eraFilter !== 'all' && e.era !== eraFilter) return false;
      if (modeFilter !== 'all' && e.profile.mode !== modeFilter) return false;
      if (tempoFilter === 'slow' && e.profile.bpm >= 75) return false;
      if (tempoFilter === 'mid' && (e.profile.bpm < 75 || e.profile.bpm > 90)) return false;
      if (tempoFilter === 'upbeat' && e.profile.bpm <= 90) return false;
      if (formulaFilter !== 'all' && e.profile.harmonyFormula.id !== formulaFilter) return false;

      if (!q) return true;
      const hay = normalizeForSearch(
        `${e.title} ${e.englishTitle ?? ''} ${e.sourceDisplay} ${e.year} ${e.profile.keyLabel} ${e.profile.bpm} ${e.profile.timeSignature} ${e.profile.vocalRange.low} ${e.profile.vocalRange.high} ${e.profile.instrumentation.join(' ')} ${e.profile.harmonyFormula.name} ${e.profile.harmonyFormula.roman} ${e.profile.styleTags.join(' ')} ${e.profile.theoryNote}`
      );
      return hay.includes(q);
    });

    return [...items].sort((a, b) => {
      if (sortBy === 'year-desc') return b.year - a.year;
      if (sortBy === 'year-asc') return a.year - b.year;
      if (sortBy === 'high-desc') {
        return (
          b.profile.vocalRange.highMidi - a.profile.vocalRange.highMidi ||
          b.semitoneSpan - a.semitoneSpan
        );
      }
      return a.profile.bpm - b.profile.bpm;
    });
  }, [allEntries, query, eraFilter, modeFilter, tempoFilter, formulaFilter, sortBy]);

  const minBpm = Math.min(...allEntries.map((e) => e.profile.bpm));
  const maxBpm = Math.max(...allEntries.map((e) => e.profile.bpm));
  const highCCount = allEntries.filter((e) => e.profile.vocalRange.highMidi >= 72).length;
  const standaloneCount = allEntries.filter((e) => e.isStandalone).length;
  const maxFormulaCount = Math.max(...formulaStats.map((f) => f.count), 1);

  return (
    <div>
      <header className="section-header">
        <div>
          <h1 className="section-title font-serif">{t('客观乐理元数据图谱')}</h1>
          <p className="section-desc">
            {t(
              `收录 ${allEntries.length} 首林俊杰跨时代代表作（2003—2023，完整覆盖全部 15 张录音室专辑及 ${standaloneCount} 首标志性非专辑单曲）的客观乐理参数：参考原调、速度（BPM）、拍号、人声音域跨度、乐器编制与通用和声进行公式。纯事实元数据与抽象乐理参考，不含任何受版权保护的歌曲曲谱、MIDI 旋律复原或歌词。`
            )}
          </p>
        </div>
        <span className="tag tag-ok">
          <ShieldCheck size={14} />
          {t('客观乐理事实 · 零曲谱 / 零 MIDI / 零歌词')}
        </span>
      </header>

      <section className="notice-banner" style={{ marginBottom: '1.25rem' }}>
        <Music2 size={18} style={{ flexShrink: 0, color: 'var(--accent)', marginTop: '0.12rem' }} />
        <div style={{ fontSize: '0.84rem' }}>
          <strong>{t('合规边界说明：')}</strong>
          {t(
            '调性、速度、拍号、音域上下限、常见配器与教科书级数公式（如 I–V–vi–iii–IV–I–IV–V）均属客观事实与通用音乐理论，不受著作权保护。页面内置的 Web Audio 试听仅合成纯净单音参考音高、等时通用柱式三和弦与标准节拍器，不还原任何受保护歌曲的旋律线条或编曲。'
          )}
        </div>
      </section>

      {/* 核心乐理指标条 */}
      <section className="metrics-grid" aria-label={t('乐理样本核心统计')}>
        <div className="metric-card">
          <div className="metric-value font-mono">{allEntries.length}</div>
          <div className="metric-label">{t('首代表作乐理样本')}</div>
          <div className="metric-sub">
            {t(`覆盖全部 15 张录音室专辑 + ${standaloneCount} 首代表单曲`)}
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-value font-mono">
            {minBpm}–{maxBpm}
          </div>
          <div className="metric-label">{t('BPM 速度跨度区间')}</div>
          <div className="metric-sub">{t('涵括 4/4 常规拍与 6/8 复合拍')}</div>
        </div>
        <div className="metric-card">
          <div className="metric-value font-mono">C3 – E5</div>
          <div className="metric-label">{t('样本人声音域包络')}</div>
          <div className="metric-sub">{t(`其中 ${highCCount} 首高音触及 High C (C5) 及以上`)}</div>
        </div>
        <div className="metric-card">
          <div className="metric-value font-mono">{formulaStats.length}</div>
          <div className="metric-label">{t('类通用和声进行公式')}</div>
          <div className="metric-sub">{t('卡农 / 4536251 / 1564 / 小调下行等')}</div>
        </div>
      </section>

      {/* 双栏可视化图谱：人声音域标尺 + 通用和声公式分布 */}
      <div className="grid-2" style={{ marginBottom: '1.45rem' }}>
        <section className="panel" aria-label={t('代表作人声音域跨度对比图')}>
          <div className="theory-panel-head">
            <h2 className="panel-title font-serif" style={{ margin: 0 }}>
              <Activity size={18} style={{ color: 'var(--accent)' }} />
              {t('人声音域跨度标尺（点击曲目定位卡片）')}
            </h2>
            <div className="theory-legend">
              <span className="theory-legend-item">
                <i className="theory-dot is-accent" />
                {t('触及 High C (≥C5)')}
              </span>
              <span className="theory-legend-item">
                <i className="theory-dot is-gold" />
                {t('常规中高音 (<C5)')}
              </span>
              <button
                type="button"
                className={`theory-mini-action${showAllChartRows ? ' active' : ''}`}
                onClick={() => setShowAllChartRows((prev) => !prev)}
              >
                {showAllChartRows
                  ? t('收起至高音 Top 16')
                  : t(`展开全部 ${allEntries.length} 首`)}
              </button>
            </div>
          </div>
          <p style={{ margin: '0.25rem 0 0.75rem', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            {t(
              showAllChartRows
                ? `按科学音高记法（C4 为中央 C，C5 为男声 High C）完整展示全部 ${allEntries.length} 首样本的参考音域区间。`
                : `默认按最高音展示前 16 首（C4 为中央 C，C5 为男声 High C），点击右上角可展开全部 ${allEntries.length} 首对照。`
            )}
          </p>

          <div
            style={
              showAllChartRows
                ? { maxHeight: '420px', overflowY: 'auto', paddingRight: '0.2rem' }
                : undefined
            }
          >
            <svg
              viewBox={`0 0 540 ${38 + vocalChartRows.length * 22}`}
              className="svg-chart"
              role="img"
              aria-label={t('林俊杰代表作人声音域跨度对比条形图')}
            >
            {/* 垂直参考音高网格线 */}
            {PITCH_RULER_TICKS.map((tick) => {
              const x =
                118 +
                ((tick.midi - PITCH_RULER_MIN) / (PITCH_RULER_MAX - PITCH_RULER_MIN)) * 316;
              const isHighC = tick.midi === 72;
              const isMiddleC = tick.midi === 60;
              return (
                <g key={tick.midi}>
                  <line
                    x1={x}
                    y1="20"
                    x2={x}
                    y2={28 + vocalChartRows.length * 22}
                    stroke={isHighC ? 'var(--accent)' : 'var(--border-strong)'}
                    strokeWidth={isHighC || isMiddleC ? 1.1 : 0.7}
                    strokeDasharray={isHighC ? '3 2' : '2 3'}
                    opacity={isHighC ? 0.75 : 0.55}
                  />
                  <text
                    x={x}
                    y="13"
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight={isHighC || isMiddleC ? 700 : 500}
                    fill={isHighC ? 'var(--accent)' : 'var(--ink-muted)'}
                    className="font-mono"
                  >
                    {tick.label}
                  </text>
                </g>
              );
            })}

            {vocalChartRows.map((entry, idx) => {
              const y = 26 + idx * 22;
              const xStart =
                118 +
                ((entry.profile.vocalRange.lowMidi - PITCH_RULER_MIN) /
                  (PITCH_RULER_MAX - PITCH_RULER_MIN)) *
                  316;
              const xEnd =
                118 +
                ((entry.profile.vocalRange.highMidi - PITCH_RULER_MIN) /
                  (PITCH_RULER_MAX - PITCH_RULER_MIN)) *
                  316;
              const isHighC = entry.profile.vocalRange.highMidi >= 72;
              const isSelected = focusedTrackId === entry.profile.trackId;

              return (
                <g
                  key={entry.profile.trackId}
                  className="theory-chart-row"
                  onClick={() => handleJumpToCard(entry.profile.trackId)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x="0"
                    y={y - 2}
                    width="540"
                    height="20"
                    rx="4"
                    fill={isSelected ? 'var(--accent-soft)' : 'transparent'}
                  />
                  <text
                    x="110"
                    y={y + 11.5}
                    textAnchor="end"
                    fontSize="11"
                    fontWeight={isSelected ? 700 : 500}
                    fill={isSelected ? 'var(--accent)' : 'var(--ink-secondary)'}
                  >
                    {t(entry.title)}
                  </text>
                  <rect
                    x="118"
                    y={y + 4}
                    width="316"
                    height="8"
                    rx="4"
                    fill="var(--bg-subtle)"
                    opacity="0.7"
                  />
                  <rect
                    x={xStart}
                    y={y + 3}
                    width={Math.max(10, xEnd - xStart)}
                    height="10"
                    rx="5"
                    fill={isHighC ? 'var(--accent)' : 'var(--gold)'}
                    opacity={isSelected ? 1 : 0.82}
                  />
                  <circle cx={xStart} cy={y + 8} r="2.3" fill="var(--bg-elevated)" />
                  <circle cx={xEnd} cy={y + 8} r="2.3" fill="var(--bg-elevated)" />
                  <text
                    x="442"
                    y={y + 11.5}
                    fontSize="10"
                    fill="var(--ink-muted)"
                    className="font-mono"
                  >
                    {entry.profile.vocalRange.low}–{entry.profile.vocalRange.high}
                  </text>
                </g>
              );
            })}
          </svg>
          </div>
        </section>

        <section className="panel" aria-label={t('通用和声进行公式与调式统计')}>
          <h2 className="panel-title font-serif">
            <Sliders size={18} style={{ color: 'var(--accent)' }} />
            {t('通用和声公式分布（点击快速筛选）')}
          </h2>
          <p style={{ margin: '0 0 0.85rem', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            {t(
              '流行音乐普遍共享少量经典功能级数骨架；点击任意一行可即时筛选下方对应乐理卡片。'
            )}
          </p>

          <div className="theory-formula-bars">
            {formulaStats.map((item) => {
              const pct = Math.round((item.count / maxFormulaCount) * 100);
              const isActive = formulaFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`theory-formula-bar-btn${isActive ? ' active' : ''}`}
                  onClick={() =>
                    setFormulaFilter((prev) => (prev === item.id ? 'all' : item.id))
                  }
                >
                  <div className="theory-formula-bar-top">
                    <span className="theory-formula-bar-name">{t(item.short)}</span>
                    <span className="font-mono theory-formula-bar-roman">{item.roman}</span>
                    <span className="font-mono theory-formula-bar-count">
                      {item.count} {t('首')}
                    </span>
                  </div>
                  <div className="progress-bar-track" style={{ height: '6px' }}>
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: isActive ? 'var(--accent)' : 'var(--gold)'
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="theory-mini-summary">
            <div>
              <div className="theory-mini-label">{t('调式分类')}</div>
              <div className="theory-mini-pills">
                {(['major', 'minor', 'pentatonic-fusion'] as const).map((m) => {
                  const cnt = allEntries.filter((e) => e.profile.mode === m).length;
                  return (
                    <button
                      key={m}
                      type="button"
                      className={`pill${modeFilter === m ? ' active' : ''}`}
                      onClick={() => setModeFilter((prev) => (prev === m ? 'all' : m))}
                    >
                      {t(MODE_LABELS[m])} ({cnt})
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="theory-mini-label">{t('拍号构成')}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                <span className="tag font-mono">
                  4/4 {t('拍')} ·{' '}
                  {allEntries.filter((e) => e.profile.timeSignature === '4/4').length} {t('首')}
                </span>
                <span className="tag tag-gold font-mono">
                  6/8 {t('复合拍')} ·{' '}
                  {allEntries.filter((e) => e.profile.timeSignature === '6/8').length} {t('首')}
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 多维检索与筛选工具栏 */}
      <div className="toolbar">
        <input
          type="search"
          className="input-box"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('输入曲名、原调（如 D 大调）、乐器（如钢琴/古筝/弦乐）或和声级数…')}
        />
        <select
          className="select-box"
          value={eraFilter}
          onChange={(e) => setEraFilter(e.target.value as typeof eraFilter)}
          aria-label={t('按音乐时期筛选')}
        >
          <option value="all">{t('全部时期')}</option>
          <option value="ocean-butterflies">{t(ERA_LABELS['ocean-butterflies'].label)}</option>
          <option value="warner">{t(ERA_LABELS.warner.label)}</option>
          <option value="independent">{t(ERA_LABELS.independent.label)}</option>
        </select>
        <select
          className="select-box"
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value as typeof modeFilter)}
          aria-label={t('按调式筛选')}
        >
          <option value="all">{t('全部调式')}</option>
          <option value="major">{t('大调体系')}</option>
          <option value="minor">{t('小调体系')}</option>
          <option value="pentatonic-fusion">{t('五声调式融合')}</option>
        </select>
        <select
          className="select-box"
          value={tempoFilter}
          onChange={(e) => setTempoFilter(e.target.value as typeof tempoFilter)}
          aria-label={t('按速度区间筛选')}
        >
          <option value="all">{t('全部速度区间')}</option>
          <option value="slow">{t('慢板抒情 (< 75 BPM)')}</option>
          <option value="mid">{t('中慢 / 中板 (75–90 BPM)')}</option>
          <option value="upbeat">{t('中快板律动 (> 90 BPM)')}</option>
        </select>
        <select
          className="select-box"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          aria-label={t('乐理卡片排序')}
        >
          <option value="year-desc">{t('按发行年份从新到旧')}</option>
          <option value="year-asc">{t('按发行年份从旧到新')}</option>
          <option value="high-desc">{t('按人声最高音从高到低')}</option>
          <option value="bpm-asc">{t('按速度 BPM 从慢到快')}</option>
        </select>

        <div className="pill-bar" style={{ width: '100%' }}>
          <button
            type="button"
            className={`pill${formulaFilter === 'all' ? ' active' : ''}`}
            onClick={() => setFormulaFilter('all')}
          >
            {t(`全部和声公式 (${allEntries.length})`)}
          </button>
          {formulaStats.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`pill${formulaFilter === item.id ? ' active' : ''}`}
              onClick={() => setFormulaFilter(item.id)}
            >
              {t(item.short)} ({item.count})
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.5rem',
          marginBottom: '0.85rem',
          fontSize: '0.82rem',
          color: 'var(--ink-muted)'
        }}
      >
        <span>
          {t(`当前匹配 ${filtered.length} 首代表作乐理标本（共收录 ${allEntries.length} 首）`)}
        </span>
        {(playingChordTrackId || metronomeTrackId) && (
          <button type="button" className="btn btn-sm" onClick={stopAudioState}>
            <Square size={12} />
            {t('停止当前抽象乐理试听')}
          </button>
        )}
      </div>

      {/* 乐理标本卡片网格 */}
      <div className="theory-grid">
        {filtered.map((entry) => {
          const { profile } = entry;
          const isFocused = focusedTrackId === profile.trackId;
          const isPlayingChords = playingChordTrackId === profile.trackId;
          const isMetronomeOn = metronomeTrackId === profile.trackId;
          const beatsCount = profile.timeSignature === '6/8' ? 6 : 4;
          const lowPct =
            ((profile.vocalRange.lowMidi - PITCH_RULER_MIN) /
              (PITCH_RULER_MAX - PITCH_RULER_MIN)) *
            100;
          const spanPct =
            ((profile.vocalRange.highMidi - profile.vocalRange.lowMidi) /
              (PITCH_RULER_MAX - PITCH_RULER_MIN)) *
            100;
          const links = buildLicensedSearchLinks(entry.title).slice(0, 4);

          return (
            <article
              key={profile.trackId}
              id={`theory-card-${profile.trackId}`}
              className={`theory-card${isFocused ? ' is-focused' : ''}`}
            >
              <div className="theory-card-head">
                <div
                  className="album-stripe"
                  style={{ backgroundColor: entry.accentHue }}
                />
                <div style={{ paddingLeft: '0.35rem', minWidth: 0 }}>
                  <div className="font-mono theory-card-meta">
                    {t(entry.sourceDisplay)} · {entry.year} · {t(MODE_LABELS[profile.mode])}
                  </div>
                  <h3 className="theory-card-title font-serif">
                    《{t(entry.title)}》
                    {entry.featuring && (
                      <span className="theory-card-feat"> feat. {t(entry.featuring)}</span>
                    )}
                  </h3>
                  {entry.englishTitle && entry.englishTitle !== entry.title && (
                    <div className="theory-card-en">{entry.englishTitle}</div>
                  )}
                </div>
                <div className="theory-key-badge font-mono">
                  <span className="theory-key-main">{profile.keyLabel.split(' / ')[0]}</span>
                  <span className="theory-key-sub">
                    {profile.bpm} BPM · {profile.timeSignature}
                  </span>
                </div>
              </div>

              <div className="theory-card-body">
                {/* 核心四格参数 */}
                <div className="theory-spec-grid">
                  <div className="theory-spec-cell">
                    <div className="theory-spec-label">{t('参考调性')}</div>
                    <div className="theory-spec-val">{t(profile.keyLabel)}</div>
                  </div>

                  <div className="theory-spec-cell">
                    <div className="theory-spec-label">{t('速度与拍号')}</div>
                    <div className="theory-spec-val font-mono">
                      {profile.bpm} BPM · {profile.timeSignature}
                    </div>
                    <div className="theory-metro-row">
                      <button
                        type="button"
                        className={`theory-mini-action${isMetronomeOn ? ' active' : ''}`}
                        onClick={() => handleToggleMetronome(entry)}
                        title={t(`以 ${profile.bpm} BPM（${profile.timeSignature} 拍）启动客观节拍器脉冲`)}
                      >
                        {isMetronomeOn ? <Square size={10} /> : <Play size={10} />}
                        <span>{isMetronomeOn ? t('停止节拍') : t('节拍器')}</span>
                      </button>
                      <span className="theory-beat-dots" aria-hidden="true">
                        {Array.from({ length: beatsCount }).map((_, bIdx) => (
                          <i
                            key={bIdx}
                            className={`theory-beat-dot${
                              bIdx === 0 ? ' is-downbeat' : ''
                            }${isMetronomeOn && activeBeat === bIdx ? ' is-lit' : ''}`}
                          />
                        ))}
                      </span>
                    </div>
                  </div>

                  <div className="theory-spec-cell theory-spec-span2">
                    <div className="theory-range-top">
                      <div>
                        <span className="theory-spec-label">{t('人声音域（参考录音室版）')}</span>
                        <span className="font-mono theory-range-span-text">
                          {' '}
                          · {t(formatOctaveSpan(entry.semitoneSpan))}
                        </span>
                      </div>
                      <div className="theory-pitch-btns">
                        <button
                          type="button"
                          className={`theory-mini-action font-mono${
                            activePitchFlash === `${profile.trackId}:low` ? ' active' : ''
                          }`}
                          onClick={() =>
                            handlePlayPitch(profile.trackId, 'low', profile.vocalRange.lowMidi)
                          }
                          title={t(`试听最低参考单音 ${profile.vocalRange.low}`)}
                        >
                          <Volume2 size={10} /> {profile.vocalRange.low}
                        </button>
                        <button
                          type="button"
                          className={`theory-mini-action font-mono${
                            activePitchFlash === `${profile.trackId}:high` ? ' active' : ''
                          }`}
                          onClick={() =>
                            handlePlayPitch(profile.trackId, 'high', profile.vocalRange.highMidi)
                          }
                          title={t(`试听最高参考单音 ${profile.vocalRange.high}`)}
                        >
                          <Volume2 size={10} /> {profile.vocalRange.high}
                        </button>
                      </div>
                    </div>
                    <div className="theory-mini-ruler" aria-hidden="true">
                      <span className="theory-ruler-mark" style={{ left: '41.4%' }} title="C4" />
                      <span
                        className="theory-ruler-mark is-highc"
                        style={{ left: '82.8%' }}
                        title="C5 (High C)"
                      />
                      <span
                        className={`theory-ruler-bar${
                          profile.vocalRange.highMidi >= 72 ? ' is-high' : ''
                        }`}
                        style={{
                          left: `${Math.max(0, lowPct)}%`,
                          width: `${Math.min(100 - Math.max(0, lowPct), spanPct)}%`
                        }}
                      />
                    </div>
                    <div className="theory-range-note">{t(profile.vocalRange.note)}</div>
                  </div>
                </div>

                {/* 通用和声进行公式 */}
                <div className="theory-harmony-box">
                  <div className="theory-harmony-head">
                    <div>
                      <div className="theory-spec-label">{t('通用和声进行公式')}</div>
                      <div className="theory-harmony-name">
                        {t(profile.harmonyFormula.name)}
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`theory-mini-action${isPlayingChords ? ' active' : ''}`}
                      onClick={() => handleToggleChordDemo(entry)}
                      title={t('等时播放该调性下的通用级数柱式三和弦色彩（不含原曲旋律）')}
                    >
                      {isPlayingChords ? <Square size={10} /> : <Play size={10} />}
                      <span>{isPlayingChords ? t('停止演示') : t('试听级数色彩')}</span>
                    </button>
                  </div>

                  <div className="theory-chord-chain" role="list" aria-label={t('通用和声级数序列')}>
                    {profile.harmonyFormula.degrees.map((deg, idx) => {
                      const chordName = profile.harmonyFormula.chordsInKey[idx] ?? '';
                      const isLit = isPlayingChords && activeChordStep === idx;
                      return (
                        <div key={`${deg}-${idx}`} className="theory-chord-node" role="listitem">
                          <div className={`theory-chord-chip${isLit ? ' is-lit' : ''}`}>
                            <span className="theory-chord-roman font-mono">{deg}</span>
                            <span className="theory-chord-letter font-mono">{chordName}</span>
                          </div>
                          {idx < profile.harmonyFormula.degrees.length - 1 && (
                            <span className="theory-chord-arrow" aria-hidden="true">
                              →
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="theory-harmony-desc">
                    {t(profile.harmonyFormula.description)}
                  </div>
                  <div className="theory-modulation-line">
                    <strong>{t('转调 / 调性特征：')}</strong>
                    {t(profile.modulationNote)}
                  </div>
                </div>

                {/* 乐器编制与风格标签 */}
                <div>
                  <div className="theory-spec-label" style={{ marginBottom: '0.35rem' }}>
                    {t('乐器编制')}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.32rem' }}>
                    {profile.instrumentation.map((inst) => (
                      <span key={inst} className="tag">
                        {t(inst)}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="theory-note-line">{t(profile.theoryNote)}</p>

                <div className="theory-card-footer">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                    {profile.styleTags.map((st) => (
                      <span key={st} className="tag tag-gold">
                        {t(st)}
                      </span>
                    ))}
                  </div>
                  <div className="link-strip">
                    {links.map((lk) => (
                      <a
                        key={lk.platform}
                        href={lk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="platform-chip"
                      >
                        {t(lk.shortLabel)}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* 开源勘误说明 */}
      <section className="panel" style={{ marginTop: '1.5rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.8rem'
          }}
        >
          <div style={{ maxWidth: '72ch' }}>
            <strong className="font-serif" style={{ fontSize: '0.98rem' }}>
              {t('关于乐理元数据统计口径与开源共创')}
            </strong>
            <p style={{ margin: '0.3rem 0 0', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
              {t(
                '不同流媒体版本、现场演唱会降调编排以及慢板歌曲的常规拍/双倍拍统计可能存在细微差异。本站仅收录首发录音室版客观参考值，绝不收录曲谱文件或 MIDI 旋律。如发现某曲调性、音域或配器有更精准的公开资料，欢迎通过 GitHub 提交勘误或补充更多曲目。'
              )}
            </p>
          </div>
          <a
            href={SITE_META.githubCorrectionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm"
          >
            {t('提交乐理勘误 / 补充曲目')}
            <ExternalLink size={12} />
          </a>
        </div>
      </section>
    </div>
  );
}
