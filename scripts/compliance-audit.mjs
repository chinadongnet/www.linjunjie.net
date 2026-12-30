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

const publicSeoFiles = [
  path.join(ROOT, 'public/llms.txt'),
  path.join(ROOT, 'public/llms-full.txt'),
  path.join(ROOT, 'public/archive-summary.json'),
  path.join(ROOT, 'public/robots.txt'),
  path.join(ROOT, 'public/sitemap.xml'),
  path.join(ROOT, 'public/overview.md'),
  path.join(ROOT, 'public/discography.md'),
  path.join(ROOT, 'public/tracks.md'),
  path.join(ROOT, 'public/theory.md'),
  path.join(ROOT, 'public/songwriting.md'),
  path.join(ROOT, 'public/tours.md'),
  path.join(ROOT, 'public/awards.md'),
  path.join(ROOT, 'public/timeline.md'),
  path.join(ROOT, 'public/briefs.md'),
  path.join(ROOT, 'public/library.md'),
  path.join(ROOT, 'public/compliance.md')
];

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

checks.push(
  `扫描 ${sourceFiles.length} 个源码文件与 ${seoFilesChecked} 个 SEO/AISEO 静态文件、校验 ${urlCount} 处外链白名单与零媒体标签`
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

// 4. 校验海外托管安全响应头（CSP 锁死零媒体/零表单/仅允许单源只读 GitHub API）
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
checks.push('校验海外静态托管 CSP 安全头强制约束（仅允许只读 api.github.com）');

if (errors.length > 0) {
  console.error('\n❌ 纯文字站点合规审计未通过：\n');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('\n✅ 纯文字合规门禁审计全部通过：');
for (const c of checks) {
  console.log(`  ✓ ${c}`);
}
console.log('');
