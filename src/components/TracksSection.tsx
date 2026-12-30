import { Check, Music2, ShieldCheck, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { STUDIO_ALBUMS } from '../data/discography';
import { THEORY_BY_TRACK_ID, TRACK_THEORY_PROFILES } from '../data/musicTheory';
import { DREAM_VOICE_SONGS, STANDALONE_SINGLES } from '../data/singles';
import type { EraId } from '../types/archive';
import { buildLicensedSearchLinks } from '../utils/platformLinks';
import { normalizeForSearch } from '../utils/textNormalize';

interface TracksSectionProps {
  listenedIds: string[];
  favoriteIds: string[];
  onToggleListened: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onOpenTheory?: (trackId: string) => void;
  initialQuery?: string;
  t: (text: string) => string;
}

export interface UnifiedTrackRow {
  id: string;
  title: string;
  englishTitle?: string;
  sourceTitle: string;
  year: number;
  era: EraId;
  featuring?: string;
  note?: string;
  isStandalone: boolean;
  isDreamVoice: boolean;
  isLead: boolean;
  isDuet: boolean;
  isInstrumental: boolean;
  isEnglish: boolean;
  isGma: boolean;
}

export function buildUnifiedTracks(): UnifiedTrackRow[] {
  const rows: UnifiedTrackRow[] = [];
  const albumTitleSet = new Set<string>();

  for (const album of STUDIO_ALBUMS) {
    for (const tr of album.tracks) {
      albumTitleSet.add(normalizeForSearch(tr.title));
      rows.push({
        id: tr.id,
        title: tr.title,
        englishTitle: tr.englishTitle,
        sourceTitle: `《${album.title}》`,
        year: album.year,
        era: album.era,
        featuring: tr.featuring,
        note: tr.originalArtist ? `原唱：${tr.originalArtist}${tr.note ? ` · ${tr.note}` : ''}` : tr.note,
        isStandalone: false,
        isDreamVoice: false,
        isLead: tr.tags.includes('lead'),
        isDuet: tr.tags.includes('duet') || Boolean(tr.featuring),
        isInstrumental: tr.tags.includes('instrumental'),
        isEnglish: tr.tags.includes('english'),
        isGma: tr.tags.includes('gma-won') || tr.tags.includes('gma-nominated')
      });
    }
  }

  for (const sg of STANDALONE_SINGLES) {
    const normTitle = normalizeForSearch(sg.title);
    // 若已作为录音室专辑内曲目收录，则跳过重复行，保留独立单曲与合作/非专辑发行
    if (albumTitleSet.has(normTitle) && !sg.albumNote.includes('非专辑')) {
      continue;
    }
    albumTitleSet.add(normTitle);
    rows.push({
      id: sg.id,
      title: sg.title,
      sourceTitle: sg.albumNote === '非专辑单曲' ? '非专辑单曲' : sg.albumNote,
      year: sg.year,
      era: sg.era,
      featuring: sg.featuring,
      note: `${sg.releaseDate} · ${sg.kind === 'lead' ? '领衔单曲' : sg.kind === 'collab' ? '合作单曲' : '参与歌曲'}`,
      isStandalone: true,
      isDreamVoice: false,
      isLead: sg.kind === 'lead',
      isDuet: Boolean(sg.featuring) || sg.kind !== 'lead',
      isInstrumental: false,
      isEnglish: /^[A-Za-z0-9\s.'()&-]+$/.test(sg.title),
      isGma: false
    });
  }

  for (const dv of DREAM_VOICE_SONGS) {
    rows.push({
      id: dv.id,
      title: dv.title,
      sourceTitle: '《梦想的声音》改编现场',
      year: dv.year,
      era: 'warner',
      note: `原唱：${dv.originalArtist} · ${dv.program}`,
      isStandalone: false,
      isDreamVoice: true,
      isLead: false,
      isDuet: dv.title.includes('合作') || dv.title.includes('合唱'),
      isInstrumental: false,
      isEnglish: /^[A-Za-z0-9\s.'()&-]+$/.test(dv.title),
      isGma: false
    });
  }

  return rows;
}

export function TracksSection({
  listenedIds,
  favoriteIds,
  onToggleListened,
  onToggleFavorite,
  onOpenTheory,
  initialQuery = '',
  t
}: TracksSectionProps) {
  const allTracks = useMemo(() => buildUnifiedTracks(), []);
  const [query, setQuery] = useState(initialQuery);
  const [kindFilter, setKindFilter] = useState<
    | 'all'
    | 'has-theory'
    | 'lead'
    | 'standalone'
    | 'dream-voice'
    | 'duet'
    | 'english'
    | 'instrumental'
    | 'gma'
  >('all');
  const [progressFilter, setProgressFilter] = useState<'all' | 'listened' | 'favorite' | 'unlistened'>('all');
  const [sortBy, setSortBy] = useState<'year-desc' | 'year-asc' | 'title'>('year-desc');

  const listenedSet = useMemo(() => new Set(listenedIds), [listenedIds]);
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const filtered = useMemo(() => {
    const q = normalizeForSearch(query);
    const result = allTracks.filter((row) => {
      if (kindFilter === 'has-theory' && !THEORY_BY_TRACK_ID[row.id]) return false;
      if (kindFilter === 'lead' && !row.isLead) return false;
      if (kindFilter === 'duet' && !row.isDuet) return false;
      if (kindFilter === 'english' && !row.isEnglish) return false;
      if (kindFilter === 'instrumental' && !row.isInstrumental) return false;
      if (kindFilter === 'standalone' && !row.isStandalone) return false;
      if (kindFilter === 'dream-voice' && !row.isDreamVoice) return false;
      if (kindFilter === 'gma' && !row.isGma) return false;

      if (progressFilter === 'listened' && !listenedSet.has(row.id)) return false;
      if (progressFilter === 'favorite' && !favoriteSet.has(row.id)) return false;
      if (progressFilter === 'unlistened' && listenedSet.has(row.id)) return false;

      if (!q) return true;
      const hay = normalizeForSearch(
        `${row.title} ${row.englishTitle ?? ''} ${row.sourceTitle} ${row.featuring ?? ''} ${row.note ?? ''} ${row.year}`
      );
      return hay.includes(q);
    });

    return [...result].sort((a, b) => {
      if (sortBy === 'year-desc') return b.year - a.year;
      if (sortBy === 'year-asc') return a.year - b.year;
      return a.title.localeCompare(b.title, 'zh-Hans-CN');
    });
  }, [allTracks, query, kindFilter, progressFilter, sortBy, listenedSet, favoriteSet]);

  return (
    <div>
      <header className="section-header">
        <div>
          <h1 className="section-title font-serif">{t('全曲目总索引')}</h1>
          <p className="section-desc">
            {t(
              `聚合 15 张录音室专辑全曲目、非专辑官方单曲与合作曲、以及《梦想的声音》三季改编舞台共 ${allTracks.length} 首（已自动去重）。支持多维筛选、本地听歌打卡与正版流媒体一键检索。`
            )}
          </p>
        </div>
        <span className="tag tag-ok">
          <ShieldCheck size={13} />
          {t('仅展示曲名与公开元数据 · 零歌词')}
        </span>
      </header>

      <div className="toolbar">
        <input
          type="search"
          className="input-box"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('输入曲名、英文名、专辑名、原唱/合作歌手或年份…')}
        />
        <select
          className="select-box"
          value={progressFilter}
          onChange={(e) => setProgressFilter(e.target.value as typeof progressFilter)}
          aria-label={t('按个人打卡状态筛选')}
        >
          <option value="all">{t('全部打卡状态')}</option>
          <option value="listened">{t('已听打卡')}</option>
          <option value="favorite">{t('我的收藏')}</option>
          <option value="unlistened">{t('尚未打卡')}</option>
        </select>
        <select
          className="select-box"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          aria-label={t('曲目排序')}
        >
          <option value="year-desc">{t('按年份从新到旧')}</option>
          <option value="year-asc">{t('按年份从旧到新')}</option>
          <option value="title">{t('按曲名拼音排序')}</option>
        </select>

        <div className="pill-bar" style={{ width: '100%' }}>
          {(
            [
              ['all', '全部曲目'],
              ['has-theory', `含乐理元数据 (${TRACK_THEORY_PROFILES.length})`],
              ['lead', '主打 / 领衔单曲'],
              ['standalone', '独立单曲与合作'],
              ['dream-voice', '《梦想的声音》改编'],
              ['duet', '合唱 / 跨界'],
              ['english', '英文曲目'],
              ['gma', '金曲奖关联曲'],
              ['instrumental', '纯音乐 / 序曲']
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`pill${kindFilter === id ? ' active' : ''}`}
              onClick={() => setKindFilter(id)}
            >
              {t(label)}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: '0.65rem', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
        {t(`当前匹配 ${filtered.length} 首（去重后总曲目库 ${allTracks.length} 首）`)}
      </div>

      <div className="table-wrap">
        <table className="archive-table">
          <thead>
            <tr>
              <th style={{ width: '74px' }}>{t('打卡')}</th>
              <th style={{ width: '68px' }}>{t('年份')}</th>
              <th>{t('曲目名称')}</th>
              <th style={{ width: '185px' }}>{t('所属专辑 / 发行')}</th>
              <th style={{ width: '250px' }}>{t('正版平台收听')}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => {
              const isListened = listenedSet.has(row.id);
              const isFav = favoriteSet.has(row.id);
              const links = buildLicensedSearchLinks(row.title);
              const theory = THEORY_BY_TRACK_ID[row.id];
              return (
                <tr key={row.id}>
                  <td>
                    <div style={{ display: 'flex', gap: '0.28rem' }}>
                      <button
                        type="button"
                        className={`icon-toggle${isListened ? ' checked' : ''}`}
                        onClick={() => onToggleListened(row.id)}
                        title={t('标记已听')}
                      >
                        <Check size={14} />
                      </button>
                      <button
                        type="button"
                        className={`icon-toggle${isFav ? ' starred' : ''}`}
                        onClick={() => onToggleFavorite(row.id)}
                        title={t('加入收藏')}
                      >
                        <Star size={14} fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </td>
                  <td className="font-mono" style={{ color: 'var(--ink-muted)' }}>
                    {row.year}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>
                      {t(row.title)}
                      {row.featuring && (
                        <span style={{ fontWeight: 400, color: 'var(--ink-muted)' }}>
                          {' '}
                          (feat. {t(row.featuring)})
                        </span>
                      )}
                    </div>
                    {row.englishTitle && row.englishTitle !== row.title && (
                      <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                        {t(row.englishTitle)}
                      </div>
                    )}
                    {row.note && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginTop: '0.12rem' }}>
                        {t(row.note)}
                      </div>
                    )}
                    {theory && (
                      <div className="theory-inline-strip">
                        <span className="tag font-mono">{t(theory.keyLabel.split(' / ')[0])}</span>
                        <span className="tag font-mono">
                          {theory.bpm} BPM · {theory.timeSignature}
                        </span>
                        <span className="tag font-mono">
                          {theory.vocalRange.low}–{theory.vocalRange.high}
                        </span>
                        <span className="tag font-mono">{theory.harmonyFormula.roman}</span>
                        {onOpenTheory && (
                          <button
                            type="button"
                            className="theory-inline-btn"
                            onClick={() => onOpenTheory(row.id)}
                          >
                            <Music2 size={11} />
                            {t('乐理卡片')}
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                    <div>{t(row.sourceTitle)}</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginTop: '0.22rem' }}>
                      {row.isStandalone && <span className="tag tag-accent">{t('单曲发行')}</span>}
                      {row.isDreamVoice && <span className="tag tag-gold">{t('梦声改编')}</span>}
                      {row.isGma && <span className="tag tag-gold">{t('金曲奖')}</span>}
                      {row.isInstrumental && <span className="tag">{t('纯音乐')}</span>}
                    </div>
                  </td>
                  <td>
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
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
