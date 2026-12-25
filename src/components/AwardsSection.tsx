import { Award, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AWARD_RECORDS } from '../data/awards';
import type { AwardRecord } from '../types/archive';
import { normalizeForSearch } from '../utils/textNormalize';

interface AwardsSectionProps {
  initialQuery?: string;
  t: (text: string) => string;
}

const PAGE_STEP = 80;

export function AwardsSection({ initialQuery = '', t }: AwardsSectionProps) {
  const [groupFilter, setGroupFilter] = useState<'all' | AwardRecord['group']>('all');
  const [ceremonyFilter, setCeremonyFilter] = useState<string>('all');
  const [outcomeFilter, setOutcomeFilter] = useState<'all' | 'won' | 'nominated'>('all');
  const [query, setQuery] = useState(initialQuery);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_STEP);

  const stats = useMemo(() => {
    const gma = AWARD_RECORDS.filter((a) => a.group === 'gma');
    const wonAll = AWARD_RECORDS.filter((a) => a.outcome === 'won').length;
    return {
      total: AWARD_RECORDS.length,
      wonAll,
      gmaTotal: gma.length,
      gmaWon: gma.filter((a) => a.outcome === 'won').length
    };
  }, []);

  const topCeremonies = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of AWARD_RECORDS) {
      counts.set(a.ceremony, (counts.get(a.ceremony) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .filter(([, cnt]) => cnt >= 3 || true)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 22);
  }, []);

  const filtered = useMemo(() => {
    const q = normalizeForSearch(query);
    return AWARD_RECORDS.filter((item) => {
      if (groupFilter !== 'all' && item.group !== groupFilter) return false;
      if (ceremonyFilter !== 'all' && item.ceremony !== ceremonyFilter) return false;
      if (outcomeFilter !== 'all' && item.outcome !== outcomeFilter) return false;
      if (!q) return true;
      return normalizeForSearch(
        `${item.ceremony} ${item.edition ?? ''} ${item.category} ${item.work} ${item.note ?? ''} ${item.year}`
      ).includes(q);
    });
  }, [groupFilter, ceremonyFilter, outcomeFilter, query]);

  const visibleItems = filtered.slice(0, visibleLimit);

  return (
    <div>
      <header className="section-header">
        <div>
          <h1 className="section-title font-serif">{t('奖项与公开荣誉全名录')}</h1>
          <p className="section-desc">
            {t(
              `完整收录 2003—2026 年共 ${stats.total} 条逐年逐项公开获奖与提名台账（累计获奖 ${stats.wonAll} 项），覆盖台湾金曲奖（${stats.gmaWon} 胜 / ${stats.gmaTotal} 入围）、2026 香港电影金像奖、新加坡金曲奖、COMPASS、Hito、全球华语歌曲排行榜、MAMA、腾讯音乐娱乐盛典、浪潮音乐大赏及社会荣誉。`
            )}
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          <span className="tag tag-gold">
            <Trophy size={13} /> {t(`金曲奖 ${stats.gmaWon} 胜 / ${stats.gmaTotal} 入围`)}
          </span>
          <span className="tag tag-accent">
            <Award size={13} /> {t(`全站收录 ${stats.total} 条`)}
          </span>
        </div>
      </header>

      <div className="toolbar">
        <input
          type="search"
          className="input-box"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisibleLimit(PAGE_STEP);
          }}
          placeholder={t('按颁奖礼、年份、奖项名称或入围作品检索（如“金像奖”“名人堂”“2026”）…')}
        />
        <select
          className="select-box"
          value={ceremonyFilter}
          onChange={(e) => {
            setCeremonyFilter(e.target.value);
            setVisibleLimit(PAGE_STEP);
          }}
          aria-label={t('按颁奖礼筛选')}
        >
          <option value="all">{t('全部主要颁奖礼')}</option>
          {topCeremonies.map(([name, cnt]) => (
            <option key={name} value={name}>
              {t(name)} ({cnt})
            </option>
          ))}
        </select>
        <select
          className="select-box"
          value={outcomeFilter}
          onChange={(e) => {
            setOutcomeFilter(e.target.value as typeof outcomeFilter);
            setVisibleLimit(PAGE_STEP);
          }}
          aria-label={t('按结果筛选')}
        >
          <option value="all">{t('获奖 + 入围')}</option>
          <option value="won">{t('仅看获奖')}</option>
          <option value="nominated">{t('仅看入围提名')}</option>
        </select>

        <div className="pill-bar" style={{ width: '100%' }}>
          {(
            [
              ['all', `全部记录 (${AWARD_RECORDS.length})`],
              ['gma', `台湾金曲奖 (${stats.gmaTotal})`],
              ['major', '主流常设音乐奖 / 金像奖'],
              ['other', '其他海内外颁奖礼'],
              ['honor', '社会荣誉']
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`pill${groupFilter === id ? ' active' : ''}`}
              onClick={() => {
                setGroupFilter(id);
                setCeremonyFilter('all');
                setVisibleLimit(PAGE_STEP);
              }}
            >
              {t(label)}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: '0.6rem', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
        {t(`当前匹配 ${filtered.length} 条记录（正在展示前 ${visibleItems.length} 条）`)}
      </div>

      <div className="table-wrap">
        <table className="archive-table">
          <thead>
            <tr>
              <th style={{ width: '68px' }}>{t('年份')}</th>
              <th style={{ width: '215px' }}>{t('颁奖礼 / 颁发机构')}</th>
              <th>{t('奖项类别')}</th>
              <th>{t('入围 / 获奖作品或对象')}</th>
              <th style={{ width: '88px' }}>{t('结果')}</th>
            </tr>
          </thead>
          <tbody>
            {visibleItems.map((item) => (
              <tr key={item.id}>
                <td className="font-mono" style={{ color: 'var(--ink-muted)' }}>
                  {item.year}
                </td>
                <td>
                  <div style={{ fontWeight: 600 }}>{t(item.ceremony)}</div>
                  {item.edition && (
                    <div style={{ fontSize: '0.76rem', color: 'var(--accent)' }}>{t(item.edition)}</div>
                  )}
                </td>
                <td>
                  <div style={{ fontWeight: 500 }}>{t(item.category)}</div>
                  {item.note && (
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', marginTop: '0.12rem' }}>
                      {t(item.note)}
                    </div>
                  )}
                </td>
                <td style={{ color: 'var(--ink-secondary)' }}>{t(item.work)}</td>
                <td>
                  <span className={`tag ${item.outcome === 'won' ? 'tag-gold' : ''}`}>
                    {item.outcome === 'won' ? t('获奖') : t('入围')}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {visibleItems.length < filtered.length && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', marginTop: '1rem' }}>
          <button
            type="button"
            className="btn"
            onClick={() => setVisibleLimit((n) => n + PAGE_STEP)}
          >
            {t(`继续加载更多（剩余 ${filtered.length - visibleItems.length} 条）`)}
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => setVisibleLimit(filtered.length)}
          >
            {t(`一次性展开全部 ${filtered.length} 条`)}
          </button>
        </div>
      )}
    </div>
  );
}
