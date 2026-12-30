import type { RouteId } from '../types/archive';

export const SITE_ORIGIN = 'https://www.linjunjie.net';

export interface RouteMeta {
  id: RouteId;
  path: string;
  htmlFile: string;
  markdownPath: string;
  label: string;
  pageTitle: string;
  description: string;
  keywords: string;
  sitemapPriority: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
}

export const ROUTE_LIST: RouteMeta[] = [
  {
    id: 'overview',
    path: '/',
    htmlFile: 'index.html',
    markdownPath: '/overview.md',
    label: '档案总览',
    pageTitle: '林俊杰音乐文字档案 · 非官方纯文字资料整理站 | www.linjunjie.net',
    description:
      '非官方、非商业化纯文字音乐资料整理站（www.linjunjie.net）。系统收录新加坡歌手林俊杰（JJ Lin）自2003年出道至2026年的15张录音室专辑完整曲目目录、98首独立单曲、146首为他人创作档案、233场世界巡演逐场年表、482条奖项记录、乐理元数据与正版收听平台入口。不提供歌词、不搬运全文、不涉八卦隐私、不开设评论区。',
    keywords:
      '林俊杰,JJ Lin,林俊杰音乐文字档案,林俊杰专辑目录,林俊杰单曲,林俊杰为他人创作,林俊杰世界巡回演唱会,JJ20巡演,林俊杰金曲奖,江南,不为谁而作的歌,重拾快乐,linjunjie.net',
    sitemapPriority: '1.0',
    changefreq: 'weekly'
  },
  {
    id: 'discography',
    path: '/discography',
    htmlFile: 'discography.html',
    markdownPath: '/discography.md',
    label: '专辑全集',
    pageTitle: '专辑全集 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description:
      '林俊杰（JJ Lin）2003—2026 全部 15 张正规录音室专辑逐曲目录（标注词曲编制作角色）、19 张现场/精选/EP/影音发行、10 部出版书籍 ISBN 与 36 条影视综艺公开档案。',
    keywords:
      '林俊杰专辑,林俊杰专辑列表,乐行者,第二天堂,江南,曹操,西界,她说,因你而在,新地球,和自己对话,伟大的渺小,幸存者如你,重拾快乐,JJ Lin discography',
    sitemapPriority: '0.9',
    changefreq: 'weekly'
  },
  {
    id: 'tracks',
    path: '/tracks',
    htmlFile: 'tracks.html',
    markdownPath: '/tracks.md',
    label: '全曲目索引',
    pageTitle: '全曲目索引 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description:
      '跨 15 张录音室专辑、98 首独立与合作单曲及 37 首《梦想的声音》改编舞台的林俊杰全曲目统一检索索引，支持简繁互搜与本地听歌进度打卡（零歌词、正版直链）。',
    keywords:
      '林俊杰歌曲列表,林俊杰全部歌曲,林俊杰单曲,梦想的声音林俊杰,林俊杰代表作,林俊杰曲目索引',
    sitemapPriority: '0.9',
    changefreq: 'weekly'
  },
  {
    id: 'theory',
    path: '/theory',
    htmlFile: 'theory.html',
    markdownPath: '/theory.md',
    label: '乐理元数据',
    pageTitle: '乐理元数据 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description:
      '收录林俊杰跨时代代表作的客观乐理参数：原调、BPM、拍号、人声音域跨度、乐器编制与通用教科书和声进行公式，附 Web Audio 节拍器与音域/和弦色彩参考工具（零曲谱、零 MIDI、零歌词）。',
    keywords:
      '林俊杰乐理,林俊杰音域,林俊杰原调,林俊杰BPM,修炼爱情音域,不为谁而作的歌调性,江南五声调式,和声进行',
    sitemapPriority: '0.8',
    changefreq: 'monthly'
  },
  {
    id: 'songwriting',
    path: '/songwriting',
    htmlFile: 'songwriting.html',
    markdownPath: '/songwriting.md',
    label: '为他人创作',
    pageTitle: '为他人创作 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description:
      '林俊杰自 2000 年起为张惠妹、王心凌、陈奕迅、S.H.E、蔡依林、萧敬腾等歌手担任作曲、作词、编曲或制作的 146 首公开幕后音乐创作完整档案（全生涯公开创作 378 首）。',
    keywords:
      '林俊杰为他人创作,林俊杰写给别人的歌,记得张惠妹,当你王心凌,一眼万年SHE,你给我听好陈奕迅,她说翻唱原唱',
    sitemapPriority: '0.9',
    changefreq: 'monthly'
  },
  {
    id: 'tours',
    path: '/tours',
    htmlFile: 'tours.html',
    markdownPath: '/tours.md',
    label: '巡演年表',
    pageTitle: '巡演年表 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description:
      '林俊杰 6 大系列（7 阶段）共 233 场世界巡回演唱会逐场时间、城市、场馆与嘉宾完整年表，涵盖 JJ20 / JJ20 FINAL LAP 104 场记录、39 场专场音乐节与 39 次演唱会嘉宾档案。',
    keywords:
      '林俊杰演唱会,林俊杰世界巡回演唱会,JJ20演唱会,JJ20 FINAL LAP,圣所世界巡回演唱会,时线世界巡回演唱会,林俊杰巡演场次',
    sitemapPriority: '0.9',
    changefreq: 'weekly'
  },
  {
    id: 'awards',
    path: '/awards',
    htmlFile: 'awards.html',
    markdownPath: '/awards.md',
    label: '奖项荣誉',
    pageTitle: '奖项荣誉 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description:
      '林俊杰 2003—2026 全部 482 条公开颁奖礼获奖与提名台账，完整梳理台湾金曲奖（GMA）22 次入围 4 次获奖（含两届最佳国语男歌手奖、最佳作曲人奖、最佳新人奖）及 2026 年最新荣誉。',
    keywords:
      '林俊杰奖项,林俊杰金曲奖,金曲歌王林俊杰,林俊杰获奖记录,金曲奖提名,不为谁而作的歌金曲奖,因你而在金曲奖',
    sitemapPriority: '0.9',
    changefreq: 'weekly'
  },
  {
    id: 'timeline',
    path: '/timeline',
    htmlFile: 'timeline.html',
    markdownPath: '/timeline.md',
    label: '演艺大事记',
    pageTitle: '演艺大事记 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description:
      '1999—2026 年林俊杰音乐生涯公开演艺大事记编年体时间轴，客观记录海蝶音乐、华纳音乐与独立厂牌时期的重要专辑发行、巡演里程碑与奖项节点。',
    keywords:
      '林俊杰大事记,林俊杰生涯时间轴,林俊杰出道时间,林俊杰履历,JFJ Productions,海蝶音乐,华纳音乐',
    sitemapPriority: '0.8',
    changefreq: 'monthly'
  },
  {
    id: 'briefs',
    path: '/briefs',
    htmlFile: 'briefs.html',
    markdownPath: '/briefs.md',
    label: '客观简讯',
    pageTitle: '客观简讯 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description:
      '林俊杰 2024—2026 公开音乐发行、巡演舞台与奖项客观简讯，严格遵循 1~2 句原创事实摘要并附联合早报、中央社等权威来源原文外链，绝不搬运全文。',
    keywords:
      '林俊杰最新消息,林俊杰2026动态,林俊杰新歌,JJ Lin news briefs,林俊杰公开动态',
    sitemapPriority: '0.8',
    changefreq: 'weekly'
  },
  {
    id: 'library',
    path: '/library',
    htmlFile: 'library.html',
    markdownPath: '/library.md',
    label: '本地清单',
    pageTitle: '本地清单 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description:
      '纯本地浏览器 localStorage 听歌打卡进度统计、收藏歌单、复古黑胶听歌档案卡（PNG 海报）与 JSON 备份恢复工具，零账号、零云端上报。',
    keywords:
      '林俊杰听歌打卡,林俊杰歌单清单,听歌进度记录,黑胶听歌档案卡,纯本地音乐打卡工具',
    sitemapPriority: '0.5',
    changefreq: 'monthly'
  },
  {
    id: 'compliance',
    path: '/compliance',
    htmlFile: 'compliance.html',
    markdownPath: '/compliance.md',
    label: '合规与声明',
    pageTitle: '合规与声明 · 林俊杰音乐文字档案 | www.linjunjie.net',
    description:
      'www.linjunjie.net 五项纯文字法律合规准则（零歌词、零全文搬运、零八卦隐私、零盗版外链、零评论区）、海外纯静态 CSP 安全架构、GitHub 开源共创及侵权下架联系说明。',
    keywords:
      'linjunjie.net合规声明,非官方声明,纯文字资料站规范,开源贡献,版权下架联系',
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
