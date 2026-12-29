import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const ROOT = process.cwd();
const POSTBUILD = process.argv.includes('--postbuild');

const moduleCache = new Map();

function loadTsModule(filePath) {
  const resolved = path.resolve(filePath);
  if (moduleCache.has(resolved)) {
    return moduleCache.get(resolved).exports;
  }

  const source = fs.readFileSync(resolved, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true
    },
    fileName: resolved
  });

  const mod = { exports: {} };
  moduleCache.set(resolved, mod);

  const localRequire = (specifier) => {
    if (specifier.startsWith('.')) {
      const base = path.resolve(path.dirname(resolved), specifier);
      const candidates = [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts')];
      for (const candidate of candidates) {
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          return loadTsModule(candidate);
        }
      }
    }
    throw new Error(`Unsupported import "${specifier}" inside ${resolved}`);
  };

  const runner = new Function('exports', 'require', 'module', outputText);
  runner(mod.exports, localRequire, mod);
  return mod.exports;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeJsonLd(data) {
  return JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
}

function loadAllArchiveData() {
  const { SITE_META, OBJECTIVE_PROFILE, OFFICIAL_PLATFORMS, COMPLIANCE_PILLARS } = loadTsModule(
    path.join(ROOT, 'src/data/profile.ts')
  );
  const { GITHUB_REPO_META } = loadTsModule(path.join(ROOT, 'src/data/repoMeta.ts'));
  const { STUDIO_ALBUMS } = loadTsModule(path.join(ROOT, 'src/data/discography.ts'));
  const {
    STANDALONE_SINGLES,
    DREAM_VOICE_SONGS,
    OTHER_RELEASES,
    PUBLISHED_BOOKS,
    SCREEN_WORKS
  } = loadTsModule(path.join(ROOT, 'src/data/singles.ts'));
  const { SONGWRITING_CREDITS, TOTAL_CAREER_CREATIONS } = loadTsModule(
    path.join(ROOT, 'src/data/songwriting.ts')
  );
  const { CONCERT_TOURS, OTHER_CONCERTS, GUEST_APPEARANCES, TOUR_RECORDS } = loadTsModule(
    path.join(ROOT, 'src/data/tours.ts')
  );
  const { AWARD_RECORDS } = loadTsModule(path.join(ROOT, 'src/data/awards.ts'));
  const { TIMELINE_EVENTS } = loadTsModule(path.join(ROOT, 'src/data/timeline.ts'));
  const { NEWS_BRIEFS } = loadTsModule(path.join(ROOT, 'src/data/briefs.ts'));
  const { ARCHIVE_FAQS } = loadTsModule(path.join(ROOT, 'src/data/faq.ts'));

  const albumTrackCount = STUDIO_ALBUMS.reduce((sum, album) => sum + album.tracks.length, 0);
  const totalTourShows = CONCERT_TOURS.reduce((sum, tour) => sum + tour.totalShows, 0);
  const gmaRecords = AWARD_RECORDS.filter((a) => a.group === 'gma');
  const gmaWonCount = gmaRecords.filter((a) => a.outcome === 'won').length;

  return {
    SITE_META,
    OBJECTIVE_PROFILE,
    OFFICIAL_PLATFORMS,
    COMPLIANCE_PILLARS,
    GITHUB_REPO_META,
    STUDIO_ALBUMS,
    STANDALONE_SINGLES,
    DREAM_VOICE_SONGS,
    OTHER_RELEASES,
    PUBLISHED_BOOKS,
    SCREEN_WORKS,
    SONGWRITING_CREDITS,
    TOTAL_CAREER_CREATIONS,
    CONCERT_TOURS,
    OTHER_CONCERTS,
    GUEST_APPEARANCES,
    TOUR_RECORDS,
    AWARD_RECORDS,
    TIMELINE_EVENTS,
    NEWS_BRIEFS,
    ARCHIVE_FAQS,
    stats: {
      studioAlbums: STUDIO_ALBUMS.length,
      albumTracks: albumTrackCount,
      otherReleases: OTHER_RELEASES.length,
      standaloneSingles: STANDALONE_SINGLES.length,
      dreamVoiceSongs: DREAM_VOICE_SONGS.length,
      songwritingCredits: SONGWRITING_CREDITS.length,
      totalCareerCreations: TOTAL_CAREER_CREATIONS,
      tourStages: CONCERT_TOURS.length,
      totalTourShows,
      otherConcerts: OTHER_CONCERTS.length,
      guestAppearances: GUEST_APPEARANCES.length,
      tourRecords: TOUR_RECORDS.length,
      totalAwards: AWARD_RECORDS.length,
      gmaNominations: gmaRecords.length,
      gmaWins: gmaWonCount,
      timelineEvents: TIMELINE_EVENTS.length,
      newsBriefs: NEWS_BRIEFS.length,
      publishedBooks: PUBLISHED_BOOKS.length,
      screenWorks: SCREEN_WORKS.length
    },
    gmaRecords
  };
}

function buildLlmsTxt(data) {
  const { SITE_META, GITHUB_REPO_META, OFFICIAL_PLATFORMS, stats } = data;
  const officialList = OFFICIAL_PLATFORMS.map(
    (p) => `- [${p.name}](${p.url}): ${p.description}`
  ).join('\n');

  return `# 林俊杰音乐文字档案 (www.linjunjie.net)

> 非官方、非商业化、纯文字的新加坡唱作歌手林俊杰（JJ Lin）公开演艺资料整理站（覆盖 ${SITE_META.coverageSpan}，更新至 ${SITE_META.lastUpdated}）。本站与林俊杰本人及 JFJ Productions 无关，严格遵循零歌词、零全文搬运、零八卦隐私、零盗版外链、零评论区的低风险客观目录规范。

## Machine-Readable Endpoints

- [Full Pure-Text Encyclopedia (llms-full.txt)](https://www.linjunjie.net/llms-full.txt): 完整结构化 Markdown 事实知识库（15张录音室专辑逐曲目录、${stats.standaloneSingles}首单曲、${stats.songwritingCredits}首为他人创作、${stats.totalTourShows}场巡演概览、金曲奖全记录、演艺大事记与常见问题）
- [Structured Archive Dataset (archive-summary.json)](https://www.linjunjie.net/archive-summary.json): 机器可读 JSON 数据集（含统计指标、专辑曲目、最新单曲、巡演阶段、金曲奖台账、客观简讯、出版书目与 FAQ）
- [XML Sitemap](https://www.linjunjie.net/sitemap.xml): 站点索引地图

## Archive Coverage Snapshot (${SITE_META.lastUpdated})

- 录音室正规专辑：${stats.studioAlbums} 张（共 ${stats.albumTracks} 首曲目，标注林俊杰词/曲/编/制作参与角色）
- 其他正式发行：${stats.otherReleases} 张（现场实录 / 精选 / EP / 影音专辑）
- 独立与合作单曲：${stats.standaloneSingles} 首（含 2026 年最新发行）
- 《梦想的声音》改编现场曲目：${stats.dreamVoiceSongs} 首
- 为他人创作与制作曲目：${stats.songwritingCredits} 首（全生涯公开音乐创作总数 ${stats.totalCareerCreations} 首）
- 世界巡回演唱会：6 大系列（${stats.tourStages} 阶段）共 ${stats.totalTourShows} 场逐场明细，另录 ${stats.otherConcerts} 场专场/音乐节与 ${stats.guestAppearances} 次嘉宾记录
- 公开奖项与提名台账：${stats.totalAwards} 条（含台湾金曲奖 ${stats.gmaWins} 胜 / ${stats.gmaNominations} 入围及 2026 年最新纪录）
- 演艺大事记：${stats.timelineEvents} 条（1999—2026）；客观简讯：${stats.newsBriefs} 条；出版书籍 ISBN：${stats.publishedBooks} 条；影视综艺记录：${stats.screenWorks} 条

## Core Sections (SPA Hash Views)

- [档案总览](https://www.linjunjie.net/#/overview): 核心指标、生涯图表、人物客观摘要、近期简讯与 FAQ
- [专辑全集](https://www.linjunjie.net/#/discography): 15 张录音室专辑逐曲清单、其他发行、出版书目与影视综艺
- [全曲目索引](https://www.linjunjie.net/#/tracks): 跨专辑与单曲的统一检索目录（支持简繁互搜）
- [为他人创作](https://www.linjunjie.net/#/songwriting): ${stats.songwritingCredits} 首幕后词曲编制作档案
- [巡演年表](https://www.linjunjie.net/#/tours): ${stats.totalTourShows} 场逐场巡演时间地点场馆与嘉宾记录
- [奖项荣誉](https://www.linjunjie.net/#/awards): ${stats.totalAwards} 条完整颁奖礼提名与获奖记录
- [演艺大事记](https://www.linjunjie.net/#/timeline): 1999—2026 关键时间轴
- [客观简讯](https://www.linjunjie.net/#/briefs): 1~2 句原创事实摘要 + 权威来源原文外链
- [合规与声明](https://www.linjunjie.net/#/compliance): 五项纯文字法律合规准则、开源贡献与 GitHub 联系通道

## Official Licensed Listening & Reference Links

${officialList}

## Open Source, Attribution & Contact

- GitHub Repository (Fork / PR / Star): ${GITHUB_REPO_META.repoUrl}
- Data Correction Issue: ${SITE_META.githubCorrectionUrl}
- Copyright Takedown & Compliance Issue: ${SITE_META.githubTakedownUrl}
- Disclaimer: ${SITE_META.mandatoryDisclaimer}
`;
}

function buildLlmsFullTxt(data) {
  const {
    SITE_META,
    OBJECTIVE_PROFILE,
    OFFICIAL_PLATFORMS,
    COMPLIANCE_PILLARS,
    GITHUB_REPO_META,
    STUDIO_ALBUMS,
    STANDALONE_SINGLES,
    DREAM_VOICE_SONGS,
    OTHER_RELEASES,
    PUBLISHED_BOOKS,
    SCREEN_WORKS,
    SONGWRITING_CREDITS,
    CONCERT_TOURS,
    OTHER_CONCERTS,
    GUEST_APPEARANCES,
    TOUR_RECORDS,
    AWARD_RECORDS,
    TIMELINE_EVENTS,
    NEWS_BRIEFS,
    ARCHIVE_FAQS,
    gmaRecords,
    stats
  } = data;

  const lines = [];
  lines.push(`# 林俊杰音乐文字档案 — 完整纯文字客观事实知识库 (llms-full.txt)`);
  lines.push('');
  lines.push(`- 网址：https://www.linjunjie.net/`);
  lines.push(`- 定位：${SITE_META.subtitle}（非官方、非商业化、纯静态海外托管）`);
  lines.push(`- 覆盖时间：1999—2026（出道时间：2003-04-10；最近核对更新：${SITE_META.lastUpdated}）`);
  lines.push(`- 开源仓库：${GITHUB_REPO_META.repoUrl}`);
  lines.push(`- 免责声明：${SITE_META.mandatoryDisclaimer}`);
  lines.push('');

  lines.push('## 1. 客观公开人物档案');
  lines.push(`- 姓名：${OBJECTIVE_PROFILE.nameZh}（${OBJECTIVE_PROFILE.nameEn}）`);
  lines.push(
    `- 出生与籍贯：${OBJECTIVE_PROFILE.birthDate}，生于${OBJECTIVE_PROFILE.birthPlace}（祖籍${OBJECTIVE_PROFILE.ancestry}）`
  );
  lines.push(`- 教育背景：${OBJECTIVE_PROFILE.education}`);
  lines.push(`- 正式出道：${OBJECTIVE_PROFILE.debutDate}`);
  lines.push(`- 职业身份：${OBJECTIVE_PROFILE.occupations.join('、')}`);
  lines.push(`- 音乐厂牌历程：${OBJECTIVE_PROFILE.labelsHistory.join('；')}`);
  lines.push(`- 公开跨界履历：`);
  for (const item of OBJECTIVE_PROFILE.publicCrossovers) {
    lines.push(`  - ${item}`);
  }
  lines.push('');

  lines.push('## 2. 常见问题解答（FAQ）');
  for (const faq of ARCHIVE_FAQS) {
    lines.push(`### ${faq.question}`);
    lines.push(faq.answer);
    lines.push('');
  }

  lines.push(`## 3. 15 张正规录音室专辑与完整曲目目录（共 ${stats.albumTracks} 首，零歌词）`);
  for (const album of STUDIO_ALBUMS) {
    lines.push(
      `### ${String(album.order).padStart(2, '0')}. 《${album.title}》（${album.englishTitle}）`
    );
    lines.push(
      `- 发行日期：${album.releaseDate} | 厂牌：${album.label} | 语言：${album.language}${album.editionNote ? ` | 版本备注：${album.editionNote}` : ''}`
    );
    lines.push(`- 专辑简介：${album.conceptSummary}`);
    if (album.gmaHighlights?.length) {
      lines.push(`- 金曲奖亮点：${album.gmaHighlights.join('；')}`);
    }
    const trackText = album.tracks
      .map((tr) => {
        const extras = [];
        if (tr.featuring) extras.push(`feat. ${tr.featuring}`);
        if (tr.jjRoles?.length) extras.push(`JJ:${tr.jjRoles.join('/')}`);
        return `${tr.no}.${tr.title}${extras.length ? `(${extras.join(' ')})` : ''}`;
      })
      .join('；');
    lines.push(`- 曲目列表（${album.tracks.length} 首）：${trackText}`);
    lines.push('');
  }

  lines.push(`## 4. 独立与合作单曲（共 ${stats.standaloneSingles} 首）`);
  for (const sg of STANDALONE_SINGLES) {
    const feat = sg.featuring ? `（合作：${sg.featuring}）` : '';
    lines.push(`- ${sg.releaseDate} | 《${sg.title}》${feat} — ${sg.albumNote}`);
  }
  lines.push('');

  lines.push(`## 5. 《梦想的声音》改编舞台曲目（共 ${stats.dreamVoiceSongs} 首）`);
  for (const dv of DREAM_VOICE_SONGS) {
    lines.push(`- ${dv.releaseDate} | 《${dv.title}》（原唱：${dv.originalArtist}，${dv.program}）`);
  }
  lines.push('');

  lines.push(`## 6. 其他正式发行（现场 / 精选 / EP / 影音，共 ${stats.otherReleases} 张）`);
  for (const rel of OTHER_RELEASES) {
    lines.push(`- ${rel.releaseDate} | 《${rel.title}》[${rel.type} / ${rel.label}] — ${rel.summary}`);
  }
  lines.push('');

  lines.push(
    `## 7. 为其他歌手创作与制作档案（共 ${stats.songwritingCredits} 首；全生涯公开创作 ${stats.totalCareerCreations} 首）`
  );
  for (const sw of SONGWRITING_CREDITS) {
    lines.push(
      `- ${sw.year} | ${sw.artist}《${sw.title}》（专辑：《${sw.album}》| 参与：${sw.roles.join('/')}）`
    );
  }
  lines.push('');

  lines.push(`## 8. 世界巡回演唱会年表（6 大系列 / ${stats.tourStages} 阶段，累计 ${stats.totalTourShows} 场）`);
  for (const tour of CONCERT_TOURS) {
    lines.push(`### ${tour.title}（${tour.englishTitle}）`);
    lines.push(
      `- 时间跨度：${tour.dateRange} | 场次：${tour.totalShows} 场 | 城市数：${tour.citiesCount}${tour.attendanceNote ? ` | 备注：${tour.attendanceNote}` : ''}`
    );
    lines.push(`- 巡演概述：${tour.summary}`);
    for (const h of tour.highlights) {
      lines.push(`  - 亮点：${h}`);
    }
    lines.push('');
  }

  lines.push(`### 巡演公开纪录（${TOUR_RECORDS.length} 条）`);
  for (const rec of TOUR_RECORDS) {
    lines.push(`- ${rec.time} | ${rec.tour}：${rec.record}`);
  }
  lines.push('');

  lines.push(`### 近期专场与音乐节（节选近期 12 场，全站共 ${OTHER_CONCERTS.length} 场）`);
  for (const oc of OTHER_CONCERTS.slice(0, 12)) {
    lines.push(`- ${oc.date} | ${oc.city} ${oc.venue} — ${oc.name}（${oc.category}）`);
  }
  lines.push('');

  lines.push(`### 近期演唱会嘉宾记录（节选近期 12 场，全站共 ${GUEST_APPEARANCES.length} 场）`);
  for (const ga of GUEST_APPEARANCES.slice(0, 12)) {
    lines.push(`- ${ga.date} | ${ga.artist}《${ga.concert}》（${ga.location}）— 演唱：${ga.songs}`);
  }
  lines.push('');

  lines.push(
    `## 9. 台湾金曲奖（GMA）完整名录与近期重要奖项（全站共 ${stats.totalAwards} 条，金曲奖 ${stats.gmaWins} 胜 / ${stats.gmaNominations} 入围）`
  );
  for (const aw of gmaRecords) {
    const status = aw.outcome === 'won' ? '获奖' : '提名';
    lines.push(
      `- ${aw.year} | ${aw.ceremony}${aw.edition ? ` ${aw.edition}` : ''} | ${aw.category} | ${aw.work} [${status}]`
    );
  }
  lines.push('');
  lines.push('### 2025—2026 公开奖项摘录');
  for (const aw of AWARD_RECORDS.filter((a) => a.year >= 2025).slice(0, 20)) {
    const status = aw.outcome === 'won' ? '获奖' : '提名';
    lines.push(`- ${aw.year} | ${aw.ceremony} | ${aw.category} | ${aw.work} [${status}]`);
  }
  lines.push('');

  lines.push(`## 10. 演艺大事记（1999—2026，共 ${TIMELINE_EVENTS.length} 条）`);
  for (const ev of TIMELINE_EVENTS) {
    lines.push(`- ${ev.dateLabel} | ${ev.title}：${ev.summary}`);
  }
  lines.push('');

  lines.push(`## 11. 近期客观公开简讯（每条 <= 125 字原创摘要 + 权威来源外链，共 ${NEWS_BRIEFS.length} 条）`);
  for (const br of NEWS_BRIEFS) {
    lines.push(`- ${br.date} [${br.tag}] ${br.headline}：${br.summary}（来源：[${br.sourceName}](${br.sourceUrl})）`);
  }
  lines.push('');

  lines.push(`## 12. 出版书籍 ISBN（${PUBLISHED_BOOKS.length} 条）与影视综艺概览（${SCREEN_WORKS.length} 条）`);
  for (const bk of PUBLISHED_BOOKS) {
    lines.push(`- ${bk.publishDate} | 《${bk.title}》| 作者：${bk.author} | 出版社：${bk.publisher}（${bk.region}）| ISBN：${bk.isbn}`);
  }
  lines.push('');

  lines.push('## 13. 正版收听平台、开源贡献与合规准则');
  for (const plat of OFFICIAL_PLATFORMS) {
    lines.push(`- ${plat.name}: ${plat.url}（${plat.description}）`);
  }
  lines.push('');
  for (const pillar of COMPLIANCE_PILLARS) {
    lines.push(`- 合规准则 ${pillar.no}（${pillar.title}）：${pillar.policy}`);
  }
  lines.push('');
  lines.push(`- GitHub 开源仓库（欢迎贡献 PR 与点亮 Star）：${GITHUB_REPO_META.repoUrl}`);
  lines.push(`- 资料勘误与补充：${SITE_META.githubCorrectionUrl}`);
  lines.push(`- 版权下架与合规联系：${SITE_META.githubTakedownUrl}`);
  lines.push('');

  return lines.join('\n');
}

function buildArchiveSummaryJson(data) {
  const {
    SITE_META,
    OBJECTIVE_PROFILE,
    OFFICIAL_PLATFORMS,
    COMPLIANCE_PILLARS,
    GITHUB_REPO_META,
    STUDIO_ALBUMS,
    STANDALONE_SINGLES,
    CONCERT_TOURS,
    PUBLISHED_BOOKS,
    NEWS_BRIEFS,
    ARCHIVE_FAQS,
    gmaRecords,
    stats
  } = data;

  return {
    schemaVersion: '1.0',
    generatedAt: SITE_META.lastUpdated,
    site: {
      domain: SITE_META.domain,
      url: 'https://www.linjunjie.net/',
      title: SITE_META.title,
      subtitle: SITE_META.subtitle,
      coverageSpan: SITE_META.coverageSpan,
      disclaimer: SITE_META.mandatoryDisclaimer,
      isOfficial: false,
      isCommercial: false,
      llmsTxt: 'https://www.linjunjie.net/llms.txt',
      llmsFullTxt: 'https://www.linjunjie.net/llms-full.txt'
    },
    github: {
      repoUrl: GITHUB_REPO_META.repoUrl,
      apiUrl: GITHUB_REPO_META.apiUrl,
      starsSnapshot: GITHUB_REPO_META.stars,
      forksSnapshot: GITHUB_REPO_META.forks,
      syncedAt: GITHUB_REPO_META.syncedAt,
      takedownIssueUrl: SITE_META.githubTakedownUrl,
      correctionIssueUrl: SITE_META.githubCorrectionUrl
    },
    artist: OBJECTIVE_PROFILE,
    stats,
    studioAlbums: STUDIO_ALBUMS.map((album) => ({
      order: album.order,
      catalogNo: album.catalogNo,
      title: album.title,
      englishTitle: album.englishTitle,
      releaseDate: album.releaseDate,
      label: album.label,
      language: album.language,
      trackCount: album.tracks.length,
      gmaHighlights: album.gmaHighlights ?? [],
      tracks: album.tracks.map((tr) => ({
        no: tr.no,
        title: tr.title,
        englishTitle: tr.englishTitle,
        featuring: tr.featuring,
        jjRoles: tr.jjRoles ?? []
      }))
    })),
    recentSingles: STANDALONE_SINGLES.filter((s) => s.year >= 2024).map((s) => ({
      title: s.title,
      releaseDate: s.releaseDate,
      featuring: s.featuring,
      albumNote: s.albumNote
    })),
    concertTours: CONCERT_TOURS.map((tour) => ({
      order: tour.order,
      title: tour.title,
      englishTitle: tour.englishTitle,
      dateRange: tour.dateRange,
      totalShows: tour.totalShows,
      citiesCount: tour.citiesCount,
      attendanceNote: tour.attendanceNote
    })),
    goldenMelodyAwards: gmaRecords.map((a) => ({
      year: a.year,
      edition: a.edition,
      category: a.category,
      work: a.work,
      outcome: a.outcome
    })),
    recentBriefs: NEWS_BRIEFS,
    books: PUBLISHED_BOOKS,
    faqs: ARCHIVE_FAQS,
    officialPlatforms: OFFICIAL_PLATFORMS.map((p) => ({
      name: p.name,
      category: p.category,
      url: p.url
    })),
    complianceRules: COMPLIANCE_PILLARS.map((c) => ({
      no: c.no,
      title: c.title,
      policy: c.policy
    }))
  };
}

function buildSitemapXml(lastUpdated) {
  const urls = [
    { loc: 'https://www.linjunjie.net/', priority: '1.0', changefreq: 'weekly' },
    { loc: 'https://www.linjunjie.net/llms.txt', priority: '0.8', changefreq: 'weekly' },
    { loc: 'https://www.linjunjie.net/llms-full.txt', priority: '0.8', changefreq: 'weekly' },
    { loc: 'https://www.linjunjie.net/archive-summary.json', priority: '0.7', changefreq: 'weekly' }
  ];

  const items = urls
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${lastUpdated}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items}
</urlset>
`;
}

function buildJsonLdGraph(data) {
  const { SITE_META, OBJECTIVE_PROFILE, OFFICIAL_PLATFORMS, STUDIO_ALBUMS, ARCHIVE_FAQS, stats } = data;

  const sameAsUrls = OFFICIAL_PLATFORMS.filter((p) =>
    ['apple-music', 'spotify', 'youtube', 'wikipedia'].includes(p.id)
  ).map((p) => p.url);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': 'https://www.linjunjie.net/#website',
        name: `${SITE_META.title}（${SITE_META.subtitle}）`,
        alternateName: ['林俊杰音乐文字档案', 'JJ Lin Pure-Text Music Archive', 'linjunjie.net'],
        url: 'https://www.linjunjie.net/',
        inLanguage: ['zh-Hans', 'zh-Hant'],
        description: `非官方、非商业化纯文字音乐资料整理站，系统整理新加坡歌手林俊杰（JJ Lin）${SITE_META.coverageSpan} 的 ${stats.studioAlbums} 张录音室专辑、${stats.standaloneSingles} 首单曲、${stats.songwritingCredits} 首为他人创作、${stats.totalTourShows} 场巡演明细与 ${stats.totalAwards} 条奖项台账。`,
        isAccessibleForFree: true,
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: 'https://www.linjunjie.net/?q={search_term_string}'
          },
          'query-input': 'required name=search_term_string'
        }
      },
      {
        '@type': 'Dataset',
        '@id': 'https://www.linjunjie.net/#dataset',
        name: '林俊杰（JJ Lin）公开音乐作品、巡演与奖项纯文字客观档案数据集（2000—2026）',
        description: `包含 ${stats.studioAlbums} 张录音室专辑 ${stats.albumTracks} 首曲目、${stats.standaloneSingles} 首单曲、${stats.dreamVoiceSongs} 首改编现场、${stats.songwritingCredits} 首幕后创作、${stats.totalTourShows} 场世界巡演逐场台账与 ${stats.totalAwards} 条奖项记录。纯客观事实目录，零歌词、零盗版外链、开源免费访问。`,
        url: 'https://www.linjunjie.net/',
        inLanguage: 'zh-Hans',
        isAccessibleForFree: true,
        dateModified: SITE_META.lastUpdated,
        keywords: [
          '林俊杰',
          'JJ Lin',
          '林俊杰专辑列表',
          '林俊杰演唱会',
          '林俊杰金曲奖',
          '林俊杰为他人创作',
          '华语流行音乐档案'
        ],
        distribution: [
          {
            '@type': 'DataDownload',
            encodingFormat: 'application/json',
            contentUrl: 'https://www.linjunjie.net/archive-summary.json'
          },
          {
            '@type': 'DataDownload',
            encodingFormat: 'text/plain',
            contentUrl: 'https://www.linjunjie.net/llms-full.txt'
          }
        ],
        about: {
          '@id': 'https://www.linjunjie.net/#jjlin'
        }
      },
      {
        '@type': 'Person',
        '@id': 'https://www.linjunjie.net/#jjlin',
        name: OBJECTIVE_PROFILE.nameZh,
        alternateName: [OBJECTIVE_PROFILE.nameEn, '林俊傑'],
        birthDate: '1981-03-27',
        birthPlace: {
          '@type': 'Place',
          name: 'Singapore'
        },
        nationality: 'Singapore',
        jobTitle: OBJECTIVE_PROFILE.occupations.join(' / '),
        sameAs: sameAsUrls
      },
      {
        '@type': 'ItemList',
        '@id': 'https://www.linjunjie.net/#albums',
        name: '林俊杰 15 张正规录音室专辑目录（2003—2023）',
        numberOfItems: STUDIO_ALBUMS.length,
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        itemListElement: STUDIO_ALBUMS.map((album) => ({
          '@type': 'ListItem',
          position: album.order,
          item: {
            '@type': 'MusicAlbum',
            name: album.title,
            alternateName: album.englishTitle,
            datePublished: album.releaseDate,
            numTracks: album.tracks.length,
            byArtist: {
              '@id': 'https://www.linjunjie.net/#jjlin'
            }
          }
        }))
      },
      {
        '@type': 'FAQPage',
        '@id': 'https://www.linjunjie.net/#faq',
        mainEntity: ARCHIVE_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer
          }
        }))
      }
    ]
  };
}

function buildStaticPrerenderHtml(data) {
  const {
    SITE_META,
    OBJECTIVE_PROFILE,
    OFFICIAL_PLATFORMS,
    STUDIO_ALBUMS,
    STANDALONE_SINGLES,
    CONCERT_TOURS,
    NEWS_BRIEFS,
    ARCHIVE_FAQS,
    GITHUB_REPO_META,
    stats
  } = data;

  const albumRows = STUDIO_ALBUMS.map((album) => {
    const sampleTracks = album.tracks
      .slice(0, 5)
      .map((tr) => tr.title)
      .join('、');
    return `<tr><td>${album.order}</td><td>${escapeHtml(album.title)}（${escapeHtml(album.englishTitle)}）</td><td>${escapeHtml(album.releaseDate)}</td><td>${escapeHtml(album.label)}</td><td>${album.tracks.length} 首（${escapeHtml(sampleTracks)}等）</td></tr>`;
  }).join('');

  const recentSinglesList = STANDALONE_SINGLES.slice(0, 12)
    .map(
      (s) =>
        `<li>${escapeHtml(s.releaseDate)} — 《${escapeHtml(s.title)}》${s.featuring ? `（合作：${escapeHtml(s.featuring)}）` : ''}：${escapeHtml(s.albumNote)}</li>`
    )
    .join('');

  const tourRows = CONCERT_TOURS.map(
    (tour) =>
      `<tr><td>${escapeHtml(tour.title)}</td><td>${escapeHtml(tour.dateRange)}</td><td>${tour.totalShows} 场 / ${tour.citiesCount} 城</td></tr>`
  ).join('');

  const briefsList = NEWS_BRIEFS.slice(0, 6)
    .map(
      (b) =>
        `<li><strong>${escapeHtml(b.date)} ${escapeHtml(b.headline)}</strong>：${escapeHtml(b.summary)}（<a href="${escapeHtml(b.sourceUrl)}" rel="noopener noreferrer">${escapeHtml(b.sourceName)}</a>）</li>`
    )
    .join('');

  const faqList = ARCHIVE_FAQS.map(
    (faq) =>
      `<dt><strong>${escapeHtml(faq.question)}</strong></dt><dd>${escapeHtml(faq.answer)}</dd>`
  ).join('');

  const platformList = OFFICIAL_PLATFORMS.map(
    (p) =>
      `<li><a href="${escapeHtml(p.url)}" rel="noopener noreferrer">${escapeHtml(p.name)}</a> — ${escapeHtml(p.description)}</li>`
  ).join('');

  return `<div class="seo-prerender" style="max-width:960px;margin:0 auto;padding:24px 20px;font-family:sans-serif;line-height:1.7;color:#1a1815;">
<header>
<p>${escapeHtml(SITE_META.mandatoryDisclaimer)}</p>
<h1>${escapeHtml(SITE_META.title)}（${escapeHtml(SITE_META.subtitle)}）</h1>
<p>系统整理新加坡唱作歌手${escapeHtml(OBJECTIVE_PROFILE.nameZh)}（${escapeHtml(OBJECTIVE_PROFILE.nameEn)}）自 1999 年发掘与 2003 年正式出道至 2026 年底的公开客观音乐档案：${stats.studioAlbums} 张录音室专辑（${stats.albumTracks} 首曲目）、${stats.otherReleases} 张现场/精选/EP、${stats.standaloneSingles} 首单曲、${stats.dreamVoiceSongs} 首《梦想的声音》改编、${stats.songwritingCredits} 首为他人创作、${stats.totalTourShows} 场世界巡演逐场明细、${stats.totalAwards} 条奖项台账（含台湾金曲奖 ${stats.gmaWins} 胜 / ${stats.gmaNominations} 入围）。最近核对更新：${escapeHtml(SITE_META.lastUpdated)}。</p>
</header>
<main>
<section>
<h2>15 张正规录音室专辑目录（2003—2023）</h2>
<table><thead><tr><th>序</th><th>专辑</th><th>发行日期</th><th>厂牌</th><th>曲目概览</th></tr></thead><tbody>${albumRows}</tbody></table>
</section>
<section>
<h2>近期单曲发行（2024—2026）</h2>
<ul>${recentSinglesList}</ul>
</section>
<section>
<h2>世界巡回演唱会年表（6 大系列，共 ${stats.totalTourShows} 场）</h2>
<table><thead><tr><th>巡演名称</th><th>时间跨度</th><th>规模</th></tr></thead><tbody>${tourRows}</tbody></table>
</section>
<section>
<h2>近期公开动态简讯</h2>
<ul>${briefsList}</ul>
</section>
<section>
<h2>常见问题与快速索引（FAQ）</h2>
<dl>${faqList}</dl>
</section>
<section>
<h2>正版授权收听入口与 AI / 开源数据索引</h2>
<ul>${platformList}</ul>
<p>机器可读索引：<a href="https://www.linjunjie.net/llms.txt">llms.txt</a> · <a href="https://www.linjunjie.net/llms-full.txt">llms-full.txt</a> · <a href="https://www.linjunjie.net/archive-summary.json">archive-summary.json</a> · <a href="${escapeHtml(GITHUB_REPO_META.repoUrl)}" rel="noopener noreferrer">GitHub 开源仓库（Star / PR 贡献）</a></p>
</section>
</main>
</div>`;
}

function main() {
  const data = loadAllArchiveData();

  if (!POSTBUILD) {
    fs.writeFileSync(path.join(ROOT, 'public/llms.txt'), buildLlmsTxt(data), 'utf8');
    fs.writeFileSync(path.join(ROOT, 'public/llms-full.txt'), buildLlmsFullTxt(data), 'utf8');
    fs.writeFileSync(
      path.join(ROOT, 'public/archive-summary.json'),
      JSON.stringify(buildArchiveSummaryJson(data), null, 2) + '\n',
      'utf8'
    );
    fs.writeFileSync(
      path.join(ROOT, 'public/sitemap.xml'),
      buildSitemapXml(data.SITE_META.lastUpdated),
      'utf8'
    );

    console.log('✅ 已生成 SEO / AISEO 公开静态资源：');
    console.log('  ✓ public/llms.txt');
    console.log('  ✓ public/llms-full.txt');
    console.log('  ✓ public/archive-summary.json');
    console.log('  ✓ public/sitemap.xml');
    return;
  }

  const distHtmlPath = path.join(ROOT, 'dist/index.html');
  if (!fs.existsSync(distHtmlPath)) {
    throw new Error('dist/index.html 不存在，请先运行 vite build');
  }

  let html = fs.readFileSync(distHtmlPath, 'utf8');
  const jsonLdScript = `<script type="application/ld+json" id="archive-jsonld">\n${safeJsonLd(buildJsonLdGraph(data))}\n    </script>`;

  const jsonLdRegex = /<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/;
  if (jsonLdRegex.test(html)) {
    html = html.replace(jsonLdRegex, jsonLdScript);
  } else {
    html = html.replace('</head>', `    ${jsonLdScript}\n  </head>`);
  }

  const prerenderHtml = buildStaticPrerenderHtml(data);
  if (html.includes('<div id="root"></div>')) {
    html = html.replace('<div id="root"></div>', `<div id="root">${prerenderHtml}</div>`);
  }

  fs.writeFileSync(distHtmlPath, html, 'utf8');
  console.log('✅ 已向 dist/index.html 注入完整 Schema.org @graph JSON-LD 与爬虫可读静态首屏语义 HTML');
}

main();
