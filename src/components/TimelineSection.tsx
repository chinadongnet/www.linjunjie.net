import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ERA_LABELS } from '../data/profile';
import { TIMELINE_EVENTS } from '../data/timeline';
import type { EraId, RouteId, TimelineEvent } from '../types/archive';

interface TimelineSectionProps {
  onNavigate: (route: RouteId, targetId?: string) => void;
  t: (text: string) => string;
}

const CATEGORY_META: Record<TimelineEvent['category'], string> = {
  music: '音乐发行',
  tour: '巡演舞台',
  award: '奖项荣誉',
  milestone: '重要里程碑'
};

export function TimelineSection({ onNavigate, t }: TimelineSectionProps) {
  const [eraFilter, setEraFilter] = useState<'all' | EraId>('all');
  const [catFilter, setCatFilter] = useState<'all' | TimelineEvent['category']>('all');
  const [direction, setDirection] = useState<'desc' | 'asc'>('desc');
  const latestYear = useMemo(
    () => Math.max(...TIMELINE_EVENTS.map((ev) => ev.year)),
    []
  );

  const items = useMemo(() => {
    const filtered = TIMELINE_EVENTS.filter((ev) => {
      if (eraFilter !== 'all' && ev.era !== eraFilter) return false;
      if (catFilter !== 'all' && ev.category !== catFilter) return false;
      return true;
    });
    return [...filtered].sort((a, b) => (direction === 'desc' ? b.year - a.year : a.year - b.year));
  }, [eraFilter, catFilter, direction]);

  return (
    <div>
      <header className="section-header">
        <div>
          <h1 className="section-title font-serif">{t(`演艺大事记（1999—${latestYear}）`)}</h1>
          <p className="section-desc">
            {t(
              `按时间轴完整记录林俊杰自 1999 年入选非常歌手训练班、2003 年发行《乐行者》出道至 ${latestYear} 年的公开音乐历程。`
            )}
          </p>
        </div>
        <select
          className="select-box"
          value={direction}
          onChange={(e) => setDirection(e.target.value as 'desc' | 'asc')}
          aria-label={t('时间轴排序')}
        >
          <option value="desc">{t(`最新年份在前（${latestYear} → 1999）`)}</option>
          <option value="asc">{t(`编年顺叙（1999 → ${latestYear}）`)}</option>
        </select>
      </header>

      <div className="toolbar">
        <div className="pill-bar">
          {(['all', 'pre-debut', 'ocean-butterflies', 'warner', 'independent'] as const).map(
            (era) => (
              <button
                key={era}
                type="button"
                className={`pill${eraFilter === era ? ' active' : ''}`}
                onClick={() => setEraFilter(era)}
              >
                {era === 'all' ? t('全部时期') : `${t(ERA_LABELS[era].label)} (${ERA_LABELS[era].span})`}
              </button>
            )
          )}
        </div>
        <div className="pill-bar" style={{ width: '100%' }}>
          {(['all', 'music', 'tour', 'award', 'milestone'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pill${catFilter === cat ? ' active' : ''}`}
              onClick={() => setCatFilter(cat)}
            >
              {cat === 'all' ? t('全部类型') : t(CATEGORY_META[cat])}
            </button>
          ))}
        </div>
      </div>

      <div className="timeline-list">
        {items.map((ev) => (
          <article key={ev.id} className="timeline-item">
            <span className="timeline-dot" aria-hidden="true" />
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '0.45rem',
                marginBottom: '0.4rem'
              }}
            >
              <span className="tag tag-accent font-mono">{t(ev.dateLabel)}</span>
              <span className="tag">{t(ERA_LABELS[ev.era].label)}</span>
              <span className="tag tag-gold">{t(CATEGORY_META[ev.category])}</span>
            </div>
            <h2 className="font-serif" style={{ margin: '0 0 0.35rem', fontSize: '1.12rem' }}>
              {t(ev.title)}
            </h2>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
              {t(ev.summary)}
            </p>
            {(ev.relatedAlbumId || ev.relatedTourId) && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.65rem' }}>
                {ev.relatedAlbumId && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onNavigate('discography', ev.relatedAlbumId)}
                  >
                    {t('查看关联专辑曲目')} <ArrowRight size={13} />
                  </button>
                )}
                {ev.relatedTourId && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onNavigate('tours', ev.relatedTourId)}
                  >
                    {t('查看关联巡演场次')} <ArrowRight size={13} />
                  </button>
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
