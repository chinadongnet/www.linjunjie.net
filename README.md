# 林俊杰音乐文字档案 · www.linjunjie.net

> **免责声明**：本站为**非官方个人纯文字音乐资料整理站**，与林俊杰本人及 JFJ Productions 无关。全站非商业化运营，不提供完整歌词、不搬运全文、不涉八卦隐私、不提供盗版资源链接、不开设用户评论区。侵权通知与事实勘误联系：`notice@linjunjie.net`。

## 本地开发与构建

```powershell
# 安装依赖
npm install

# 本地开发预览
npm run dev

# 执行纯文字合规门禁审计
npm run audit:compliance

# 生产构建（自动先执行合规审计 + TypeScript 检查 + 静态构建）
npm run build

# 预览生产包
npm run preview
```

详细系统架构、合规规范落地与海外部署指引请参阅 [ARCHITECTURE.md](./ARCHITECTURE.md)。
