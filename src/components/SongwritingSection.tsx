import { useMemo, useState } from 'react';
import { SONGWRITING_CREDITS, TOTAL_CAREER_CREATIONS } from '../data/songwriting';
import { buildLicensedSearchLinks } from '../utils/platformLinks';
import { normalizeForSearch } from '../utils/textNormalize';
import { CollabGraph } from './CollabGraph';

interface SongwritingSectionProps {
  initialQuery?: string;
  onJumpToTourGuest?: (artistKeyword: string) => void;
  t: (text: string) => string;
}

export function SongwritingSection({
  initialQuery = '',
  onJumpToTourGuest,
  t
}: SongwritingSectionProps) {
  const [query, setQuery] = useState(initialQuery);
  const [decadeFilter, setDecadeFilter] = useState<'all' | '2000s' | '2010s' | '2020s'>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | '作曲' | '制作' | '编曲' | '作词' | 'she-says'>('all');

  const filtered = useMemo(() => {
    const q = normalizeForSearch(query);
    return SONGWRITING_CREDITS.filter((item) => {
      if (decadeFilter === '2000s' && item.year >= 2010) return false;
      if (decadeFilter === '2010s' && (item.year < 2010 || item.year >= 2020)) return false;
      if (decadeFilter === '2020s' && item.year < 2020) return false;

      if (roleFilter === 'she-says' && !item.selfCoveredInSheSays) return false;
      if (roleFilter !== 'all' && roleFilter !== 'she-says' && !item.roles.includes(roleFilter)) {
        return false;
      }

      if (!q) return true;
      const hay = normalizeForSearch(
        `${item.title} ${item.artist} ${item.album} ${item.roles.join(' ')} ${item.note ?? ''} ${item.year}`
      );
      return hay.includes(q);
    });
  }, [query, decadeFilter, roleFilter]);

  return (
    <div>
      <header className="section-header">
        <div>
          <h1 className="section-title font-serif">{t('为他人创作与制作全档案')}</h1>
          <p className="section-desc">
            {t(
              `林俊杰全生涯已登记创作/编曲/制作曲目累计 ${TOTAL_CAREER_CREATIONS} 首，本页完整收录自 2000 年（吴克群《Where Did You Go》）至 2025 年为其他歌手创作、编曲、制作或合作发表的全部 ${SONGWRITING_CREDITS.length} 首作品台账。`
            )}
          </p>
        </div>
        <span className="tag tag-gold font-mono">{SONGWRITING_CREDITS.length} External Credits</span>
      </header>

      <CollabGraph
        onFilterSongwriting={(artistKey) => setQuery(artistKey)}
        onJumpToTourGuest={onJumpToTourGuest}
        t={t}
      />

      <div className="toolbar">
        <input
          type="search"
          className="input-box"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('按歌名、发表歌手、专辑名、分工或年份搜索…')}
        />
        <div className="pill-bar">
          {(
            [
              ['all', '全部年代'],
              ['2000s', '2000年代'],
              ['2010s', '2010年代'],
              ['2020s', '2020年代']
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`pill${decadeFilter === id ? ' active' : ''}`}
              onClick={() => setDecadeFilter(id)}
            >
              {t(label)}
            </button>
          ))}
        </div>
        <div className="pill-bar" style={{ width: '100%' }}>
          {(
            [
              ['all', `全部作品 (${SONGWRITING_CREDITS.length})`],
              ['作曲', '担任作曲'],
              ['制作', '担任制作'],
              ['编曲', '担任编曲'],
              ['作词', '担任作词'],
              ['she-says', '《她说》自翻唱收录']
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`pill${roleFilter === id ? ' active' : ''}`}
              onClick={() => setRoleFilter(id)}
            >
              {t(label)}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: '0.6rem', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
        {t(`当前匹配 ${filtered.length} 首（共 ${SONGWRITING_CREDITS.length} 首为他人创作/制作/合作作品）`)}
      </div>

      <div className="table-wrap">
        <table className="archive-table">
          <thead>
            <tr>
              <th style={{ width: '68px' }}>{t('年份')}</th>
              <th>{t('歌曲与公开备注')}</th>
              <th style={{ width: '165px' }}>{t('发表歌手')}</th>
              <th style={{ width: '185px' }}>{t('收录专辑')}</th>
              <th style={{ width: '145px' }}>{t('林俊杰参与分工')}</th>
              <th style={{ width: '175px' }}>{t('正版检索')}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => {
              const links = buildLicensedSearchLinks(item.title, item.artist.split(/[（/、]/)[0]);
              return (
                <tr key={item.id}>
                  <td className="font-mono" style={{ color: 'var(--ink-muted)' }}>
                    {item.year}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>《{t(item.title)}》</div>
                    {item.note && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginTop: '0.16rem' }}>
                        {t(item.note)}
                      </div>
                    )}
                  </td>
                  <td style={{ fontWeight: 500 }}>{t(item.artist)}</td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                    {t(item.album)}
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                      {item.roles.map((role) => (
                        <span key={role} className="tag tag-accent">
                          {t(role)}
                        </span>
                      ))}
                      {item.isCoPerform && <span className="tag">{t('共同演唱')}</span>}
                      {item.selfCoveredInSheSays && (
                        <span className="tag tag-gold">{t('《她说》自唱')}</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="link-strip">
                      {links.slice(0, 3).map((lk) => (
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
