import {
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Info,
  Music2,
  Star,
  X
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { STUDIO_ALBUMS } from '../data/discography';
import { THEORY_BY_TRACK_ID } from '../data/musicTheory';
import { ERA_LABELS, SITE_META } from '../data/profile';
import {
  DREAM_VOICE_SONGS,
  OTHER_RELEASES,
  PUBLISHED_BOOKS,
  SCREEN_WORKS,
  STANDALONE_SINGLES
} from '../data/singles';
import type { EraId, OtherRelease, StandaloneSingle, StudioAlbum } from '../types/archive';
import { buildLicensedSearchLinks } from '../utils/platformLinks';
import { playSoundFx } from '../utils/soundFx';
import { normalizeForSearch } from '../utils/textNormalize';

interface DiscographySectionProps {
  listenedIds: string[];
  favoriteIds: string[];
  onToggleListened: (id: string) => void;
  onMarkManyListened: (ids: string[], listened: boolean) => void;
  onToggleFavorite: (id: string) => void;
  onOpenTheory?: (trackId: string) => void;
  initialFocusId?: string;
  t: (text: string) => string;
}

type SubTab = 'studio' | 'singles' | 'dream-voice' | 'other' | 'screen-books';

const SINGLE_KIND_LABEL: Record<StandaloneSingle['kind'], string> = {
  lead: '领衔主唱单曲',
  collab: '合作演唱单曲',
  featured: '参与 / 群星歌曲'
};

const OTHER_TYPE_LABEL: Record<OtherRelease['type'], string> = {
  boxset: '套装 BOX 专辑',
  live: '现场录音专辑',
  compilation: '精选辑',
  video: '影音专辑',
  ep: '迷你专辑 (EP)',
  'single-album': '单曲专辑'
};

export function DiscographySection({
  listenedIds,
  favoriteIds,
  onToggleListened,
  onMarkManyListened,
  onToggleFavorite,
  onOpenTheory,
  initialFocusId,
  t
}: DiscographySectionProps) {
  const [subTab, setSubTab] = useState<SubTab>('studio');
  const [eraFilter, setEraFilter] = useState<'all' | EraId>('all');
  const [singleKindFilter, setSingleKindFilter] = useState<'all' | StandaloneSingle['kind']>('all');
  const [screenCatFilter, setScreenCatFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [expandedAlbumIds, setExpandedAlbumIds] = useState<Record<string, boolean>>({});
  const [activeModalAlbum, setActiveModalAlbum] = useState<StudioAlbum | null>(null);

  const listenedSet = useMemo(() => new Set(listenedIds), [listenedIds]);
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  useEffect(() => {
    if (!initialFocusId) return;
    const foundAlbum = STUDIO_ALBUMS.find((a) => a.id === initialFocusId);
    if (foundAlbum) {
      setSubTab('studio');
      setActiveModalAlbum(foundAlbum);
      return;
    }
    if (OTHER_RELEASES.some((r) => r.id === initialFocusId)) {
      setSubTab('other');
      return;
    }
    if (
      PUBLISHED_BOOKS.some((b) => b.id === initialFocusId) ||
      SCREEN_WORKS.some((s) => s.id === initialFocusId)
    ) {
      setSubTab('screen-books');
    }
  }, [initialFocusId]);

  const filteredAlbums = useMemo(() => {
    const q = normalizeForSearch(query);
    const items = STUDIO_ALBUMS.filter((album) => {
      if (eraFilter !== 'all' && album.era !== eraFilter) return false;
      if (!q) return true;
      const hay = normalizeForSearch(
        `${album.title} ${album.englishTitle} ${album.label} ${album.year} ${album.conceptSummary} ${album.tracks.map((tr) => `${tr.title} ${tr.englishTitle ?? ''}`).join(' ')}`
      );
      return hay.includes(q);
    });
    return [...items].sort((a, b) => (sortOrder === 'desc' ? b.order - a.order : a.order - b.order));
  }, [eraFilter, query, sortOrder]);

  const filteredSingles = useMemo(() => {
    const q = normalizeForSearch(query);
    return STANDALONE_SINGLES.filter((s) => {
      if (eraFilter !== 'all' && s.era !== eraFilter) return false;
      if (singleKindFilter !== 'all' && s.kind !== singleKindFilter) return false;
      if (!q) return true;
      const hay = normalizeForSearch(`${s.title} ${s.featuring ?? ''} ${s.albumNote} ${s.releaseDate}`);
      return hay.includes(q);
    });
  }, [eraFilter, singleKindFilter, query]);

  const filteredDreamVoice = useMemo(() => {
    const q = normalizeForSearch(query);
    return DREAM_VOICE_SONGS.filter((d) => {
      if (!q) return true;
      return normalizeForSearch(`${d.title} ${d.originalArtist} ${d.program} ${d.releaseDate}`).includes(q);
    });
  }, [query]);

  const screenCategories = useMemo(
    () => Array.from(new Set(SCREEN_WORKS.map((s) => s.category))),
    []
  );

  const filteredScreen = useMemo(() => {
    return SCREEN_WORKS.filter((s) => (screenCatFilter === 'all' ? true : s.category === screenCatFilter));
  }, [screenCatFilter]);

  const toggleExpand = (id: string) => {
    setExpandedAlbumIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div>
      <header className="section-header">
        <div>
          <h1 className="section-title font-serif">{t('专辑与作品全集')}</h1>
          <p className="section-desc">
            {t(
              `全量收录 ${SITE_META.coverageSpan.replace(/\s+/g, '')} 年 ${STUDIO_ALBUMS.length} 张正规录音室专辑、${STANDALONE_SINGLES.length} 首官方单曲与合作、${DREAM_VOICE_SONGS.length} 首《梦想的声音》三季改编舞台、${OTHER_RELEASES.length} 张现场/精选/EP/影音/套装专辑，以及 ${PUBLISHED_BOOKS.length} 条完整 ISBN 出版书目与 ${SCREEN_WORKS.length} 条影视综艺配乐档案。`
            )}
          </p>
        </div>
        <div className="pill-bar" role="tablist" aria-label={t('作品分类')}>
          <button
            type="button"
            className={`pill${subTab === 'studio' ? ' active' : ''}`}
            onClick={() => setSubTab('studio')}
          >
            {t(`正规专辑 (${STUDIO_ALBUMS.length})`)}
          </button>
          <button
            type="button"
            className={`pill${subTab === 'singles' ? ' active' : ''}`}
            onClick={() => setSubTab('singles')}
          >
            {t(`单曲与合作 (${STANDALONE_SINGLES.length})`)}
          </button>
          <button
            type="button"
            className={`pill${subTab === 'dream-voice' ? ' active' : ''}`}
            onClick={() => setSubTab('dream-voice')}
          >
            {t(`梦想的声音 (${DREAM_VOICE_SONGS.length})`)}
          </button>
          <button
            type="button"
            className={`pill${subTab === 'other' ? ' active' : ''}`}
            onClick={() => setSubTab('other')}
          >
            {t(`现场·精选·EP (${OTHER_RELEASES.length})`)}
          </button>
          <button
            type="button"
            className={`pill${subTab === 'screen-books' ? ' active' : ''}`}
            onClick={() => setSubTab('screen-books')}
          >
            {t(`影视与书目 (${PUBLISHED_BOOKS.length + SCREEN_WORKS.length})`)}
          </button>
        </div>
      </header>

      {(subTab === 'studio' || subTab === 'singles' || subTab === 'dream-voice') && (
        <div className="toolbar">
          <input
            type="search"
            className="input-box"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              subTab === 'studio'
                ? t('按专辑名、曲目名、厂牌或年份筛选（支持简繁）…')
                : subTab === 'singles'
                  ? t('按单曲名、合作歌手、所属专辑或年份筛选…')
                  : t('按翻唱曲名、原唱歌手或季数筛选…')
            }
          />
          {(subTab === 'studio' || subTab === 'singles') && (
            <div className="pill-bar">
              {(['all', 'ocean-butterflies', 'warner', 'independent'] as const).map((era) => (
                <button
                  key={era}
                  type="button"
                  className={`pill${eraFilter === era ? ' active' : ''}`}
                  onClick={() => setEraFilter(era)}
                >
                  {era === 'all' ? t('全部时期') : t(ERA_LABELS[era].label)}
                </button>
              ))}
            </div>
          )}
          {subTab === 'singles' && (
            <select
              className="select-box"
              value={singleKindFilter}
              onChange={(e) => setSingleKindFilter(e.target.value as typeof singleKindFilter)}
              aria-label={t('按单曲类型筛选')}
            >
              <option value="all">{t(`全部单曲类型 (${STANDALONE_SINGLES.length})`)}</option>
              <option value="lead">{t('领衔主唱单曲')}</option>
              <option value="collab">{t('合作演唱单曲')}</option>
              <option value="featured">{t('参与 / 群星歌曲')}</option>
            </select>
          )}
          {subTab === 'studio' && (
            <select
              className="select-box"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
              aria-label={t('专辑排序方式')}
            >
              <option value="desc">{t('最新发行在前（2023 → 2003）')}</option>
              <option value="asc">{t('出道时间顺序（2003 → 2023）')}</option>
            </select>
          )}
        </div>
      )}

      {subTab === 'studio' && (
        <div className="album-grid">
          {filteredAlbums.map((album) => {
            const doneCount = album.tracks.filter((tr) => listenedSet.has(tr.id)).length;
            const pct = Math.round((doneCount / album.tracks.length) * 100);
            const isExpanded = Boolean(expandedAlbumIds[album.id]);
            const links = buildLicensedSearchLinks(album.title);

            return (
              <article
                key={album.id}
                className="album-card album-card-3d"
                onPointerMove={(e) => {
                  if (e.pointerType !== 'mouse') return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const px = (e.clientX - rect.left) / rect.width;
                  const py = (e.clientY - rect.top) / rect.height;
                  e.currentTarget.style.setProperty('--tilt-y', `${((px - 0.5) * 7.5).toFixed(2)}deg`);
                  e.currentTarget.style.setProperty('--tilt-x', `${((0.5 - py) * 6.5).toFixed(2)}deg`);
                  e.currentTarget.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
                  e.currentTarget.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
                }}
                onPointerLeave={(e) => {
                  e.currentTarget.style.removeProperty('--tilt-x');
                  e.currentTarget.style.removeProperty('--tilt-y');
                  e.currentTarget.style.removeProperty('--glare-x');
                  e.currentTarget.style.removeProperty('--glare-y');
                }}
              >
                <div className="album-glare" aria-hidden="true" />
                <div className="album-plate">
                  <div className="album-stripe" style={{ backgroundColor: album.accentHue }} />
                  <div style={{ paddingLeft: '0.35rem', minWidth: 0 }}>
                    <div className="album-catalog-no font-mono">
                      {album.catalogNo} · {album.releaseDate}
                    </div>
                    <h2 className="album-title font-serif">《{t(album.title)}》</h2>
                    <div className="album-en">{album.englishTitle}</div>
                  </div>
                  <button
                    type="button"
                    className="vinyl-sleeve-btn"
                    onClick={() => {
                      playSoundFx('vinyl');
                      setActiveModalAlbum(album);
                    }}
                    title={t(`抽拉黑胶查看《${album.title}》完整曲目`)}
                    aria-label={t(`查看《${album.title}》完整曲目`)}
                  >
                    <svg viewBox="0 0 64 64" className="vinyl-disc-svg" aria-hidden="true">
                      <circle cx="32" cy="32" r="30" fill="#181715" stroke="var(--border-strong)" strokeWidth="1" />
                      <circle cx="32" cy="32" r="25" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="0.7" />
                      <circle cx="32" cy="32" r="20.5" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.65" />
                      <circle cx="32" cy="32" r="16" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.7" strokeDasharray="8 6" />
                      <path d="M32 32 L54 14 A30 30 0 0 1 60 28 Z" fill="rgba(255,255,255,0.08)" />
                      <circle cx="32" cy="32" r="11" fill={album.accentHue} />
                      <circle cx="32" cy="32" r="8.2" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.6" />
                      <circle cx="32" cy="32" r="2.6" fill="#f8f4ec" />
                    </svg>
                    <span
                      className="vinyl-jacket-cover font-mono"
                      style={{ borderColor: album.accentHue }}
                    >
                      <span className="vinyl-jacket-bar" style={{ backgroundColor: album.accentHue }} />
                      <span className="vinyl-jacket-year">{album.year}</span>
                      <span className="vinyl-jacket-no">№{String(album.order).padStart(2, '0')}</span>
                    </span>
                  </button>
                </div>

                <div className="album-body">
                  <div className="album-meta-row">
                    <span>{t(`厂牌：${album.label}`)}</span>
                    <span>{t(`语言：${album.language}`)}</span>
                    <span className="font-mono">{album.tracks.length} Tracks</span>
                  </div>

                  <p className="album-summary">{t(album.conceptSummary)}</p>

                  {album.gmaHighlights && album.gmaHighlights.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {album.gmaHighlights.map((item) => (
                        <span key={item} className="tag tag-gold">
                          {t(item)}
                        </span>
                      ))}
                    </div>
                  )}

                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.75rem',
                        color: 'var(--ink-muted)',
                        marginBottom: '0.3rem'
                      }}
                    >
                      <span>{t('本地听歌打卡进度')}</span>
                      <span className="font-mono">
                        {doneCount}/{album.tracks.length} ({pct}%)
                      </span>
                    </div>
                    <div className="progress-bar-track">
                      <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.45rem',
                      marginTop: 'auto',
                      paddingTop: '0.35rem'
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => {
                        playSoundFx('vinyl');
                        setActiveModalAlbum(album);
                      }}
                    >
                      {t('查看完整曲目与正版入口')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => toggleExpand(album.id)}
                    >
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      {isExpanded ? t('收起曲目') : t('快速展开')}
                    </button>
                  </div>

                  {isExpanded && (
                    <div
                      style={{
                        marginTop: '0.35rem',
                        paddingTop: '0.7rem',
                        borderTop: '1px solid var(--border)'
                      }}
                    >
                      <ol
                        style={{
                          margin: '0 0 0.7rem',
                          paddingLeft: '1.3rem',
                          fontSize: '0.82rem',
                          color: 'var(--ink-secondary)'
                        }}
                      >
                        {album.tracks.map((tr) => (
                          <li key={tr.id} style={{ marginBottom: '0.24rem' }}>
                            <strong>{t(tr.title)}</strong>
                            {tr.featuring && (
                              <span style={{ color: 'var(--ink-muted)' }}>
                                {' '}
                                (feat. {t(tr.featuring)})
                              </span>
                            )}
                            {tr.tags.includes('lead') && (
                              <span
                                className="tag tag-accent"
                                style={{ marginLeft: '0.35rem', fontSize: '0.68rem' }}
                              >
                                {t('代表作')}
                              </span>
                            )}
                          </li>
                        ))}
                      </ol>
                      <div className="link-strip">
                        {links.map((lk) => (
                          <a
                            key={lk.platform}
                            href={lk.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="platform-chip"
                          >
                            {t(lk.shortLabel)} ↗
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {subTab === 'singles' && (
        <div>
          <div style={{ marginBottom: '0.6rem', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
            {t(`当前显示 ${filteredSingles.length} 首（共收录 ${STANDALONE_SINGLES.length} 首历年领衔主唱、合作与参与歌曲）`)}
          </div>
          <div className="table-wrap">
            <table className="archive-table">
              <thead>
                <tr>
                  <th style={{ width: '74px' }}>{t('打卡')}</th>
                  <th style={{ width: '112px' }}>{t('发行日期')}</th>
                  <th>{t('单曲名称与收录归属')}</th>
                  <th style={{ width: '125px' }}>{t('分类')}</th>
                  <th style={{ width: '245px' }}>{t('正版平台收听检索')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredSingles.map((s) => {
                  const isListened = listenedSet.has(s.id);
                  const isFav = favoriteSet.has(s.id);
                  const links = buildLicensedSearchLinks(s.title);
                  return (
                    <tr key={s.id}>
                      <td>
                        <div style={{ display: 'flex', gap: '0.28rem' }}>
                          <button
                            type="button"
                            className={`icon-toggle${isListened ? ' checked' : ''}`}
                            onClick={() => onToggleListened(s.id)}
                            title={t('标记已听')}
                          >
                            <Check size={14} />
                          </button>
                          <button
                            type="button"
                            className={`icon-toggle${isFav ? ' starred' : ''}`}
                            onClick={() => onToggleFavorite(s.id)}
                            title={t('加入收藏')}
                          >
                            <Star size={14} fill={isFav ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                      </td>
                      <td className="font-mono" style={{ whiteSpace: 'nowrap', color: 'var(--ink-muted)' }}>
                        {s.releaseDate}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>
                          《{t(s.title)}》
                          {s.featuring && (
                            <span style={{ fontWeight: 400, color: 'var(--ink-muted)' }}>
                              {' '}
                              · 合作：{t(s.featuring)}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginTop: '0.16rem' }}>
                          {t(`收录 / 发行归属：${s.albumNote}`)}
                        </div>
                      </td>
                      <td>
                        <span className={`tag ${s.kind === 'lead' ? 'tag-accent' : ''}`}>
                          {t(SINGLE_KIND_LABEL[s.kind])}
                        </span>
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
      )}

      {subTab === 'dream-voice' && (
        <div>
          <div style={{ marginBottom: '0.6rem', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
            {t(`完整收录《梦想的声音》第 1—3 季（2016—2019）官方上线演唱与改编曲目共 ${filteredDreamVoice.length} 首`)}
          </div>
          <div className="table-wrap">
            <table className="archive-table">
              <thead>
                <tr>
                  <th style={{ width: '74px' }}>{t('打卡')}</th>
                  <th style={{ width: '112px' }}>{t('上线日期')}</th>
                  <th>{t('演唱曲目')}</th>
                  <th style={{ width: '155px' }}>{t('原唱歌手')}</th>
                  <th style={{ width: '215px' }}>{t('所属季数与期别')}</th>
                  <th style={{ width: '200px' }}>{t('正版检索')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredDreamVoice.map((d) => {
                  const isListened = listenedSet.has(d.id);
                  const isFav = favoriteSet.has(d.id);
                  const links = buildLicensedSearchLinks(d.title, '梦想的声音');
                  return (
                    <tr key={d.id}>
                      <td>
                        <div style={{ display: 'flex', gap: '0.28rem' }}>
                          <button
                            type="button"
                            className={`icon-toggle${isListened ? ' checked' : ''}`}
                            onClick={() => onToggleListened(d.id)}
                            title={t('标记已听')}
                          >
                            <Check size={14} />
                          </button>
                          <button
                            type="button"
                            className={`icon-toggle${isFav ? ' starred' : ''}`}
                            onClick={() => onToggleFavorite(d.id)}
                            title={t('加入收藏')}
                          >
                            <Star size={14} fill={isFav ? 'currentColor' : 'none'} />
                          </button>
                        </div>
                      </td>
                      <td className="font-mono" style={{ color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>
                        {d.releaseDate}
                      </td>
                      <td style={{ fontWeight: 600 }}>《{t(d.title)}》</td>
                      <td style={{ color: 'var(--ink-secondary)' }}>{t(d.originalArtist)}</td>
                      <td style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>{t(d.program)}</td>
                      <td>
                        <div className="link-strip">
                          {links.slice(0, 4).map((lk) => (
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
      )}

      {subTab === 'other' && (
        <div className="grid-2">
          {OTHER_RELEASES.map((rel) => (
            <article key={rel.id} className="panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6rem', marginBottom: '0.4rem' }}>
                <span className={`tag ${rel.type === 'live' || rel.type === 'ep' ? 'tag-accent' : 'tag-gold'}`}>
                  {t(OTHER_TYPE_LABEL[rel.type])}
                </span>
                <span className="font-mono" style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  {rel.releaseDate}
                </span>
              </div>
              <h3 className="font-serif" style={{ margin: '0.25rem 0', fontSize: '1.1rem' }}>
                {t(rel.title)}
              </h3>
              <p style={{ margin: '0 0 0.55rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                {t(rel.summary)}
              </p>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                {t(`厂牌：${rel.label}`)}
                {rel.format ? ` · ${t(`格式：${rel.format}`)}` : ''}
              </div>
            </article>
          ))}
        </div>
      )}

      {subTab === 'screen-books' && (
        <div>
          <div className="notice-banner">
            <Info size={18} style={{ flexShrink: 0, color: 'var(--accent)', marginTop: '0.15rem' }} />
            <div>
              {t(
                '合规提示：本页仅收录公开出版书目的 ISBN/出版社元数据及影视综艺配乐客观条目，绝不摘录书籍正文、不提供影视或电子书扫描件下载链接。'
              )}
            </div>
          </div>

          <section className="panel" style={{ marginBottom: '1.25rem' }}>
            <h2 className="panel-title font-serif">{t(`公开出版书籍书目（共 ${PUBLISHED_BOOKS.length} 条版本记录）`)}</h2>
            <div className="table-wrap">
              <table className="archive-table">
                <thead>
                  <tr>
                    <th style={{ width: '112px' }}>{t('出版日期')}</th>
                    <th>{t('书名')}</th>
                    <th style={{ width: '130px' }}>{t('作者')}</th>
                    <th style={{ width: '92px' }}>{t('地区')}</th>
                    <th style={{ width: '165px' }}>{t('出版社')}</th>
                    <th style={{ width: '168px' }}>ISBN</th>
                  </tr>
                </thead>
                <tbody>
                  {PUBLISHED_BOOKS.map((bk) => (
                    <tr key={bk.id}>
                      <td className="font-mono" style={{ color: 'var(--ink-muted)' }}>{bk.publishDate}</td>
                      <td style={{ fontWeight: 600 }}>《{t(bk.title)}》</td>
                      <td>{t(bk.author)}</td>
                      <td>{t(bk.region)}</td>
                      <td style={{ color: 'var(--ink-secondary)' }}>{t(bk.publisher)}</td>
                      <td className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                        {bk.isbn}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.6rem',
                marginBottom: '0.9rem'
              }}
            >
              <h2 className="panel-title font-serif" style={{ margin: 0 }}>
                {t(`影视、音乐电影、综艺与配乐作品（共 ${SCREEN_WORKS.length} 条）`)}
              </h2>
              <div className="pill-bar">
                <button
                  type="button"
                  className={`pill${screenCatFilter === 'all' ? ' active' : ''}`}
                  onClick={() => setScreenCatFilter('all')}
                >
                  {t('全部')}
                </button>
                {screenCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`pill${screenCatFilter === cat ? ' active' : ''}`}
                    onClick={() => setScreenCatFilter(cat)}
                  >
                    {t(cat)}
                  </button>
                ))}
              </div>
            </div>
            <div className="table-wrap">
              <table className="archive-table">
                <thead>
                  <tr>
                    <th style={{ width: '112px' }}>{t('年份 / 日期')}</th>
                    <th style={{ width: '128px' }}>{t('类别')}</th>
                    <th>{t('作品名称')}</th>
                    <th>{t('演职 / 合作与客观备注')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredScreen.map((item) => (
                    <tr key={item.id}>
                      <td className="font-mono" style={{ color: 'var(--ink-muted)' }}>{item.dateLabel}</td>
                      <td><span className="tag">{t(item.category)}</span></td>
                      <td style={{ fontWeight: 600 }}>《{t(item.title)}》</td>
                      <td style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                        {t(item.detail || '—')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* 专辑详情与完整曲目模态框 */}
      {activeModalAlbum && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={t(`专辑详情：${activeModalAlbum.title}`)}
          onClick={() => setActiveModalAlbum(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                  {activeModalAlbum.catalogNo} · {activeModalAlbum.releaseDate} · {t(activeModalAlbum.label)}
                </div>
                <h2 className="font-serif" style={{ margin: '0.15rem 0 0', fontSize: '1.35rem' }}>
                  《{t(activeModalAlbum.title)}》
                  <span
                    style={{
                      fontSize: '0.82rem',
                      fontWeight: 400,
                      color: 'var(--ink-muted)',
                      marginLeft: '0.5rem'
                    }}
                  >
                    {activeModalAlbum.englishTitle}
                  </span>
                </h2>
              </div>
              <button
                type="button"
                className="icon-toggle"
                onClick={() => setActiveModalAlbum(null)}
                aria-label={t('关闭窗口')}
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-body">
              <p style={{ margin: '0 0 0.75rem', fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                {t(activeModalAlbum.conceptSummary)}
              </p>
              {activeModalAlbum.editionNote && (
                <p style={{ margin: '0 0 0.75rem', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                  {t(`版本备注：${activeModalAlbum.editionNote}`)}
                </p>
              )}

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.6rem',
                  marginBottom: '0.9rem',
                  padding: '0.7rem 0.9rem',
                  borderRadius: '8px',
                  background: 'var(--bg-subtle)'
                }}
              >
                <div className="link-strip">
                  <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginRight: '0.25rem' }}>
                    {t('整张专辑正版直达：')}
                  </span>
                  {buildLicensedSearchLinks(activeModalAlbum.title).map((lk) => (
                    <a
                      key={lk.platform}
                      href={lk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="platform-chip"
                    >
                      {t(lk.shortLabel)} <ExternalLink size={10} />
                    </a>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() =>
                      onMarkManyListened(
                        activeModalAlbum.tracks.map((tr) => tr.id),
                        true
                      )
                    }
                  >
                    {t('全碟标记已听')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={() =>
                      onMarkManyListened(
                        activeModalAlbum.tracks.map((tr) => tr.id),
                        false
                      )
                    }
                  >
                    {t('重置本碟')}
                  </button>
                </div>
              </div>

              <div className="table-wrap">
                <table className="archive-table">
                  <thead>
                    <tr>
                      <th style={{ width: '48px' }}>#</th>
                      <th style={{ width: '74px' }}>{t('打卡')}</th>
                      <th>{t('曲目名称（不含歌词）')}</th>
                      <th style={{ width: '215px' }}>{t('正版平台检索')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeModalAlbum.tracks.map((track) => {
                      const isListened = listenedSet.has(track.id);
                      const isFav = favoriteSet.has(track.id);
                      const links = buildLicensedSearchLinks(track.title);
                      const theory = THEORY_BY_TRACK_ID[track.id];
                      return (
                        <tr key={track.id}>
                          <td className="font-mono" style={{ color: 'var(--ink-muted)' }}>
                            {track.disc ? `D${track.disc}-` : ''}
                            {String(track.no).padStart(2, '0')}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.28rem' }}>
                              <button
                                type="button"
                                className={`icon-toggle${isListened ? ' checked' : ''}`}
                                onClick={() => onToggleListened(track.id)}
                                title={t('标记已听')}
                              >
                                <Check size={14} />
                              </button>
                              <button
                                type="button"
                                className={`icon-toggle${isFav ? ' starred' : ''}`}
                                onClick={() => onToggleFavorite(track.id)}
                                title={t('加入收藏')}
                              >
                                <Star size={14} fill={isFav ? 'currentColor' : 'none'} />
                              </button>
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>
                              {t(track.title)}
                              {track.featuring && (
                                <span style={{ fontWeight: 400, color: 'var(--ink-muted)' }}>
                                  {' '}
                                  (feat. {t(track.featuring)})
                                </span>
                              )}
                            </div>
                            {track.englishTitle && track.englishTitle !== track.title && (
                              <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                                {track.englishTitle}
                              </div>
                            )}
                            {(track.originalArtist || track.note) && (
                              <div style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                                {track.originalArtist ? `${t('原唱：')}${t(track.originalArtist)}` : ''}
                                {track.originalArtist && track.note ? ' · ' : ''}
                                {track.note ? t(track.note) : ''}
                              </div>
                            )}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginTop: '0.2rem' }}>
                              {track.jjRoles && track.jjRoles.length > 0 && (
                                <span className="tag">{t(`JJ：${track.jjRoles.join(' / ')}`)}</span>
                              )}
                              {track.tags.includes('lead') && (
                                <span className="tag tag-accent">{t('主打 / 代表作')}</span>
                              )}
                              {track.tags.includes('gma-won') && (
                                <span className="tag tag-gold">{t('金曲奖获奖曲')}</span>
                              )}
                              {track.tags.includes('gma-nominated') && (
                                <span className="tag tag-gold">{t('金曲奖入围曲')}</span>
                              )}
                              {track.tags.includes('instrumental') && (
                                <span className="tag">{t('纯音乐 / 序曲')}</span>
                              )}
                              {track.tags.includes('self-cover') && (
                                <span className="tag">{t('自写翻唱')}</span>
                              )}
                              {track.tags.includes('bonus') && (
                                <span className="tag">{t('特别收录')}</span>
                              )}
                            </div>
                            {theory && (
                              <div className="theory-inline-strip">
                                <span className="tag font-mono">
                                  {t(theory.keyLabel.split(' / ')[0])} · {theory.bpm} BPM ·{' '}
                                  {theory.timeSignature} · {theory.vocalRange.low}–
                                  {theory.vocalRange.high}
                                </span>
                                {onOpenTheory && (
                                  <button
                                    type="button"
                                    className="theory-inline-btn"
                                    onClick={() => {
                                      setActiveModalAlbum(null);
                                      onOpenTheory(track.id);
                                    }}
                                  >
                                    <Music2 size={11} />
                                    {t('客观乐理')}
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                          <td>
                            <div className="link-strip">
                              {links.slice(0, 4).map((lk) => (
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
          </div>
        </div>
      )}
    </div>
  );
}
