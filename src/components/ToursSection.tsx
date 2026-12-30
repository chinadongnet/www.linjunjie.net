import { Award, MapPin, Mic2, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CITY_COORDS,
  getAllWorldTourStops,
  getOtherConcertStops,
  type MapFocusPresetId,
  type NormalizedStopItem
} from '../data/tourGeo';
import {
  CONCERT_TOURS,
  GUEST_APPEARANCES,
  OTHER_CONCERTS,
  TOUR_RECORDS
} from '../data/tours';
import { normalizeForSearch } from '../utils/textNormalize';
import { TourWorldMap } from './TourWorldMap';

interface ToursSectionProps {
  initialTourId?: string;
  initialQuery?: string;
  initialFocusPreset?: MapFocusPresetId;
  initialViewMode?: 'flat' | 'globe';
  initialShowAllTours?: boolean;
  navNonce?: number;
  t: (text: string) => string;
}

type TourTab = 'world-tours' | 'other-concerts' | 'guests' | 'records';

function isKnownMapCity(name: string): boolean {
  return name === '全球' || Boolean(CITY_COORDS[name]);
}

export function ToursSection({
  initialTourId,
  initialQuery = '',
  initialFocusPreset = 'world',
  initialViewMode = 'flat',
  initialShowAllTours = false,
  navNonce = 0,
  t
}: ToursSectionProps) {
  const [tab, setTab] = useState<TourTab>('world-tours');
  const [selectedId, setSelectedId] = useState<string>(initialTourId ?? CONCERT_TOURS[0].id);
  const [searchAllTours, setSearchAllTours] = useState<boolean>(
    () => initialShowAllTours || Boolean(!initialTourId && initialQuery)
  );
  const [selectedMapCity, setSelectedMapCity] = useState<string | null>(() =>
    initialQuery && isKnownMapCity(initialQuery) ? initialQuery : null
  );
  const [query, setQuery] = useState<string>(() =>
    initialQuery && isKnownMapCity(initialQuery) ? '' : initialQuery
  );
  const [includeOtherOnMap, setIncludeOtherOnMap] = useState(false);
  const [otherCat, setOtherCat] = useState<string>('all');
  const tableAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialTourId) {
      if (CONCERT_TOURS.some((tour) => tour.id === initialTourId)) {
        setTab('world-tours');
        setSelectedId(initialTourId);
        setSearchAllTours(false);
        setIncludeOtherOnMap(false);
      } else if (OTHER_CONCERTS.some((c) => c.id === initialTourId)) {
        setTab('other-concerts');
      } else if (GUEST_APPEARANCES.some((g) => g.id === initialTourId)) {
        setTab('guests');
      }
    } else if (initialShowAllTours) {
      setTab('world-tours');
      setSearchAllTours(true);
    }

    if (initialQuery) {
      if (isKnownMapCity(initialQuery)) {
        setSelectedMapCity(initialQuery);
        setQuery('');
      } else {
        setSelectedMapCity(null);
        setQuery(initialQuery);
      }
    } else {
      setSelectedMapCity(null);
      setQuery('');
    }
  }, [initialTourId, initialQuery, initialShowAllTours, navNonce]);

  const activeTour = useMemo(
    () => CONCERT_TOURS.find((tour) => tour.id === selectedId) ?? CONCERT_TOURS[0],
    [selectedId]
  );

  const totalShowsAll = useMemo(
    () => CONCERT_TOURS.reduce((sum, item) => sum + item.totalShows, 0),
    []
  );

  const allStopsFlat = useMemo<NormalizedStopItem[]>(() => getAllWorldTourStops(), []);
  const otherConcertStopsFlat = useMemo<NormalizedStopItem[]>(() => getOtherConcertStops(), []);

  const activeTourStopsFlat = useMemo<NormalizedStopItem[]>(
    () =>
      activeTour.stops.map((stop, idx) => ({
        id: `${activeTour.id}-${stop.showNo}-${stop.date}-${idx}`,
        tourId: activeTour.id,
        tourTitle: activeTour.title.replace('世界巡回演唱会', ''),
        showNo: stop.showNo,
        date: stop.date,
        region: stop.region,
        city: stop.city,
        venue: stop.venue,
        guest: stop.guest,
        phase: stop.phase
      })),
    [activeTour]
  );

  const mapStops = useMemo<NormalizedStopItem[]>(() => {
    if (!searchAllTours) return activeTourStopsFlat;
    return includeOtherOnMap ? [...allStopsFlat, ...otherConcertStopsFlat] : allStopsFlat;
  }, [searchAllTours, activeTourStopsFlat, includeOtherOnMap, allStopsFlat, otherConcertStopsFlat]);

  const displayedStops = useMemo(() => {
    const q = normalizeForSearch(query);
    return mapStops.filter((stop) => {
      if (selectedMapCity && stop.city !== selectedMapCity) return false;
      if (!q) return true;
      return normalizeForSearch(
        `${stop.tourTitle} ${stop.date} ${stop.region} ${stop.city} ${stop.venue} ${stop.guest ?? ''} ${stop.phase ?? ''} ${stop.note ?? ''}`
      ).includes(q);
    });
  }, [mapStops, selectedMapCity, query]);

  const filteredOtherConcerts = useMemo(() => {
    const q = normalizeForSearch(query);
    return OTHER_CONCERTS.filter((c) => {
      if (otherCat !== 'all' && c.category !== otherCat) return false;
      if (!q) return true;
      return normalizeForSearch(`${c.name} ${c.category} ${c.date} ${c.region} ${c.city} ${c.venue} ${c.note ?? ''}`).includes(q);
    });
  }, [otherCat, query]);

  const filteredGuests = useMemo(() => {
    const q = normalizeForSearch(query);
    return GUEST_APPEARANCES.filter((g) => {
      if (!q) return true;
      return normalizeForSearch(`${g.date} ${g.artist} ${g.concert} ${g.location} ${g.songs}`).includes(q);
    });
  }, [query]);

  return (
    <div>
      <header className="section-header">
        <div>
          <h1 className="section-title font-serif">{t('演唱会与公开舞台全档案')}</h1>
          <p className="section-desc">
            {t(
              `完整逐场收录 2006—2025 年 6 轮世界巡演全部 ${totalShowsAll} 场精确日期、城市、场馆与嘉宾，另收录 ${OTHER_CONCERTS.length} 场单独/线上/合作演唱会与音乐节（含 2026 新加坡 F1）、${GUEST_APPEARANCES.length} 次担任嘉宾与 ${TOUR_RECORDS.length} 项公开演唱会纪录。`
            )}
          </p>
        </div>
        <div className="pill-bar">
          <button
            type="button"
            className={`pill${tab === 'world-tours' ? ' active' : ''}`}
            onClick={() => {
              setTab('world-tours');
              setQuery('');
            }}
          >
            {t(`六轮世界巡演 (${totalShowsAll}场)`)}
          </button>
          <button
            type="button"
            className={`pill${tab === 'other-concerts' ? ' active' : ''}`}
            onClick={() => {
              setTab('other-concerts');
              setQuery('');
            }}
          >
            {t(`专场与音乐节 (${OTHER_CONCERTS.length})`)}
          </button>
          <button
            type="button"
            className={`pill${tab === 'guests' ? ' active' : ''}`}
            onClick={() => {
              setTab('guests');
              setQuery('');
            }}
          >
            {t(`担任嘉宾 (${GUEST_APPEARANCES.length})`)}
          </button>
          <button
            type="button"
            className={`pill${tab === 'records' ? ' active' : ''}`}
            onClick={() => {
              setTab('records');
              setQuery('');
            }}
          >
            {t(`公开纪录 (${TOUR_RECORDS.length})`)}
          </button>
        </div>
      </header>

      {tab === 'world-tours' && (
        <>
          <div className="toolbar">
            <div className="pill-bar" style={{ width: '100%' }}>
              <button
                type="button"
                className={`pill${searchAllTours ? ' active' : ''}`}
                onClick={() => {
                  setSearchAllTours(true);
                  setSelectedMapCity(null);
                }}
              >
                {t(`跨全部巡演检索 (${totalShowsAll}场)`)}
              </button>
              {CONCERT_TOURS.map((tour) => (
                <button
                  key={tour.id}
                  type="button"
                  className={`pill${!searchAllTours && tour.id === activeTour.id ? ' active' : ''}`}
                  onClick={() => {
                    setSearchAllTours(false);
                    setIncludeOtherOnMap(false);
                    setSelectedId(tour.id);
                    setSelectedMapCity(null);
                    setQuery('');
                  }}
                >
                  {t(tour.title.replace('世界巡回演唱会', ''))} ({tour.totalShows}
                  {t('场')})
                </button>
              ))}
            </div>
          </div>

          <TourWorldMap
            stops={mapStops}
            isSingleTour={!searchAllTours}
            scopeTitle={
              searchAllTours
                ? includeOtherOnMap
                  ? `全生涯巡演与专场/音乐节全球地图（2006—2026 · ${mapStops.length} 场）`
                  : `六轮世界巡回演唱会全球地图（2006—2025 · ${totalShowsAll} 场）`
                : `${activeTour.title} · 巡演路线图`
            }
            selectedCity={selectedMapCity}
            onSelectCity={setSelectedMapCity}
            initialFocusPreset={initialFocusPreset}
            initialViewMode={initialViewMode}
            includeOtherConcerts={searchAllTours ? includeOtherOnMap : false}
            onToggleIncludeOther={
              searchAllTours ? () => setIncludeOtherOnMap((prev) => !prev) : undefined
            }
            onJumpToTable={() =>
              tableAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            t={t}
          />

          <section className="panel" style={{ marginTop: '1.15rem' }}>
            {!searchAllTours ? (
              <>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '0.8rem',
                    marginBottom: '0.9rem'
                  }}
                >
                  <div>
                    <div className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: 600 }}>
                      TOUR № 0{activeTour.order} · {activeTour.dateRange}
                    </div>
                    <h2 className="font-serif" style={{ margin: '0.2rem 0 0.15rem', fontSize: '1.4rem' }}>
                      {t(activeTour.title)}
                    </h2>
                    <div style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>{activeTour.englishTitle}</div>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    <span className="tag tag-accent font-mono">{activeTour.totalShows} {t('场演出')}</span>
                    <span className="tag font-mono">{activeTour.citiesCount} {t('座城市')}</span>
                    {activeTour.attendanceNote && (
                      <span className="tag tag-gold">{t(activeTour.attendanceNote)}</span>
                    )}
                  </div>
                </div>

                <p style={{ margin: '0 0 0.9rem', fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                  {t(activeTour.summary)}
                </p>

                <div
                  style={{
                    background: 'var(--bg-subtle)',
                    borderRadius: '8px',
                    padding: '0.8rem 1rem',
                    marginBottom: '1rem'
                  }}
                >
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                    {t('公开里程碑摘要')}
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                    {activeTour.highlights.map((hl) => (
                      <li key={hl} style={{ marginBottom: '0.2rem' }}>
                        {t(hl)}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            ) : (
              <div style={{ marginBottom: '0.85rem' }}>
                <h2 className="font-serif" style={{ margin: '0 0 0.25rem', fontSize: '1.25rem' }}>
                  {t(`跨全部 6 轮巡演逐场检索（共 ${totalShowsAll} 场）`)}
                </h2>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                  {t('可输入任意城市（如“台北”“北京”“新加坡”“伦敦”）、场馆（如“鸟巢”“小巨蛋”）或嘉宾姓名（如“孙燕姿”“蔡依林”“五月天”）跨 20 年一键查找。')}
                </p>
              </div>
            )}

            <div
              ref={tableAnchorRef}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.6rem',
                marginBottom: '0.75rem',
                scrollMarginTop: '5.5rem'
              }}
            >
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '0.98rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <MapPin size={16} style={{ color: 'var(--accent)' }} />
                  {t(`逐场场次明细（当前显示 ${displayedStops.length} 场）`)}
                </h3>
                {selectedMapCity && (
                  <button
                    type="button"
                    className="pill active pill-compact"
                    onClick={() => setSelectedMapCity(null)}
                    title={t('点击清除地图城市筛选')}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}
                  >
                    <span>{t(`地图已选：${selectedMapCity}`)}</span>
                    <X size={12} />
                  </button>
                )}
              </div>
              <input
                type="search"
                className="input-box"
                style={{ maxWidth: '320px', flex: '0 1 320px' }}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('按城市、日期、场馆或嘉宾筛选…')}
              />
            </div>

            <div className="table-wrap">
              <table className="archive-table">
                <thead>
                  <tr>
                    <th style={{ width: '64px' }}>{t('场次')}</th>
                    {searchAllTours && <th style={{ width: '155px' }}>{t('所属巡演')}</th>}
                    <th style={{ width: '112px' }}>{t('演出日期')}</th>
                    <th style={{ width: '105px' }}>{t('国家 / 地区')}</th>
                    <th style={{ width: '105px' }}>{t('城市')}</th>
                    <th>{t('演出场馆')}</th>
                    <th style={{ width: '185px' }}>{t('公开嘉宾')}</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedStops.map((stop, idx) => (
                    <tr key={`${stop.tourId}-${stop.showNo}-${stop.date}-${idx}`}>
                      <td className="font-mono" style={{ fontWeight: 600 }}>
                        {stop.showNo}
                      </td>
                      {searchAllTours && (
                        <td style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                          {t(stop.tourTitle)}
                        </td>
                      )}
                      <td className="font-mono" style={{ color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>
                        {stop.date}
                      </td>
                      <td>{t(stop.region)}</td>
                      <td style={{ fontWeight: 600 }}>{t(stop.city)}</td>
                      <td>
                        <div>{t(stop.venue)}</div>
                        {stop.phase && !searchAllTours && (
                          <div style={{ fontSize: '0.73rem', color: 'var(--ink-muted)', marginTop: '0.1rem' }}>
                            {t(stop.phase)}
                          </div>
                        )}
                        {stop.note && (
                          <div style={{ fontSize: '0.73rem', color: 'var(--ink-muted)', marginTop: '0.1rem' }}>
                            {t(stop.note)}
                          </div>
                        )}
                      </td>
                      <td style={{ fontSize: '0.82rem', color: stop.guest ? 'var(--accent)' : 'var(--ink-muted)' }}>
                        {stop.guest ? t(stop.guest) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {tab === 'other-concerts' && (
        <div>
          <div className="toolbar">
            <input
              type="search"
              className="input-box"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('按演出名称、城市、场地、曲目或年份筛选…')}
            />
            <div className="pill-bar">
              {(['all', '单独演唱会', '线上演唱会', '合作演唱会', '音乐节'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`pill${otherCat === cat ? ' active' : ''}`}
                  onClick={() => setOtherCat(cat)}
                >
                  {cat === 'all' ? t(`全部 (${OTHER_CONCERTS.length})`) : t(cat)}
                </button>
              ))}
            </div>
          </div>

          <div className="table-wrap">
            <table className="archive-table">
              <thead>
                <tr>
                  <th style={{ width: '110px' }}>{t('日期')}</th>
                  <th style={{ width: '108px' }}>{t('类别')}</th>
                  <th>{t('演出名称与公开歌单 / 备注')}</th>
                  <th style={{ width: '130px' }}>{t('国家 / 城市')}</th>
                  <th style={{ width: '195px' }}>{t('场地 / 平台')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredOtherConcerts.map((oc) => (
                  <tr key={oc.id}>
                    <td className="font-mono" style={{ color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>
                      {oc.date}
                    </td>
                    <td>
                      <span className={`tag ${oc.category === '音乐节' ? 'tag-gold' : 'tag-accent'}`}>
                        {t(oc.category)}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{t(oc.name)}</div>
                      {oc.note && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', marginTop: '0.18rem' }}>
                          {t(oc.note)}
                        </div>
                      )}
                    </td>
                    <td>
                      {t(oc.region)} · <strong>{t(oc.city)}</strong>
                    </td>
                    <td style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>{t(oc.venue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'guests' && (
        <div>
          <div className="toolbar">
            <input
              type="search"
              className="input-box"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('按主办歌手、演唱会名称、地点或合唱曲目筛选…')}
            />
            <span className="tag">
              <Mic2 size={13} /> {t(`共收录 ${filteredGuests.length} 次公开担任演唱会嘉宾记录`)}
            </span>
          </div>

          <div className="table-wrap">
            <table className="archive-table">
              <thead>
                <tr>
                  <th style={{ width: '112px' }}>{t('日期')}</th>
                  <th style={{ width: '135px' }}>{t('邀请歌手')}</th>
                  <th>{t('演唱会名称')}</th>
                  <th style={{ width: '175px' }}>{t('演出地点')}</th>
                  <th>{t('公开合作曲目')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredGuests.map((g) => (
                  <tr key={g.id}>
                    <td className="font-mono" style={{ color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>
                      {g.date}
                    </td>
                    <td style={{ fontWeight: 600 }}>{t(g.artist)}</td>
                    <td>{t(g.concert)}</td>
                    <td style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)' }}>{t(g.location)}</td>
                    <td style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)' }}>{t(g.songs)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'records' && (
        <section className="panel">
          <h2 className="panel-title font-serif">
            <Award size={18} style={{ color: 'var(--gold)' }} />
            {t(`公开巡演纪录台账（共 ${TOUR_RECORDS.length} 项）`)}
          </h2>
          <div className="grid-2">
            {TOUR_RECORDS.map((rec) => (
              <article
                key={rec.id}
                style={{
                  padding: '0.9rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  background: 'var(--bg)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <span className="tag tag-accent">
                    <Sparkles size={12} /> {t(rec.tour)}
                  </span>
                  <span className="font-mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                    {t(rec.time)}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '0.87rem', color: 'var(--ink-secondary)' }}>
                  {t(rec.record)}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
