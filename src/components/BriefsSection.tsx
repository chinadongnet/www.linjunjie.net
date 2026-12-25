import { ExternalLink, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { NEWS_BRIEFS } from '../data/briefs';
import type { NewsBrief } from '../types/archive';

interface BriefsSectionProps {
  t: (text: string) => string;
}

export function BriefsSection({ t }: BriefsSectionProps) {
  const [tagFilter, setTagFilter] = useState<'all' | NewsBrief['tag']>('all');

  const items = useMemo(() => {
    return NEWS_BRIEFS.filter((item) => (tagFilter === 'all' ? true : item.tag === tagFilter));
  }, [tagFilter]);

  return (
    <div>
      <header className="section-header">
        <div>
          <h1 className="section-title font-serif">{t('客观简讯索引')}</h1>
          <p className="section-desc">
            {t(
              '严格遵守文字著作权与名誉隐私规范：每条动态均由站长独立归纳为 1~2 句客观事实摘要，不搬运媒体正文、不摘录专访，并直接附上权威来源原文入口。'
            )}
          </p>
        </div>
        <span className="tag tag-ok">
          <ShieldCheck size={13} /> {t('1~2 句原创简讯 + 权威原文外链')}
        </span>
      </header>

      <div className="toolbar">
        <div className="pill-bar">
          {(['all', '音乐发行', '巡演舞台', '奖项荣誉', '出版纪实'] as const).map((tag) => (
            <button
              key={tag}
              type="button"
              className={`pill${tagFilter === tag ? ' active' : ''}`}
              onClick={() => setTagFilter(tag)}
            >
              {tag === 'all' ? t(`全部简讯 (${NEWS_BRIEFS.length})`) : t(tag)}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
        {items.map((brief) => (
          <article key={brief.id} className="panel">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '0.45rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <span className="tag font-mono">{brief.date}</span>
                <span className="tag tag-accent">{t(brief.tag)}</span>
              </div>
              <a
                href={brief.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm"
              >
                {t(`查看权威来源：${brief.sourceName}`)} <ExternalLink size={13} />
              </a>
            </div>
            <h2 className="font-serif" style={{ margin: '0.1rem 0 0.45rem', fontSize: '1.15rem' }}>
              {t(brief.headline)}
            </h2>
            <p style={{ margin: 0, fontSize: '0.91rem', color: 'var(--ink-secondary)' }}>
              {t(brief.summary)}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
