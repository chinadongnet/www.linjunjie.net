import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const errors = [];
const checks = [];

const WHITELISTED_HOSTS = new Set([
  'www.w3.org',
  'www.sitemaps.org',
  'www.linjunjie.net',
  'github.com',
  'api.github.com',
  'schema.org',
  'music.apple.com',
  'open.spotify.com',
  'y.qq.com',
  'music.163.com',
  'www.youtube.com',
  'www.kkbox.com',
  'search.bilibili.com',
  'zh.wikipedia.org',
  'en.wikipedia.org',
  'www.zaobao.com.sg',
  'www.cna.com.tw',
  'gma.tavis.tw',
  'singaporegp.sg'
]);

const FORBIDDEN_PIRACY_PATTERNS = [
  /pan\.baidu\.com/i,
  /lanzou[a-z]*\.com/i,
  /pan\.quark\.cn/i,
  /115\.com/i,
  /mega\.nz/i,
  /aliyundrive\.com/i,
  /magnet:\?/i,
  /\.(mp3|flac|wav|ape|torrent)(["'\s?#]|$)/i
];

const FORBIDDEN_MEDIA_TAGS = [
  /<img\b/i,
  /<audio\b/i,
  /<video\b/i,
  /<iframe\b/i,
  /<embed\b/i,
  /<object\b/i
];

const FORBIDDEN_BRAND_STRINGS = [
  '林俊杰官方网站',
  '官方授权站',
  '林距离官网',
  'JFJ官网',
  'JJ Lin Official Site'
];

// Agent 端点流量体积硬预算（防止未来迭代悄悄膨胀、浪费智能体抓取流量）
const AGENT_SIZE_BUDGETS = [
  { rel: 'public/llms.txt', maxBytes: 4096, label: 'Agent 总目录 <= 4KB' },
  { rel: 'public/briefs.md', maxBytes: 10240, label: '最新简讯镜像 <= 10KB' },
  { rel: 'public/overview.md', maxBytes: 8192, label: '总览镜像 <= 8KB' },
  { rel: 'public/feed.xml', maxBytes: 16384, label: 'Atom 订阅源 <= 16KB' },
  { rel: 'public/archive-summary.json', maxBytes: 66560, label: '压缩 JSON 数据集 <= 65KB' },
  { rel: 'public/llms-full.txt', maxBytes: 76800, label: '全站文本快照 <= 75KB' }
];
const MAX_ALL_SECTION_MD_BYTES = 235520; // 11 个分栏目精简 .md 合计 <= 230KB

const REQUIRED_CLEAN_ROUTES = [
  'https://www.linjunjie.net/',
  'https://www.linjunjie.net/discography',
  'https://www.linjunjie.net/tracks',
  'https://www.linjunjie.net/theory',
  'https://www.linjunjie.net/songwriting',
  'https://www.linjunjie.net/tours',
  'https://www.linjunjie.net/awards',
  'https://www.linjunjie.net/timeline',
  'https://www.linjunjie.net/briefs',
  'https://www.linjunjie.net/library',
  'https://www.linjunjie.net/compliance'
];

function walkFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, acc);
    } else if (/\.(ts|tsx|html|css)$/.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

const sourceFiles = [...walkFiles(path.join(ROOT, 'src')), path.join(ROOT, 'index.html')];

// 1. 扫描盗版外链、未白名单域名、禁止嵌入的音视频/图片标签及官方混淆词
let urlCount = 0;
function auditTextFile(filePath, { checkMediaTags = true } = {}) {
  const rel = path.relative(ROOT, filePath);
  const content = fs.readFileSync(filePath, 'utf8');

  for (const pat of FORBIDDEN_PIRACY_PATTERNS) {
    if (pat.test(content)) {
      errors.push(`[反盗版外链] ${rel} 命中禁止词/域名规则：${pat}`);
    }
  }

  if (checkMediaTags) {
    for (const pat of FORBIDDEN_MEDIA_TAGS) {
      if (pat.test(content)) {
        errors.push(`[纯文字约束] ${rel} 检测到禁止嵌入的媒体或图片标签：${pat}`);
      }
    }
  }

  for (const brandWord of FORBIDDEN_BRAND_STRINGS) {
    if (content.includes(brandWord)) {
      errors.push(`[商标防混淆] ${rel} 含有易混淆的官方表述："${brandWord}"`);
    }
  }

  if (/mailto:/i.test(content)) {
    errors.push(`[联系方式] ${rel} 仍包含 mailto 邮件链接，请统一使用 GitHub Issue 联系通道`);
  }

  const urls = content.match(/https?:\/\/[^\s"'`)<>]+/g) ?? [];
  for (const rawUrl of urls) {
    const cleaned = rawUrl.replace(/\$\{[^}]+\}/g, 'query').replace(/[.,;）)。]+$/, '');
    try {
      const parsed = new URL(cleaned);
      urlCount += 1;
      if (!WHITELISTED_HOSTS.has(parsed.hostname)) {
        errors.push(`[外链白名单] ${rel} 存在未在白名单内的外链域名：${parsed.hostname} (${cleaned})`);
      }
    } catch {
      // 忽略模板片段或非完整 URL
    }
  }
}

for (const filePath of sourceFiles) {
  auditTextFile(filePath, { checkMediaTags: true });
}

const sectionMdFiles = [
  'public/overview.md',
  'public/discography.md',
  'public/tracks.md',
  'public/theory.md',
  'public/songwriting.md',
  'public/tours.md',
  'public/awards.md',
  'public/timeline.md',
  'public/briefs.md',
  'public/library.md',
  'public/compliance.md'
];

const publicSeoFiles = [
  'public/llms.txt',
  'public/llms-full.txt',
  'public/archive-summary.json',
  'public/robots.txt',
  'public/sitemap.xml',
  'public/feed.xml',
  ...sectionMdFiles
].map((rel) => path.join(ROOT, rel));

let seoFilesChecked = 0;
for (const seoFile of publicSeoFiles) {
  if (!fs.existsSync(seoFile)) {
    errors.push(`[SEO/AISEO] 缺少必需公开索引文件：${path.relative(ROOT, seoFile)}`);
  } else {
    auditTextFile(seoFile, { checkMediaTags: false });
    seoFilesChecked += 1;
  }
}

// 1b. 校验站点公开索引与 PWA 清单不再使用本站 Hash 路由（#/）
for (const cleanRouteFile of [
  path.join(ROOT, 'public/sitemap.xml'),
  path.join(ROOT, 'public/feed.xml'),
  path.join(ROOT, 'public/llms.txt'),
  path.join(ROOT, 'public/llms-full.txt'),
  path.join(ROOT, 'public/manifest.webmanifest')
]) {
  if (fs.existsSync(cleanRouteFile)) {
    const content = fs.readFileSync(cleanRouteFile, 'utf8');
    if (content.includes('www.linjunjie.net/#/') || content.includes('"/#/')) {
      errors.push(
        `[SEO/AIEO 路由规范] ${path.relative(ROOT, cleanRouteFile)} 仍包含本站 Hash 路由（#/），请使用干净路径`
      );
    }
  }
}

// 1c. 校验 sitemap.xml 覆盖全部 11 个规范页面，且不塞入巨型 dump 文件
const sitemapPath = path.join(ROOT, 'public/sitemap.xml');
if (fs.existsSync(sitemapPath)) {
  const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
  for (const routeUrl of REQUIRED_CLEAN_ROUTES) {
    if (!sitemapXml.includes(`<loc>${routeUrl}</loc>`)) {
      errors.push(`[SEO Sitemap] public/sitemap.xml 缺少规范页面：${routeUrl}`);
    }
  }
  if (sitemapXml.includes('/llms-full.txt') || sitemapXml.includes('/archive-summary.json')) {
    errors.push('[SEO 抓取预算] public/sitemap.xml 不应收录巨型 dump（llms-full.txt / archive-summary.json），以免消耗搜索抓取预算');
  }
}

// 1d. 校验智能体端点精简体积预算（确保低流量、零无意义膨胀）
for (const budget of AGENT_SIZE_BUDGETS) {
  const fullPath = path.join(ROOT, budget.rel);
  if (!fs.existsSync(fullPath)) continue;
  const size = fs.statSync(fullPath).size;
  if (size > budget.maxBytes) {
    errors.push(
      `[AgentEO 流量预算] ${budget.rel} 当前 ${size} 字节，超出上限 ${budget.maxBytes} 字节（${budget.label}）`
    );
  }
}

const summaryJsonPath = path.join(ROOT, 'public/archive-summary.json');
if (fs.existsSync(summaryJsonPath)) {
  const rawJson = fs.readFileSync(summaryJsonPath, 'utf8').trim();
  if (rawJson.includes('\n  "')) {
    errors.push('[AgentEO 流量预算] public/archive-summary.json 必须输出紧凑压缩 JSON，禁止多行缩进浪费流量');
  }
  try {
    JSON.parse(rawJson);
  } catch (e) {
    errors.push(`[AgentEO JSON] public/archive-summary.json JSON 语法无效：${e.message}`);
  }
}

let totalSectionMdBytes = 0;
for (const rel of sectionMdFiles) {
  const fullPath = path.join(ROOT, rel);
  if (fs.existsSync(fullPath)) {
    totalSectionMdBytes += fs.statSync(fullPath).size;
  }
}
if (totalSectionMdBytes > MAX_ALL_SECTION_MD_BYTES) {
  errors.push(
    `[AgentEO 流量预算] 全站 11 个分栏目 .md 合计 ${totalSectionMdBytes} 字节，超出预算上限 ${MAX_ALL_SECTION_MD_BYTES} 字节`
  );
}

checks.push(
  `扫描 ${sourceFiles.length} 个源码文件与 ${seoFilesChecked} 个 SEO/AgentEO 静态文件、校验 ${urlCount} 处外链白名单与零媒体标签`
);
checks.push(
  `校验 Sitemap 11 个规范页面覆盖与 AgentEO 精简流量预算（11 份 .md 合计 ${(totalSectionMdBytes / 1024).toFixed(1)}KB <= ${(MAX_ALL_SECTION_MD_BYTES / 1024).toFixed(0)}KB）`
);

// 2. 校验客观简讯字数上限（严格 1~2 句原创简讯 <= 125 字）
const briefsContent = fs.readFileSync(path.join(ROOT, 'src/data/briefs.ts'), 'utf8');
const summaryMatches = [...briefsContent.matchAll(/summary:\s*'([^']+)'/g)];
if (summaryMatches.length === 0) {
  errors.push('[简讯校验] 未在 src/data/briefs.ts 中检测到任何简讯摘要');
}
for (const m of summaryMatches) {
  const summary = m[1];
  if (summary.length > 125) {
    errors.push(`[文字著作权] 简讯摘要超出 125 字限制（当前 ${summary.length} 字）：${summary.slice(0, 40)}...`);
  }
}
checks.push(`校验 ${summaryMatches.length} 条客观简讯摘要长度（均 <= 125 字）`);

// 3. 校验必备非官方免责声明与 GitHub 公开联系/下架通道（禁用 mailto 邮箱）
const profileContent = fs.readFileSync(path.join(ROOT, 'src/data/profile.ts'), 'utf8');
if (!profileContent.includes('非官方个人资料整理站，与林俊杰本人及 JFJ Productions 无关')) {
  errors.push('[免责声明] src/data/profile.ts 缺少必备免责声明原文');
}
if (!/githubRepoUrl:\s*'https:\/\/github\.com\/[^']+'/.test(profileContent)) {
  errors.push('[开源贡献] src/data/profile.ts 缺少有效的 GitHub 仓库地址');
}
if (!/githubTakedownUrl:\s*'https:\/\/github\.com\/[^']+\/issues\/new/.test(profileContent)) {
  errors.push('[下架通道] src/data/profile.ts 缺少有效的 GitHub Issue 侵权下架与联系入口');
}
checks.push('校验非官方免责声明、GitHub 公开贡献与 Issue 下架通道（零 mailto 链接）');

// 4. 校验海外托管安全响应头（CSP 锁死零媒体/零表单/仅允许单源只读 GitHub API）与 Agent 发现头
const headersContent = fs.readFileSync(path.join(ROOT, 'public/_headers'), 'utf8');
const vercelContent = fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8');
const requiredCspDirectives = [
  "media-src 'none'",
  "frame-src 'none'",
  "form-action 'none'",
  'connect-src https://api.github.com;'
];
for (const directive of requiredCspDirectives) {
  if (!headersContent.includes(directive)) {
    errors.push(`[安全头 CSP] public/_headers 缺少强约束指令：${directive}`);
  }
  if (!vercelContent.includes(directive)) {
    errors.push(`[安全头 CSP] vercel.json 缺少强约束指令：${directive}`);
  }
}
if (!headersContent.includes('application/atom+xml') || !headersContent.includes('rel="canonical"')) {
  errors.push('[SEO/AgentEO 响应头] public/_headers 缺少 Atom Content-Type 或 Markdown 镜像 Canonical Link 响应头');
}
if (/X-Robots-Tag:\s*noindex/i.test(headersContent)) {
  errors.push('[SEO/AgentEO 响应头] 禁止使用 X-Robots-Tag: noindex 阻断搜索或 AI 检索爬虫');
}
checks.push('校验海外静态托管 CSP 安全头与 SEO/AgentEO Link 发现响应头');

if (errors.length > 0) {
  console.error('\n❌ 纯文字站点合规与 SEO/AgentEO 审计未通过：\n');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('\n✅ 纯文字合规与 SEO/AgentEO 门禁审计全部通过：');
for (const c of checks) {
  console.log(`  ✓ ${c}`);
}
console.log('');
