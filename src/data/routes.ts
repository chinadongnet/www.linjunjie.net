import type { RouteId } from '../types/archive';
import { AWARD_RECORDS } from './awards';
import { NEWS_BRIEFS } from './briefs';
import { STUDIO_ALBUMS } from './discography';
import { TRACK_THEORY_PROFILES } from './musicTheory';
import { SITE_META } from './profile';
import {
  DREAM_VOICE_SONGS,
  OTHER_RELEASES,
  PUBLISHED_BOOKS,
  SCREEN_WORKS,
  STANDALONE_SINGLES
} from './singles';
import { SONGWRITING_CREDITS, TOTAL_CAREER_CREATIONS } from './songwriting';
import { TIMELINE_EVENTS } from './timeline';
import { CONCERT_TOURS, GUEST_APPEARANCES, OTHER_CONCERTS } from './tours';

export const SITE_ORIGIN = 'https://www.linjunjie.net';

export interface RouteMeta {
  id: RouteId;
  path: string;
  htmlFile: string;
  markdownPath: string;
  label: string;
  shortScope: string;
  pageTitle: string;
  description: string;
  keywords: string;
  lastmod: string;
  sitemapPriority: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function maxIsoDate(dates: Array<string | undefined>, fallback: string): string {
  const valid = dates.filter((d): d is string => Boolean(d && ISO_DATE_RE.test(d)));
  if (valid.length === 0) return fallback;
  return valid.sort().at(-1) ?? fallback;
}

const latestYear = SITE_META.lastUpdated.slice(0, 4);
const spanCompact = SITE_META.coverageSpan.replace(/\s+/g, '');
const totalTourShows = CONCERT_TOURS.reduce((sum, tour) => sum + tour.totalShows, 0);
const gmaRecords = AWARD_RECORDS.filter((a) => a.group === 'gma');
const gmaWonCount = gmaRecords.filter((a) => a.outcome === 'won').length;

const latestSingleDate = maxIsoDate(
  STANDALONE_SINGLES.map((s) => s.releaseDate),
  SITE_META.lastUpdated
);
const latestBriefDate = maxIsoDate(
  NEWS_BRIEFS.map((b) => b.date),
  SITE_META.lastUpdated
);
const latestTourDate = maxIsoDate(
  [...GUEST_APPEARANCES.map((g) => g.date), ...OTHER_CONCERTS.map((o) => o.date)],
  '2026-12-26'
);
const latestTimelineYear = Math.max(...TIMELINE_EVENTS.map((e) => e.year));
const latestTimelineDate =
  String(latestTimelineYear) === latestYear ? SITE_META.lastUpdated : `${latestTimelineYear}-12-31`;

export const ROUTE_LIST: RouteMeta[] = [
  {
    id: 'overview',
    path: '/',
    htmlFile: 'index.html',
    markdownPath: '/overview.md',
    label: '档案总览',
    shortScope: `生涯总览、核心指标、${STUDIO_ALBUMS.length} 专辑速览与 FAQ`,
    pageTitle: '林俊杰音乐文字档案 · 非官方纯文字资料整理站 | www.linjunjie.net',
    description: `非官方、非商业化纯文字音乐资料整理站（www.linjunjie.net）。系统收录新加坡歌手林俊杰（JJ Lin）自2003年出道至${latestYear}年的${STUDIO_ALBUMS.length}张录音室专辑完整曲目目录、${STANDALONE_SINGLES.length}首独立单曲、${SONGWRITING_CREDITS.length}首为他人创作档案、${totalTourShows}场世界巡演逐场年表、${AWARD_RECORDS.length}条奖项记录、${TRACK_THEORY_PROFILES.length}首乐理元数据与正版收听平台入口。不提供歌词、不搬运全文、不涉八卦隐私、不开设评论区。`,
    keywords:
      '林俊杰,JJ Lin,林俊杰音乐文字档案,林俊杰专辑目录,林俊杰单曲,光预告破晓,林俊杰为他人创作,林俊杰世界巡回演唱会,JJ20巡演,林俊杰金曲奖,江南,不为谁而作的歌,重拾快乐,linjunjie.net',
    lastmod: SITE_META.lastUpdated,
    sitemapPriority: '1.0',
    changefreq: 'weekly'
  },
  {
    id: 'discography',
    path: '/discography',
    htmlFile: 'discography.html',
    markdownPath: '/discography.md',
    label: '专辑全集',
    shortScope: `${STUDIO_ALBUMS.length} 录音室专辑逐曲、${OTHER_RELEASES.length} 现场/精选/EP、${PUBLISHED_BOOKS.length} 书目与 ${SCREEN_WORKS.length} 影视综艺`,
    pageTitle: '专辑全集 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description: `林俊杰（JJ Lin）${spanCompact} 全部 ${STUDIO_ALBUMS.length} 张正规录音室专辑逐曲目录（标注词曲编制作角色）、${OTHER_RELEASES.length} 张现场/精选/EP/影音发行、${PUBLISHED_BOOKS.length} 部出版书籍 ISBN 与 ${SCREEN_WORKS.length} 条影视综艺公开档案。`,
    keywords:
      '林俊杰专辑,林俊杰专辑列表,乐行者,第二天堂,江南,曹操,西界,她说,因你而在,新地球,和自己对话,伟大的渺小,幸存者如你,重拾快乐,JJ Lin discography',
    lastmod: latestSingleDate,
    sitemapPriority: '0.9',
    changefreq: 'weekly'
  },
  {
    id: 'tracks',
    path: '/tracks',
    htmlFile: 'tracks.html',
    markdownPath: '/tracks.md',
    label: '全曲目索引',
    shortScope: `${STUDIO_ALBUMS.length} 专辑 + ${STANDALONE_SINGLES.length} 单曲 + ${DREAM_VOICE_SONGS.length} 梦声改编去重总表`,
    pageTitle: '全曲目索引 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description: `跨 ${STUDIO_ALBUMS.length} 张录音室专辑、${STANDALONE_SINGLES.length} 首独立与合作单曲（含 ${latestYear} 年最新发行）及 ${DREAM_VOICE_SONGS.length} 首《梦想的声音》改编舞台的林俊杰全曲目统一检索索引，支持简繁互搜与本地听歌进度打卡（零歌词、正版直链）。`,
    keywords:
      '林俊杰歌曲列表,林俊杰全部歌曲,林俊杰单曲,光预告破晓,梦想的声音林俊杰,林俊杰代表作,林俊杰曲目索引',
    lastmod: latestSingleDate,
    sitemapPriority: '0.9',
    changefreq: 'weekly'
  },
  {
    id: 'theory',
    path: '/theory',
    htmlFile: 'theory.html',
    markdownPath: '/theory.md',
    label: '乐理元数据',
    shortScope: `${TRACK_THEORY_PROFILES.length} 首代表作原调、BPM、拍号、音域、和声公式与编制`,
    pageTitle: '乐理元数据 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description: `收录林俊杰跨时代 ${TRACK_THEORY_PROFILES.length} 首代表作的客观乐理参数：原调、BPM、拍号、人声音域跨度、乐器编制与通用教科书和声进行公式，附 Web Audio 节拍器与音域/和弦色彩参考工具（零曲谱、零 MIDI、零歌词）。`,
    keywords:
      '林俊杰乐理,林俊杰音域,林俊杰原调,林俊杰BPM,修炼爱情音域,不为谁而作的歌调性,江南五声调式,和声进行',
    lastmod: '2026-12-31',
    sitemapPriority: '0.8',
    changefreq: 'monthly'
  },
  {
    id: 'songwriting',
    path: '/songwriting',
    htmlFile: 'songwriting.html',
    markdownPath: '/songwriting.md',
    label: '为他人创作',
    shortScope: `${SONGWRITING_CREDITS.length} 首为他人词曲编制作全表（全生涯 ${TOTAL_CAREER_CREATIONS} 首）`,
    pageTitle: '为他人创作 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description: `林俊杰自 2000 年起为张惠妹、王心凌、陈奕迅、S.H.E、蔡依林、萧敬腾、蔡宥绮等歌手担任作曲、作词、编曲或制作的 ${SONGWRITING_CREDITS.length} 首公开幕后音乐创作完整档案（全生涯公开创作 ${TOTAL_CAREER_CREATIONS} 首）。`,
    keywords:
      '林俊杰为他人创作,林俊杰写给别人的歌,记得张惠妹,当你王心凌,一眼万年SHE,你给我听好陈奕迅,她说翻唱原唱,蔡宥绮始终年轻',
    lastmod: '2027-01-01',
    sitemapPriority: '0.9',
    changefreq: 'monthly'
  },
  {
    id: 'tours',
    path: '/tours',
    htmlFile: 'tours.html',
    markdownPath: '/tours.md',
    label: '巡演年表',
    shortScope: `6 大系列 ${totalTourShows} 场逐场明细 + ${OTHER_CONCERTS.length} 专场 + ${GUEST_APPEARANCES.length} 嘉宾`,
    pageTitle: '巡演年表 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description: `林俊杰 6 大系列（${CONCERT_TOURS.length} 阶段）共 ${totalTourShows} 场世界巡回演唱会逐场时间、城市、场馆与嘉宾完整年表，涵盖 JJ20 / JJ20 FINAL LAP 104 场记录、${OTHER_CONCERTS.length} 场专场音乐节与 ${GUEST_APPEARANCES.length} 次演唱会嘉宾档案。`,
    keywords:
      '林俊杰演唱会,林俊杰世界巡回演唱会,JJ20演唱会,JJ20 FINAL LAP,圣所世界巡回演唱会,时线世界巡回演唱会,林俊杰巡演场次',
    lastmod: latestTourDate,
    sitemapPriority: '0.9',
    changefreq: 'weekly'
  },
  {
    id: 'awards',
    path: '/awards',
    htmlFile: 'awards.html',
    markdownPath: '/awards.md',
    label: '奖项荣誉',
    shortScope: `${AWARD_RECORDS.length} 条公开获奖提名台账（含金曲奖 ${gmaWonCount} 胜 / ${gmaRecords.length} 入围）`,
    pageTitle: '奖项荣誉 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description: `林俊杰 ${spanCompact} 全部 ${AWARD_RECORDS.length} 条公开颁奖礼获奖与提名台账，完整梳理台湾金曲奖（GMA）${gmaRecords.length} 次入围 ${gmaWonCount} 次获奖（含两届最佳国语男歌手奖、最佳作曲人奖、最佳新人奖）及 2026 年最新荣誉。`,
    keywords:
      '林俊杰奖项,林俊杰金曲奖,金曲歌王林俊杰,林俊杰获奖记录,金曲奖提名,不为谁而作的歌金曲奖,因你而在金曲奖',
    lastmod: '2026-12-29',
    sitemapPriority: '0.9',
    changefreq: 'weekly'
  },
  {
    id: 'timeline',
    path: '/timeline',
    htmlFile: 'timeline.html',
    markdownPath: '/timeline.md',
    label: '演艺大事记',
    shortScope: `1999—${latestTimelineYear} 编年体演艺里程碑（${TIMELINE_EVENTS.length} 条）`,
    pageTitle: '演艺大事记 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description: `1999—${latestTimelineYear} 年林俊杰音乐生涯公开演艺大事记编年体时间轴，客观记录海蝶音乐、华纳音乐与独立厂牌时期的重要专辑发行、巡演里程碑与奖项节点。`,
    keywords:
      '林俊杰大事记,林俊杰生涯时间轴,林俊杰出道时间,林俊杰履历,JFJ Productions,海蝶音乐,华纳音乐',
    lastmod: latestTimelineDate,
    sitemapPriority: '0.8',
    changefreq: 'monthly'
  },
  {
    id: 'briefs',
    path: '/briefs',
    htmlFile: 'briefs.html',
    markdownPath: '/briefs.md',
    label: '客观简讯',
    shortScope: `2024—${latestYear} 最新公开动态（${NEWS_BRIEFS.length} 条，每条 1~2 句 + 权威外链）`,
    pageTitle: '客观简讯 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description: `林俊杰 2024—${latestYear} 公开音乐发行、巡演舞台与奖项客观简讯，严格遵循 1~2 句原创事实摘要并附 YouTube 官方频道、联合早报、中央社等权威来源原文外链，绝不搬运全文。`,
    keywords: `林俊杰最新消息,林俊杰${latestYear}动态,林俊杰新歌,光预告破晓,JJ Lin news briefs,林俊杰公开动态`,
    lastmod: latestBriefDate,
    sitemapPriority: '0.8',
    changefreq: 'weekly'
  },
  {
    id: 'library',
    path: '/library',
    htmlFile: 'library.html',
    markdownPath: '/library.md',
    label: '本地清单',
    shortScope: '纯浏览器 localStorage 听歌打卡、收藏与黑胶海报工具说明',
    pageTitle: '本地清单 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description:
      '纯本地浏览器 localStorage 听歌打卡进度统计、收藏歌单、复古黑胶听歌档案卡（PNG 海报）与 JSON 备份恢复工具，零账号、零云端上报。',
    keywords:
      '林俊杰听歌打卡,林俊杰歌单清单,听歌进度记录,黑胶听歌档案卡,纯本地音乐打卡工具',
    lastmod: '2026-12-30',
    sitemapPriority: '0.5',
    changefreq: 'monthly'
  },
  {
    id: 'compliance',
    path: '/compliance',
    htmlFile: 'compliance.html',
    markdownPath: '/compliance.md',
    label: '合规与声明',
    shortScope: '五项纯文字法律合规准则、正版外链白名单与 GitHub 下架通道',
    pageTitle: '合规与声明 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description:
      'www.linjunjie.net 五项纯文字法律合规准则（零歌词、零全文搬运、零八卦隐私、零盗版外链、零评论区）、海外纯静态 CSP 安全架构、GitHub 开源共创及侵权下架联系说明。',
    keywords:
      'linjunjie.net合规声明,非官方声明,纯文字资料站规范,开源贡献,版权下架联系',
    lastmod: '2026-12-30',
    sitemapPriority: '0.6',
    changefreq: 'monthly'
  }
];

export const VALID_ROUTES: RouteId[] = ROUTE_LIST.map((item) => item.id);

export const ROUTE_BY_ID: Record<RouteId, RouteMeta> = Object.fromEntries(
  ROUTE_LIST.map((item) => [item.id, item])
) as Record<RouteId, RouteMeta>;

export function getRoutePath(route: RouteId): string {
  return ROUTE_BY_ID[route].path;
}

export function getRouteCanonicalUrl(route: RouteId): string {
  const routePath = getRoutePath(route);
  return routePath === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${routePath}`;
}

export function getRouteMarkdownUrl(route: RouteId): string {
  return `${SITE_ORIGIN}${ROUTE_BY_ID[route].markdownPath}`;
}

export interface ParsedRouteLocation {
  route: RouteId;
  shouldNormalizeUrl: boolean;
  legacyQuery: string;
}

export function parseRouteFromLocation(pathname: string, hash: string): ParsedRouteLocation {
  // 1. 兼容旧版 Hash 路由（如 /#/awards、/#/overview、/#/tours?q=上海）
  const trimmedHash = hash.trim();
  if (trimmedHash.startsWith('#/')) {
    const hashBody = trimmedHash.slice(2);
    const [rawSeg, rawQuery = ''] = hashBody.split('?');
    const normalizedHashRoute = rawSeg.replace(/\/+$/, '').replace(/\.html$/i, '').toLowerCase();
    if (normalizedHashRoute === '' || normalizedHashRoute === 'index') {
      return { route: 'overview', shouldNormalizeUrl: true, legacyQuery: rawQuery };
    }
    if (VALID_ROUTES.includes(normalizedHashRoute as RouteId)) {
      return {
        route: normalizedHashRoute as RouteId,
        shouldNormalizeUrl: true,
        legacyQuery: rawQuery
      };
    }
  }

  // 2. 标准 History 路径解析（兼容尾斜杠、.html 后缀与 /overview 归一化到 /）
  const cleanPath = pathname.split('?')[0].split('#')[0];
  const segment = cleanPath
    .replace(/^\/+|\/+$/g, '')
    .replace(/\.html$/i, '')
    .toLowerCase();

  if (segment === '' || segment === 'index') {
    return {
      route: 'overview',
      shouldNormalizeUrl: cleanPath !== '/',
      legacyQuery: ''
    };
  }

  if (segment === 'overview') {
    return {
      route: 'overview',
      shouldNormalizeUrl: true,
      legacyQuery: ''
    };
  }

  if (VALID_ROUTES.includes(segment as RouteId)) {
    const route = segment as RouteId;
    return {
      route,
      shouldNormalizeUrl: cleanPath !== getRoutePath(route),
      legacyQuery: ''
    };
  }

  return {
    route: 'overview',
    shouldNormalizeUrl: false,
    legacyQuery: ''
  };
}
