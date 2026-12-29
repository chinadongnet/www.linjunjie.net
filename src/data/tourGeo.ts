import { CONCERT_TOURS, OTHER_CONCERTS } from './tours';
import { MAP_VIEW_HEIGHT, MAP_VIEW_WIDTH, projectGeo } from './worldMapGeo';

export type MacroRegionId = 'east-asia' | 'se-asia' | 'oceania' | 'north-america' | 'europe';

export type MapFocusPresetId = 'world' | 'east-asia' | 'se-oceania' | 'north-america' | 'europe';

export interface CityCoordMeta {
  city: string;
  region: string;
  macroRegion: MacroRegionId;
  lon: number;
  lat: number;
  /** 是否在首页简化地图与全球缩放视图中优先标注名称 */
  majorHub?: boolean;
  /** 首页/全球视图文字偏移方向，避免邻近大城重叠 */
  labelDir?: 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';
}

export interface MapViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MapFocusPreset {
  id: MapFocusPresetId;
  label: string;
  shortLabel: string;
  viewBox: MapViewBox;
}

export interface MacroRegionMeta {
  id: MacroRegionId;
  label: string;
  focusPreset: MapFocusPresetId;
}

export const MACRO_REGIONS: MacroRegionMeta[] = [
  { id: 'east-asia', label: '东亚', focusPreset: 'east-asia' },
  { id: 'se-asia', label: '东南亚', focusPreset: 'se-oceania' },
  { id: 'north-america', label: '北美', focusPreset: 'north-america' },
  { id: 'oceania', label: '大洋洲', focusPreset: 'se-oceania' },
  { id: 'europe', label: '欧洲', focusPreset: 'europe' }
];

/**
 * 覆盖巡演年表全部 69 座世界巡演实体城市 + 7 座专场/音乐节独有城市（共 76 城）的精确经纬度。
 * 线上演出（city === '全球'）以独立线上徽章展示，不强行落点于海底。
 */
export const CITY_COORDS: Record<string, CityCoordMeta> = {
  // === 东亚（中国大陆、台湾、香港、澳门、日本、韩国） ===
  北京: { city: '北京', region: '中国大陆', macroRegion: 'east-asia', lon: 116.4074, lat: 39.9042, majorHub: true, labelDir: 'nw' },
  天津: { city: '天津', region: '中国大陆', macroRegion: 'east-asia', lon: 117.201, lat: 39.0842, labelDir: 'e' },
  上海: { city: '上海', region: '中国大陆', macroRegion: 'east-asia', lon: 121.4737, lat: 31.2304, majorHub: true, labelDir: 'e' },
  南京: { city: '南京', region: '中国大陆', macroRegion: 'east-asia', lon: 118.7969, lat: 32.0603, labelDir: 'nw' },
  武汉: { city: '武汉', region: '中国大陆', macroRegion: 'east-asia', lon: 114.3055, lat: 30.5928, labelDir: 'sw' },
  成都: { city: '成都', region: '中国大陆', macroRegion: 'east-asia', lon: 104.0668, lat: 30.5728, majorHub: true, labelDir: 'w' },
  重庆: { city: '重庆', region: '中国大陆', macroRegion: 'east-asia', lon: 106.5516, lat: 29.563, labelDir: 'se' },
  广州: { city: '广州', region: '中国大陆', macroRegion: 'east-asia', lon: 113.2644, lat: 23.1291, labelDir: 'nw' },
  深圳: { city: '深圳', region: '中国大陆', macroRegion: 'east-asia', lon: 114.0579, lat: 22.5431, labelDir: 'e' },
  济南: { city: '济南', region: '中国大陆', macroRegion: 'east-asia', lon: 117.12, lat: 36.6512, labelDir: 's' },
  南宁: { city: '南宁', region: '中国大陆', macroRegion: 'east-asia', lon: 108.3665, lat: 22.817, labelDir: 'w' },
  杭州: { city: '杭州', region: '中国大陆', macroRegion: 'east-asia', lon: 120.1551, lat: 30.2741, labelDir: 'se' },
  南昌: { city: '南昌', region: '中国大陆', macroRegion: 'east-asia', lon: 115.8581, lat: 28.682, labelDir: 'se' },
  哈尔滨: { city: '哈尔滨', region: '中国大陆', macroRegion: 'east-asia', lon: 126.535, lat: 45.8038, labelDir: 'e' },
  青岛: { city: '青岛', region: '中国大陆', macroRegion: 'east-asia', lon: 120.3826, lat: 36.0671, labelDir: 'e' },
  福州: { city: '福州', region: '中国大陆', macroRegion: 'east-asia', lon: 119.2965, lat: 26.0745, labelDir: 'e' },
  苏州: { city: '苏州', region: '中国大陆', macroRegion: 'east-asia', lon: 120.5853, lat: 31.2989, labelDir: 'n' },
  贵阳: { city: '贵阳', region: '中国大陆', macroRegion: 'east-asia', lon: 106.6302, lat: 26.6477, labelDir: 'se' },
  郑州: { city: '郑州', region: '中国大陆', macroRegion: 'east-asia', lon: 113.6254, lat: 34.7466, labelDir: 'w' },
  太原: { city: '太原', region: '中国大陆', macroRegion: 'east-asia', lon: 112.5489, lat: 37.8706, labelDir: 'w' },
  厦门: { city: '厦门', region: '中国大陆', macroRegion: 'east-asia', lon: 118.0894, lat: 24.4798, labelDir: 'se' },
  长沙: { city: '长沙', region: '中国大陆', macroRegion: 'east-asia', lon: 112.9388, lat: 28.2282, labelDir: 'w' },
  咸阳: { city: '咸阳', region: '中国大陆', macroRegion: 'east-asia', lon: 108.709, lat: 34.3296 },
  西安: { city: '西安', region: '中国大陆', macroRegion: 'east-asia', lon: 108.9398, lat: 34.3416 },
  兰州: { city: '兰州', region: '中国大陆', macroRegion: 'east-asia', lon: 103.8343, lat: 36.0611 },
  合肥: { city: '合肥', region: '中国大陆', macroRegion: 'east-asia', lon: 117.2272, lat: 31.8206 },
  常州: { city: '常州', region: '中国大陆', macroRegion: 'east-asia', lon: 119.9741, lat: 31.8112 },
  大连: { city: '大连', region: '中国大陆', macroRegion: 'east-asia', lon: 121.6147, lat: 38.914 },
  无锡: { city: '无锡', region: '中国大陆', macroRegion: 'east-asia', lon: 120.3119, lat: 31.4912 },
  东莞: { city: '东莞', region: '中国大陆', macroRegion: 'east-asia', lon: 113.7518, lat: 23.0207 },
  绍兴: { city: '绍兴', region: '中国大陆', macroRegion: 'east-asia', lon: 120.5802, lat: 30.0298 },
  黄石: { city: '黄石', region: '中国大陆', macroRegion: 'east-asia', lon: 115.0389, lat: 30.2007 },
  石家庄: { city: '石家庄', region: '中国大陆', macroRegion: 'east-asia', lon: 114.5149, lat: 38.0428 },
  沈阳: { city: '沈阳', region: '中国大陆', macroRegion: 'east-asia', lon: 123.4315, lat: 41.8057 },
  佛山: { city: '佛山', region: '中国大陆', macroRegion: 'east-asia', lon: 113.1214, lat: 23.0215 },
  长春: { city: '长春', region: '中国大陆', macroRegion: 'east-asia', lon: 125.3235, lat: 43.8171 },
  襄阳: { city: '襄阳', region: '中国大陆', macroRegion: 'east-asia', lon: 112.1224, lat: 32.009 },
  珠海: { city: '珠海', region: '中国大陆', macroRegion: 'east-asia', lon: 113.5767, lat: 22.271 },
  金华: { city: '金华', region: '中国大陆', macroRegion: 'east-asia', lon: 119.6474, lat: 29.0791 },
  泉州: { city: '泉州', region: '中国大陆', macroRegion: 'east-asia', lon: 118.6757, lat: 24.8741 },
  镇江: { city: '镇江', region: '中国大陆', macroRegion: 'east-asia', lon: 119.4258, lat: 32.1879 },
  湛江: { city: '湛江', region: '中国大陆', macroRegion: 'east-asia', lon: 110.3594, lat: 21.2707 },
  昆明: { city: '昆明', region: '中国大陆', macroRegion: 'east-asia', lon: 102.8329, lat: 24.8801 },

  香港: { city: '香港', region: '香港', macroRegion: 'east-asia', lon: 114.1694, lat: 22.3193, majorHub: true, labelDir: 'sw' },
  澳门: { city: '澳门', region: '澳门', macroRegion: 'east-asia', lon: 113.5439, lat: 22.1987 },
  台北: { city: '台北', region: '台湾', macroRegion: 'east-asia', lon: 121.5654, lat: 25.033, majorHub: true, labelDir: 'se' },
  桃园: { city: '桃园', region: '台湾', macroRegion: 'east-asia', lon: 121.301, lat: 24.9936 },
  高雄: { city: '高雄', region: '台湾', macroRegion: 'east-asia', lon: 120.3014, lat: 22.6273 },
  新北: { city: '新北', region: '台湾', macroRegion: 'east-asia', lon: 121.4628, lat: 25.012 },
  花莲: { city: '花莲', region: '台湾', macroRegion: 'east-asia', lon: 121.6015, lat: 23.9872 },
  屏东: { city: '屏东', region: '台湾', macroRegion: 'east-asia', lon: 120.4879, lat: 22.6714 },

  仁川: { city: '仁川', region: '韩国', macroRegion: 'east-asia', lon: 126.7052, lat: 37.4563, majorHub: true, labelDir: 'ne' },
  横滨: { city: '横滨', region: '日本', macroRegion: 'east-asia', lon: 139.638, lat: 35.4437, majorHub: true, labelDir: 'e' },

  // === 东南亚 ===
  新加坡: { city: '新加坡', region: '新加坡', macroRegion: 'se-asia', lon: 103.8198, lat: 1.3521, majorHub: true, labelDir: 's' },
  吉隆坡: { city: '吉隆坡', region: '马来西亚', macroRegion: 'se-asia', lon: 101.6869, lat: 3.139, majorHub: true, labelDir: 'nw' },
  云顶高原: { city: '云顶高原', region: '马来西亚', macroRegion: 'se-asia', lon: 101.7932, lat: 3.4236 },
  曼谷: { city: '曼谷', region: '泰国', macroRegion: 'se-asia', lon: 100.5018, lat: 13.7563, majorHub: true, labelDir: 'w' },
  雅加达: { city: '雅加达', region: '印度尼西亚', macroRegion: 'se-asia', lon: 106.8456, lat: -6.2088, majorHub: true, labelDir: 'se' },
  棉兰: { city: '棉兰', region: '印度尼西亚', macroRegion: 'se-asia', lon: 98.6722, lat: 3.5952 },

  // === 大洋洲 ===
  悉尼: { city: '悉尼', region: '澳大利亚', macroRegion: 'oceania', lon: 151.2093, lat: -33.8688, majorHub: true, labelDir: 'e' },
  墨尔本: { city: '墨尔本', region: '澳大利亚', macroRegion: 'oceania', lon: 144.9631, lat: -37.8136, majorHub: true, labelDir: 'sw' },

  // === 欧洲 ===
  伦敦: { city: '伦敦', region: '英国', macroRegion: 'europe', lon: -0.1276, lat: 51.5072, majorHub: true, labelDir: 'nw' },
  巴黎: { city: '巴黎', region: '法国', macroRegion: 'europe', lon: 2.3522, lat: 48.8566, majorHub: true, labelDir: 'se' },

  // === 北美洲 ===
  洛杉矶: { city: '洛杉矶', region: '美国', macroRegion: 'north-america', lon: -118.2437, lat: 34.0522, majorHub: true, labelDir: 'sw' },
  旧金山: { city: '旧金山', region: '美国', macroRegion: 'north-america', lon: -122.4194, lat: 37.7749, majorHub: true, labelDir: 'w' },
  圣何塞: { city: '圣何塞', region: '美国', macroRegion: 'north-america', lon: -121.8863, lat: 37.3382 },
  西雅图: { city: '西雅图', region: '美国', macroRegion: 'north-america', lon: -122.3321, lat: 47.6062, majorHub: true, labelDir: 'nw' },
  拉斯维加斯: { city: '拉斯维加斯', region: '美国', macroRegion: 'north-america', lon: -115.1398, lat: 36.1699 },
  里诺: { city: '里诺', region: '美国', macroRegion: 'north-america', lon: -119.8138, lat: 39.5296 },
  多伦多: { city: '多伦多', region: '加拿大', macroRegion: 'north-america', lon: -79.3832, lat: 43.6532, majorHub: true, labelDir: 'nw' },
  温哥华: { city: '温哥华', region: '加拿大', macroRegion: 'north-america', lon: -123.1207, lat: 49.2827 },
  纽约: { city: '纽约', region: '美国', macroRegion: 'north-america', lon: -74.006, lat: 40.7128, majorHub: true, labelDir: 'se' },
  波士顿: { city: '波士顿', region: '美国', macroRegion: 'north-america', lon: -71.0589, lat: 42.3601 },
  大西洋城: { city: '大西洋城', region: '美国', macroRegion: 'north-america', lon: -74.4229, lat: 39.3643 },
  安卡斯维尔: { city: '安卡斯维尔', region: '美国', macroRegion: 'north-america', lon: -72.1095, lat: 41.4348 },
  华盛顿: { city: '华盛顿', region: '美国', macroRegion: 'north-america', lon: -77.0369, lat: 38.9072 }
};

export const MAP_FOCUS_PRESETS: MapFocusPreset[] = [
  {
    id: 'world',
    label: '全球全景',
    shortLabel: '全球',
    viewBox: { x: 0, y: 0, w: MAP_VIEW_WIDTH, h: MAP_VIEW_HEIGHT }
  },
  {
    id: 'east-asia',
    label: '中国及东亚',
    shortLabel: '中国及东亚',
    viewBox: { x: 315, y: 74, w: 225, h: 108 }
  },
  {
    id: 'se-oceania',
    label: '东南亚与澳新',
    shortLabel: '东南亚 / 澳新',
    viewBox: { x: 215, y: 168, w: 458, h: 220 }
  },
  {
    id: 'north-america',
    label: '北美洲',
    shortLabel: '北美',
    viewBox: { x: 640, y: 52, w: 270, h: 130 }
  },
  {
    id: 'europe',
    label: '欧洲',
    shortLabel: '欧洲',
    viewBox: { x: 66, y: 38, w: 180, h: 86 }
  }
];

export interface NormalizedStopItem {
  id: string;
  tourId: string;
  tourTitle: string;
  showNo: string;
  date: string;
  region: string;
  city: string;
  venue: string;
  guest?: string;
  phase?: string;
  note?: string;
  isOtherConcert?: boolean;
}

export interface CityMapNode {
  city: string;
  region: string;
  macroRegion: MacroRegionId;
  lon: number;
  lat: number;
  x: number;
  y: number;
  majorHub: boolean;
  labelDir: NonNullable<CityCoordMeta['labelDir']>;
  showsCount: number;
  tourIds: string[];
  tourTitles: string[];
  venues: string[];
  guests: string[];
  firstDate: string;
  lastDate: string;
  stops: NormalizedStopItem[];
  /** 在单轮巡演模式下记录该城首次出现的站次顺序（1-based） */
  firstOrder?: number;
  isStart?: boolean;
  isEnd?: boolean;
}

export interface TourRouteArc {
  id: string;
  fromCity: string;
  toCity: string;
  /** 支持普通单段曲线，以及跨大西洋（-30°W 经线）的左右双段平滑接续曲线 */
  paths: string[];
  stepIndex: number;
  isCrossAtlantic: boolean;
}

export interface GeoAggregationResult {
  cities: CityMapNode[];
  onlineStops: NormalizedStopItem[];
  arcs: TourRouteArc[];
  macroCounts: Record<MacroRegionId, { shows: number; cities: number }>;
  uniqueRegionsCount: number;
}

/** 根据两点 SVG 坐标生成柔和的弧形二次贝塞尔曲线（自动处理跨大西洋 -30°W 边界） */
export function buildCurvedArcPaths(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  curvature = 0.22
): { paths: string[]; isCrossAtlantic: boolean } {
  const r = (n: number) => Math.round(n * 10) / 10;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.8) return { paths: [], isCrossAtlantic: false };

  // 若两点横向距离超过画布一半（如美国东岸 x≈840 到伦敦 x≈149），改为跨大西洋短路径左右平滑接续
  if (Math.abs(dx) > MAP_VIEW_WIDTH * 0.56) {
    const goRightFirst = x1 > x2;
    const edgeRight = MAP_VIEW_WIDTH - 24;
    const edgeLeft = 24;
    const yMid = (y1 + y2) / 2 - 14;
    if (goRightFirst) {
      const p1 = `M${r(x1)},${r(y1)} Q${r((x1 + edgeRight) / 2)},${r(Math.min(y1, yMid) - 10)} ${r(edgeRight)},${r(yMid)}`;
      const p2 = `M${r(edgeLeft)},${r(yMid)} Q${r((edgeLeft + x2) / 2)},${r(Math.min(y2, yMid) - 10)} ${r(x2)},${r(y2)}`;
      return { paths: [p1, p2], isCrossAtlantic: true };
    }
    const p1 = `M${r(x1)},${r(y1)} Q${r((x1 + edgeLeft) / 2)},${r(Math.min(y1, yMid) - 10)} ${r(edgeLeft)},${r(yMid)}`;
    const p2 = `M${r(edgeRight)},${r(yMid)} Q${r((edgeRight + x2) / 2)},${r(Math.min(y2, yMid) - 10)} ${r(x2)},${r(y2)}`;
    return { paths: [p1, p2], isCrossAtlantic: true };
  }

  // 常规航线：统一向北（上方）微拱，视觉舒展优雅
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const lift = Math.min(72, Math.max(8, dist * curvature));
  // 垂直法向量，确保弧顶偏向北侧（y 更小）
  let nx = -dy / dist;
  let ny = dx / dist;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const cx = mx + nx * lift * 0.45;
  const cy = my + ny * lift - lift * 0.35;
  return {
    paths: [`M${r(x1)},${r(y1)} Q${r(cx)},${r(cy)} ${r(x2)},${r(y2)}`],
    isCrossAtlantic: false
  };
}

/** 聚合任意巡演场次列表为地图城市节点、线上场次、时间序航线与大洲统计 */
export function aggregateTourStopsGeo(
  stops: NormalizedStopItem[],
  options: { buildSequentialArcs?: boolean } = {}
): GeoAggregationResult {
  const byCity = new Map<string, CityMapNode>();
  const onlineStops: NormalizedStopItem[] = [];
  const regionSet = new Set<string>();
  const physicalSequence: string[] = [];

  for (const stop of stops) {
    if (stop.city === '全球' || stop.region === '全球') {
      onlineStops.push(stop);
      continue;
    }
    const meta = CITY_COORDS[stop.city];
    if (!meta) continue;

    regionSet.add(stop.region);
    if (physicalSequence[physicalSequence.length - 1] !== stop.city) {
      physicalSequence.push(stop.city);
    }

    let node = byCity.get(stop.city);
    if (!node) {
      const [x, y] = projectGeo(meta.lon, meta.lat);
      node = {
        city: stop.city,
        region: stop.region,
        macroRegion: meta.macroRegion,
        lon: meta.lon,
        lat: meta.lat,
        x,
        y,
        majorHub: Boolean(meta.majorHub),
        labelDir: meta.labelDir ?? 'ne',
        showsCount: 0,
        tourIds: [],
        tourTitles: [],
        venues: [],
        guests: [],
        firstDate: stop.date,
        lastDate: stop.date,
        stops: []
      };
      byCity.set(stop.city, node);
    }

    node.showsCount += 1;
    node.stops.push(stop);
    if (!node.tourIds.includes(stop.tourId)) {
      node.tourIds.push(stop.tourId);
      node.tourTitles.push(stop.tourTitle);
    }
    if (stop.venue && !node.venues.includes(stop.venue)) {
      node.venues.push(stop.venue);
    }
    if (stop.guest) {
      for (const g of stop.guest.split(/[、/]/).map((s) => s.trim()).filter(Boolean)) {
        if (!node.guests.includes(g)) node.guests.push(g);
      }
    }
    if (stop.date < node.firstDate) node.firstDate = stop.date;
    if (stop.date > node.lastDate) node.lastDate = stop.date;
  }

  // 标注单轮巡演起点/终点与首次站次
  const arcs: TourRouteArc[] = [];
  if (options.buildSequentialArcs && physicalSequence.length > 0) {
    let orderCounter = 1;
    for (const cityName of physicalSequence) {
      const node = byCity.get(cityName);
      if (node && node.firstOrder === undefined) {
        node.firstOrder = orderCounter++;
      }
    }
    const startNode = byCity.get(physicalSequence[0]);
    const endNode = byCity.get(physicalSequence[physicalSequence.length - 1]);
    if (startNode) startNode.isStart = true;
    if (endNode) endNode.isEnd = true;

    for (let i = 0; i < physicalSequence.length - 1; i++) {
      const from = byCity.get(physicalSequence[i]);
      const to = byCity.get(physicalSequence[i + 1]);
      if (!from || !to) continue;
      const { paths, isCrossAtlantic } = buildCurvedArcPaths(from.x, from.y, to.x, to.y);
      if (paths.length > 0) {
        arcs.push({
          id: `arc-${i}-${from.city}-${to.city}`,
          fromCity: from.city,
          toCity: to.city,
          paths,
          stepIndex: i,
          isCrossAtlantic
        });
      }
    }
  } else {
    // 全部巡演总览模式：绘制连接全球洲际主枢纽的简洁代表性航线（新加坡发散至亚洲核心与欧澳美）
    const globalCorridors: [string, string][] = [
      ['新加坡', '台北'],
      ['新加坡', '香港'],
      ['新加坡', '北京'],
      ['新加坡', '悉尼'],
      ['悉尼', '墨尔本'],
      ['北京', '伦敦'],
      ['伦敦', '巴黎'],
      ['台北', '洛杉矶'],
      ['横滨', '西雅图'],
      ['洛杉矶', '纽约'],
      ['纽约', '多伦多']
    ];
    globalCorridors.forEach(([fromName, toName], idx) => {
      const from = byCity.get(fromName);
      const to = byCity.get(toName);
      if (!from || !to) return;
      const { paths, isCrossAtlantic } = buildCurvedArcPaths(from.x, from.y, to.x, to.y, 0.24);
      if (paths.length > 0) {
        arcs.push({
          id: `corridor-${idx}-${fromName}-${toName}`,
          fromCity: fromName,
          toCity: toName,
          paths,
          stepIndex: idx,
          isCrossAtlantic
        });
      }
    });
  }

  const macroCounts: Record<MacroRegionId, { shows: number; cities: number }> = {
    'east-asia': { shows: 0, cities: 0 },
    'se-asia': { shows: 0, cities: 0 },
    oceania: { shows: 0, cities: 0 },
    'north-america': { shows: 0, cities: 0 },
    europe: { shows: 0, cities: 0 }
  };

  const cities = Array.from(byCity.values());
  for (const node of cities) {
    macroCounts[node.macroRegion].shows += node.showsCount;
    macroCounts[node.macroRegion].cities += 1;
  }

  // 渲染顺序：场次少的先画，场次多的核心枢纽后画（保证大点与焦点不被小点遮挡）
  cities.sort((a, b) => a.showsCount - b.showsCount || a.city.localeCompare(b.city, 'zh-Hans-CN'));

  return {
    cities,
    onlineStops,
    arcs,
    macroCounts,
    uniqueRegionsCount: regionSet.size
  };
}

/** 构造全部 6 轮世界巡演（233 场）的扁平标准场次 */
export function getAllWorldTourStops(): NormalizedStopItem[] {
  return CONCERT_TOURS.flatMap((tour) =>
    tour.stops.map((stop, idx) => ({
      id: `${tour.id}-${stop.showNo}-${stop.date}-${idx}`,
      tourId: tour.id,
      tourTitle: tour.title.replace('世界巡回演唱会', ''),
      showNo: stop.showNo,
      date: stop.date,
      region: stop.region,
      city: stop.city,
      venue: stop.venue,
      guest: stop.guest,
      phase: stop.phase
    }))
  );
}

function extractExplicitGuestFromNote(note?: string): string | undefined {
  if (!note) return undefined;
  const parts = note.split('/').map((s) => s.trim());
  const guests: string[] = [];
  for (const part of parts) {
    const m = part.match(/^嘉宾[：:]\s*(.+)$/);
    if (m && m[1]) guests.push(m[1].trim());
  }
  return guests.length > 0 ? guests.join('、') : undefined;
}

/** 构造全部 39 场专场与音乐节的扁平标准场次（供巡演地图可选叠加展示） */
export function getOtherConcertStops(): NormalizedStopItem[] {
  return OTHER_CONCERTS.map((oc, idx) => ({
    id: oc.id,
    tourId: 'other-concerts',
    tourTitle: `${oc.category} · ${oc.name}`,
    showNo: `S${idx + 1}`,
    date: oc.date,
    region: oc.region,
    city: oc.city,
    venue: oc.venue,
    guest: extractExplicitGuestFromNote(oc.note),
    note: oc.note,
    isOtherConcert: true
  }));
}
