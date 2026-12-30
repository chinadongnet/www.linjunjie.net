import { ArrowRight, Compass, Globe, Globe2, Map as MapIcon } from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  aggregateTourStopsGeo,
  type CityMapNode,
  getAllWorldTourStops,
  MACRO_REGIONS,
  type MacroRegionId,
  type MapFocusPresetId
} from '../data/tourGeo';
import {
  GLOBE_OUTLINE_PATH,
  GRATICULE_PATH,
  MAP_VIEW_HEIGHT,
  MAP_VIEW_WIDTH,
  WORLD_LAND_PATH
} from '../data/worldMapGeo';
import { playSoundFx } from '../utils/soundFx';
import { TourGlobe3D } from './TourGlobe3D';

interface HomeTourMapProps {
  onSelectCity: (city: string) => void;
  onSelectRegion: (preset: MapFocusPresetId) => void;
  onOpenFullMap: () => void;
  t: (text: string) => string;
}

const HOME_LABELED_HUBS = new Set([
  '新加坡',
  '北京',
  '香港',
  '台北',
  '上海',
  '吉隆坡',
  '伦敦',
  '悉尼',
  '墨尔本',
  '洛杉矶',
  '纽约',
  '多伦多',
  '横滨'
]);

const HOME_PULSE_HUBS = new Set(['新加坡', '北京', '香港', '台北', '伦敦', '悉尼', '纽约']);

function labelOffset(dir: CityMapNode['labelDir'], r: number): {
  dx: number;
  dy: number;
  anchor: 'start' | 'middle' | 'end';
} {
  const d = r + 4;
  switch (dir) {
    case 'n':
      return { dx: 0, dy: -d, anchor: 'middle' };
    case 's':
      return { dx: 0, dy: d * 1.45, anchor: 'middle' };
    case 'e':
      return { dx: d * 1.15, dy: 3.5, anchor: 'start' };
    case 'w':
      return { dx: -d * 1.15, dy: 3.5, anchor: 'end' };
    case 'ne':
      return { dx: d * 0.9, dy: -d * 0.65, anchor: 'start' };
    case 'nw':
      return { dx: -d * 0.9, dy: -d * 0.65, anchor: 'end' };
    case 'se':
      return { dx: d * 0.9, dy: d * 1.15, anchor: 'start' };
    case 'sw':
      return { dx: -d * 0.9, dy: d * 1.15, anchor: 'end' };
  }
}

export function HomeTourMap({
  onSelectCity,
  onSelectRegion,
  onOpenFullMap,
  t
}: HomeTourMapProps) {
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);
  const [hoveredRegion, setHoveredRegion] = useState<MacroRegionId | null>(null);
  const [viewMode, setViewMode] = useState<'flat' | 'globe'>('flat');
  const svgRef = useRef<SVGSVGElement | null>(null);

  const { geo, totalShows } = useMemo(() => {
    const allStops = getAllWorldTourStops();
    return {
      geo: aggregateTourStopsGeo(allStops, { buildSequentialArcs: false }),
      totalShows: allStops.length
    };
  }, []);

  /** 重叠密集区域（如台北/桃园、香港/深圳）根据光标实际 SVG 坐标命中距离最近的真实城市 */
  const resolveNearestCity = useCallback(
    (clientX: number, clientY: number, fallbackCity: string): string => {
      if (clientX === 0 && clientY === 0) return fallbackCity;
      const svg = svgRef.current;
      if (!svg) return fallbackCity;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return fallbackCity;
      const svgX = ((clientX - rect.left) / rect.width) * MAP_VIEW_WIDTH;
      const svgY = ((clientY - rect.top) / rect.height) * MAP_VIEW_HEIGHT;
      let bestCity = fallbackCity;
      let bestDist = Infinity;
      for (const c of geo.cities) {
        const d = Math.hypot(c.x - svgX, c.y - svgY);
        if (d <= 12 && d < bestDist - 0.05) {
          bestDist = d;
          bestCity = c.city;
        }
      }
      return bestCity;
    },
    [geo.cities]
  );

  const hoveredNode = useMemo(
    () => (hoveredCity ? geo.cities.find((c) => c.city === hoveredCity) ?? null : null),
    [geo.cities, hoveredCity]
  );

  // 首页简图同样应用轻量防重叠标签排布，保证任何状态下零文字遮挡
  const visibleHomeLabels = useMemo(() => {
    const allowed = new Set<string>();
    const placed: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const sorted = [...geo.cities].sort((a, b) => {
      if (a.city === hoveredCity) return -1;
      if (b.city === hoveredCity) return 1;
      const aHub = HOME_LABELED_HUBS.has(a.city) ? 1 : 0;
      const bHub = HOME_LABELED_HUBS.has(b.city) ? 1 : 0;
      if (aHub !== bHub) return bHub - aHub;
      return b.showsCount - a.showsCount;
    });
    for (const node of sorted) {
      const isForced = node.city === hoveredCity;
      const isHub = HOME_LABELED_HUBS.has(node.city);
      const matchesRegion = hoveredRegion === null || node.macroRegion === hoveredRegion;
      if (!isForced && (!isHub || !matchesRegion)) continue;

      const baseR = isHub
        ? Math.min(7.2, 3.3 + Math.sqrt(node.showsCount) * 0.95)
        : Math.min(4.6, 2.1 + Math.sqrt(node.showsCount) * 0.65);
      const { dx, dy, anchor } = labelOffset(node.labelDir, isForced ? baseR * 1.38 : baseR);
      const lx = node.x + dx;
      const ly = node.y + dy;
      const textW = node.city.length * 10 + 7;
      const textH = 13.5;
      const x1 = anchor === 'start' ? lx - 2 : anchor === 'end' ? lx - textW + 2 : lx - textW / 2;
      const x2 = x1 + textW;
      const y1 = ly - textH * 0.78;
      const y2 = y1 + textH;
      const collides =
        !isForced &&
        placed.some((b) => !(x2 < b.x1 || x1 > b.x2 || y2 < b.y1 || y1 > b.y2));
      if (!collides) {
        allowed.add(node.city);
        placed.push({ x1, y1, x2, y2 });
      }
    }
    return allowed;
  }, [geo.cities, hoveredCity, hoveredRegion]);

  const tooltipStyle = useMemo(() => {
    if (!hoveredNode) return null;
    const pctX = (hoveredNode.x / MAP_VIEW_WIDTH) * 100;
    const pctY = (hoveredNode.y / MAP_VIEW_HEIGHT) * 100;
    return {
      left: `${Math.max(12, Math.min(88, pctX))}%`,
      top: `${Math.max(16, Math.min(86, pctY))}%`,
      placeBelow: pctY < 28
    };
  }, [hoveredNode]);

  return (
    <section
      className="panel home-tour-map-panel"
      style={{ marginBottom: '1.5rem' }}
      aria-label={t('世界巡演全球足迹简图')}
    >
      <div className="tour-map-header" style={{ marginBottom: '0.75rem' }}>
        <div>
          <div className="tour-map-kicker font-mono">
            <Compass size={13} />
            <span>{t('GLOBAL TOUR FOOTPRINT · 2006—2025')}</span>
          </div>
          <h2 className="panel-title font-serif" style={{ margin: '0.15rem 0 0.2rem' }}>
            {t('世界巡演全球足迹简图')}
          </h2>
          <p className="tour-map-sub">
            {t(
              `覆盖 ${geo.uniqueRegionsCount} 个国家/地区、${geo.cities.length} 座城市共 ${totalShows} 场世界巡演（含 ${geo.onlineStops.length} 场全球线上）；点击城市或区域直达完整巡演地图与逐场明细。`
            )}
          </p>
        </div>

        <div className="tour-map-actions">
          <div className="map-mode-switch" role="group" aria-label={t('切换平面地图或 3D 地球仪')}>
            <button
              type="button"
              className={`map-mode-btn${viewMode === 'flat' ? ' active' : ''}`}
              onClick={() => {
                setViewMode('flat');
                playSoundFx('nav');
              }}
            >
              <MapIcon size={13} />
              <span>{t('平面')}</span>
            </button>
            <button
              type="button"
              className={`map-mode-btn${viewMode === 'globe' ? ' active' : ''}`}
              onClick={() => {
                setViewMode('globe');
                playSoundFx('nav');
              }}
            >
              <Globe2 size={13} />
              <span>{t('3D 地球')}</span>
            </button>
          </div>
          <button type="button" className="btn btn-sm btn-primary" onClick={onOpenFullMap}>
            <span>{t('打开完整交互巡演地图')}</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      <div className="tour-map-stage home-map-stage vt-tour-atlas">
        {viewMode === 'globe' ? (
          <TourGlobe3D
            cities={geo.cities}
            arcs={geo.arcs}
            onSelectCity={onSelectCity}
            compact
            t={t}
          />
        ) : (
          <>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${MAP_VIEW_WIDTH} ${MAP_VIEW_HEIGHT}`}
          className="tour-map-svg"
          role="img"
          aria-label={t('林俊杰 2006 至 2025 世界巡回演唱会全球足迹简化地图')}
        >
          <defs>
            <clipPath id="home-globe-clip">
              <path d={GLOBE_OUTLINE_PATH} />
            </clipPath>
            <radialGradient id="home-ocean-grad" cx="50%" cy="46%" r="60%">
              <stop offset="0%" stopColor="var(--bg)" stopOpacity="0.96" />
              <stop offset="100%" stopColor="var(--bg-subtle)" stopOpacity="0.98" />
            </radialGradient>
          </defs>

          <path
            d={GLOBE_OUTLINE_PATH}
            fill="url(#home-ocean-grad)"
            stroke="var(--border-strong)"
            strokeWidth="1.05"
          />

          <path
            d={GRATICULE_PATH}
            clipPath="url(#home-globe-clip)"
            fill="none"
            stroke="var(--border)"
            strokeWidth="0.55"
            strokeDasharray="3 3"
            opacity="0.65"
            pointerEvents="none"
          />

          <path
            d={WORLD_LAND_PATH}
            clipPath="url(#home-globe-clip)"
            fillRule="evenodd"
            className="map-land-path"
            strokeWidth="0.6"
          />

          {/* 洲际动态流光航线 */}
          <g clipPath="url(#home-globe-clip)" pointerEvents="none">
            {geo.arcs.map((arc) => {
              const isRelatedToCity =
                hoveredCity !== null && (arc.fromCity === hoveredCity || arc.toCity === hoveredCity);
              const opacity = hoveredCity ? (isRelatedToCity ? 0.92 : 0.14) : hoveredRegion ? 0.22 : 0.48;
              return (
                <g key={arc.id} opacity={opacity} style={{ transition: 'opacity 0.2s ease' }}>
                  {arc.paths.map((d, pIdx) => (
                    <g key={pIdx}>
                      <path
                        d={d}
                        fill="none"
                        stroke={isRelatedToCity ? 'var(--accent)' : 'var(--gold)'}
                        strokeWidth={isRelatedToCity ? 1.55 : 0.95}
                        opacity="0.32"
                      />
                      <path
                        d={d}
                        fill="none"
                        stroke={isRelatedToCity ? 'var(--accent)' : 'var(--gold)'}
                        strokeWidth={isRelatedToCity ? 1.75 : 1.1}
                        strokeLinecap="round"
                        strokeDasharray="4.5 5.5"
                        className="map-arc-flow"
                      />
                    </g>
                  ))}
                </g>
              );
            })}
          </g>

          {/* 全部巡演城市轻量节点（可悬浮、可点击跳转） */}
          <g>
            {geo.cities.map((node) => {
              const isHovered = hoveredCity === node.city;
              const matchesRegion = hoveredRegion === null || node.macroRegion === hoveredRegion;
              const isHub = HOME_LABELED_HUBS.has(node.city);
              const baseR = isHub
                ? Math.min(7.2, 3.3 + Math.sqrt(node.showsCount) * 0.95)
                : Math.min(4.6, 2.1 + Math.sqrt(node.showsCount) * 0.65);
              const r = isHovered ? baseR * 1.38 : baseR;
              const hitR = Math.max(4.5, r * 1.25);
              const fillColor = node.showsCount >= 6 || isHovered ? 'var(--accent)' : 'var(--gold)';
              const showPulse =
                isHovered || (hoveredRegion === null && hoveredCity === null && HOME_PULSE_HUBS.has(node.city));
              const showLabel = visibleHomeLabels.has(node.city);
              const { dx, dy, anchor } = labelOffset(node.labelDir, r);

              return (
                <g
                  key={node.city}
                  transform={`translate(${node.x}, ${node.y})`}
                  className="map-city-node"
                  opacity={matchesRegion || isHovered ? 1 : 0.2}
                  role="button"
                  tabIndex={0}
                  aria-label={t(`点击查看 ${node.city}（${node.region}）${node.showsCount} 场巡演明细`)}
                  onMouseEnter={(e) =>
                    setHoveredCity(resolveNearestCity(e.clientX, e.clientY, node.city))
                  }
                  onMouseMove={(e) =>
                    setHoveredCity(resolveNearestCity(e.clientX, e.clientY, node.city))
                  }
                  onMouseLeave={() => setHoveredCity(null)}
                  onFocus={() => setHoveredCity(node.city)}
                  onBlur={() => setHoveredCity((prev) => (prev === node.city ? null : prev))}
                  onClick={(e) => onSelectCity(resolveNearestCity(e.clientX, e.clientY, node.city))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectCity(node.city);
                    }
                  }}
                >
                  <circle r={hitR} fill="transparent" />
                  {showPulse && (
                    <circle
                      r={r * 1.5}
                      fill="none"
                      stroke={fillColor}
                      strokeWidth="1.15"
                      className="map-pulse-ring"
                    />
                  )}
                  <circle
                    r={r}
                    fill={fillColor}
                    stroke="var(--bg-elevated)"
                    strokeWidth={isHub || isHovered ? 1.25 : 0.85}
                  />
                  {showLabel && (
                    <text
                      x={dx}
                      y={dy}
                      textAnchor={anchor}
                      fontSize={isHovered ? 10.6 : 9}
                      fontWeight={isHovered || node.showsCount >= 10 ? 700 : 600}
                      className={`map-city-label${isHovered ? ' is-active' : ''}`}
                      strokeWidth="2.8"
                      pointerEvents="none"
                    >
                      {t(node.city)}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {hoveredNode && tooltipStyle && (
          <div
            className={`map-tooltip${tooltipStyle.placeBelow ? ' is-below' : ''}`}
            style={{ left: tooltipStyle.left, top: tooltipStyle.top }}
            role="status"
          >
            <div className="map-tooltip-head">
              <strong>{t(hoveredNode.city)}</strong>
              <span className="map-tooltip-region">{t(hoveredNode.region)}</span>
              <span className="tag tag-accent font-mono">
                {hoveredNode.showsCount} {t('场')}
              </span>
            </div>
            <div className="map-tooltip-meta font-mono">
              {hoveredNode.firstDate === hoveredNode.lastDate
                ? hoveredNode.firstDate
                : `${hoveredNode.firstDate.slice(0, 4)} — ${hoveredNode.lastDate.slice(0, 4)}`}
              <span> · {t(`跨 ${hoveredNode.tourIds.length} 轮巡演`)}</span>
            </div>
            <div className="map-tooltip-hint">{t('点击查看该城市全部场次 →')}</div>
          </div>
        )}
          </>
        )}
      </div>

      {/* 底部五大洲快捷联动入口 */}
      <div className="tour-map-footer">
        <div className="map-macro-strip">
          {MACRO_REGIONS.map((mr) => {
            const stat = geo.macroCounts[mr.id];
            return (
              <button
                key={mr.id}
                type="button"
                className={`map-macro-chip${hoveredRegion === mr.id ? ' is-hovered' : ''}`}
                onMouseEnter={() => setHoveredRegion(mr.id)}
                onMouseLeave={() => setHoveredRegion((prev) => (prev === mr.id ? null : prev))}
                onFocus={() => setHoveredRegion(mr.id)}
                onBlur={() => setHoveredRegion((prev) => (prev === mr.id ? null : prev))}
                onClick={() => onSelectRegion(mr.focusPreset)}
                title={t(`点击跳转巡演地图并聚焦${mr.label}区域`)}
              >
                <span>{t(mr.label)}</span>
                <strong className="font-mono">
                  {stat.shows}
                  {t('场')}
                </strong>
                <span className="map-macro-cities font-mono">
                  {stat.cities}
                  {t('城')}
                </span>
              </button>
            );
          })}
          {geo.onlineStops.length > 0 && (
            <button
              type="button"
              className="map-macro-chip"
              onClick={() => onSelectCity('全球')}
              title={t('查看全球线上演唱会')}
            >
              <Globe size={12} />
              <span>{t('线上')}</span>
              <strong className="font-mono">
                {geo.onlineStops.length}
                {t('场')}
              </strong>
            </button>
          )}
        </div>

        <span className="map-home-tip">
          {t('悬停区域可高亮分布 · 点击任意光点直达巡演档案')}
        </span>
      </div>
    </section>
  );
}
