import type { TimelineEvent } from '../types/archive';

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: 'tl-1999',
    year: 1999,
    dateLabel: '1999年',
    era: 'pre-debut',
    category: 'milestone',
    title: '入选海蝶“非常歌手训练班”并签约海蝶音乐',
    summary: '林俊杰自数千名参选者中脱颖而出，毕业自圣安德烈初级学院后放弃新加坡国立大学入学机会，选择全心投身流行音乐创作与训练。'
  },
  {
    id: 'tl-2000',
    year: 2000,
    dateLabel: '2000年',
    era: 'pre-debut',
    category: 'music',
    title: '发表首支为其他歌手作曲的公开作品《Where Did You Go》',
    summary: '为吴克群首张专辑《一个人的Tomorrow》创作《Where Did You Go》，开启个人面向华语乐坛幕后供曲之路。'
  },
  {
    id: 'tl-2001',
    year: 2001,
    dateLabel: '2001年',
    era: 'pre-debut',
    category: 'music',
    title: '为张惠妹作曲《记得》正式在华语乐坛崭露头角',
    summary: '服兵役文工团期间持续累积创作，为张惠妹专辑《真实》谱曲的《记得》广为传唱，奠定其早期词曲创作口碑。'
  },
  {
    id: 'tl-2003',
    year: 2003,
    dateLabel: '2003年4月10日',
    era: 'ocean-butterflies',
    category: 'music',
    title: '发行首张个人全创作专辑《乐行者》正式出道',
    summary: '推出《就是我》《翅膀》《冻结》等作品，凭借扎实的创作与唱功迅速打开华语市场。',
    relatedAlbumId: 'music-voyager'
  },
  {
    id: 'tl-2004',
    year: 2004,
    dateLabel: '2004年5月—6月',
    era: 'ocean-butterflies',
    category: 'award',
    title: '荣获第 15 届金曲奖最佳演唱新人奖，并发行《第二天堂》',
    summary: '五月摘得金曲奖最佳新人；六月推出第二张专辑《第二天堂》，主打歌《江南》风靡全亚洲。',
    relatedAlbumId: 'haven'
  },
  {
    id: 'tl-2005',
    year: 2005,
    dateLabel: '2005年4月1日',
    era: 'ocean-butterflies',
    category: 'music',
    title: '推出科幻概念专辑《编号89757》',
    summary: '以未来机器人叙事串联全碟，推出《一千年以后》《木乃伊》《简简单单》等代表作；同年《江南》入围第 16 届金曲奖最佳作曲人奖。',
    relatedAlbumId: 'no-89757'
  },
  {
    id: 'tl-2006',
    year: 2006,
    dateLabel: '2006年2月—12月',
    era: 'ocean-butterflies',
    category: 'tour',
    title: '发行《曹操》并启动首次个人世界巡回演唱会',
    summary: '首登央视春晚献唱《一千年以后》；2 月推出摇滚融合专辑《曹操》；6 月在上海虹口足球场启动“就是俊杰”世界巡演，年底首度唱进台北小巨蛋。',
    relatedAlbumId: 'cao-cao',
    relatedTourId: 'tour-just-jj'
  },
  {
    id: 'tl-2007',
    year: 2007,
    dateLabel: '2007年',
    era: 'ocean-butterflies',
    category: 'milestone',
    title: '成立个人制作公司就是俊杰音乐（JFJ Productions）并发行《西界》',
    summary: '凭《曹操》首获第 18 届金曲奖最佳国语男歌手提名；同年创立个人音乐制作公司，并发行第 5 张专辑《西界》。',
    relatedAlbumId: 'westside'
  },
  {
    id: 'tl-2008',
    year: 2008,
    dateLabel: '2008年',
    era: 'ocean-butterflies',
    category: 'music',
    title: '主演偶像剧《原来我不帅》、创立潮流品牌 SMG 并发行《JJ陆》',
    summary: '跨界出演电视剧男主角；创立潮流品牌 SMG；10 月推出的《JJ陆》诞生《小酒窝》《醉赤壁》《不潮不用花钱》等热曲。',
    relatedAlbumId: 'sixology'
  },
  {
    id: 'tl-2009',
    year: 2009,
    dateLabel: '2009年3月—12月',
    era: 'ocean-butterflies',
    category: 'music',
    title: '经历声带受损休养后以专辑《100天》重返舞台',
    summary: '“杰伴 2009”巡演因声带状况被迫中止；休养 100 天后于 12 月推出专辑《100天》，诞生《第几个100天》《背对背拥抱》。',
    relatedAlbumId: 'hundred-days',
    relatedTourId: 'tour-jj-2009'
  },
  {
    id: 'tl-2010',
    year: 2010,
    dateLabel: '2010年8月—12月',
    era: 'ocean-butterflies',
    category: 'tour',
    title: '启动“I AM”世界巡演并发行概念自选辑《她说》',
    summary: '凭《100天》再获金曲奖男歌手提名；8 月起跑“I AM”世界巡演；12 月推出《她说 概念自选辑》，重新诠释为女歌手创作的经典曲目。',
    relatedAlbumId: 'she-says',
    relatedTourId: 'tour-i-am'
  },
  {
    id: 'tl-2011',
    year: 2011,
    dateLabel: '2011年8月—12月',
    era: 'warner',
    category: 'music',
    title: '加盟华纳音乐并推出第 9 张专辑《学不会》',
    summary: '4 月于台北小巨蛋连开两场“I AM”演唱会；8 月正式签约华纳音乐；12 月 31 日发行加盟首作《学不会》。',
    relatedAlbumId: 'lost-n-found'
  },
  {
    id: 'tl-2012',
    year: 2012,
    dateLabel: '2012年',
    era: 'warner',
    category: 'music',
    title: '举办 We Together 新歌演唱会，为蔡依林谱曲《马赛克》并推出精选辑',
    summary: '2 月于新北举办 We Together 新歌演唱会并由 KKBOX 同步直播；同年为蔡依林专辑《MUSE》作曲《马赛克》，年底发行回顾海蝶时期的精选辑《他是...JJ林俊杰》。'
  },
  {
    id: 'tl-2013',
    year: 2013,
    dateLabel: '2013年3月—7月',
    era: 'warner',
    category: 'tour',
    title: '推出出道 10 周年专辑《因你而在》并启航“时线”世界巡演',
    summary: '3 月发行 10 周年大碟《因你而在》（收录《修炼爱情》《黑暗骑士》）；7 月于台北小巨蛋开启历时两年半、共 42 场的“时线”世界巡演。',
    relatedAlbumId: 'stories-untold',
    relatedTourId: 'tour-timeline'
  },
  {
    id: 'tl-2014',
    year: 2014,
    dateLabel: '2014年6月—12月',
    era: 'warner',
    category: 'award',
    title: '首夺第 25 届金曲奖最佳国语男歌手奖，推出《新地球》及操刀陈奕迅《米·闪》',
    summary: '6 月凭《因你而在》首度封王金曲歌王；同年全盘负责陈奕迅专辑《米·闪》Shine 部分 5 首作曲与制作；12 月发行第 11 张专辑《新地球》。',
    relatedAlbumId: 'genesis'
  },
  {
    id: 'tl-2015',
    year: 2015,
    dateLabel: '2015年12月25日',
    era: 'warner',
    category: 'music',
    title: '推出全球华语乐坛首张“假人头录音”实验专辑《和自己对话》',
    summary: '突破传统录音棚边界，全碟以双耳立体声收录真实场景声学空间，诞生金曲《不为谁而作的歌》《关键词》。',
    relatedAlbumId: 'from-me-to-myself'
  },
  {
    id: 'tl-2016',
    year: 2016,
    dateLabel: '2016年6月—11月',
    era: 'warner',
    category: 'award',
    title: '二度夺得金曲歌王并斩获最佳作曲人奖；首映纪实电影《听·见林俊杰》',
    summary: '第 27 届金曲奖双料大赢家；同年主演电影《消失的爱人》、推出音乐纪录片《听·见林俊杰》、考取 FIA 专业赛车执照，并开始担任《梦想的声音》常驻导师。'
  },
  {
    id: 'tl-2017',
    year: 2017,
    dateLabel: '2017年12月29日',
    era: 'warner',
    category: 'music',
    title: '发行第 13 张录音室专辑《伟大的渺小》',
    summary: '沉淀两年回归内心探索之作，次年在第 29 届台湾金曲奖入围年度专辑、最佳男歌手、最佳作曲人等 6 项大奖。',
    relatedAlbumId: 'message-in-a-bottle'
  },
  {
    id: 'tl-2018',
    year: 2018,
    dateLabel: '2018年3月—12月',
    era: 'warner',
    category: 'tour',
    title: '开启“圣所”世界巡回演唱会，发布《飞云之下》《进阶》',
    summary: '3 月于上海启动历时三年、累计 67 场的“圣所”系列巡演；4 月携手韩红发布《飞云之下》，年底推出“圣所 2.0”主题曲《进阶》。',
    relatedTourId: 'tour-sanctuary'
  },
  {
    id: 'tl-2019',
    year: 2019,
    dateLabel: '2019年',
    era: 'warner',
    category: 'music',
    title: '推出《我们很好》《对的时间点》《将故事写成我们》等高传唱单曲',
    summary: '全面推进“圣所 2.0”户外体育场巡演，同时多首独立单曲与影视主题曲在华语数字音乐平台取得亮眼成绩。'
  },
  {
    id: 'tl-2020',
    year: 2020,
    dateLabel: '2020年10月—2021年4月',
    era: 'warner',
    category: 'music',
    title: '发行双维度概念专辑《幸存者 • 如你》与全英文维度《Like You Do》',
    summary: '以双 EP 架构呈现华语与英文跨国音乐创作，携手 Anne-Marie 推出《Bedroom》，凭借此作入围第 32 届金曲奖最佳华语男歌手。',
    relatedAlbumId: 'drifter-like-you-do'
  },
  {
    id: 'tl-2021',
    year: 2021,
    dateLabel: '2021年4月—11月',
    era: 'warner',
    category: 'tour',
    title: '完整发行全英文 EP《Like You Do》，举办《圣所 FINALE》线上终点站演唱会',
    summary: '4 月完整上线全英文维度 EP《Like You Do》（含与 Anne-Marie 合唱的《Bedroom》）；6 月凭《幸存者 • 如你》入围第 32 届金曲奖最佳华语男歌手；7 月举办《圣所 FINALE 终点站》线上演唱会并推出主题曲《裹着心的光》；年底推出中英文单曲《一定会》《After The Rain》。',
    relatedTourId: 'tour-sanctuary'
  },
  {
    id: 'tl-2022',
    year: 2022,
    dateLabel: '2022年11月4日',
    era: 'independent',
    category: 'tour',
    title: '自主统筹启动“JJ20”出道 20 周年世界巡回演唱会',
    summary: '由就是俊杰音乐全面主导全球音乐与演出运营，自新加坡国家体育场正式拉开 JJ20 巡演大幕。',
    relatedTourId: 'tour-jj20'
  },
  {
    id: 'tl-2023',
    year: 2023,
    dateLabel: '2023年4月21日',
    era: 'independent',
    category: 'music',
    title: '发行出道 20 周年纪念专辑《重拾_快乐》',
    summary: '收录《愿与愁》《孤独娱乐》《谢幕》《7千3百多天》等 12 首作品，同年陆续合作 Anderson .Paak 与 Steve Aoki。',
    relatedAlbumId: 'happily-painfully-after'
  },
  {
    id: 'tl-2024',
    year: 2024,
    dateLabel: '2024年',
    era: 'independent',
    category: 'milestone',
    title: '入围第 35 届金曲奖两项大奖、出版 20 周年传记并启动 JJ20 FINAL LAP',
    summary: '凭《重拾_快乐》与《愿与愁》入围金曲奖；出版首部个人文字传记《超越音符：林俊杰20周年》；12 月底发布《光阴副本》并在新加坡开启 JJ20 FINAL LAP 升级版巡演。',
    relatedTourId: 'tour-jj20-final-lap'
  },
  {
    id: 'tl-2025',
    year: 2025,
    dateLabel: '2025年2月—10月',
    era: 'independent',
    category: 'tour',
    title: 'JJ20 FINAL LAP 鸟巢 9 场收官，密集推出多首跨界合作与主题单曲',
    summary: '上半年唱响欧美澳及香港启德主场馆、台北大巨蛋，7 月在北京鸟巢连演 9 场圆满收官（JJ20 全系列 45 城 104 场）；下半年接连推出《在月蚀里抱紧我》《Skibidi》《瞬间的瞬间》《为你揭晓》《明日坐标》。',
    relatedTourId: 'tour-jj20-final-lap'
  },
  {
    id: 'tl-2026',
    year: 2026,
    dateLabel: '2026年2月—12月',
    era: 'independent',
    category: 'music',
    title: '推出《我对缘分小心翼翼》、新加坡 F1 首唱《Rise Without A Sound》及特别版《江南》',
    summary: '2 月携手方文山推出剧集《逐玉》主题曲；10 月 9 日担任 2026 新加坡 F1 大奖赛 Padang Stage 压轴嘉宾打造 90 分钟专场，次日正式上线全英文单曲《Rise Without A Sound》；12 月 25 日应《王者荣耀》邀请推出全新编曲《江南（王者荣耀特别版）》并上线官方 MV；12 月 26 日担任刘德华香港红磡体育馆《About Life》巡回演唱会嘉宾，同台合唱《冰雨》并独唱《修炼爱情》。'
  },
  {
    id: 'tl-2027',
    year: 2027,
    dateLabel: '2027年1月',
    era: 'independent',
    category: 'music',
    title: '2027 元旦零点推出全新单曲《光预告破晓》开启新篇章',
    summary: '2027 年 1 月 1 日零点正式上线由姚若龙作词、林俊杰作曲并制作的全新单曲《光预告破晓》（The Promise of Dawn）及官方 MV，同步发行于全球各大正版音乐平台。'
  }
];
