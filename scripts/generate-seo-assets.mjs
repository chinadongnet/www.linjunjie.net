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
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeMdCell(value) {
  return String(value ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ')
    .trim();
}

function safeJsonLd(data) {
  return JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
}

function replaceTag(html, regex, replacement) {
  if (regex.test(html)) {
    return html.replace(regex, () => replacement);
  }
  return html.replace('</head>', () => `    ${replacement}\n  </head>`);
}

function loadAllArchiveData() {
  const { SITE_META, OBJECTIVE_PROFILE, OFFICIAL_PLATFORMS, COMPLIANCE_PILLARS } = loadTsModule(
    path.join(ROOT, 'src/data/profile.ts')
  );
  const {
    ROUTE_LIST,
    ROUTE_BY_ID,
    SITE_ORIGIN,
    getRouteCanonicalUrl,
    getRouteMarkdownUrl
  } = loadTsModule(path.join(ROOT, 'src/data/routes.ts'));
  const { GITHUB_REPO_META } = loadTsModule(path.join(ROOT, 'src/data/repoMeta.ts'));
  const { STUDIO_ALBUMS } = loadTsModule(path.join(ROOT, 'src/data/discography.ts'));
  const {
    STANDALONE_SINGLES,
    DREAM_VOICE_SONGS,
    OTHER_RELEASES,
    PUBLISHED_BOOKS,
    SCREEN_WORKS
  } = loadTsModule(path.join(ROOT, 'src/data/singles.ts'));
  const { TRACK_THEORY_PROFILES } = loadTsModule(path.join(ROOT, 'src/data/musicTheory.ts'));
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
  const { normalizeForSearch } = loadTsModule(path.join(ROOT, 'src/utils/textNormalize.ts'));

  const albumTrackCount = STUDIO_ALBUMS.reduce((sum, album) => sum + album.tracks.length, 0);
  const totalTourShows = CONCERT_TOURS.reduce((sum, tour) => sum + tour.totalShows, 0);
  const gmaRecords = AWARD_RECORDS.filter((a) => a.group === 'gma');
  const gmaWonCount = gmaRecords.filter((a) => a.outcome === 'won').length;

  // 构建与 TracksSection.tsx 一致的去重全曲目表
  const unifiedTracks = [];
  const albumTitleSet = new Set();
  const trackById = new Map();

  for (const album of STUDIO_ALBUMS) {
    for (const tr of album.tracks) {
      albumTitleSet.add(normalizeForSearch(tr.title));
      trackById.set(tr.id, {
        title: tr.title,
        englishTitle: tr.englishTitle,
        albumTitle: album.title,
        sourceDisplay: `《${album.title}》`,
        year: album.year,
        featuring: tr.featuring,
        isStandalone: false
      });
      unifiedTracks.push({
        id: tr.id,
        title: tr.title,
        englishTitle: tr.englishTitle ?? '',
        sourceTitle: `《${album.title}》`,
        year: album.year,
        category: '录音室专辑',
        featuring: tr.featuring ?? '',
        roles: tr.jjRoles?.join('/') ?? '',
        note: tr.originalArtist ? `原唱：${tr.originalArtist}${tr.note ? ` · ${tr.note}` : ''}` : tr.note ?? ''
      });
    }
  }

  for (const sg of STANDALONE_SINGLES) {
    if (!trackById.has(sg.id)) {
      const label = sg.albumNote === '非专辑单曲' ? '非专辑单曲' : sg.albumNote;
      trackById.set(sg.id, {
        title: sg.title,
        englishTitle: '',
        albumTitle: label,
        sourceDisplay: label,
        year: sg.year,
        featuring: sg.featuring,
        isStandalone: true
      });
    }
    const normTitle = normalizeForSearch(sg.title);
    if (albumTitleSet.has(normTitle) && !sg.albumNote.includes('非专辑')) {
      continue;
    }
    albumTitleSet.add(normTitle);
    unifiedTracks.push({
      id: sg.id,
      title: sg.title,
      englishTitle: '',
      sourceTitle: sg.albumNote === '非专辑单曲' ? '非专辑单曲' : sg.albumNote,
      year: sg.year,
      category: sg.kind === 'lead' ? '领衔单曲' : sg.kind === 'collab' ? '合作单曲' : '参与单曲',
      featuring: sg.featuring ?? '',
      roles: '',
      note: sg.releaseDate
    });
  }

  for (const dv of DREAM_VOICE_SONGS) {
    unifiedTracks.push({
      id: dv.id,
      title: dv.title,
      englishTitle: '',
      sourceTitle: dv.program,
      year: dv.year,
      category: '梦想的声音改编',
      featuring: '',
      roles: '',
      note: `${dv.releaseDate} · 原唱：${dv.originalArtist}`
    });
  }

  const enrichedTheoryProfiles = TRACK_THEORY_PROFILES.map((profile) => {
    const meta = trackById.get(profile.trackId);
    const sourceDisplay =
      meta?.sourceDisplay ?? (meta?.albumTitle ? `《${meta.albumTitle}》` : '');
    return {
      ...profile,
      title: meta?.title ?? profile.trackId,
      englishTitle: meta?.englishTitle ?? '',
      albumTitle: meta?.albumTitle ?? '',
      sourceDisplay,
      isStandalone: meta?.isStandalone ?? false,
      year: meta?.year ?? 0,
      featuring: meta?.featuring ?? ''
    };
  });

  return {
    SITE_META,
    OBJECTIVE_PROFILE,
    OFFICIAL_PLATFORMS,
    COMPLIANCE_PILLARS,
    ROUTE_LIST,
    ROUTE_BY_ID,
    SITE_ORIGIN,
    getRouteCanonicalUrl,
    getRouteMarkdownUrl,
    GITHUB_REPO_META,
    STUDIO_ALBUMS,
    STANDALONE_SINGLES,
    DREAM_VOICE_SONGS,
    OTHER_RELEASES,
    PUBLISHED_BOOKS,
    SCREEN_WORKS,
    TRACK_THEORY_PROFILES: enrichedTheoryProfiles,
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
    unifiedTracks,
    gmaRecords,
    stats: {
      studioAlbums: STUDIO_ALBUMS.length,
      albumTracks: albumTrackCount,
      otherReleases: OTHER_RELEASES.length,
      standaloneSingles: STANDALONE_SINGLES.length,
      dreamVoiceSongs: DREAM_VOICE_SONGS.length,
      unifiedTracks: unifiedTracks.length,
      musicTheoryProfiles: enrichedTheoryProfiles.length,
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
    }
  };
}

function buildLlmsTxt(data) {
  const {
    SITE_META,
    GITHUB_REPO_META,
    OFFICIAL_PLATFORMS,
    ROUTE_LIST,
    getRouteCanonicalUrl,
    getRouteMarkdownUrl,
    stats
  } = data;

  const officialList = OFFICIAL_PLATFORMS.map(
    (p) => `- [${p.name}](${p.url}): ${p.description}`
  ).join('\n');

  const sectionHtmlLinks = ROUTE_LIST.map(
    (r) => `- [${r.label}](${getRouteCanonicalUrl(r.id)}): ${r.description}`
  ).join('\n');

  const sectionMdLinks = ROUTE_LIST.map(
    (r) => `- [${r.label} (Markdown)](${getRouteMarkdownUrl(r.id)}): ${r.label}全量纯文本 Markdown 档案（零截断、适合 Agent 直接读取）`
  ).join('\n');

  return `# 林俊杰音乐文字档案 (www.linjunjie.net)

> 非官方、非商业化、纯文字的新加坡唱作歌手林俊杰（JJ Lin）公开演艺资料整理站（覆盖 ${SITE_META.coverageSpan}，更新至 ${SITE_META.lastUpdated}）。本站与林俊杰本人及 JFJ Productions 无关，严格遵循零歌词、零全文搬运、零八卦隐私、零盗版外链、零评论区的低风险客观目录规范。

## Machine-Readable Global Endpoints

- [Full Pure-Text Encyclopedia (llms-full.txt)](https://www.linjunjie.net/llms-full.txt): 完整结构化 Markdown 事实知识库（15张录音室专辑逐曲目录、${stats.standaloneSingles}首单曲、${stats.musicTheoryProfiles}首代表作乐理元数据、${stats.songwritingCredits}首为他人创作、${stats.totalTourShows}场巡演概览、金曲奖全记录、演艺大事记与常见问题）
- [Structured Archive Dataset (archive-summary.json)](https://www.linjunjie.net/archive-summary.json): 机器可读 JSON 数据集（含统计指标、全部页面索引、专辑曲目、最新单曲、乐理参数、巡演阶段、金曲奖台账、客观简讯、出版书目与 FAQ）
- [XML Sitemap](https://www.linjunjie.net/sitemap.xml): 全站 ${ROUTE_LIST.length} 个独立静态页面与数据端点索引地图

## Archive Coverage Snapshot (${SITE_META.lastUpdated})

- 录音室正规专辑：${stats.studioAlbums} 张（共 ${stats.albumTracks} 首曲目，标注林俊杰词/曲/编/制作参与角色）
- 其他正式发行：${stats.otherReleases} 张（现场实录 / 精选 / EP / 影音专辑）
- 独立与合作单曲：${stats.standaloneSingles} 首（含 2026 年最新发行）
- 《梦想的声音》改编现场曲目：${stats.dreamVoiceSongs} 首（跨专辑/单曲去重全曲目共 ${stats.unifiedTracks} 首）
- 客观乐理元数据样本：${stats.musicTheoryProfiles} 首代表作（原调、BPM、拍号、人声音域、乐器编制、通用和声公式，零曲谱零歌词）
- 为他人创作与制作曲目：${stats.songwritingCredits} 首（全生涯公开音乐创作总数 ${stats.totalCareerCreations} 首）
- 世界巡回演唱会：6 大系列（${stats.tourStages} 阶段）共 ${stats.totalTourShows} 场逐场明细，另录 ${stats.otherConcerts} 场专场/音乐节与 ${stats.guestAppearances} 次嘉宾记录
- 公开奖项与提名台账：${stats.totalAwards} 条（含台湾金曲奖 ${stats.gmaWins} 胜 / ${stats.gmaNominations} 入围及 2026 年最新纪录）
- 演艺大事记：${stats.timelineEvents} 条（1999—2026）；客观简讯：${stats.newsBriefs} 条；出版书籍 ISBN：${stats.publishedBooks} 条；影视综艺记录：${stats.screenWorks} 条

## Core Web Pages (Pre-Rendered Static HTML, Clean URLs)

${sectionHtmlLinks}

## Agent-Readable Per-Section Markdown Endpoints (.md)

> 每个网页均提供对应的全量纯 Markdown 镜像，无 JS 依赖、无截断（例如 \`awards.md\` 含全部 ${stats.totalAwards} 条奖项，\`tours.md\` 含全部 ${stats.totalTourShows} 场巡演逐场明细）：

${sectionMdLinks}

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
    TRACK_THEORY_PROFILES,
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
  lines.push(`- 分栏目零截断 Markdown 镜像：https://www.linjunjie.net/llms.txt`);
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
  lines.push(`- 独立网页：https://www.linjunjie.net/discography | Markdown：https://www.linjunjie.net/discography.md`);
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

  lines.push(`## 7. 客观乐理元数据图谱（精选 ${stats.musicTheoryProfiles} 首跨时代代表作，零曲谱零歌词）`);
  lines.push(`- 独立网页：https://www.linjunjie.net/theory | Markdown：https://www.linjunjie.net/theory.md`);
  for (const th of TRACK_THEORY_PROFILES) {
    const src = th.isStandalone ? `${th.year} · ${th.sourceDisplay}` : `${th.year}${th.sourceDisplay}`;
    lines.push(
      `- 《${th.title}》（${src}）| 原调：${th.keyLabel} | BPM：${th.bpm}（${th.timeSignature}，${th.tempoFeel}）| 音域：${th.vocalRange.low}–${th.vocalRange.high} | 通用和声：${th.harmonyFormula.name}（${th.harmonyFormula.roman}）| 编制：${th.instrumentation.join('、')}`
    );
  }
  lines.push('');

  lines.push(
    `## 8. 为其他歌手创作与制作档案（共 ${stats.songwritingCredits} 首；全生涯公开创作 ${stats.totalCareerCreations} 首）`
  );
  lines.push(`- 独立网页：https://www.linjunjie.net/songwriting | Markdown：https://www.linjunjie.net/songwriting.md`);
  for (const sw of SONGWRITING_CREDITS) {
    lines.push(
      `- ${sw.year} | ${sw.artist}《${sw.title}》（专辑：《${sw.album}》| 参与：${sw.roles.join('/')}）`
    );
  }
  lines.push('');

  lines.push(`## 9. 世界巡回演唱会年表（6 大系列 / ${stats.tourStages} 阶段，累计 ${stats.totalTourShows} 场）`);
  lines.push(`- 完整 ${stats.totalTourShows} 场逐场时间地点场馆明细：https://www.linjunjie.net/tours （Markdown：https://www.linjunjie.net/tours.md）`);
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

  lines.push(`### 近期专场与音乐节（节选近期 12 场，全量 ${OTHER_CONCERTS.length} 场见 tours.md）`);
  for (const oc of OTHER_CONCERTS.slice(0, 12)) {
    lines.push(`- ${oc.date} | ${oc.city} ${oc.venue} — ${oc.name}（${oc.category}）`);
  }
  lines.push('');

  lines.push(`### 近期演唱会嘉宾记录（节选近期 12 场，全量 ${GUEST_APPEARANCES.length} 场见 tours.md）`);
  for (const ga of GUEST_APPEARANCES.slice(0, 12)) {
    lines.push(`- ${ga.date} | ${ga.artist}《${ga.concert}》（${ga.location}）— 演唱：${ga.songs}`);
  }
  lines.push('');

  lines.push(
    `## 10. 台湾金曲奖（GMA）完整名录与近期重要奖项（全站共 ${stats.totalAwards} 条，金曲奖 ${stats.gmaWins} 胜 / ${stats.gmaNominations} 入围）`
  );
  lines.push(`- 全量 ${stats.totalAwards} 条台账见：https://www.linjunjie.net/awards （Markdown：https://www.linjunjie.net/awards.md）`);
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

  lines.push(`## 11. 演艺大事记（1999—2026，共 ${TIMELINE_EVENTS.length} 条）`);
  for (const ev of TIMELINE_EVENTS) {
    lines.push(`- ${ev.dateLabel} | ${ev.title}：${ev.summary}`);
  }
  lines.push('');

  lines.push(`## 12. 近期客观公开简讯（每条 <= 125 字原创摘要 + 权威来源外链，共 ${NEWS_BRIEFS.length} 条）`);
  for (const br of NEWS_BRIEFS) {
    lines.push(`- ${br.date} [${br.tag}] ${br.headline}：${br.summary}（来源：[${br.sourceName}](${br.sourceUrl})）`);
  }
  lines.push('');

  lines.push(`## 13. 出版书籍 ISBN（${PUBLISHED_BOOKS.length} 条）与影视综艺概览（${SCREEN_WORKS.length} 条）`);
  for (const bk of PUBLISHED_BOOKS) {
    lines.push(`- ${bk.publishDate} | 《${bk.title}》| 作者：${bk.author} | 出版社：${bk.publisher}（${bk.region}）| ISBN：${bk.isbn}`);
  }
  lines.push('');

  lines.push('## 14. 正版收听平台、开源贡献与合规准则');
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

function buildSectionMarkdown(routeMeta, data) {
  const {
    SITE_META,
    OBJECTIVE_PROFILE,
    OFFICIAL_PLATFORMS,
    COMPLIANCE_PILLARS,
    GITHUB_REPO_META,
    ROUTE_LIST,
    getRouteCanonicalUrl,
    getRouteMarkdownUrl,
    STUDIO_ALBUMS,
    STANDALONE_SINGLES,
    DREAM_VOICE_SONGS,
    OTHER_RELEASES,
    PUBLISHED_BOOKS,
    SCREEN_WORKS,
    TRACK_THEORY_PROFILES,
    SONGWRITING_CREDITS,
    CONCERT_TOURS,
    OTHER_CONCERTS,
    GUEST_APPEARANCES,
    TOUR_RECORDS,
    AWARD_RECORDS,
    TIMELINE_EVENTS,
    NEWS_BRIEFS,
    ARCHIVE_FAQS,
    unifiedTracks,
    gmaRecords,
    stats
  } = data;

  const canonicalUrl = getRouteCanonicalUrl(routeMeta.id);
  const mdUrl = getRouteMarkdownUrl(routeMeta.id);
  const lines = [
    `# ${routeMeta.label} · ${SITE_META.title} (${SITE_META.domain})`,
    '',
    `> ${routeMeta.description}`,
    '',
    `- 规范网页 URL：${canonicalUrl}`,
    `- Markdown 镜像：${mdUrl}`,
    `- 全站 AI 索引：https://www.linjunjie.net/llms.txt | https://www.linjunjie.net/llms-full.txt | https://www.linjunjie.net/archive-summary.json`,
    `- 覆盖时间：${SITE_META.coverageSpan}（最近核对更新：${SITE_META.lastUpdated}）`,
    `- 免责声明：${SITE_META.mandatoryDisclaimer}`,
    ''
  ];

  switch (routeMeta.id) {
    case 'overview': {
      lines.push('## 核心统计指标');
      lines.push(`- 录音室正规专辑：${stats.studioAlbums} 张（${stats.albumTracks} 首曲目）`);
      lines.push(`- 其他正式发行：${stats.otherReleases} 张（现场 / 精选 / EP / 影音）`);
      lines.push(`- 独立与合作单曲：${stats.standaloneSingles} 首；《梦想的声音》改编：${stats.dreamVoiceSongs} 首；去重全曲目：${stats.unifiedTracks} 首`);
      lines.push(`- 客观乐理元数据样本：${stats.musicTheoryProfiles} 首代表作`);
      lines.push(`- 为他人创作与制作：${stats.songwritingCredits} 首（全生涯公开创作 ${stats.totalCareerCreations} 首）`);
      lines.push(`- 世界巡回演唱会：6 大系列（${stats.tourStages} 阶段）共 ${stats.totalTourShows} 场，另录 ${stats.otherConcerts} 场专场音乐节、${stats.guestAppearances} 次嘉宾`);
      lines.push(`- 公开奖项与提名：${stats.totalAwards} 条（含台湾金曲奖 ${stats.gmaWins} 胜 / ${stats.gmaNominations} 入围）`);
      lines.push('');
      lines.push('## 全站栏目导航');
      for (const r of ROUTE_LIST) {
        lines.push(`- [${r.label}](${getRouteCanonicalUrl(r.id)})（[Markdown](${getRouteMarkdownUrl(r.id)})）：${r.description}`);
      }
      lines.push('');
      lines.push('## 客观公开人物档案');
      lines.push(`- 姓名：${OBJECTIVE_PROFILE.nameZh}（${OBJECTIVE_PROFILE.nameEn}）`);
      lines.push(`- 出生与籍贯：${OBJECTIVE_PROFILE.birthDate}，${OBJECTIVE_PROFILE.birthPlace}（祖籍${OBJECTIVE_PROFILE.ancestry}）`);
      lines.push(`- 正式出道：${OBJECTIVE_PROFILE.debutDate}`);
      lines.push(`- 厂牌历程：${OBJECTIVE_PROFILE.labelsHistory.join('；')}`);
      lines.push('');
      lines.push('## 15 张录音室专辑一览');
      lines.push('| 序 | 专辑 | 英文名 | 发行日期 | 厂牌 | 曲目数 |');
      lines.push('| --- | --- | --- | --- | --- | --- |');
      for (const a of STUDIO_ALBUMS) {
        lines.push(`| ${a.order} | 《${escapeMdCell(a.title)}》 | ${escapeMdCell(a.englishTitle)} | ${a.releaseDate} | ${escapeMdCell(a.label)} | ${a.tracks.length} |`);
      }
      lines.push('');
      lines.push('## 常见问题（FAQ）');
      for (const faq of ARCHIVE_FAQS) {
        lines.push(`### ${faq.question}`);
        lines.push(faq.answer);
        lines.push('');
      }
      break;
    }

    case 'discography': {
      lines.push(`## 一、15 张正规录音室专辑全曲目（共 ${stats.albumTracks} 首，零歌词）`);
      for (const album of STUDIO_ALBUMS) {
        lines.push('');
        lines.push(`### ${String(album.order).padStart(2, '0')}. 《${album.title}》（${album.englishTitle}）`);
        lines.push(`- 发行日期：${album.releaseDate} | 厂牌：${album.label} | 语言：${album.language}${album.editionNote ? ` | 备注：${album.editionNote}` : ''}`);
        lines.push(`- 专辑概述：${album.conceptSummary}`);
        if (album.gmaHighlights?.length) {
          lines.push(`- 金曲奖亮点：${album.gmaHighlights.join('；')}`);
        }
        lines.push('');
        lines.push('| 序号 | 曲目 | 英文名 | 合作歌手 | JJ 参与角色 | 备注 |');
        lines.push('| --- | --- | --- | --- | --- | --- |');
        for (const tr of album.tracks) {
          lines.push(
            `| ${tr.no} | ${escapeMdCell(tr.title)} | ${escapeMdCell(tr.englishTitle)} | ${escapeMdCell(tr.featuring)} | ${escapeMdCell(tr.jjRoles?.join('/'))} | ${escapeMdCell(tr.note)} |`
          );
        }
      }
      lines.push('');
      lines.push(`## 二、其他正式发行（现场 / 精选 / EP / 影音，共 ${OTHER_RELEASES.length} 张）`);
      lines.push('| 发行日期 | 标题 | 类型 | 厂牌 | 概要 |');
      lines.push('| --- | --- | --- | --- | --- |');
      for (const r of OTHER_RELEASES) {
        lines.push(`| ${r.releaseDate} | 《${escapeMdCell(r.title)}》 | ${r.type} | ${escapeMdCell(r.label)} | ${escapeMdCell(r.summary)} |`);
      }
      lines.push('');
      lines.push(`## 三、公开出版书籍 ISBN（共 ${PUBLISHED_BOOKS.length} 部）`);
      lines.push('| 出版日期 | 书名 | 作者 | 出版社（地区） | ISBN |');
      lines.push('| --- | --- | --- | --- | --- |');
      for (const b of PUBLISHED_BOOKS) {
        lines.push(`| ${b.publishDate} | 《${escapeMdCell(b.title)}》 | ${escapeMdCell(b.author)} | ${escapeMdCell(b.publisher)}（${escapeMdCell(b.region)}） | ${escapeMdCell(b.isbn)} |`);
      }
      lines.push('');
      lines.push(`## 四、影视与综艺公开档案（共 ${SCREEN_WORKS.length} 条）`);
      lines.push('| 时间 | 类别 | 作品/节目 | 说明 |');
      lines.push('| --- | --- | --- | --- |');
      for (const w of SCREEN_WORKS) {
        lines.push(`| ${escapeMdCell(w.dateLabel)} | ${escapeMdCell(w.category)} | ${escapeMdCell(w.title)} | ${escapeMdCell(w.detail)} |`);
      }
      break;
    }

    case 'tracks': {
      lines.push(`## 全曲目去重总索引（共 ${unifiedTracks.length} 首：录音室专辑 + 独立/合作单曲 + 《梦想的声音》改编）`);
      lines.push('');
      lines.push('| 序 | 曲目 | 英文名 | 收录出处 | 年份 | 类别 | 合作歌手 | JJ 角色 | 备注 |');
      lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
      unifiedTracks.forEach((tr, idx) => {
        lines.push(
          `| ${idx + 1} | ${escapeMdCell(tr.title)} | ${escapeMdCell(tr.englishTitle)} | ${escapeMdCell(tr.sourceTitle)} | ${tr.year} | ${escapeMdCell(tr.category)} | ${escapeMdCell(tr.featuring)} | ${escapeMdCell(tr.roles)} | ${escapeMdCell(tr.note)} |`
        );
      });
      lines.push('');
      lines.push(`## 独立与合作单曲完整清单（共 ${STANDALONE_SINGLES.length} 首）`);
      for (const sg of STANDALONE_SINGLES) {
        lines.push(`- ${sg.releaseDate} | 《${sg.title}》${sg.featuring ? `（feat. ${sg.featuring}）` : ''} — ${sg.albumNote}`);
      }
      lines.push('');
      lines.push(`## 《梦想的声音》改编舞台完整清单（共 ${DREAM_VOICE_SONGS.length} 首）`);
      for (const dv of DREAM_VOICE_SONGS) {
        lines.push(`- ${dv.releaseDate} | 《${dv.title}》（原唱：${dv.originalArtist}，${dv.program}）`);
      }
      break;
    }

    case 'theory': {
      lines.push(`## 跨时代代表作客观乐理元数据表（共 ${TRACK_THEORY_PROFILES.length} 首，零曲谱、零 MIDI、零歌词）`);
      lines.push('');
      lines.push('| 曲目 | 年份与专辑 | 原调 / 调式 | BPM / 拍号 | 人声音域 | 通用和声进行公式 | 主要乐器编制 |');
      lines.push('| --- | --- | --- | --- | --- | --- | --- |');
      for (const th of TRACK_THEORY_PROFILES) {
        const src = th.isStandalone ? `${th.year} · ${th.sourceDisplay}` : `${th.year}${th.sourceDisplay}`;
        lines.push(
          `| 《${escapeMdCell(th.title)}》 | ${escapeMdCell(src)} | ${escapeMdCell(th.keyLabel)} | ${th.bpm} BPM (${th.timeSignature}) | ${escapeMdCell(th.vocalRange.low)}–${escapeMdCell(th.vocalRange.high)} | ${escapeMdCell(th.harmonyFormula.name)} (${escapeMdCell(th.harmonyFormula.roman)}) | ${escapeMdCell(th.instrumentation.join('、'))} |`
        );
      }
      lines.push('');
      lines.push('## 逐曲客观乐理笔记');
      for (const th of TRACK_THEORY_PROFILES) {
        const src = th.isStandalone ? `${th.year} · ${th.sourceDisplay}` : `${th.year}${th.sourceDisplay}`;
        lines.push(`### 《${th.title}》（${src}）`);
        lines.push(`- 调性与转调：${th.keyLabel}；${th.modulationNote}`);
        lines.push(`- 速度与律动：${th.bpm} BPM · ${th.timeSignature} · ${th.tempoFeel}`);
        lines.push(`- 人声音域跨度：${th.vocalRange.low}–${th.vocalRange.high}（${th.vocalRange.note}）`);
        lines.push(`- 通用和声骨架：${th.harmonyFormula.name}（${th.harmonyFormula.roman}；示例调和弦：${th.harmonyFormula.chordsInKey.join(' – ')}）— ${th.harmonyFormula.description}`);
        lines.push(`- 编制与风格标签：${th.instrumentation.join('、')} | ${th.styleTags.join(' / ')}`);
        lines.push(`- 客观结构注记：${th.theoryNote}`);
        lines.push('');
      }
      break;
    }

    case 'songwriting': {
      lines.push(`## 为其他歌手创作与制作完整档案（共 ${SONGWRITING_CREDITS.length} 首；全生涯公开创作 ${stats.totalCareerCreations} 首）`);
      lines.push('');
      lines.push('| 年份 | 演唱歌手 | 曲目 | 收录专辑 | 林俊杰参与分工 | 备注 |');
      lines.push('| --- | --- | --- | --- | --- | --- |');
      for (const sw of SONGWRITING_CREDITS) {
        const extra = [
          sw.selfCoveredInSheSays ? '《她说》自翻唱' : '',
          sw.isCoPerform ? '合唱/合作演唱' : '',
          sw.note ?? ''
        ]
          .filter(Boolean)
          .join('；');
        lines.push(
          `| ${sw.year} | ${escapeMdCell(sw.artist)} | 《${escapeMdCell(sw.title)}》 | 《${escapeMdCell(sw.album)}》 | ${escapeMdCell(sw.roles.join('/'))} | ${escapeMdCell(extra)} |`
        );
      }
      break;
    }

    case 'tours': {
      lines.push(`## 一、世界巡回演唱会总览（6 大系列 / ${CONCERT_TOURS.length} 阶段，共 ${stats.totalTourShows} 场）`);
      lines.push('');
      lines.push('| 序 | 巡演名称 | 英文名 | 时间跨度 | 场次 | 城市数 | 备注 |');
      lines.push('| --- | --- | --- | --- | --- | --- | --- |');
      for (const t of CONCERT_TOURS) {
        lines.push(`| ${t.order} | ${escapeMdCell(t.title)} | ${escapeMdCell(t.englishTitle)} | ${escapeMdCell(t.dateRange)} | ${t.totalShows} | ${t.citiesCount} | ${escapeMdCell(t.attendanceNote)} |`);
      }

      for (const t of CONCERT_TOURS) {
        lines.push('');
        lines.push(`### ${t.order}. ${t.title}（${t.englishTitle}，${t.dateRange}，${t.totalShows} 场）`);
        lines.push(`- 概述：${t.summary}`);
        if (t.highlights?.length) {
          lines.push(`- 亮点：${t.highlights.join('；')}`);
        }
        lines.push('');
        lines.push('| 场次 | 日期 | 国家/地区 | 城市 | 场馆 | 嘉宾/阶段 |');
        lines.push('| --- | --- | --- | --- | --- | --- |');
        for (const st of t.stops) {
          const extra = [st.phase, st.guest ? `嘉宾：${st.guest}` : ''].filter(Boolean).join('；');
          lines.push(
            `| ${escapeMdCell(st.showNo)} | ${escapeMdCell(st.date)} | ${escapeMdCell(st.region)} | ${escapeMdCell(st.city)} | ${escapeMdCell(st.venue)} | ${escapeMdCell(extra)} |`
          );
        }
      }

      lines.push('');
      lines.push(`## 二、巡演公开纪录（共 ${TOUR_RECORDS.length} 条）`);
      for (const rec of TOUR_RECORDS) {
        lines.push(`- ${rec.time} | ${rec.tour}：${rec.record}`);
      }

      lines.push('');
      lines.push(`## 三、专场演唱会、线上演唱会与音乐节（共 ${OTHER_CONCERTS.length} 场）`);
      lines.push('| 日期 | 类别 | 演出名称 | 国家/地区 | 城市 | 场馆 | 备注 |');
      lines.push('| --- | --- | --- | --- | --- | --- | --- |');
      for (const oc of OTHER_CONCERTS) {
        lines.push(`| ${escapeMdCell(oc.date)} | ${escapeMdCell(oc.category)} | ${escapeMdCell(oc.name)} | ${escapeMdCell(oc.region)} | ${escapeMdCell(oc.city)} | ${escapeMdCell(oc.venue)} | ${escapeMdCell(oc.note)} |`);
      }

      lines.push('');
      lines.push(`## 四、担任其他歌手演唱会嘉宾完整记录（共 ${GUEST_APPEARANCES.length} 次）`);
      lines.push('| 日期 | 主场歌手 | 演唱会 | 地点 | 演唱曲目 |');
      lines.push('| --- | --- | --- | --- | --- |');
      for (const ga of GUEST_APPEARANCES) {
        lines.push(`| ${escapeMdCell(ga.date)} | ${escapeMdCell(ga.artist)} | 《${escapeMdCell(ga.concert)}》 | ${escapeMdCell(ga.location)} | ${escapeMdCell(ga.songs)} |`);
      }
      break;
    }

    case 'awards': {
      lines.push(`## 一、台湾金曲奖（GMA）完整名录（${stats.gmaWins} 胜 / ${stats.gmaNominations} 项次入围）`);
      lines.push('');
      lines.push('| 年份 | 届次 | 奖项类别 | 入围/获奖作品 | 结果 |');
      lines.push('| --- | --- | --- | --- | --- |');
      for (const aw of gmaRecords) {
        lines.push(
          `| ${aw.year} | ${escapeMdCell(aw.edition)} | ${escapeMdCell(aw.category)} | ${escapeMdCell(aw.work)} | ${aw.outcome === 'won' ? '获奖' : '提名'} |`
        );
      }

      lines.push('');
      lines.push(`## 二、全部公开奖项与提名完整台账（2003—2026，共 ${AWARD_RECORDS.length} 条）`);
      lines.push('');
      lines.push('| 年份 | 颁奖礼/机构 | 届次 | 奖项类别 | 作品/对象 | 结果 | 备注 |');
      lines.push('| --- | --- | --- | --- | --- | --- | --- |');
      for (const aw of AWARD_RECORDS) {
        lines.push(
          `| ${aw.year} | ${escapeMdCell(aw.ceremony)} | ${escapeMdCell(aw.edition)} | ${escapeMdCell(aw.category)} | ${escapeMdCell(aw.work)} | ${aw.outcome === 'won' ? '获奖' : '提名'} | ${escapeMdCell(aw.note)} |`
        );
      }
      break;
    }

    case 'timeline': {
      lines.push(`## 林俊杰演艺大事记编年体时间轴（1999—2026，共 ${TIMELINE_EVENTS.length} 条）`);
      lines.push('');
      lines.push('| 时间 | 分类 | 节点事件 | 客观事实说明 |');
      lines.push('| --- | --- | --- | --- |');
      for (const ev of TIMELINE_EVENTS) {
        lines.push(`| ${escapeMdCell(ev.dateLabel)} | ${escapeMdCell(ev.category)} | ${escapeMdCell(ev.title)} | ${escapeMdCell(ev.summary)} |`);
      }
      break;
    }

    case 'briefs': {
      lines.push(`## 客观公开动态简讯（共 ${NEWS_BRIEFS.length} 条，每条 <= 125 字原创摘要 + 权威来源外链）`);
      lines.push('');
      for (const br of NEWS_BRIEFS) {
        lines.push(`### ${br.date} [${br.tag}] ${br.headline}`);
        lines.push(`${br.summary}`);
        lines.push(`- 权威来源：[${br.sourceName}](${br.sourceUrl})`);
        lines.push('');
      }
      break;
    }

    case 'library': {
      lines.push('## 纯本地浏览器听歌打卡与复古黑胶档案卡工具');
      lines.push('');
      lines.push('- **运行方式**：100% 在访问者本地浏览器 `localStorage` 运行，无需注册账号，不向任何服务器上传数据。');
      lines.push('- **专辑完成率统计**：覆盖全部 15 张录音室专辑与去重后全部 310+ 首曲目，支持一键标记单曲/整张专辑已听。');
      lines.push('- **私人收藏与笔记**：可收藏喜爱的作品并撰写仅保存在本地的听歌笔记。');
      lines.push('- **复古黑胶听歌档案卡（PNG 海报）**：纯浏览器 Canvas 本地渲染个人听歌统计海报，支持一键下载或复制。');
      lines.push('- **JSON 备份与跨设备恢复**：支持将本地进度导出为 `.json` 文件并在其他浏览器导入恢复。');
      lines.push('- **PWA 离线查阅**：支持安装为渐进式 Web 应用，离线时仍可浏览缓存的纯文字档案。');
      break;
    }

    case 'compliance': {
      lines.push('## 一、五项纯文字法律合规准则');
      lines.push('');
      for (const pillar of COMPLIANCE_PILLARS) {
        lines.push(`### ${pillar.no}. ${pillar.title} — ${pillar.policy}`);
        for (const d of pillar.details) {
          lines.push(`- ${d}`);
        }
        lines.push('');
      }
      lines.push('## 二、正版授权收听与公开核对来源');
      for (const plat of OFFICIAL_PLATFORMS) {
        lines.push(`- [${plat.name}](${plat.url})（${plat.badge}）：${plat.description}`);
      }
      lines.push('');
      lines.push('## 三、开源共创、事实勘误与侵权下架通道');
      lines.push(`- GitHub 开源仓库：${GITHUB_REPO_META.repoUrl}`);
      lines.push(`- 资料补充与事实勘误（GitHub Issue）：${SITE_META.githubCorrectionUrl}`);
      lines.push(`- 版权下架与合规联系（GitHub Issue）：${SITE_META.githubTakedownUrl}`);
      lines.push(`- 贡献指南：${SITE_META.githubContributingUrl}`);
      break;
    }
  }

  lines.push('');
  return lines.join('\n');
}

function buildArchiveSummaryJson(data) {
  const {
    SITE_META,
    OBJECTIVE_PROFILE,
    OFFICIAL_PLATFORMS,
    COMPLIANCE_PILLARS,
    ROUTE_LIST,
    getRouteCanonicalUrl,
    getRouteMarkdownUrl,
    GITHUB_REPO_META,
    STUDIO_ALBUMS,
    STANDALONE_SINGLES,
    TRACK_THEORY_PROFILES,
    CONCERT_TOURS,
    PUBLISHED_BOOKS,
    NEWS_BRIEFS,
    ARCHIVE_FAQS,
    gmaRecords,
    stats
  } = data;

  return {
    schemaVersion: '1.1',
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
      llmsFullTxt: 'https://www.linjunjie.net/llms-full.txt',
      sitemapXml: 'https://www.linjunjie.net/sitemap.xml'
    },
    pages: ROUTE_LIST.map((r) => ({
      id: r.id,
      label: r.label,
      url: getRouteCanonicalUrl(r.id),
      markdownUrl: getRouteMarkdownUrl(r.id),
      description: r.description
    })),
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
    musicTheoryProfiles: TRACK_THEORY_PROFILES.map((th) => ({
      trackId: th.trackId,
      title: th.title,
      albumTitle: th.albumTitle,
      year: th.year,
      keyLabel: th.keyLabel,
      bpm: th.bpm,
      timeSignature: th.timeSignature,
      vocalRange: `${th.vocalRange.low}-${th.vocalRange.high}`,
      harmonyFormula: `${th.harmonyFormula.name} (${th.harmonyFormula.roman})`,
      instrumentation: th.instrumentation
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

function buildSitemapXml(data) {
  const { ROUTE_LIST, getRouteCanonicalUrl, SITE_META } = data;
  const lastUpdated = SITE_META.lastUpdated;

  const pageUrls = ROUTE_LIST.map((r) => ({
    loc: getRouteCanonicalUrl(r.id),
    priority: r.sitemapPriority,
    changefreq: r.changefreq
  }));

  const machineUrls = [
    { loc: 'https://www.linjunjie.net/llms.txt', priority: '0.8', changefreq: 'weekly' },
    { loc: 'https://www.linjunjie.net/llms-full.txt', priority: '0.8', changefreq: 'weekly' },
    { loc: 'https://www.linjunjie.net/archive-summary.json', priority: '0.7', changefreq: 'weekly' }
  ];

  const items = [...pageUrls, ...machineUrls]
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

function buildRouteJsonLdGraph(routeMeta, data) {
  const {
    SITE_META,
    OBJECTIVE_PROFILE,
    OFFICIAL_PLATFORMS,
    STUDIO_ALBUMS,
    PUBLISHED_BOOKS,
    TRACK_THEORY_PROFILES,
    CONCERT_TOURS,
    TIMELINE_EVENTS,
    NEWS_BRIEFS,
    ARCHIVE_FAQS,
    getRouteCanonicalUrl,
    getRouteMarkdownUrl,
    stats
  } = data;

  const canonicalUrl = getRouteCanonicalUrl(routeMeta.id);
  const mdUrl = getRouteMarkdownUrl(routeMeta.id);
  const sameAsUrls = OFFICIAL_PLATFORMS.filter((p) =>
    ['apple-music', 'spotify', 'youtube', 'wikipedia'].includes(p.id)
  ).map((p) => p.url);

  const baseWebsite = {
    '@type': 'WebSite',
    '@id': 'https://www.linjunjie.net/#website',
    name: `${SITE_META.title}（${SITE_META.subtitle}）`,
    alternateName: ['林俊杰音乐文字档案', 'JJ Lin Pure-Text Music Archive', 'linjunjie.net'],
    url: 'https://www.linjunjie.net/',
    inLanguage: ['zh-Hans', 'zh-Hant'],
    description: `非官方、非商业化纯文字音乐资料整理站，系统整理新加坡歌手林俊杰（JJ Lin）${SITE_META.coverageSpan} 的 ${stats.studioAlbums} 张录音室专辑、${stats.standaloneSingles} 首单曲、${stats.musicTheoryProfiles} 首乐理元数据、${stats.songwritingCredits} 首为他人创作、${stats.totalTourShows} 场巡演明细与 ${stats.totalAwards} 条奖项台账。`,
    isAccessibleForFree: true,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://www.linjunjie.net/?q={search_term_string}'
      },
      'query-input': 'required name=search_term_string'
    }
  };

  const basePerson = {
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
  };

  const pageTypeMap = {
    overview: 'CollectionPage',
    discography: 'CollectionPage',
    tracks: 'CollectionPage',
    theory: 'CollectionPage',
    songwriting: 'CollectionPage',
    tours: 'CollectionPage',
    awards: 'CollectionPage',
    timeline: 'CollectionPage',
    briefs: 'CollectionPage',
    library: 'WebPage',
    compliance: 'AboutPage'
  };

  const webPageNode = {
    '@type': pageTypeMap[routeMeta.id] ?? 'WebPage',
    '@id': `${canonicalUrl}#webpage`,
    url: canonicalUrl,
    name: routeMeta.pageTitle,
    description: routeMeta.description,
    inLanguage: 'zh-Hans',
    isAccessibleForFree: true,
    dateModified: SITE_META.lastUpdated,
    isPartOf: { '@id': 'https://www.linjunjie.net/#website' },
    about: { '@id': 'https://www.linjunjie.net/#jjlin' },
    encoding: {
      '@type': 'MediaObject',
      encodingFormat: 'text/markdown',
      contentUrl: mdUrl
    }
  };

  const graph = [baseWebsite, basePerson, webPageNode];

  if (routeMeta.id !== 'overview') {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: '档案总览',
          item: 'https://www.linjunjie.net/'
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: routeMeta.label,
          item: canonicalUrl
        }
      ]
    });
  }

  switch (routeMeta.id) {
    case 'overview':
      graph.push(
        {
          '@type': 'Dataset',
          '@id': 'https://www.linjunjie.net/#dataset',
          name: '林俊杰（JJ Lin）公开音乐作品、巡演与奖项纯文字客观档案数据集（2000—2026）',
          description: `包含 ${stats.studioAlbums} 张录音室专辑 ${stats.albumTracks} 首曲目、${stats.standaloneSingles} 首单曲、${stats.dreamVoiceSongs} 首改编现场、${stats.musicTheoryProfiles} 首乐理元数据、${stats.songwritingCredits} 首幕后创作、${stats.totalTourShows} 场世界巡演逐场台账与 ${stats.totalAwards} 条奖项记录。纯客观事实目录，零歌词、零盗版外链、开源免费访问。`,
          url: 'https://www.linjunjie.net/',
          inLanguage: 'zh-Hans',
          isAccessibleForFree: true,
          dateModified: SITE_META.lastUpdated,
          keywords: routeMeta.keywords.split(','),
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
            },
            {
              '@type': 'DataDownload',
              encodingFormat: 'text/markdown',
              contentUrl: mdUrl
            }
          ],
          about: { '@id': 'https://www.linjunjie.net/#jjlin' }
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
              byArtist: { '@id': 'https://www.linjunjie.net/#jjlin' }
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
      );
      break;

    case 'discography':
      graph.push(
        {
          '@type': 'ItemList',
          '@id': `${canonicalUrl}#albums`,
          name: '林俊杰 15 张正规录音室专辑全集（2003—2023）',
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
              inLanguage: album.language,
              byArtist: { '@id': 'https://www.linjunjie.net/#jjlin' }
            }
          }))
        },
        {
          '@type': 'ItemList',
          '@id': `${canonicalUrl}#books`,
          name: '林俊杰相关公开出版书籍 ISBN 目录',
          numberOfItems: PUBLISHED_BOOKS.length,
          itemListElement: PUBLISHED_BOOKS.map((book, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            item: {
              '@type': 'Book',
              name: book.title,
              isbn: book.isbn,
              datePublished: book.publishDate,
              publisher: { '@type': 'Organization', name: book.publisher }
            }
          }))
        }
      );
      break;

    case 'tracks':
      graph.push({
        '@type': 'Dataset',
        '@id': `${canonicalUrl}#dataset`,
        name: `林俊杰全曲目统一索引（共 ${stats.unifiedTracks} 首去重曲目）`,
        description: routeMeta.description,
        url: canonicalUrl,
        inLanguage: 'zh-Hans',
        isAccessibleForFree: true,
        dateModified: SITE_META.lastUpdated,
        distribution: [
          { '@type': 'DataDownload', encodingFormat: 'text/markdown', contentUrl: mdUrl }
        ],
        about: { '@id': 'https://www.linjunjie.net/#jjlin' }
      });
      break;

    case 'theory':
      graph.push({
        '@type': 'Dataset',
        '@id': `${canonicalUrl}#dataset`,
        name: `林俊杰代表作客观乐理元数据样本库（${TRACK_THEORY_PROFILES.length} 首）`,
        description: routeMeta.description,
        url: canonicalUrl,
        inLanguage: 'zh-Hans',
        isAccessibleForFree: true,
        dateModified: SITE_META.lastUpdated,
        distribution: [
          { '@type': 'DataDownload', encodingFormat: 'text/markdown', contentUrl: mdUrl }
        ],
        about: { '@id': 'https://www.linjunjie.net/#jjlin' }
      });
      break;

    case 'songwriting':
      graph.push({
        '@type': 'Dataset',
        '@id': `${canonicalUrl}#dataset`,
        name: `林俊杰为其他歌手创作与制作完整档案（${stats.songwritingCredits} 首）`,
        description: routeMeta.description,
        url: canonicalUrl,
        inLanguage: 'zh-Hans',
        isAccessibleForFree: true,
        dateModified: SITE_META.lastUpdated,
        distribution: [
          { '@type': 'DataDownload', encodingFormat: 'text/markdown', contentUrl: mdUrl }
        ],
        about: { '@id': 'https://www.linjunjie.net/#jjlin' }
      });
      break;

    case 'tours':
      graph.push({
        '@type': 'ItemList',
        '@id': `${canonicalUrl}#tours`,
        name: `林俊杰世界巡回演唱会 6 大系列（共 ${stats.totalTourShows} 场）`,
        numberOfItems: CONCERT_TOURS.length,
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        itemListElement: CONCERT_TOURS.map((tour) => ({
          '@type': 'ListItem',
          position: tour.order,
          item: {
            '@type': 'EventSeries',
            name: tour.title,
            alternateName: tour.englishTitle,
            startDate: String(tour.startYear),
            endDate: String(tour.endYear),
            description: `${tour.dateRange}，共 ${tour.totalShows} 场 / ${tour.citiesCount} 城。${tour.summary}`,
            performer: { '@id': 'https://www.linjunjie.net/#jjlin' }
          }
        }))
      });
      break;

    case 'awards':
      graph.push({
        '@type': 'Dataset',
        '@id': `${canonicalUrl}#dataset`,
        name: `林俊杰公开奖项与提名完整台账（2003—2026，共 ${stats.totalAwards} 条，含台湾金曲奖 ${stats.gmaWins} 胜 / ${stats.gmaNominations} 入围）`,
        description: routeMeta.description,
        url: canonicalUrl,
        inLanguage: 'zh-Hans',
        isAccessibleForFree: true,
        dateModified: SITE_META.lastUpdated,
        distribution: [
          { '@type': 'DataDownload', encodingFormat: 'text/markdown', contentUrl: mdUrl }
        ],
        about: { '@id': 'https://www.linjunjie.net/#jjlin' }
      });
      break;

    case 'timeline':
      graph.push({
        '@type': 'ItemList',
        '@id': `${canonicalUrl}#timeline`,
        name: `林俊杰 1999—2026 演艺大事记（共 ${TIMELINE_EVENTS.length} 条）`,
        numberOfItems: TIMELINE_EVENTS.length,
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        itemListElement: TIMELINE_EVENTS.map((ev, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: `${ev.dateLabel} ${ev.title}`,
          description: ev.summary
        }))
      });
      break;

    case 'briefs':
      graph.push({
        '@type': 'ItemList',
        '@id': `${canonicalUrl}#briefs`,
        name: `林俊杰客观公开动态简讯（共 ${NEWS_BRIEFS.length} 条）`,
        numberOfItems: NEWS_BRIEFS.length,
        itemListElement: NEWS_BRIEFS.map((br, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'Article',
            headline: br.headline,
            datePublished: br.date,
            description: br.summary,
            isBasedOn: br.sourceUrl,
            about: { '@id': 'https://www.linjunjie.net/#jjlin' }
          }
        }))
      });
      break;

    case 'library':
      graph.push({
        '@type': 'WebApplication',
        '@id': `${canonicalUrl}#webapp`,
        name: '林俊杰音乐文字档案 · 纯本地听歌打卡清单与黑胶档案卡工具',
        url: canonicalUrl,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any (Web Browser)',
        isAccessibleForFree: true,
        description: routeMeta.description
      });
      break;

    case 'compliance':
      graph.push({
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#compliance-faq`,
        mainEntity: ARCHIVE_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer
          }
        }))
      });
      break;
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph
  };
}

function buildStaticNavHtml(activeRouteId, ROUTE_LIST) {
  const links = ROUTE_LIST.map((r) => {
    const current = r.id === activeRouteId ? ' aria-current="page" style="font-weight:700;"' : '';
    return `<a href="${escapeHtml(r.path)}"${current}>${escapeHtml(r.label)}</a>`;
  }).join(' · ');
  return `<nav aria-label="主导航" style="margin:12px 0 20px;padding:10px 0;border-top:1px solid #ddd;border-bottom:1px solid #ddd;font-size:14px;">${links}</nav>`;
}

function buildStaticRouteHtml(routeMeta, data) {
  const {
    SITE_META,
    OBJECTIVE_PROFILE,
    OFFICIAL_PLATFORMS,
    COMPLIANCE_PILLARS,
    ROUTE_LIST,
    GITHUB_REPO_META,
    STUDIO_ALBUMS,
    STANDALONE_SINGLES,
    DREAM_VOICE_SONGS,
    OTHER_RELEASES,
    PUBLISHED_BOOKS,
    SCREEN_WORKS,
    TRACK_THEORY_PROFILES,
    SONGWRITING_CREDITS,
    CONCERT_TOURS,
    OTHER_CONCERTS,
    GUEST_APPEARANCES,
    TOUR_RECORDS,
    AWARD_RECORDS,
    TIMELINE_EVENTS,
    NEWS_BRIEFS,
    ARCHIVE_FAQS,
    unifiedTracks,
    gmaRecords,
    getRouteMarkdownUrl,
    stats
  } = data;

  const navHtml = buildStaticNavHtml(routeMeta.id, ROUTE_LIST);
  const mdUrl = getRouteMarkdownUrl(routeMeta.id);

  let bodyHtml = '';

  switch (routeMeta.id) {
    case 'overview': {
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

      bodyHtml = `<section>
<h1>${escapeHtml(SITE_META.title)}（${escapeHtml(SITE_META.subtitle)}）</h1>
<p>系统整理新加坡唱作歌手${escapeHtml(OBJECTIVE_PROFILE.nameZh)}（${escapeHtml(OBJECTIVE_PROFILE.nameEn)}）自 1999 年发掘与 2003 年正式出道至 2026 年底的公开客观音乐档案：${stats.studioAlbums} 张录音室专辑（${stats.albumTracks} 首曲目）、${stats.otherReleases} 张现场/精选/EP、${stats.standaloneSingles} 首单曲、${stats.dreamVoiceSongs} 首《梦想的声音》改编、${stats.musicTheoryProfiles} 首乐理元数据、${stats.songwritingCredits} 首为他人创作、${stats.totalTourShows} 场世界巡演逐场明细、${stats.totalAwards} 条奖项台账（含台湾金曲奖 ${stats.gmaWins} 胜 / ${stats.gmaNominations} 入围）。最近核对更新：${escapeHtml(SITE_META.lastUpdated)}。</p>
</section>
<section>
<h2>15 张正规录音室专辑目录（2003—2023）</h2>
<table><thead><tr><th>序</th><th>专辑</th><th>发行日期</th><th>厂牌</th><th>曲目概览</th></tr></thead><tbody>${albumRows}</tbody></table>
<p><a href="/discography">查看全部 15 张专辑完整逐曲目录、出版书目与影视综艺 →</a></p>
</section>
<section>
<h2>近期单曲发行（2024—2026）</h2>
<ul>${recentSinglesList}</ul>
<p><a href="/tracks">查看全部 ${stats.unifiedTracks} 首去重全曲目统一索引 →</a></p>
</section>
<section>
<h2>世界巡回演唱会年表（6 大系列，共 ${stats.totalTourShows} 场）</h2>
<table><thead><tr><th>巡演名称</th><th>时间跨度</th><th>规模</th></tr></thead><tbody>${tourRows}</tbody></table>
<p><a href="/tours">查看全部 ${stats.totalTourShows} 场逐场时间地点场馆与嘉宾明细 →</a></p>
</section>
<section>
<h2>近期公开动态简讯</h2>
<ul>${briefsList}</ul>
<p><a href="/briefs">查看全部 ${stats.newsBriefs} 条客观公开简讯 →</a></p>
</section>
<section>
<h2>常见问题与快速索引（FAQ）</h2>
<dl>${faqList}</dl>
</section>
<section>
<h2>正版授权收听入口</h2>
<ul>${platformList}</ul>
</section>`;
      break;
    }

    case 'discography': {
      const albumSections = STUDIO_ALBUMS.map((album) => {
        const trackItems = album.tracks
          .map((tr) => {
            const parts = [
              `${tr.no}. ${escapeHtml(tr.title)}`,
              tr.englishTitle ? `（${escapeHtml(tr.englishTitle)}）` : '',
              tr.featuring ? ` feat. ${escapeHtml(tr.featuring)}` : '',
              tr.jjRoles?.length ? ` [JJ: ${escapeHtml(tr.jjRoles.join('/'))}]` : ''
            ];
            return `<li>${parts.join('')}</li>`;
          })
          .join('');
        return `<article><h3>${String(album.order).padStart(2, '0')}. 《${escapeHtml(album.title)}》（${escapeHtml(album.englishTitle)}）</h3><p>发行日期：${escapeHtml(album.releaseDate)} · 厂牌：${escapeHtml(album.label)} · 语言：${escapeHtml(album.language)}</p><p>${escapeHtml(album.conceptSummary)}</p><ol>${trackItems}</ol></article>`;
      }).join('');

      const otherRows = OTHER_RELEASES.map(
        (r) =>
          `<tr><td>${escapeHtml(r.releaseDate)}</td><td>《${escapeHtml(r.title)}》</td><td>${escapeHtml(r.type)}</td><td>${escapeHtml(r.label)}</td><td>${escapeHtml(r.summary)}</td></tr>`
      ).join('');

      const bookRows = PUBLISHED_BOOKS.map(
        (b) =>
          `<tr><td>${escapeHtml(b.publishDate)}</td><td>《${escapeHtml(b.title)}》</td><td>${escapeHtml(b.author)}</td><td>${escapeHtml(b.publisher)}（${escapeHtml(b.region)}）</td><td>${escapeHtml(b.isbn)}</td></tr>`
      ).join('');

      const screenRows = SCREEN_WORKS.map(
        (w) =>
          `<tr><td>${escapeHtml(w.dateLabel)}</td><td>${escapeHtml(w.category)}</td><td>${escapeHtml(w.title)}</td><td>${escapeHtml(w.detail)}</td></tr>`
      ).join('');

      bodyHtml = `<h1>林俊杰专辑全集与公开出版档案（2003—2026）</h1>
<p>${escapeHtml(routeMeta.description)}</p>
<section><h2>一、15 张正规录音室专辑完整曲目（共 ${stats.albumTracks} 首，零歌词）</h2>${albumSections}</section>
<section><h2>二、其他正式发行（共 ${OTHER_RELEASES.length} 张）</h2><table><thead><tr><th>日期</th><th>名称</th><th>类型</th><th>厂牌</th><th>概要</th></tr></thead><tbody>${otherRows}</tbody></table></section>
<section><h2>三、公开出版书籍 ISBN（共 ${PUBLISHED_BOOKS.length} 部）</h2><table><thead><tr><th>日期</th><th>书名</th><th>作者</th><th>出版社</th><th>ISBN</th></tr></thead><tbody>${bookRows}</tbody></table></section>
<section><h2>四、影视与综艺公开记录（共 ${SCREEN_WORKS.length} 条）</h2><table><thead><tr><th>时间</th><th>类别</th><th>名称</th><th>说明</th></tr></thead><tbody>${screenRows}</tbody></table></section>`;
      break;
    }

    case 'tracks': {
      const rows = unifiedTracks
        .map(
          (tr, idx) =>
            `<tr><td>${idx + 1}</td><td>${escapeHtml(tr.title)}${tr.englishTitle ? ` (${escapeHtml(tr.englishTitle)})` : ''}</td><td>${escapeHtml(tr.sourceTitle)}</td><td>${tr.year}</td><td>${escapeHtml(tr.category)}</td><td>${escapeHtml(tr.featuring || tr.roles || tr.note)}</td></tr>`
        )
        .join('');

      bodyHtml = `<h1>林俊杰全曲目统一索引（共 ${unifiedTracks.length} 首去重曲目）</h1>
<p>${escapeHtml(routeMeta.description)}</p>
<p>涵盖 ${stats.studioAlbums} 张正规录音室专辑 ${stats.albumTracks} 首曲目、${stats.standaloneSingles} 首独立与合作单曲及 ${stats.dreamVoiceSongs} 首《梦想的声音》改编舞台。</p>
<table><thead><tr><th>序</th><th>曲目</th><th>收录出处</th><th>年份</th><th>类别</th><th>参与/备注</th></tr></thead><tbody>${rows}</tbody></table>`;
      break;
    }

    case 'theory': {
      const rows = TRACK_THEORY_PROFILES.map((th) => {
        const src = th.isStandalone ? `${th.year} · ${th.sourceDisplay}` : `${th.year}${th.sourceDisplay}`;
        return `<tr><td>《${escapeHtml(th.title)}》</td><td>${escapeHtml(src)}</td><td>${escapeHtml(th.keyLabel)}</td><td>${th.bpm} BPM (${escapeHtml(th.timeSignature)})</td><td>${escapeHtml(th.vocalRange.low)}–${escapeHtml(th.vocalRange.high)}</td><td>${escapeHtml(th.harmonyFormula.name)}（${escapeHtml(th.harmonyFormula.roman)}）</td><td>${escapeHtml(th.instrumentation.join('、'))}</td></tr>`;
      }).join('');

      const articles = TRACK_THEORY_PROFILES.map((th) => {
        const src = th.isStandalone ? `${th.year} · ${th.sourceDisplay}` : `${th.year}${th.sourceDisplay}`;
        return `<article><h3>《${escapeHtml(th.title)}》（${escapeHtml(src)}）</h3><p>原调：${escapeHtml(th.keyLabel)} · ${th.bpm} BPM（${escapeHtml(th.timeSignature)}，${escapeHtml(th.tempoFeel)}）· 音域：${escapeHtml(th.vocalRange.low)}–${escapeHtml(th.vocalRange.high)}（${escapeHtml(th.vocalRange.note)}）</p><p>通用和声公式：${escapeHtml(th.harmonyFormula.name)}（${escapeHtml(th.harmonyFormula.roman)}；${escapeHtml(th.harmonyFormula.chordsInKey.join(' – '))}）— ${escapeHtml(th.harmonyFormula.description)}</p><p>${escapeHtml(th.theoryNote)}</p></article>`;
      }).join('');

      bodyHtml = `<h1>林俊杰代表作客观乐理元数据图谱（${TRACK_THEORY_PROFILES.length} 首）</h1>
<p>${escapeHtml(routeMeta.description)}</p>
<table><thead><tr><th>曲目</th><th>专辑</th><th>原调/调式</th><th>BPM/拍号</th><th>人声音域</th><th>通用和声公式</th><th>乐器编制</th></tr></thead><tbody>${rows}</tbody></table>
<section><h2>逐曲客观乐理笔记</h2>${articles}</section>`;
      break;
    }

    case 'songwriting': {
      const rows = SONGWRITING_CREDITS.map(
        (sw) =>
          `<tr><td>${sw.year}</td><td>${escapeHtml(sw.artist)}</td><td>《${escapeHtml(sw.title)}》</td><td>《${escapeHtml(sw.album)}》</td><td>${escapeHtml(sw.roles.join('/'))}</td><td>${escapeHtml(sw.selfCoveredInSheSays ? '《她说》自翻唱' : sw.note || '')}</td></tr>`
      ).join('');

      bodyHtml = `<h1>林俊杰为他人创作与制作完整档案（${SONGWRITING_CREDITS.length} 首）</h1>
<p>${escapeHtml(routeMeta.description)}</p>
<table><thead><tr><th>年份</th><th>演唱歌手</th><th>曲目</th><th>收录专辑</th><th>分工</th><th>备注</th></tr></thead><tbody>${rows}</tbody></table>`;
      break;
    }

    case 'tours': {
      const tourSections = CONCERT_TOURS.map((tour) => {
        const stopRows = tour.stops
          .map(
            (st) =>
              `<tr><td>${escapeHtml(st.showNo)}</td><td>${escapeHtml(st.date)}</td><td>${escapeHtml(st.region)}</td><td>${escapeHtml(st.city)}</td><td>${escapeHtml(st.venue)}</td><td>${escapeHtml([st.phase, st.guest ? `嘉宾：${st.guest}` : ''].filter(Boolean).join('；'))}</td></tr>`
          )
          .join('');
        return `<section><h2>${tour.order}. ${escapeHtml(tour.title)}（${escapeHtml(tour.englishTitle)}，${escapeHtml(tour.dateRange)}，${tour.totalShows} 场 / ${tour.citiesCount} 城）</h2><p>${escapeHtml(tour.summary)}</p><table><thead><tr><th>场次</th><th>日期</th><th>国家/地区</th><th>城市</th><th>场馆</th><th>阶段/嘉宾</th></tr></thead><tbody>${stopRows}</tbody></table></section>`;
      }).join('');

      const recordItems = TOUR_RECORDS.map(
        (r) => `<li>${escapeHtml(r.time)} · ${escapeHtml(r.tour)}：${escapeHtml(r.record)}</li>`
      ).join('');

      const otherRows = OTHER_CONCERTS.map(
        (oc) =>
          `<tr><td>${escapeHtml(oc.date)}</td><td>${escapeHtml(oc.category)}</td><td>${escapeHtml(oc.name)}</td><td>${escapeHtml(oc.city)}</td><td>${escapeHtml(oc.venue)}</td></tr>`
      ).join('');

      const guestRows = GUEST_APPEARANCES.map(
        (ga) =>
          `<tr><td>${escapeHtml(ga.date)}</td><td>${escapeHtml(ga.artist)}</td><td>《${escapeHtml(ga.concert)}》</td><td>${escapeHtml(ga.location)}</td><td>${escapeHtml(ga.songs)}</td></tr>`
      ).join('');

      bodyHtml = `<h1>林俊杰世界巡回演唱会逐场完整年表（2006—2026，共 ${stats.totalTourShows} 场）</h1>
<p>${escapeHtml(routeMeta.description)}</p>
${tourSections}
<section><h2>巡演公开纪录（${TOUR_RECORDS.length} 条）</h2><ul>${recordItems}</ul></section>
<section><h2>专场、线上演唱会与音乐节（${OTHER_CONCERTS.length} 场）</h2><table><thead><tr><th>日期</th><th>类别</th><th>名称</th><th>城市</th><th>场馆</th></tr></thead><tbody>${otherRows}</tbody></table></section>
<section><h2>演唱会嘉宾完整记录（${GUEST_APPEARANCES.length} 次）</h2><table><thead><tr><th>日期</th><th>主场歌手</th><th>演唱会</th><th>地点</th><th>曲目</th></tr></thead><tbody>${guestRows}</tbody></table></section>`;
      break;
    }

    case 'awards': {
      const gmaRows = gmaRecords
        .map(
          (aw) =>
            `<tr><td>${aw.year}</td><td>${escapeHtml(aw.edition)}</td><td>${escapeHtml(aw.category)}</td><td>${escapeHtml(aw.work)}</td><td>${aw.outcome === 'won' ? '获奖' : '提名'}</td></tr>`
        )
        .join('');

      const allRows = AWARD_RECORDS.map(
        (aw) =>
          `<tr><td>${aw.year}</td><td>${escapeHtml(aw.ceremony)}${aw.edition ? ` ${escapeHtml(aw.edition)}` : ''}</td><td>${escapeHtml(aw.category)}</td><td>${escapeHtml(aw.work)}</td><td>${aw.outcome === 'won' ? '获奖' : '提名'}</td></tr>`
      ).join('');

      bodyHtml = `<h1>林俊杰奖项与荣誉完整台账（2003—2026，共 ${AWARD_RECORDS.length} 条）</h1>
<p>${escapeHtml(routeMeta.description)}</p>
<section><h2>一、台湾金曲奖（GMA）完整名录（${stats.gmaWins} 胜 / ${stats.gmaNominations} 入围）</h2><table><thead><tr><th>年份</th><th>届次</th><th>奖项类别</th><th>作品</th><th>结果</th></tr></thead><tbody>${gmaRows}</tbody></table></section>
<section><h2>二、全部公开颁奖礼获奖与提名台账（${AWARD_RECORDS.length} 条）</h2><table><thead><tr><th>年份</th><th>颁奖礼</th><th>奖项类别</th><th>作品/对象</th><th>结果</th></tr></thead><tbody>${allRows}</tbody></table></section>`;
      break;
    }

    case 'timeline': {
      const rows = TIMELINE_EVENTS.map(
        (ev) =>
          `<tr><td>${escapeHtml(ev.dateLabel)}</td><td>${escapeHtml(ev.category)}</td><td><strong>${escapeHtml(ev.title)}</strong></td><td>${escapeHtml(ev.summary)}</td></tr>`
      ).join('');

      bodyHtml = `<h1>林俊杰演艺大事记编年体时间轴（1999—2026，共 ${TIMELINE_EVENTS.length} 条）</h1>
<p>${escapeHtml(routeMeta.description)}</p>
<table><thead><tr><th>时间</th><th>类型</th><th>里程碑事件</th><th>客观说明</th></tr></thead><tbody>${rows}</tbody></table>`;
      break;
    }

    case 'briefs': {
      const items = NEWS_BRIEFS.map(
        (br) =>
          `<article><h2>${escapeHtml(br.date)} [${escapeHtml(br.tag)}] ${escapeHtml(br.headline)}</h2><p>${escapeHtml(br.summary)}</p><p>权威来源：<a href="${escapeHtml(br.sourceUrl)}" rel="noopener noreferrer">${escapeHtml(br.sourceName)}</a></p></article>`
      ).join('');

      bodyHtml = `<h1>林俊杰客观公开动态简讯（2024—2026，共 ${NEWS_BRIEFS.length} 条）</h1>
<p>${escapeHtml(routeMeta.description)}</p>
${items}`;
      break;
    }

    case 'library': {
      bodyHtml = `<h1>林俊杰听歌打卡本地清单与黑胶档案卡</h1>
<p>${escapeHtml(routeMeta.description)}</p>
<ul>
<li><strong>100% 浏览器本地运行</strong>：基于 localStorage 存储听歌进度、曲目收藏与私人笔记，零账号登录、零云端上传。</li>
<li><strong>15 张专辑完成率统计</strong>：覆盖全部 ${stats.studioAlbums} 张正规录音室专辑与 ${stats.unifiedTracks} 首去重全曲目。</li>
<li><strong>黑胶听歌档案卡（PNG）</strong>：纯本地浏览器实时绘制复古黑胶听歌报告海报，支持一键下载或复制。</li>
<li><strong>JSON 备份与跨设备恢复</strong>：随时导出或导入本地听歌数据 JSON 文件。</li>
</ul>`;
      break;
    }

    case 'compliance': {
      const pillarsHtml = COMPLIANCE_PILLARS.map(
        (p) =>
          `<section><h2>${escapeHtml(p.no)}. ${escapeHtml(p.title)}（${escapeHtml(p.policy)}）</h2><ul>${p.details.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul></section>`
      ).join('');

      const platformsHtml = OFFICIAL_PLATFORMS.map(
        (p) =>
          `<li><a href="${escapeHtml(p.url)}" rel="noopener noreferrer">${escapeHtml(p.name)}</a> — ${escapeHtml(p.description)}</li>`
      ).join('');

      bodyHtml = `<h1>合规与声明 · 五项纯文字法律合规准则</h1>
<p>${escapeHtml(SITE_META.mandatoryDisclaimer)}</p>
${pillarsHtml}
<section><h2>正版授权收听与公开核对来源</h2><ul>${platformsHtml}</ul></section>
<section><h2>开源共创、事实勘误与侵权下架联系</h2>
<ul>
<li><a href="${escapeHtml(GITHUB_REPO_META.repoUrl)}" rel="noopener noreferrer">GitHub 开源仓库（Star / Fork / PR）</a></li>
<li><a href="${escapeHtml(SITE_META.githubCorrectionUrl)}" rel="noopener noreferrer">提交事实勘误与资料补充（GitHub Issue）</a></li>
<li><a href="${escapeHtml(SITE_META.githubTakedownUrl)}" rel="noopener noreferrer">提交版权下架与合规联系（GitHub Issue）</a></li>
</ul></section>`;
      break;
    }
  }

  return `<div class="seo-prerender" style="max-width:960px;margin:0 auto;padding:24px 20px;font-family:sans-serif;line-height:1.7;color:#1a1815;">
<header>
<p style="font-size:13px;color:#555;">${escapeHtml(SITE_META.mandatoryDisclaimer)}</p>
${navHtml}
</header>
<main>
${bodyHtml}
</main>
<footer style="margin-top:32px;padding-top:16px;border-top:1px solid #ddd;font-size:13px;color:#555;">
<p>机器可读与 Agent 端点：<a href="${escapeHtml(mdUrl)}">本页纯 Markdown 版 (${escapeHtml(routeMeta.markdownPath)})</a> · <a href="https://www.linjunjie.net/llms.txt">llms.txt</a> · <a href="https://www.linjunjie.net/llms-full.txt">llms-full.txt</a> · <a href="https://www.linjunjie.net/archive-summary.json">archive-summary.json</a> · <a href="${escapeHtml(GITHUB_REPO_META.repoUrl)}" rel="noopener noreferrer">GitHub 开源仓库</a></p>
</footer>
</div>`;
}

function renderRouteHtmlDocument(baseHtml, routeMeta, data) {
  const canonicalUrl = data.getRouteCanonicalUrl(routeMeta.id);
  const mdUrl = data.getRouteMarkdownUrl(routeMeta.id);
  const titleEsc = escapeHtml(routeMeta.pageTitle);
  const descEsc = escapeHtml(routeMeta.description);
  const kwEsc = escapeHtml(routeMeta.keywords);
  const labelEsc = escapeHtml(routeMeta.label);

  let html = baseHtml;
  html = replaceTag(html, /<title>[\s\S]*?<\/title>/i, `<title>${titleEsc}</title>`);
  html = replaceTag(
    html,
    /<meta\b[^>]*\bname="description"[^>]*>/i,
    `<meta name="description" content="${descEsc}" />`
  );
  html = replaceTag(
    html,
    /<meta\b[^>]*\bname="keywords"[^>]*>/i,
    `<meta name="keywords" content="${kwEsc}" />`
  );
  html = replaceTag(
    html,
    /<link\b[^>]*\brel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
  );
  html = replaceTag(
    html,
    /<link\b[^>]*\btype="text\/markdown"[^>]*>/i,
    `<link rel="alternate" type="text/markdown" title="Markdown 版 · ${labelEsc}" href="${escapeHtml(mdUrl)}" />`
  );
  html = replaceTag(
    html,
    /<meta\b[^>]*\bproperty="og:url"[^>]*>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
  );
  html = replaceTag(
    html,
    /<meta\b[^>]*\bproperty="og:title"[^>]*>/i,
    `<meta property="og:title" content="${titleEsc}" />`
  );
  html = replaceTag(
    html,
    /<meta\b[^>]*\bproperty="og:description"[^>]*>/i,
    `<meta property="og:description" content="${descEsc}" />`
  );
  html = replaceTag(
    html,
    /<meta\b[^>]*\bname="twitter:title"[^>]*>/i,
    `<meta name="twitter:title" content="${titleEsc}" />`
  );
  html = replaceTag(
    html,
    /<meta\b[^>]*\bname="twitter:description"[^>]*>/i,
    `<meta name="twitter:description" content="${descEsc}" />`
  );

  const jsonLdScript = `<script type="application/ld+json" id="archive-jsonld">\n${safeJsonLd(buildRouteJsonLdGraph(routeMeta, data))}\n    </script>`;
  html = replaceTag(
    html,
    /<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/i,
    jsonLdScript
  );

  const prerenderHtml = buildStaticRouteHtml(routeMeta, data);
  const rootEmptyRegex = /<div id="root"><\/div>/;
  if (!rootEmptyRegex.test(html)) {
    throw new Error('dist/index.html 中未找到空的 <div id="root"></div> 容器');
  }
  html = html.replace(rootEmptyRegex, () => `<div id="root">${prerenderHtml}</div>`);

  return html;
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
    fs.writeFileSync(path.join(ROOT, 'public/sitemap.xml'), buildSitemapXml(data), 'utf8');

    for (const routeMeta of data.ROUTE_LIST) {
      const mdFilename = routeMeta.markdownPath.replace(/^\//, '');
      fs.writeFileSync(
        path.join(ROOT, 'public', mdFilename),
        buildSectionMarkdown(routeMeta, data),
        'utf8'
      );
    }

    console.log('✅ 已生成全站 SEO / AIEO / AgentEO 公开静态资源：');
    console.log('  ✓ public/llms.txt');
    console.log('  ✓ public/llms-full.txt');
    console.log('  ✓ public/archive-summary.json');
    console.log('  ✓ public/sitemap.xml');
    console.log(`  ✓ public/*.md（共 ${data.ROUTE_LIST.length} 个分栏目零截断 Markdown 镜像）`);
    return;
  }

  const distHtmlPath = path.join(ROOT, 'dist/index.html');
  if (!fs.existsSync(distHtmlPath)) {
    throw new Error('dist/index.html 不存在，请先运行 vite build');
  }

  const baseTemplate = fs.readFileSync(distHtmlPath, 'utf8');
  for (const routeMeta of data.ROUTE_LIST) {
    const outPath = path.join(ROOT, 'dist', routeMeta.htmlFile);
    const rendered = renderRouteHtmlDocument(baseTemplate, routeMeta, data);
    fs.writeFileSync(outPath, rendered, 'utf8');
  }

  console.log(
    `✅ 已为全部 ${data.ROUTE_LIST.length} 个干净路径生成独立静态预渲染 HTML 与专属 Schema.org JSON-LD：`
  );
  for (const routeMeta of data.ROUTE_LIST) {
    console.log(`  ✓ dist/${routeMeta.htmlFile}  ->  ${data.getRouteCanonicalUrl(routeMeta.id)}`);
  }
}

main();
