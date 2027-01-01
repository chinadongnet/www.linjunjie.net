---
description: www.linjunjie.net 项目开发规则记忆：纯文字合规红线、内容更新核查、搜索引擎 SEO 索引保障、AI 智能体（AgentEO）精简低流量规范与 GitHub PR / Cloudflare Pages 部署流程。
---

# www.linjunjie.net 项目开发规则记忆（AGENTS.md）

本文件为 `www.linjunjie.net`（林俊杰音乐文字档案 · 非官方纯文字资料整理站）的强制开发规范。所有后续维护、内容更新、页面新增与重构必须严格遵守以下准则。

---

## 1. 五项纯文字法律合规红线（不可突破）

1. **文字著作权**：全站零歌词（不展示任何完整歌词或片段）；不搬运新闻、专访、长篇乐评或书摘全文；`src/data/briefs.ts` 每条简讯必须为原创客观事实摘要，严格 `<= 125` 字，并附白名单权威外链。
2. **名誉权与隐私权**：仅收录公开音乐发行、公开演出舞台、公开颁奖礼、公开出版物与影视配乐；严禁收录恋情/绯闻/家庭成员/私下偶遇/航班酒店等私生活或未证实八卦传闻。
3. **商标与防混淆**：严禁使用“林俊杰官方网站”“官方授权站”“林距离官网”“JFJ官网”等易混淆表述；非商业化、零广告、零周边、零票务导流；保留必备非官方免责声明。
4. **外链白名单与反盗版**：所有外部 URL 必须属于 `scripts/compliance-audit.mjs` 的 `WHITELISTED_HOSTS`（正版流媒体、YouTube 官方频道、维基百科、联合早报、中央社、金曲奖官网、GitHub 等）；严禁网盘、未授权音视频直链及 `<img>/<audio>/<video>/<iframe>` 媒体嵌入标签。
5. **零评论区与海外静态安全头**：零后端、零 UGC、零 `mailto:` 链接（勘误与版权下架统一走 GitHub Issue）；`public/_headers` 与 `vercel.json` 必须保留严格 CSP（`media-src 'none'`, `frame-src 'none'`, `form-action 'none'`, `connect-src https://api.github.com;`）。

---

## 2. 内容更新与多源事实核查流程

1. **拉取线索**：优先执行 `node scripts/fetch-gnews-jjlin.mjs --hours <N>` 结合本地 GNews 情报简报扫描新增动态，自动过滤八卦/隐私噪声。
2. **交叉核实**：所有新增音乐发行、词曲编制作分工、演出日期与奖项必须经官方正版平台（Apple Music / YouTube `@jjlin` / Spotify / 金曲奖官网 / 联合早报 / 中央社 / 维基百科）交叉核实，严禁虚构或收录未经证实的预告/传闻。
3. **数据同步清单**（按实际新增内容更新）：
   - 新单曲：`src/data/singles.ts`（递增 `sg-N`）
   - 客观简讯：`src/data/briefs.ts`（`<= 125` 字 + 白名单外链）
   - 演艺大事记：`src/data/timeline.ts`
   - 幕后创作/制作：`src/data/songwriting.ts`
   - 巡演/专场/嘉宾：`src/data/tours.ts`
   - 奖项与提名：`src/data/awards.ts`
   - 乐理元数据：`src/data/musicTheory.ts`
   - 全局元信息：`src/data/profile.ts`（`lastUpdated`、`coverageSpan`、`ERA_LABELS`）与 `src/data/repoMeta.ts`（`syncedAt`、GitHub Stars/Forks 快照）
   - 路由元信息：`src/data/routes.ts`（自动从数据派生曲目数、年份与各栏目 `lastmod`；若更新了 `theory`/`songwriting`/`awards`/`library`/`compliance` 等非日期表驱动页面，须同步更新该路由的 `lastmod`）
4. **避免硬编码过时数字/年份**：组件、FAQ、路由描述优先引用 `SITE_META` 与各数据数组动态长度，避免留下过时的年份或曲目总数。

---

## 3. 搜索引擎 SEO 强制规范（每次更新页面必守）

每次更新已有页面或新增页面，必须确保页面能被 Google、Bing、百度等搜索引擎及 AI 搜索引擎高效、完整地发现和索引：

1. **干净路径（Clean History URLs）**：严禁回退或新增 `#/` Hash 路由；所有规范链接必须使用 `https://www.linjunjie.net/<route>`（首页为 `/`）。
2. **独立静态预渲染 HTML（`dist/<route>.html`）**：
   - 每次修改后必须运行 `npm run build`（自动执行 `generate:seo` → `audit:compliance` → `tsc -b` → `vite build` → `generate-seo-assets.mjs --postbuild`）。
   - 每个路由在 `dist/` 下都必须生成独立预渲染 HTML，包含非空 `<div id="root"><div class="seo-prerender"...>` 完整语义正文，确保爬虫无需执行 JS 即可索引全部客观内容。
   - 每个页面必须有唯一且同步更新的 `<title>`、`<meta name="description">`、`<meta name="keywords">`、`<link rel="canonical">`、Open Graph（`og:url`/`og:title`/`og:description`）、Twitter Card 以及通过 `JSON.parse` 校验的专属 `Schema.org JSON-LD`（`@graph` 含 `WebSite`/`Person`/`CollectionPage` 等、`BreadcrumbList` 与准确的 `dateModified`）。
3. **精准分页面 `sitemap.xml`**：
   - `public/sitemap.xml` 必须覆盖全部规范 HTML 路由 + 极简 `/llms.txt`；**严禁**将 `llms-full.txt`、`archive-summary.json` 等巨型数据 dump 放入 `sitemap.xml`，避免浪费搜索引擎抓取预算或导致非 HTML 文件与正文页竞争收录。
   - 每个 `<url>` 必须输出真实反映该页面最新内容变更日期的 `<lastmod>`（`YYYY-MM-DD`），严禁未改动页面盲目批量刷新日期，确保搜索引擎信任 `<lastmod>` 并优先回抓刚更新的页面。
4. **增量发现与订阅源（Atom Feed）**：
   - 保持 `public/feed.xml`（Atom 1.0）与最新 `NEWS_BRIEFS` 同步，并在每个预渲染 HTML 的 `<head>` 中声明 `<link rel="alternate" type="application/atom+xml" href="https://www.linjunjie.net/feed.xml" />`，方便搜索引擎与聚合器及时感知更新。
5. **规范信号与禁止 `noindex`**：
   - `public/robots.txt` 保持对主流搜索引擎与 AI 检索爬虫全面开放（`Allow: /`），并声明 `Sitemap`、`feed.xml` 与 `llms.txt`。
   - `public/_headers` 为每个 HTML 路由输出 RFC 8288 `Link` 发现头（指向对应 `.md` 与 `/llms.txt`），为每个 `.md` 镜像输出 `Link: <HTML规范地址>; rel="canonical"`，既把搜索排名权重汇总至 HTML 正文页，又**严禁**对 `.md`/`llms.txt` 添加 `X-Robots-Tag: noindex` 以免阻断 AI 搜索与智能体抓取。
6. **若新增页面路由**：必须同步登记至 `src/types/archive.ts`（`RouteId`）、`src/data/routes.ts`（`ROUTE_LIST`）、`scripts/generate-seo-assets.mjs`（HTML 预渲染 + JSON-LD + `.md` 镜像）、`scripts/compliance-audit.mjs`（`REQUIRED_CLEAN_ROUTES` 与 `sectionMdFiles`）以及 `public/_headers`（双向 `Link` 头）。

---

## 4. 智能体（AgentEO）精简与省流量强制规范

面向 AI Agent / LLM 检索的页面与数据端点必须坚持**高信噪比、零重复、按需拉取、低带宽流量**原则：

1. **分层按需拉取架构**：
   - `/llms.txt` 是智能体的极简总入口（**必须 `<= 4 KB`**）：顶部直接内嵌最近 4 条最新动态（查最新动态 1 次请求即可完成，无需额外流量），并列出各分栏目 `.md` 链接、精确体积（KB）与更新时间，明确引导智能体**按需拉取单个轻量 `.md`**，避免无必要拉取全量 `llms-full.txt`。
   - 各分栏目 `public/*.md` 保持**客观事实零截断**，但必须消除同页重复（严禁“先输出全表、再把同批数据用正文重复一遍”）、精简冗余页头与无意义表格空格填充（采用紧凑管道表 `|a|b|c|` 与 `|-|-|-|` 分隔符）。
   - `/archive-summary.json` 必须输出**紧凑压缩单行 JSON**（`JSON.stringify(obj)`，禁止 2 空格缩进换行）并剔除空值/空数组字段。
   - `/llms-full.txt` 仅作为跨全站离线快照保留，采用高密度精简格式，严禁堆砌重复样板文案。
2. **硬性流量体积门禁（由 `scripts/compliance-audit.mjs` 强制校验）**：
   - `public/llms.txt` `<= 4 KB`
   - `public/briefs.md` `<= 10 KB`
   - `public/overview.md` `<= 8 KB`
   - `public/feed.xml` `<= 16 KB`
   - `public/archive-summary.json` `<= 65 KB`（且禁止多行缩进）
   - `public/llms-full.txt` `<= 75 KB`
   - 全部 11 份分栏目 `public/*.md` 合计 `<= 230 KB`
   - 若未来随着多年数据自然增长确需上调某项上限，须先确认无冗余重复与格式膨胀后再审慎调整预算值。
3. **缓存与省流量响应头**：`public/_headers` 对 `.md`、`llms.txt`、`archive-summary.json`、`feed.xml`、`sitemap.xml` 统一设置 `Cache-Control: public, max-age=3600, stale-while-revalidate=86400`，配合边缘节点 Brotli/Gzip 与条件请求减少重复抓取流量。

---

## 5. GitHub PR 与 Cloudflare Pages 部署规范

1. **分支与保护规则**：`main` 分支开启保护（强制 `Compliance & Build` CI 通过、禁止强推），**严禁直接提交到 `main`**；每次更新必须新建特性分支（如 `feat/...`、`data/...`、`fix/...`）。
2. **提交前本地验证**（Windows 11 PowerShell 环境，使用 `;` 分隔命令，不使用 `&&`）：
   ```powershell
   npm run build; npm run typecheck; npm run audit:compliance
   ```
   确认 `public/` 下所有由 `generate:seo` 生成的静态索引文件均已更新并随源码一起提交（CI 会直接审计仓库中的 `public/` 索引文件）。
3. **PR 交付与自动部署**：
   - 推送分支并创建指向 `main` 的 PR（说明变更数据、SEO/AgentEO 优化与体积对比、验证结果）。
   - 等待 GitHub Actions `Compliance & Build` 与 Cloudflare Pages Preview 构建全部通过。
   - 合并至 `main`（推荐 `gh pr merge <pr> --squash --delete-branch`）后，Cloudflare Pages 项目 `www-linjunjie-net` 会自动构建并部署生产站点至 `https://www.linjunjie.net/`。
4. **线上验收**：部署完成后核查 Cloudflare Pages 生产部署状态为 `success`，并抽检线上 `https://www.linjunjie.net/`、本次更新的干净路径 HTML（如 `/briefs`）、`/sitemap.xml`、`/feed.xml`、`/llms.txt` 与对应 `.md` 的 HTTP 状态码、响应头与最新内容。
