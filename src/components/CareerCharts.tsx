import { AWARD_RECORDS } from '../data/awards';
import { STUDIO_ALBUMS } from '../data/discography';
import { CONCERT_TOURS } from '../data/tours';

interface CareerChartsProps {
  t: (text: string) => string;
}

export function CareerCharts({ t }: CareerChartsProps) {
  const chronologicalTours = [...CONCERT_TOURS].sort((a, b) => a.order - b.order);
  const maxShows = Math.max(...chronologicalTours.map((item) => item.totalShows));

  const gmaByEdition = new Map<string, { year: number; won: number; nominated: number }>();
  for (const record of AWARD_RECORDS.filter((a) => a.group === 'gma')) {
    const key = record.edition ?? String(record.year);
    const cur = gmaByEdition.get(key) ?? { year: record.year, won: 0, nominated: 0 };
    if (record.outcome === 'won') cur.won += 1;
    else cur.nominated += 1;
    gmaByEdition.set(key, cur);
  }
  const gmaSeries = Array.from(gmaByEdition.entries())
    .map(([edition, vals]) => ({ edition, ...vals, total: vals.won + vals.nominated }))
    .sort((a, b) => a.year - b.year);

  const eraCounts = [
    {
      label: '海蝶时期 (2003–2010)',
      albums: STUDIO_ALBUMS.filter((a) => a.era === 'ocean-butterflies').length,
      tracks: STUDIO_ALBUMS.filter((a) => a.era === 'ocean-butterflies').reduce(
        (sum, a) => sum + a.tracks.length,
        0
      )
    },
    {
      label: '华纳时期 (2011–2021)',
      albums: STUDIO_ALBUMS.filter((a) => a.era === 'warner').length,
      tracks: STUDIO_ALBUMS.filter((a) => a.era === 'warner').reduce((sum, a) => sum + a.tracks.length, 0)
    },
    {
      label: '独立厂牌 (2022–2026)',
      albums: STUDIO_ALBUMS.filter((a) => a.era === 'independent').length,
      tracks: STUDIO_ALBUMS.filter((a) => a.era === 'independent').reduce(
        (sum, a) => sum + a.tracks.length,
        0
      )
    }
  ];

  return (
    <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
      <section className="panel" aria-label={t('世界巡回演唱会场次演进图')}>
        <h3 className="panel-title font-serif">{t('世界巡演场次演进图（2006—2025）')}</h3>
        <p style={{ margin: '0 0 0.85rem', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
          {t('全部 233 场均已录入逐场日期、城市、场馆与嘉宾，JJ20 与 FINAL LAP 合计 104 场。')}
        </p>
        <svg viewBox="0 0 540 245" className="svg-chart" role="img" aria-label={t('世界巡演场次柱状图')}>
          {chronologicalTours.map((tour, idx) => {
            const y = 14 + idx * 32;
            const barWidth = Math.max(12, Math.round((tour.totalShows / maxShows) * 285));
            const shortName =
              tour.id === 'tour-jj20-final-lap'
                ? 'JJ20 FINAL LAP'
                : tour.id === 'tour-jj20'
                  ? 'JJ20 世界巡演'
                  : tour.id === 'tour-sanctuary'
                    ? '圣所 1.0/2.0/终点站'
                    : tour.id === 'tour-timeline'
                      ? '时线 / 新地球'
                      : tour.id === 'tour-i-am'
                        ? 'I AM 巡演'
                        : tour.id === 'tour-jj-2009'
                          ? '杰伴 2009'
                          : '就是俊杰';
            return (
              <g key={tour.id} transform={`translate(0, ${y})`}>
                <text x="0" y="15" fontSize="11.5" fill="var(--ink-secondary)">
                  {t(shortName)}
                </text>
                <rect x="148" y="3" width="290" height="17" rx="4" fill="var(--bg-subtle)" />
                <rect
                  x="148"
                  y="3"
                  width={barWidth}
                  height="17"
                  rx="4"
                  fill={tour.order >= 6 ? 'var(--accent)' : 'var(--gold)'}
                  opacity={tour.order >= 6 ? 0.92 : 0.72}
                />
                <text
                  x={148 + barWidth + 8}
                  y="15"
                  fontSize="11.5"
                  fontWeight="600"
                  fill="var(--ink)"
                  className="font-mono"
                >
                  {tour.totalShows} 场 ({tour.startYear})
                </text>
              </g>
            );
          })}
        </svg>
      </section>

      <section className="panel" aria-label={t('台湾金曲奖历届入围与获奖图谱')}>
        <h3 className="panel-title font-serif">{t('台湾金曲奖入围与获奖走势（第 15–35 届）')}</h3>
        <p style={{ margin: '0 0 0.85rem', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
          {t('深色段代表最终获奖（4 项），浅色段代表其余入围（累计 22 项次）；全站共收录 482 条奖项记录。')}
        </p>
        <svg viewBox="0 0 540 205" className="svg-chart" role="img" aria-label={t('金曲奖入围与获奖柱状图')}>
          <line x1="28" y1="162" x2="520" y2="162" stroke="var(--border-strong)" strokeWidth="1" />
          {gmaSeries.map((pt, idx) => {
            const colWidth = 480 / gmaSeries.length;
            const x = 36 + idx * colWidth;
            const unitH = 21;
            const totalH = pt.total * unitH;
            const wonH = pt.won * unitH;
            return (
              <g key={pt.edition}>
                <rect
                  x={x}
                  y={162 - totalH}
                  width="26"
                  height={totalH}
                  rx="3"
                  fill="var(--gold)"
                  opacity="0.35"
                />
                {pt.won > 0 && (
                  <rect
                    x={x}
                    y={162 - wonH}
                    width="26"
                    height={wonH}
                    rx="3"
                    fill="var(--accent)"
                  />
                )}
                <text
                  x={x + 13}
                  y={162 - totalH - 6}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="var(--ink)"
                  className="font-mono"
                >
                  {pt.won > 0 ? `${pt.won}胜/${pt.total}` : `${pt.total}`}
                </text>
                <text
                  x={x + 13}
                  y="179"
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="var(--ink-secondary)"
                >
                  {t(pt.edition)}
                </text>
                <text
                  x={x + 13}
                  y="194"
                  textAnchor="middle"
                  fontSize="9.5"
                  fill="var(--ink-muted)"
                  className="font-mono"
                >
                  {pt.year}
                </text>
              </g>
            );
          })}
        </svg>

        <div
          style={{
            marginTop: '0.85rem',
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--border)',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: '0.6rem'
          }}
        >
          {eraCounts.map((e) => (
            <div key={e.label} style={{ fontSize: '0.76rem' }}>
              <div style={{ color: 'var(--ink-muted)' }}>{t(e.label)}</div>
              <div style={{ fontWeight: 700, marginTop: '0.12rem' }}>
                {e.albums} {t('张专辑')} · {e.tracks} {t('首曲目')}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
