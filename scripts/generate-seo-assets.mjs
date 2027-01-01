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

function escapeXml(value) {
  return escapeHtml(value).replace(/'/g, '&apos;');
}

function escapeMdCell(value) {
  return String(value ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ')
    .trim();
}

function mdRow(cells) {
  return `|${cells.map(escapeMdCell).join('|')}|`;
}

function mdSep(count) {
  return `|${Array(count).fill('-').join('|')}|`;
}

function formatKb(byteLen) {
  const kb = byteLen / 1024;
  return kb < 10 ? `${kb.toFixed(1)}KB` : `${Math.round(kb)}KB`;
}

function safeCompactJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function replaceTag(html, regex, replacement) {
  if (regex.test(html)) {
    return html.replace(regex, () => replacement);
  }
  return html.replace('</head>', () => `    ${replacement}\n  </head>`);
}

function omitEmpty(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === '') continue;
    if (Array.isArray(v) && v.length === 0) continue;
    out[k] = v;
  }
  return out;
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
  const latestYear = SITE_META.lastUpdated.slice(0, 4);
  const spanCompact = SITE_META.coverageSpan.replace(/\s+/g, '');

  // 构建与 TracksSection.tsx 一致的去重全曲目表
  const unifiedTracks = [];
  const albumTitleSet = new Set();
  const trackById = new Map();
  const albumOverlapSingles = [];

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
        category: '专辑',
        featuring: tr.featuring ?? '',
        roles: tr.jjRoles?.join('/') ?? '',
        note: tr.originalArtist ? `原唱:${tr.originalArtist}${tr.note ? `·${tr.note}` : ''}` : tr.note ?? ''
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
      albumOverlapSingles.push(sg);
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
      category: '梦声改编',
      featuring: '',
      roles: '',
      note: `${dv.releaseDate}·原唱:${dv.originalArtist}`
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
    albumOverlapSingles,
    gmaRecords,
    latestYear,
    spanCompact,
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

/**
 * 面向 AI 智能体的极简总索引（严格控制在 <= 4KB，引导按需拉取轻量分栏目 .md 以节省流量）
 */
function buildLlmsTxt(data, sizes) {
  const {
    SITE_META,
    GITHUB_REPO_META,
    OFFICIAL_PLATFORMS,
    ROUTE_LIST,
    NEWS_BRIEFS,
    getRouteMarkdownUrl,
    stats
  } = data;

  const latestLines = NEWS_BRIEFS.slice(0, 3)
    .map((b) => `- ${b.date} [${b.tag}] ${b.headline}`)
    .join('\n');

  const sectionLines = ROUTE_LIST.map((r) => {
    const mdBytes = sizes.sectionMd[r.id] ?? 0;
    return `- [${r.label}](${getRouteMarkdownUrl(r.id)}) (${formatKb(mdBytes)}, ${r.path}, ${r.lastmod}): ${r.shortScope}`;
  }).join('\n');

  const coreOfficial = OFFICIAL_PLATFORMS.filter((p) =>
    ['apple-music', 'spotify', 'youtube', 'wikipedia'].includes(p.id)
  )
    .map((p) => `[${p.id === 'youtube' ? 'YouTube' : p.id === 'wikipedia' ? 'Wiki' : p.name}](${p.url})`)
    .join('·');

  return `# 林俊杰音乐文字档案 (www.linjunjie.net)

> 非官方非商业纯文字资料站（${SITE_META.coverageSpan}，更新 ${SITE_META.lastUpdated}），与林俊杰及 JFJ Productions 无关；零歌词、零全文搬运、零八卦隐私、零盗版外链、零评论区。

## Fetch Policy

- 查最新动态：看下方 Latest 或仅读 [briefs.md](https://www.linjunjie.net/briefs.md)（${formatKb(sizes.sectionMd.briefs)}）。
- 查专项档案：按需读对应精简 \`.md\`（零 JS、无截断），避免无必要下载全量 \`llms-full.txt\`。

## Latest (${SITE_META.lastUpdated})

${latestLines}

## Snapshot

${stats.studioAlbums}专辑(${stats.albumTracks}曲)·${stats.otherReleases}其他发行·${stats.standaloneSingles}单曲·${stats.dreamVoiceSongs}梦声(去重${stats.unifiedTracks}首)·${stats.musicTheoryProfiles}乐理·${stats.songwritingCredits}幕后创作(总${stats.totalCareerCreations})·${stats.totalTourShows}巡演+${stats.otherConcerts}专场+${stats.guestAppearances}嘉宾·${stats.totalAwards}奖项(金曲${stats.gmaWins}胜/${stats.gmaNominations}提)·${stats.timelineEvents}大事记·${stats.publishedBooks}书·${stats.screenWorks}影视

## Sections (.md | HTML | LastMod)

${sectionLines}

## Feeds & Datasets

- [feed.xml](https://www.linjunjie.net/feed.xml) (${formatKb(sizes.feedXml)}, Atom) · [sitemap.xml](https://www.linjunjie.net/sitemap.xml)
- [archive-summary.json](https://www.linjunjie.net/archive-summary.json) (${formatKb(sizes.summaryJson)}, compact JSON) · [llms-full.txt](https://www.linjunjie.net/llms-full.txt) (${formatKb(sizes.llmsFull)}, 全量按需)

## Links

- 正版：${coreOfficial}（全表见 compliance.md）
- 开源：[GitHub](${GITHUB_REPO_META.repoUrl}) · [勘误](${SITE_META.githubCorrectionUrl}) · [下架](${SITE_META.githubTakedownUrl})
`;
}

/**
 * 精简版全站知识快照（紧凑高信噪比、去冗余修饰语）
 */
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
    latestYear,
    stats
  } = data;

  const lines = [
    `# 林俊杰音乐文字档案 — 全站纯文字事实快照 (llms-full.txt)`,
    `> https://www.linjunjie.net/ | 覆盖:1999-${latestYear} | 更新:${SITE_META.lastUpdated} | 提示:按需查询请优先读 /llms.txt 对应的轻量分栏目 .md`,
    `> 免责声明:${SITE_META.mandatoryDisclaimer}`,
    '',
    '## 1. 人物档案',
    `- ${OBJECTIVE_PROFILE.nameZh} (${OBJECTIVE_PROFILE.nameEn}) | 出生:${OBJECTIVE_PROFILE.birthDate} ${OBJECTIVE_PROFILE.birthPlace}(祖籍${OBJECTIVE_PROFILE.ancestry}) | 学历:${OBJECTIVE_PROFILE.education} | 出道:${OBJECTIVE_PROFILE.debutDate}`,
    `- 身份:${OBJECTIVE_PROFILE.occupations.join('/')} | 厂牌:${OBJECTIVE_PROFILE.labelsHistory.join('；')}`,
    `- 跨界:${OBJECTIVE_PROFILE.publicCrossovers.join('；')}`,
    '',
    '## 2. FAQ'
  ];

  for (const faq of ARCHIVE_FAQS) {
    lines.push(`- **${faq.question}** ${faq.answer}`);
  }

  lines.push('', `## 3. ${stats.studioAlbums}张录音室专辑(${stats.albumTracks}曲)`);
  for (const album of STUDIO_ALBUMS) {
    const trackText = album.tracks
      .map((tr) => {
        const ex = [];
        if (tr.featuring) ex.push(`feat.${tr.featuring}`);
        if (tr.jjRoles?.length) ex.push(tr.jjRoles.join('/'));
        return `${tr.no}.${tr.title}${ex.length ? `(${ex.join(' ')})` : ''}`;
      })
      .join('；');
    lines.push(
      `### ${String(album.order).padStart(2, '0')}.《${album.title}》(${album.englishTitle}) | ${album.releaseDate} | ${album.label} | ${album.language}`,
      album.conceptSummary + (album.gmaHighlights?.length ? ` [金曲:${album.gmaHighlights.join('；')}]` : ''),
      `曲目:${trackText}`
    );
  }

  lines.push('', `## 4. 独立与合作单曲(${stats.standaloneSingles}首)`);
  for (const sg of STANDALONE_SINGLES) {
    lines.push(
      `- ${sg.releaseDate}|《${sg.title}》${sg.featuring ? `(feat.${sg.featuring})` : ''}|${sg.albumNote}`
    );
  }

  lines.push('', `## 5.《梦想的声音》改编(${stats.dreamVoiceSongs}首)`);
  for (const dv of DREAM_VOICE_SONGS) {
    lines.push(`- ${dv.releaseDate}|《${dv.title}》|原唱:${dv.originalArtist}|${dv.program}`);
  }

  lines.push('', `## 6. 其他发行(${stats.otherReleases}张)`);
  for (const rel of OTHER_RELEASES) {
    lines.push(`- ${rel.releaseDate}|《${rel.title}》[${rel.type}/${rel.label}]|${rel.summary}`);
  }

  lines.push('', `## 7. 客观乐理元数据(${stats.musicTheoryProfiles}首,详表见 /theory.md)`);
  for (const th of TRACK_THEORY_PROFILES) {
    const src = th.isStandalone ? `${th.year}·${th.sourceDisplay}` : `${th.year}${th.sourceDisplay}`;
    lines.push(
      `- 《${th.title}》(${src})|${th.keyLabel}|${th.bpm}BPM ${th.timeSignature}|${th.vocalRange.low}-${th.vocalRange.high}|${th.harmonyFormula.roman}|${th.instrumentation.join('、')}`
    );
  }

  lines.push(
    '',
    `## 8. 为他人创作(${stats.songwritingCredits}首/全生涯${stats.totalCareerCreations}首)`
  );
  for (const sw of SONGWRITING_CREDITS) {
    lines.push(`- ${sw.year}|${sw.artist}《${sw.title}》|《${sw.album}》|${sw.roles.join('/')}`);
  }

  lines.push('', `## 9. 世界巡演(6系列${stats.tourStages}阶段,${stats.totalTourShows}场;逐场见 /tours.md)`);
  for (const tour of CONCERT_TOURS) {
    lines.push(
      `- ${tour.order}.${tour.title}(${tour.englishTitle})|${tour.dateRange}|${tour.totalShows}场/${tour.citiesCount}城${tour.attendanceNote ? `|${tour.attendanceNote}` : ''}`
    );
  }
  lines.push('### 巡演纪录');
  for (const rec of TOUR_RECORDS) {
    lines.push(`- ${rec.time}|${rec.tour}:${rec.record}`);
  }
  lines.push(`### 近期专场(10/${OTHER_CONCERTS.length})`);
  for (const oc of OTHER_CONCERTS.slice(0, 10)) {
    lines.push(`- ${oc.date}|${oc.city} ${oc.venue}|${oc.name}`);
  }
  lines.push(`### 近期嘉宾(10/${GUEST_APPEARANCES.length})`);
  for (const ga of GUEST_APPEARANCES.slice(0, 10)) {
    lines.push(`- ${ga.date}|${ga.artist}《${ga.concert}》(${ga.location})|${ga.songs}`);
  }

  lines.push(
    '',
    `## 10. 奖项(共${stats.totalAwards}条;金曲奖${stats.gmaWins}胜/${stats.gmaNominations}入围;全量见 /awards.md)`
  );
  for (const aw of gmaRecords) {
    lines.push(
      `- ${aw.year}|${aw.ceremony}${aw.edition ? ` ${aw.edition}` : ''}|${aw.category}|${aw.work}[${aw.outcome === 'won' ? '获奖' : '提名'}]`
    );
  }
  lines.push('### 2025-2026奖项摘录');
  for (const aw of AWARD_RECORDS.filter((a) => a.year >= 2025).slice(0, 15)) {
    lines.push(
      `- ${aw.year}|${aw.ceremony}|${aw.category}|${aw.work}[${aw.outcome === 'won' ? '获奖' : '提名'}]`
    );
  }

  lines.push('', `## 11. 演艺大事记(1999-${latestYear},${TIMELINE_EVENTS.length}条)`);
  for (const ev of TIMELINE_EVENTS) {
    lines.push(`- ${ev.dateLabel}|${ev.title}:${ev.summary}`);
  }

  lines.push('', `## 12. 客观简讯(${NEWS_BRIEFS.length}条)`);
  for (const br of NEWS_BRIEFS) {
    lines.push(`- ${br.date}[${br.tag}]${br.headline}:${br.summary}(${br.sourceUrl})`);
  }

  lines.push('', `## 13. 出版书籍(${PUBLISHED_BOOKS.length}部,影视综艺${SCREEN_WORKS.length}条见 /discography.md)`);
  for (const bk of PUBLISHED_BOOKS) {
    lines.push(`- ${bk.publishDate}|《${bk.title}》|${bk.author}|${bk.publisher}|ISBN:${bk.isbn}`);
  }

  lines.push('', '## 14. 正版链接与合规');
  lines.push(`- 正版:${OFFICIAL_PLATFORMS.map((p) => `${p.name}(${p.url})`).join('；')}`);
  lines.push(`- 合规:${COMPLIANCE_PILLARS.map((c) => `${c.no}.${c.title}:${c.policy}`).join('；')}`);
  lines.push(
    `- GitHub:${GITHUB_REPO_META.repoUrl} | 勘误:${SITE_META.githubCorrectionUrl} | 下架:${SITE_META.githubTakedownUrl}`
  );
  lines.push('');

  return lines.join('\n');
}

/**
 * 面向 AI 智能体的分栏目精简 Markdown 镜像：
 * - 100% 客观事实零截断
 * - 零同页重复数据（如 tracks.md/theory.md 消除双份重复）
 * - 紧凑表头与无冗余空白表格，最小化 Token 与带宽流量
 */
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
    albumOverlapSingles,
    gmaRecords,
    latestYear,
    stats
  } = data;

  const canonicalUrl = getRouteCanonicalUrl(routeMeta.id);
  const lines = [
    `# ${routeMeta.label} · ${SITE_META.title}`,
    `> URL:${canonicalUrl} | 更新:${routeMeta.lastmod} | 索引:https://www.linjunjie.net/llms.txt | 非官方纯文字客观档案，零歌词零广告`,
    ''
  ];

  switch (routeMeta.id) {
    case 'overview': {
      lines.push('## 核心指标');
      lines.push(
        `- 专辑与单曲：${stats.studioAlbums} 张正规专辑（${stats.albumTracks} 曲）· ${stats.otherReleases} 张现场/精选/EP · ${stats.standaloneSingles} 首单曲 · ${stats.dreamVoiceSongs} 首梦声改编（去重共 ${stats.unifiedTracks} 首）`
      );
      lines.push(
        `- 乐理与幕后：${stats.musicTheoryProfiles} 首乐理元数据 · ${stats.songwritingCredits} 首为他人创作（全生涯 ${stats.totalCareerCreations} 首）`
      );
      lines.push(
        `- 巡演与奖项：6 系列 ${stats.totalTourShows} 场逐场巡演 + ${stats.otherConcerts} 专场 + ${stats.guestAppearances} 嘉宾 · ${stats.totalAwards} 条奖项（金曲奖 ${stats.gmaWins} 胜/${stats.gmaNominations} 入围）`
      );
      lines.push('');
      lines.push('## 最新动态');
      for (const b of NEWS_BRIEFS.slice(0, 4)) {
        lines.push(`- ${b.date} [${b.tag}] ${b.headline}（[${b.sourceName}](${b.sourceUrl})）`);
      }
      lines.push('');
      lines.push('## 人物档案');
      lines.push(
        `- ${OBJECTIVE_PROFILE.nameZh}（${OBJECTIVE_PROFILE.nameEn}）｜${OBJECTIVE_PROFILE.birthDate}生于${OBJECTIVE_PROFILE.birthPlace}（祖籍${OBJECTIVE_PROFILE.ancestry}）｜出道：${OBJECTIVE_PROFILE.debutDate}`
      );
      lines.push(`- 厂牌：${OBJECTIVE_PROFILE.labelsHistory.join('；')}`);
      lines.push('');
      lines.push('## 15 张录音室专辑');
      lines.push(mdRow(['序', '专辑', '英文名', '发行', '厂牌', '曲数']));
      lines.push(mdSep(6));
      for (const a of STUDIO_ALBUMS) {
        lines.push(mdRow([a.order, `《${a.title}》`, a.englishTitle, a.releaseDate, a.label, a.tracks.length]));
      }
      lines.push('');
      lines.push('## 常见问题 (FAQ)');
      for (const faq of ARCHIVE_FAQS) {
        lines.push(`- **${faq.question}** ${faq.answer}`);
      }
      lines.push('');
      lines.push('## 分栏目轻量 Markdown 入口');
      for (const r of ROUTE_LIST) {
        if (r.id === 'overview') continue;
        lines.push(`- [${r.label}](${getRouteMarkdownUrl(r.id)}): ${r.shortScope}`);
      }
      break;
    }

    case 'discography': {
      lines.push(`## 一、15张录音室专辑(${stats.albumTracks}曲,零歌词)`);
      for (const album of STUDIO_ALBUMS) {
        lines.push(
          '',
          `### ${String(album.order).padStart(2, '0')}.《${album.title}》(${album.englishTitle}) | ${album.releaseDate} | ${album.label} | ${album.language}`
        );
        lines.push(
          album.conceptSummary +
            (album.gmaHighlights?.length ? ` [金曲:${album.gmaHighlights.join('；')}]` : '')
        );
        lines.push(mdRow(['#', '曲目', '英文名', '合作', 'JJ角色', '备注']));
        lines.push(mdSep(6));
        for (const tr of album.tracks) {
          lines.push(
            mdRow([
              tr.no,
              tr.title,
              tr.englishTitle ?? '',
              tr.featuring ?? '',
              tr.jjRoles?.join('/') ?? '',
              tr.note ?? ''
            ])
          );
        }
      }
      lines.push('', `## 二、其他发行(${OTHER_RELEASES.length}张)`);
      lines.push(mdRow(['日期', '标题', '类型', '厂牌', '概要']));
      lines.push(mdSep(5));
      for (const r of OTHER_RELEASES) {
        lines.push(mdRow([r.releaseDate, `《${r.title}》`, r.type, r.label, r.summary]));
      }
      lines.push('', `## 三、出版书籍ISBN(${PUBLISHED_BOOKS.length}部)`);
      lines.push(mdRow(['日期', '书名', '作者', '出版社', 'ISBN']));
      lines.push(mdSep(5));
      for (const b of PUBLISHED_BOOKS) {
        lines.push(mdRow([b.publishDate, `《${b.title}》`, b.author, `${b.publisher}(${b.region})`, b.isbn]));
      }
      lines.push('', `## 四、影视与综艺(${SCREEN_WORKS.length}条)`);
      lines.push(mdRow(['时间', '类别', '作品', '说明']));
      lines.push(mdSep(4));
      for (const w of SCREEN_WORKS) {
        lines.push(mdRow([w.dateLabel, w.category, w.title, w.detail]));
      }
      break;
    }

    case 'tracks': {
      lines.push(
        `## 全曲目去重总表(${unifiedTracks.length}首:15张专辑+${stats.standaloneSingles}单曲+${DREAM_VOICE_SONGS.length}梦声改编)`
      );
      lines.push(mdRow(['#', '曲目', '英文名', '出处', '年', '类', '合作/JJ/备注']));
      lines.push(mdSep(7));
      unifiedTracks.forEach((tr, idx) => {
        const meta = [
          tr.featuring ? `feat.${tr.featuring}` : '',
          tr.roles ? `JJ:${tr.roles}` : '',
          tr.note
        ]
          .filter(Boolean)
          .join('·');
        lines.push(
          mdRow([idx + 1, tr.title, tr.englishTitle, tr.sourceTitle, tr.year, tr.category, meta])
        );
      });
      if (albumOverlapSingles.length > 0) {
        lines.push('', `## 专辑先行/主打单曲首播日期补充(${albumOverlapSingles.length}首已并入上表)`);
        lines.push(
          albumOverlapSingles
            .map((sg) => `${sg.releaseDate}《${sg.title}》(${sg.albumNote})`)
            .join('；')
        );
      }
      break;
    }

    case 'theory': {
      lines.push(`## 代表作客观乐理元数据(${TRACK_THEORY_PROFILES.length}首,零曲谱零MIDI零歌词)`);
      lines.push('');
      for (const th of TRACK_THEORY_PROFILES) {
        const src = th.isStandalone ? `${th.year}·${th.sourceDisplay}` : `${th.year}${th.sourceDisplay}`;
        lines.push(
          `### 《${th.title}》(${src})`,
          `- 调性:${th.keyLabel}(${th.modulationNote}) | 速度:${th.bpm}BPM ${th.timeSignature}(${th.tempoFeel}) | 音域:${th.vocalRange.low}-${th.vocalRange.high}(${th.vocalRange.note})`,
          `- 和声:${th.harmonyFormula.name}(${th.harmonyFormula.roman};${th.harmonyFormula.chordsInKey.join('-')}) | 编制:${th.instrumentation.join('、')} | 风格:${th.styleTags.join('/')}`,
          `- 注记:${th.theoryNote}`,
          ''
        );
      }
      break;
    }

    case 'songwriting': {
      lines.push(
        `## 为他人创作与制作档案(${SONGWRITING_CREDITS.length}首/全生涯公开创作${stats.totalCareerCreations}首)`
      );
      lines.push(mdRow(['年', '歌手', '曲目', '专辑', '分工', '备注']));
      lines.push(mdSep(6));
      for (const sw of SONGWRITING_CREDITS) {
        const extra = [
          sw.selfCoveredInSheSays ? '《她说》自翻唱' : '',
          sw.isCoPerform ? '合唱' : '',
          sw.note ?? ''
        ]
          .filter(Boolean)
          .join('；');
        lines.push(mdRow([sw.year, sw.artist, `《${sw.title}》`, `《${sw.album}》`, sw.roles.join('/'), extra]));
      }
      break;
    }

    case 'tours': {
      lines.push(`## 一、世界巡演总览(6系列/${CONCERT_TOURS.length}阶段,共${stats.totalTourShows}场)`);
      lines.push(mdRow(['序', '巡演', '英文名', '时间', '场', '城', '备注']));
      lines.push(mdSep(7));
      for (const t of CONCERT_TOURS) {
        lines.push(
          mdRow([t.order, t.title, t.englishTitle, t.dateRange, t.totalShows, t.citiesCount, t.attendanceNote ?? ''])
        );
      }

      for (const t of CONCERT_TOURS) {
        lines.push('', `### ${t.order}.${t.title}(${t.dateRange},${t.totalShows}场)`);
        lines.push(t.summary);
        lines.push(mdRow(['场', '日期', '地区', '城市', '场馆', '阶段/嘉宾']));
        lines.push(mdSep(6));
        for (const st of t.stops) {
          const extra = [st.phase, st.guest ? `嘉宾:${st.guest}` : ''].filter(Boolean).join('；');
          lines.push(mdRow([st.showNo, st.date, st.region, st.city, st.venue, extra]));
        }
      }

      lines.push('', `## 二、巡演纪录(${TOUR_RECORDS.length}条)`);
      for (const rec of TOUR_RECORDS) {
        lines.push(`- ${rec.time}|${rec.tour}:${rec.record}`);
      }

      lines.push('', `## 三、专场与音乐节(${OTHER_CONCERTS.length}场)`);
      lines.push(mdRow(['日期', '类', '名称', '城市', '场馆', '备注']));
      lines.push(mdSep(6));
      for (const oc of OTHER_CONCERTS) {
        lines.push(mdRow([oc.date, oc.category, oc.name, `${oc.region}·${oc.city}`, oc.venue, oc.note ?? '']));
      }

      lines.push('', `## 四、演唱会嘉宾(${GUEST_APPEARANCES.length}次)`);
      lines.push(mdRow(['日期', '歌手', '演唱会', '地点', '曲目']));
      lines.push(mdSep(5));
      for (const ga of GUEST_APPEARANCES) {
        lines.push(mdRow([ga.date, ga.artist, `《${ga.concert}》`, ga.location, ga.songs]));
      }
      break;
    }

    case 'awards': {
      lines.push(`## 一、台湾金曲奖GMA(${stats.gmaWins}胜/${stats.gmaNominations}入围)`);
      lines.push(mdRow(['年', '届次', '奖项', '作品', '结果']));
      lines.push(mdSep(5));
      for (const aw of gmaRecords) {
        lines.push(mdRow([aw.year, aw.edition ?? '', aw.category, aw.work, aw.outcome === 'won' ? '获奖' : '提名']));
      }

      lines.push('', `## 二、全部奖项台账(2003-${latestYear},共${AWARD_RECORDS.length}条)`);
      lines.push(mdRow(['年', '颁奖礼', '届次', '奖项', '作品', '结果', '注']));
      lines.push(mdSep(7));
      for (const aw of AWARD_RECORDS) {
        lines.push(
          mdRow([
            aw.year,
            aw.ceremony,
            aw.edition ?? '',
            aw.category,
            aw.work,
            aw.outcome === 'won' ? '获奖' : '提名',
            aw.note ?? ''
          ])
        );
      }
      break;
    }

    case 'timeline': {
      lines.push(`## 演艺大事记(1999-${latestYear},共${TIMELINE_EVENTS.length}条)`);
      lines.push(mdRow(['时间', '类', '事件', '客观说明']));
      lines.push(mdSep(4));
      for (const ev of TIMELINE_EVENTS) {
        lines.push(mdRow([ev.dateLabel, ev.category, ev.title, ev.summary]));
      }
      break;
    }

    case 'briefs': {
      lines.push(`## 客观公开简讯(${NEWS_BRIEFS.length}条,每条<=125字+权威外链)`);
      lines.push('');
      for (const br of NEWS_BRIEFS) {
        lines.push(`### ${br.date} [${br.tag}] ${br.headline}`);
        lines.push(`${br.summary} — [${br.sourceName}](${br.sourceUrl})`);
        lines.push('');
      }
      break;
    }

    case 'library': {
      lines.push('## 纯本地浏览器听歌打卡与黑胶海报工具');
      lines.push('- 运行方式：100% 浏览器 `localStorage` 本地存储，零账号、零云端上传。');
      lines.push(`- 覆盖范围：全部 ${stats.studioAlbums} 张正规专辑与 ${stats.unifiedTracks} 首去重曲目。`);
      lines.push('- 核心功能：听歌完成率统计、私人收藏与笔记、Canvas 黑胶听歌档案卡（PNG）、JSON 导入/导出与 PWA 离线查阅。');
      break;
    }

    case 'compliance': {
      lines.push('## 一、五项纯文字法律合规准则');
      for (const pillar of COMPLIANCE_PILLARS) {
        lines.push(`### ${pillar.no}.${pillar.title} — ${pillar.policy}`);
        for (const d of pillar.details) {
          lines.push(`- ${d}`);
        }
      }
      lines.push('', '## 二、正版授权与核对来源');
      for (const plat of OFFICIAL_PLATFORMS) {
        lines.push(`- [${plat.name}](${plat.url})（${plat.badge}）：${plat.description}`);
      }
      lines.push('', '## 三、开源与反馈通道');
      lines.push(`- 仓库：${GITHUB_REPO_META.repoUrl}`);
      lines.push(`- 勘误：${SITE_META.githubCorrectionUrl}`);
      lines.push(`- 下架：${SITE_META.githubTakedownUrl}`);
      lines.push(`- 指南：${SITE_META.githubContributingUrl}`);
      break;
    }
  }

  lines.push('');
  return lines.join('\n');
}

/**
 * 紧凑无缩进机器可读 JSON 数据集（省流量、零空字段）
 */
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
    schemaVersion: '1.2',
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
      feedXml: 'https://www.linjunjie.net/feed.xml',
      sitemapXml: 'https://www.linjunjie.net/sitemap.xml'
    },
    pages: ROUTE_LIST.map((r) => ({
      id: r.id,
      label: r.label,
      url: getRouteCanonicalUrl(r.id),
      md: getRouteMarkdownUrl(r.id),
      lastmod: r.lastmod,
      scope: r.shortScope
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
    studioAlbums: STUDIO_ALBUMS.map((album) =>
      omitEmpty({
        order: album.order,
        catalogNo: album.catalogNo,
        title: album.title,
        en: album.englishTitle,
        date: album.releaseDate,
        label: album.label,
        lang: album.language,
        gma: album.gmaHighlights,
        tracks: album.tracks.map((tr) =>
          omitEmpty({
            no: tr.no,
            title: tr.title,
            en: tr.englishTitle,
            feat: tr.featuring,
            jj: tr.jjRoles
          })
        )
      })
    ),
    recentSingles: STANDALONE_SINGLES.filter((s) => s.year >= 2024).map((s) =>
      omitEmpty({
        title: s.title,
        date: s.releaseDate,
        feat: s.featuring,
        note: s.albumNote
      })
    ),
    musicTheoryProfiles: TRACK_THEORY_PROFILES.map((th) => ({
      id: th.trackId,
      title: th.title,
      album: th.albumTitle,
      year: th.year,
      key: th.keyLabel,
      bpm: th.bpm,
      sig: th.timeSignature,
      range: `${th.vocalRange.low}-${th.vocalRange.high}`,
      harmony: `${th.harmonyFormula.name}(${th.harmonyFormula.roman})`,
      inst: th.instrumentation
    })),
    concertTours: CONCERT_TOURS.map((tour) =>
      omitEmpty({
        order: tour.order,
        title: tour.title,
        en: tour.englishTitle,
        span: tour.dateRange,
        shows: tour.totalShows,
        cities: tour.citiesCount,
        note: tour.attendanceNote
      })
    ),
    goldenMelodyAwards: gmaRecords.map((a) =>
      omitEmpty({
        year: a.year,
        ed: a.edition,
        cat: a.category,
        work: a.work,
        out: a.outcome
      })
    ),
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

/**
 * 精准分页面 lastmod 的 sitemap.xml（仅收录规范 HTML 页面 + 极简 /llms.txt，保护搜索抓取预算）
 */
function buildSitemapXml(data) {
  const { ROUTE_LIST, getRouteCanonicalUrl, SITE_META } = data;

  const pageUrls = ROUTE_LIST.map((r) => ({
    loc: getRouteCanonicalUrl(r.id),
    lastmod: r.lastmod,
    priority: r.sitemapPriority,
    changefreq: r.changefreq
  }));

  const machineUrls = [
    {
      loc: 'https://www.linjunjie.net/llms.txt',
      lastmod: SITE_META.lastUpdated,
      priority: '0.6',
      changefreq: 'weekly'
    }
  ];

  const items = [...pageUrls, ...machineUrls]
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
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

/**
 * 轻量 Atom 1.0 订阅源（便于搜索引擎与智能体低流量增量发现最新更新）
 */
function buildAtomFeedXml(data) {
  const { SITE_META, NEWS_BRIEFS } = data;
  const updatedIso = `${SITE_META.lastUpdated}T00:00:00+08:00`;

  const entries = NEWS_BRIEFS.map((br) => {
    const entryUpdated = `${br.date}T00:00:00+08:00`;
    return `  <entry>
    <id>https://www.linjunjie.net/briefs#${escapeXml(br.id)}</id>
    <title>${escapeXml(`[${br.tag}] ${br.headline}`)}</title>
    <updated>${entryUpdated}</updated>
    <link rel="alternate" type="text/html" href="https://www.linjunjie.net/briefs" />
    <link rel="related" href="${escapeXml(br.sourceUrl)}" title="${escapeXml(br.sourceName)}" />
    <category term="${escapeXml(br.tag)}" />
    <summary type="text">${escapeXml(`${br.summary}（来源：${br.sourceName}）`)}</summary>
  </entry>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="zh-Hans">
  <id>https://www.linjunjie.net/feed.xml</id>
  <title>${escapeXml(`${SITE_META.title} · 客观动态更新`)}</title>
  <subtitle>${escapeXml(SITE_META.mandatoryDisclaimer)}</subtitle>
  <updated>${updatedIso}</updated>
  <link rel="self" type="application/atom+xml" href="https://www.linjunjie.net/feed.xml" />
  <link rel="alternate" type="text/html" href="https://www.linjunjie.net/briefs" />
  <author>
    <name>www.linjunjie.net 开源社区（非官方资料整理站）</name>
    <uri>${escapeXml(SITE_META.githubRepoUrl)}</uri>
  </author>
${entries}
</feed>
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
    latestYear,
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
    dateModified: routeMeta.lastmod,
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
          name: `林俊杰（JJ Lin）公开音乐作品、巡演与奖项纯文字客观档案数据集（2000—${latestYear}）`,
          description: `包含 ${stats.studioAlbums} 张录音室专辑 ${stats.albumTracks} 首曲目、${stats.standaloneSingles} 首单曲、${stats.dreamVoiceSongs} 首改编现场、${stats.musicTheoryProfiles} 首乐理元数据、${stats.songwritingCredits} 首幕后创作、${stats.totalTourShows} 场世界巡演逐场台账与 ${stats.totalAwards} 条奖项记录。纯客观事实目录，零歌词、零盗版外链、开源免费访问。`,
          url: 'https://www.linjunjie.net/',
          inLanguage: 'zh-Hans',
          isAccessibleForFree: true,
          dateModified: routeMeta.lastmod,
          keywords: routeMeta.keywords.split(','),
          distribution: [
            {
              '@type': 'DataDownload',
              encodingFormat: 'text/plain',
              contentUrl: 'https://www.linjunjie.net/llms.txt'
            },
            {
              '@type': 'DataDownload',
              encodingFormat: 'application/json',
              contentUrl: 'https://www.linjunjie.net/archive-summary.json'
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
        dateModified: routeMeta.lastmod,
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
        dateModified: routeMeta.lastmod,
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
        dateModified: routeMeta.lastmod,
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
        name: `林俊杰公开奖项与提名完整台账（2003—${latestYear}，共 ${stats.totalAwards} 条，含台湾金曲奖 ${stats.gmaWins} 胜 / ${stats.gmaNominations} 入围）`,
        description: routeMeta.description,
        url: canonicalUrl,
        inLanguage: 'zh-Hans',
        isAccessibleForFree: true,
        dateModified: routeMeta.lastmod,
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
        name: `林俊杰 1999—${latestYear} 演艺大事记（共 ${TIMELINE_EVENTS.length} 条）`,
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
    latestYear,
    spanCompact,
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
<p>系统整理新加坡唱作歌手${escapeHtml(OBJECTIVE_PROFILE.nameZh)}（${escapeHtml(OBJECTIVE_PROFILE.nameEn)}）自 1999 年发掘与 2003 年正式出道至今（${escapeHtml(SITE_META.coverageSpan)}）的公开客观音乐档案：${stats.studioAlbums} 张录音室专辑（${stats.albumTracks} 首曲目）、${stats.otherReleases} 张现场/精选/EP、${stats.standaloneSingles} 首单曲、${stats.dreamVoiceSongs} 首《梦想的声音》改编、${stats.musicTheoryProfiles} 首乐理元数据、${stats.songwritingCredits} 首为他人创作、${stats.totalTourShows} 场世界巡演逐场明细、${stats.totalAwards} 条奖项台账（含台湾金曲奖 ${stats.gmaWins} 胜 / ${stats.gmaNominations} 入围）。最近核对更新：${escapeHtml(SITE_META.lastUpdated)}。</p>
</section>
<section>
<h2>15 张正规录音室专辑目录（2003—2023）</h2>
<table><thead><tr><th>序</th><th>专辑</th><th>发行日期</th><th>厂牌</th><th>曲目概览</th></tr></thead><tbody>${albumRows}</tbody></table>
<p><a href="/discography">查看全部 15 张专辑完整逐曲目录、出版书目与影视综艺 →</a></p>
</section>
<section>
<h2>近期单曲发行（2024—${escapeHtml(latestYear)}）</h2>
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

      bodyHtml = `<h1>林俊杰专辑全集与公开出版档案（${escapeHtml(spanCompact)}）</h1>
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

      bodyHtml = `<h1>林俊杰奖项与荣誉完整台账（${escapeHtml(spanCompact)}，共 ${AWARD_RECORDS.length} 条）</h1>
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

      bodyHtml = `<h1>林俊杰演艺大事记编年体时间轴（1999—${escapeHtml(latestYear)}，共 ${TIMELINE_EVENTS.length} 条）</h1>
<p>${escapeHtml(routeMeta.description)}</p>
<table><thead><tr><th>时间</th><th>类型</th><th>里程碑事件</th><th>客观说明</th></tr></thead><tbody>${rows}</tbody></table>`;
      break;
    }

    case 'briefs': {
      const items = NEWS_BRIEFS.map(
        (br) =>
          `<article><h2>${escapeHtml(br.date)} [${escapeHtml(br.tag)}] ${escapeHtml(br.headline)}</h2><p>${escapeHtml(br.summary)}</p><p>权威来源：<a href="${escapeHtml(br.sourceUrl)}" rel="noopener noreferrer">${escapeHtml(br.sourceName)}</a></p></article>`
      ).join('');

      bodyHtml = `<h1>林俊杰客观公开动态简讯（2024—${escapeHtml(latestYear)}，共 ${NEWS_BRIEFS.length} 条）</h1>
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
<p>Agent 精简端点：<a href="${escapeHtml(mdUrl)}">本页精简 Markdown (${escapeHtml(routeMeta.markdownPath)})</a> · <a href="https://www.linjunjie.net/llms.txt">llms.txt</a> · <a href="https://www.linjunjie.net/feed.xml">Atom 更新源</a> · <a href="https://www.linjunjie.net/archive-summary.json">JSON</a> · <a href="${escapeHtml(GITHUB_REPO_META.repoUrl)}" rel="noopener noreferrer">GitHub</a></p>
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
    /<link\b[^>]*\btype="application\/atom\+xml"[^>]*>/i,
    `<link rel="alternate" type="application/atom+xml" title="林俊杰音乐文字档案 · 动态更新订阅 (Atom)" href="https://www.linjunjie.net/feed.xml" />`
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

  const jsonLdScript = `<script type="application/ld+json" id="archive-jsonld">${safeCompactJsonLd(buildRouteJsonLdGraph(routeMeta, data))}</script>`;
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

function verifyPrerenderedHtml(html, routeMeta, data) {
  const canonicalUrl = data.getRouteCanonicalUrl(routeMeta.id);
  const mdUrl = data.getRouteMarkdownUrl(routeMeta.id);
  const errors = [];

  if (!html.includes('<div id="root"><div class="seo-prerender"')) {
    errors.push(`dist/${routeMeta.htmlFile} 缺少静态预渲染主体`);
  }
  if (!html.includes(`<link rel="canonical" href="${canonicalUrl}"`)) {
    errors.push(`dist/${routeMeta.htmlFile} canonical 不匹配 ${canonicalUrl}`);
  }
  if (!html.includes(`href="${mdUrl}"`)) {
    errors.push(`dist/${routeMeta.htmlFile} 缺少 text/markdown 镜像链接 ${mdUrl}`);
  }
  if (!html.includes('href="https://www.linjunjie.net/feed.xml"')) {
    errors.push(`dist/${routeMeta.htmlFile} 缺少 Atom 订阅源链接`);
  }
  if (html.includes('www.linjunjie.net/#/')) {
    errors.push(`dist/${routeMeta.htmlFile} 出现禁止的 Hash 路由（#/）`);
  }
  const ldMatch = html.match(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
  if (!ldMatch) {
    errors.push(`dist/${routeMeta.htmlFile} 缺少 JSON-LD 结构化数据`);
  } else {
    try {
      JSON.parse(ldMatch[1]);
    } catch (e) {
      errors.push(`dist/${routeMeta.htmlFile} JSON-LD 语法非法: ${e.message}`);
    }
  }
  if (errors.length > 0) {
    throw new Error(`SEO 静态预渲染自检失败:\n  - ${errors.join('\n  - ')}`);
  }
}

function main() {
  const data = loadAllArchiveData();

  if (!POSTBUILD) {
    const sizes = { sectionMd: {}, summaryJson: 0, llmsFull: 0, feedXml: 0 };

    // 1. 先生成分栏目精简 Markdown，记录真实体积供 llms.txt 精确标注
    for (const routeMeta of data.ROUTE_LIST) {
      const mdContent = buildSectionMarkdown(routeMeta, data);
      const mdFilename = routeMeta.markdownPath.replace(/^\//, '');
      fs.writeFileSync(path.join(ROOT, 'public', mdFilename), mdContent, 'utf8');
      sizes.sectionMd[routeMeta.id] = Buffer.byteLength(mdContent, 'utf8');
    }

    // 2. 生成压缩 JSON、全量快照与 Atom 订阅源
    const summaryJsonText = JSON.stringify(buildArchiveSummaryJson(data)) + '\n';
    fs.writeFileSync(path.join(ROOT, 'public/archive-summary.json'), summaryJsonText, 'utf8');
    sizes.summaryJson = Buffer.byteLength(summaryJsonText, 'utf8');

    const llmsFullText = buildLlmsFullTxt(data);
    fs.writeFileSync(path.join(ROOT, 'public/llms-full.txt'), llmsFullText, 'utf8');
    sizes.llmsFull = Buffer.byteLength(llmsFullText, 'utf8');

    const feedXmlText = buildAtomFeedXml(data);
    fs.writeFileSync(path.join(ROOT, 'public/feed.xml'), feedXmlText, 'utf8');
    sizes.feedXml = Buffer.byteLength(feedXmlText, 'utf8');

    // 3. 最后生成极简总索引 llms.txt 与精准分路由 lastmod 的 sitemap.xml
    const llmsTxtText = buildLlmsTxt(data, sizes);
    fs.writeFileSync(path.join(ROOT, 'public/llms.txt'), llmsTxtText, 'utf8');
    fs.writeFileSync(path.join(ROOT, 'public/sitemap.xml'), buildSitemapXml(data), 'utf8');

    const totalMdBytes = Object.values(sizes.sectionMd).reduce((a, b) => a + b, 0);
    console.log('✅ 已生成全站 SEO / AIEO / AgentEO 精简公开静态资源：');
    console.log(`  ✓ public/llms.txt (${formatKb(Buffer.byteLength(llmsTxtText, 'utf8'))})`);
    console.log(`  ✓ public/llms-full.txt (${formatKb(sizes.llmsFull)})`);
    console.log(`  ✓ public/archive-summary.json (${formatKb(sizes.summaryJson)}, compact minified)`);
    console.log(`  ✓ public/feed.xml (${formatKb(sizes.feedXml)}, Atom 1.0)`);
    console.log(`  ✓ public/sitemap.xml (${data.ROUTE_LIST.length} HTML routes with per-route lastmod + llms.txt)`);
    console.log(
      `  ✓ public/*.md（共 ${data.ROUTE_LIST.length} 个分栏目精简 Markdown，合计 ${formatKb(totalMdBytes)}）`
    );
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
    verifyPrerenderedHtml(rendered, routeMeta, data);
    fs.writeFileSync(outPath, rendered, 'utf8');
  }

  console.log(
    `✅ 已为全部 ${data.ROUTE_LIST.length} 个干净路径生成并通过预渲染 HTML / JSON-LD / Canonical 自检：`
  );
  for (const routeMeta of data.ROUTE_LIST) {
    console.log(
      `  ✓ dist/${routeMeta.htmlFile}  ->  ${data.getRouteCanonicalUrl(routeMeta.id)} (lastmod ${routeMeta.lastmod})`
    );
  }
}

main();
