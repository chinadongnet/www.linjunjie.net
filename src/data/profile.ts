import type { EraId, OfficialPlatform } from '../types/archive';

export const SITE_META = {
  domain: 'www.linjunjie.net',
  title: '林俊杰音乐文字档案',
  subtitle: '非官方独立纯文字资料整理站',
  coverageSpan: '2003 — 2026',
  lastUpdated: '2026-12-26',
  githubRepoUrl: 'https://github.com/chinadongnet/www.linjunjie.net',
  githubIssuesUrl: 'https://github.com/chinadongnet/www.linjunjie.net/issues/new/choose',
  githubTakedownUrl:
    'https://github.com/chinadongnet/www.linjunjie.net/issues/new?template=takedown-compliance.yml',
  githubCorrectionUrl:
    'https://github.com/chinadongnet/www.linjunjie.net/issues/new?template=data-correction.yml',
  githubContributingUrl: 'https://github.com/chinadongnet/www.linjunjie.net/blob/main/CONTRIBUTING.md',
  mandatoryDisclaimer:
    '非官方个人资料整理站，与林俊杰本人及 JFJ Productions 无关。本站纯静态文字展示、非商业化运营，不提供完整歌词、不搬运全文、不涉八卦隐私、不提供盗版资源链接、不开设评论区。'
} as const;

export const ERA_LABELS: Record<EraId, { label: string; span: string; desc: string }> = {
  'pre-debut': {
    label: '发掘与幕后积淀期',
    span: '1999—2002',
    desc: '入选海蝶非常歌手训练班，并率先以词曲创作者身份发表《记得》等作品。'
  },
  'ocean-butterflies': {
    label: '海蝶音乐时期',
    span: '2003—2010',
    desc: '发行《乐行者》至《她说》共 8 张专辑，确立“江南”“曹操”等标志性曲风与个人厂牌。'
  },
  warner: {
    label: '华纳音乐时期',
    span: '2011—2021',
    desc: '发行《学不会》至《幸存者·如你》共 6 张专辑，两度斩获金曲奖最佳国语男歌手奖。'
  },
  independent: {
    label: '独立厂牌与新篇章',
    span: '2022—2026',
    desc: '自主统筹全球音乐与巡演版图，推出 20 周年专辑《重拾_快乐》、104 场 JJ20 系列巡演及全新单曲。'
  }
};

export const OBJECTIVE_PROFILE = {
  nameZh: '林俊杰',
  nameEn: 'JJ Lin',
  birthDate: '1981年3月27日',
  birthPlace: '新加坡',
  ancestry: '福建厦门同安',
  education: '新加坡圣安德烈初级学院',
  debutDate: '2003年4月10日（首张个人创作专辑《乐行者》）',
  occupations: ['唱作歌手', '音乐制作人', '作曲人', '词曲作者'],
  labelsHistory: [
    '海蝶音乐（2003—2010）',
    '华纳音乐（2011—2021）',
    '就是俊杰音乐 JFJ Productions（2007年创立，2022年起全面主导发行与巡演）'
  ],
  publicCrossovers: [
    '2007年创立个人音乐制作公司就是俊杰音乐（JFJ Productions）',
    '2008年创立个人潮流品牌 SMG（SMUDGE）',
    '2016年考取国际汽车联盟（FIA）专业赛车执照',
    '2016年推出个人音乐纪实电影《听·见林俊杰》',
    '2016—2018年连续三季担任音乐节目《梦想的声音》常驻导师',
    '2024年出版出道20周年个人文字传记《超越音符：林俊杰20周年》（与何昕明合著）'
  ]
} as const;

export const OFFICIAL_PLATFORMS: OfficialPlatform[] = [
  {
    id: 'apple-music',
    name: 'Apple Music',
    category: 'streaming',
    description: '正版数字专辑、无损音质与空间音频收听入口（海外及全球区）',
    url: 'https://music.apple.com/artist/jj-lin/216635866',
    badge: '正版流媒体'
  },
  {
    id: 'spotify',
    name: 'Spotify',
    category: 'streaming',
    description: '全球正版流媒体歌手主页，收录历年录音室专辑与英文合作单曲',
    url: 'https://open.spotify.com/artist/7Dx7RhX0mFuXhCOUgB01uM',
    badge: '正版流媒体'
  },
  {
    id: 'qq-music',
    name: 'QQ 音乐',
    category: 'streaming',
    description: '华语区正版音乐平台歌手主页与历年发行专辑曲库',
    url: 'https://y.qq.com/n/ryqq/singer/001BLpXF2DyJe2',
    badge: '正版流媒体'
  },
  {
    id: 'netease',
    name: '网易云音乐',
    category: 'streaming',
    description: '正版歌手页与单曲、影视/游戏原声发行索引',
    url: 'https://music.163.com/#/artist?id=3684',
    badge: '正版流媒体'
  },
  {
    id: 'youtube',
    name: 'YouTube 官方频道 (@jjlin)',
    category: 'video',
    description: '官方音乐录影带（MV）、巡演纪录片段与音乐现场影像',
    url: 'https://www.youtube.com/@jjlin',
    badge: '官方影音'
  },
  {
    id: 'kkbox',
    name: 'KKBOX',
    category: 'streaming',
    description: '港台及东南亚地区正版华语流行音乐流媒体检索',
    url: 'https://www.kkbox.com/sg/tc/search.php?word=JJ+Lin',
    badge: '正版流媒体'
  },
  {
    id: 'bilibili',
    name: '哔哩哔哩 (Bilibili)',
    category: 'video',
    description: '官方入驻账号检索与正版首唱会/公开舞台内容检索',
    url: 'https://search.bilibili.com/all?keyword=%E6%9E%97%E4%BF%8A%E6%9D%B0',
    badge: '公开影音检索'
  },
  {
    id: 'wikipedia',
    name: '维基百科（中文条目）',
    category: 'reference',
    description: '公开协作百科条目，可交叉核对发行日期、奖项与巡演场次',
    url: 'https://zh.wikipedia.org/wiki/%E6%9E%97%E4%BF%8A%E6%9D%B0',
    badge: '公共资料源'
  }
];

export const COMPLIANCE_PILLARS = [
  {
    no: '01',
    title: '文字著作权边界',
    policy: '零歌词、零全文搬运、纯客观事实编目',
    details: [
      '全站不展示任何完整歌词或歌词片段，曲目页仅记录歌名、发行日期、合作歌手与客观制作标签。',
      '不复制转载新闻通稿、媒体专访、长篇乐评或出版书籍正文摘录。',
      '热点动态仅以站长独立撰写的 1~2 句事实简讯呈现，并附上联合早报、中央社等权威来源原文外链。'
    ]
  },
  {
    no: '02',
    title: '名誉权与隐私权保护',
    policy: '只录公开演艺事实，拒绝八卦与非公开隐私',
    details: [
      '不收录、不讨论任何未经证实的八卦、绯闻、情感传闻或商业/法律争议流言，不作贬损性评价。',
      '严禁披露航班、酒店、私人聚会等非公开行程，以及家庭成员或素人隐私信息。',
      '档案内容严格限定于公开发行的音乐作品、公开演出舞台、公开颁奖礼及公开出版物。'
    ]
  },
  {
    no: '03',
    title: '姓名权与商标防混淆',
    policy: '非官方独立定位、非商业化运营',
    details: [
      '网站名称、标识与页面文案不使用“官方”“官方授权”“林距离”“JFJ”等易被误认为官方身份的称谓。',
      '全站不挂商业广告、不售卖周边、不开设付费会员、不做任何票务代理或黄牛导流。',
      '所有页面页脚均固定标注“非官方个人资料整理站，与林俊杰本人及 JFJ Productions 无关”。'
    ]
  },
  {
    no: '04',
    title: '外链合规与反盗版',
    policy: '仅链接正版授权平台与权威公开数据源',
    details: [
      '绝不提供任何未授权 MP3/FLAC 无损音源、演唱会录屏、书籍/杂志扫描件的网盘或下载链接，亦不聚合第三方盗版索引。',
      '所有收听与延伸入口均直链 Apple Music、Spotify、QQ音乐、网易云音乐、YouTube 官方频道及正规新闻媒体。',
      '站点内置构建期自动化审计脚本与浏览器安全响应头（CSP），从工程层面禁止音视频直链与非法域名。'
    ]
  },
  {
    no: '05',
    title: '零用户发言与海外静态架构',
    policy: '无评论区、无后端 UGC、海外静态托管',
    details: [
      '不开设评论区、留言板、论坛或用户投稿系统，彻底避免网友发布谣言、粘贴歌词或争议言论引发的管理连带责任。',
      '个人“听歌打卡与收藏清单”功能 100% 运行于访问者本地浏览器（localStorage），不向任何服务器提交数据。',
      '网站采用纯静态文件部署于中国大陆以外的全球边缘节点（无需大陆 ICP 备案）；项目开源托管于 GitHub，侵权下架、事实勘误与公开贡献统一通过 GitHub Issue / Pull Request 处理（无需发送邮件），且 main 分支受保护并强制通过 CI 合规检查后方可合并上线。'
    ]
  }
] as const;
