# 公开贡献指南（Contributing Guide）

欢迎任何人通过 GitHub 共同维护与完善 **www.linjunjie.net（林俊杰音乐文字档案）**！

本站定位为**非官方、非商业化、纯静态文字的音乐资料整理站**。无论是补充最新发行的单曲、修正巡演日期/场馆细节、增补奖项或为他人创作作品，还是优化站点无障碍与前端交互，都非常欢迎直接提交 **GitHub Issue** 或 **Pull Request**。

---

## 一、贡献前必须遵守的 5 项纯文字合规红线

所有 PR 均须通过仓库自动化门禁 `Compliance & Build`（`npm run audit:compliance`）及人工复核，请务必遵守以下规则：

1. **严禁歌词与全文搬运**：禁止粘贴任何完整歌词或歌词片段；禁止全文复制转载新闻报道、媒体专访、长篇乐评或书籍正文；新增热点简讯必须为 1~2 句独立归纳的客观事实（不超过 125 字）并附权威公开来源链接。
2. **仅录公开客观事实，不涉八卦与隐私**：严禁添加未经核实的绯闻八卦、争议传闻、非公开行程（航班、酒店、私下聚会）以及家庭成员或素人隐私。
3. **非官方、非商业化**：严禁在站名、标识或文案中冒用“官方”“官方授权”“林距离”“JFJ”等易混淆称谓；严禁植入广告、返利、周边售卖、付费会员或票务/黄牛导流链接。
4. **外链仅限正版平台与权威来源**：严禁提供未授权 MP3/FLAC 音源、演唱会录屏、电子书/杂志扫描件或任何网盘下载链接；新增外链域名需符合 [scripts/compliance-audit.mjs](./scripts/compliance-audit.mjs) 中的正版与权威媒体白名单。
5. **纯静态文字、零外部图片/音视频、零评论区**：禁止添加 `<img>` / `<audio>` / `<video>` / `<iframe>` 等外部媒体嵌入，禁止新增用户留言/评论/投稿后端。

---

## 二、档案数据文件速查表

如需补充或勘误资料，可直接修改对应的数据文件：

| 档案内容 | 文件路径 |
| :--- | :--- |
| 站点信息、公开履历、正版平台与合规细则 | `src/data/profile.ts` |
| 15 张正规录音室专辑及完整曲目 | `src/data/discography.ts` |
| 官方单曲、合作曲、《梦想的声音》改编、其他专辑、书籍 ISBN 与影视综艺 | `src/data/singles.ts` |
| 为他人创作与制作作品台账 | `src/data/songwriting.ts` |
| 世界巡演逐场明细、专场/音乐节、嘉宾记录与巡演纪录 | `src/data/tours.ts` |
| 历年奖项与荣誉完整台账 | `src/data/awards.ts` |
| 演艺大事记时间轴 | `src/data/timeline.ts` |
| 1~2 句原创客观简讯（<= 125 字 + 权威原文外链） | `src/data/briefs.ts` |

---

## 三、如何参与贡献

### 方式 1：不想改代码？直接提 GitHub Issue
- **补充新资料 / 修正客观错误**：前往 [新建资料勘误 / 补充 Issue](https://github.com/chinadongnet/www.linjunjie.net/issues/new?template=data-correction.yml)，附上权威公开资料来源链接即可。
- **版权 / 侵权下架或合规联系**：前往 [新建侵权下架 / 合规移除 Issue](https://github.com/chinadongnet/www.linjunjie.net/issues/new?template=takedown-compliance.yml)，无需发邮件，核实后 48 小时内处理。

### 方式 2：Fork 并提交 Pull Request（推荐）
1. 点击仓库右上角 **Fork**，克隆到本地并新建分支（`main` 分支受保护，所有改动均通过 PR 合入）：
   ```bash
   git clone https://github.com/<你的用户名>/www.linjunjie.net.git
   cd www.linjunjie.net
   npm install
   git checkout -b data/add-new-single
   ```
2. 修改对应数据或前端代码，本地运行完整校验与构建：
   ```bash
   npm run audit:compliance
   npm run typecheck
   npm run build
   ```
3. 推送分支并向主仓库 `main` 分支发起 **Pull Request**，按 PR 模板勾选合规自查项。
4. GitHub Actions 会自动运行 `Compliance & Build` 校验，Cloudflare Pages 也会为该 PR 生成在线预览链接；审核合并后将自动发布至 `https://www.linjunjie.net/`。
