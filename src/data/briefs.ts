import type { NewsBrief } from '../types/archive';

/**
 * 合规规范严格约束：
 * 每条资讯仅限站长独立总结的 1~2 句客观事实简讯（<= 120 字），严禁搬运原文段落，
 * 并必须附带权威媒体或公开资料页原文外链。
 */
export const NEWS_BRIEFS: NewsBrief[] = [
  {
    id: 'brief-2027-01-01',
    date: '2027-01-01',
    year: 2027,
    tag: '音乐发行',
    headline: '2027 元旦零点上线全新单曲《光预告破晓》及官方 MV',
    summary: '2027年1月1日零点，林俊杰推出全新单曲《光预告破晓》（The Promise of Dawn）及官方 MV，由姚若龙作词、林俊杰作曲并制作，同步上架全球正版流媒体平台。',
    sourceName: 'YouTube 官方频道 (@jjlin)',
    sourceUrl: 'https://www.youtube.com/watch?v=SZcACWEpHO8'
  },
  {
    id: 'brief-2026-12-26',
    date: '2026-12-26',
    year: 2026,
    tag: '巡演舞台',
    headline: '惊喜担任刘德华香港红馆《About Life》演唱会嘉宾',
    summary: '2026年12月26日林俊杰现身香港红磡体育馆，担任刘德华《About Life》巡回演唱会第八场嘉宾，同台合唱经典歌曲《冰雨》并独唱代表作《修炼爱情》。',
    sourceName: '维基百科：林俊杰演唱会列表',
    sourceUrl: 'https://zh.wikipedia.org/wiki/%E6%9E%97%E4%BF%8A%E6%9D%B0%E6%BC%94%E5%94%B1%E4%BC%9A%E5%88%97%E8%A1%A8'
  },
  {
    id: 'brief-2026-12',
    date: '2026-12-25',
    year: 2026,
    tag: '音乐发行',
    headline: '推出全新编曲《江南（王者荣耀特别版）》及官方 MV',
    summary: '2026年12月25日林俊杰应《王者荣耀》邀请，为王昭君无双皮肤「梦江南」重新编曲并演绎特别版《江南》，同日上线官方 MV（由林俊杰制作、赖暐哲编排弦乐与民乐）。',
    sourceName: 'YouTube 官方频道 (@jjlin)',
    sourceUrl: 'https://www.youtube.com/watch?v=Ho1BoeodqL0'
  },
  {
    id: 'brief-2026-10',
    date: '2026-10-10',
    year: 2026,
    tag: '音乐发行',
    headline: '新加坡 F1 大奖赛压轴首唱并上线全新英文单曲《Rise Without A Sound》',
    summary: '2026年10月9日林俊杰担任新加坡F1大奖赛主舞台压轴嘉宾，带来90分钟限定演出并全球首唱由其包办词曲的新英文单曲《Rise Without A Sound》，歌曲次日全平台上线。',
    sourceName: '联合早报（公开检索）',
    sourceUrl: 'https://www.zaobao.com.sg/search?k=%E6%9E%97%E4%BF%8A%E6%9D%B0'
  },
  {
    id: 'brief-2026-awards',
    date: '2026-04-19',
    year: 2026,
    tag: '奖项荣誉',
    headline: '凭《瞬间的瞬间》入围香港电影金像奖，并于 COMPASS 2026 入选名人堂',
    summary: '2026年林俊杰凭电影《他年她日》主题曲《瞬间的瞬间》入围香港电影金像奖最佳原创电影歌曲，同年在新加坡词曲版权协会颁奖礼再获年度本地歌手并凭《可惜没如果》入选名人堂。',
    sourceName: '维基百科获奖台账',
    sourceUrl: 'https://zh.wikipedia.org/wiki/%E6%9E%97%E4%BF%8A%E6%9D%B0'
  },
  {
    id: 'brief-2026-02',
    date: '2026-02-27',
    year: 2026,
    tag: '音乐发行',
    headline: '携手方文山推出影视剧《逐玉》主题曲《我对缘分小心翼翼》',
    summary: '林俊杰于2026年2月27日发行古风抒情影视原声单曲《我对缘分小心翼翼》，由方文山作词、林俊杰作曲演唱，作为剧集《逐玉》主题曲在各大正版平台上线。',
    sourceName: 'YouTube 官方频道 (@jjlin)',
    sourceUrl: 'https://www.youtube.com/@jjlin'
  },
  {
    id: 'brief-2025-10',
    date: '2025-10-09',
    year: 2025,
    tag: '音乐发行',
    headline: '2025 年秋季连续推出《瞬间的瞬间》《为你揭晓》与《明日坐标》',
    summary: '2025年9月至10月间，林俊杰接连发表电影《他年她日》主题曲《瞬间的瞬间》、与张艺兴合作的《为你揭晓》，以及《王者荣耀》十周年版本主题曲《明日坐标》。',
    sourceName: 'Apple Music 正版曲库',
    sourceUrl: 'https://music.apple.com/artist/jj-lin/216635866'
  },
  {
    id: 'brief-2025-07-song',
    date: '2025-07-06',
    year: 2025,
    tag: '音乐发行',
    headline: '携手 A-Lin 推出合作对唱单曲《在月蚀里抱紧我》',
    summary: '林俊杰与实力女歌手 A-Lin 于2025年7月6日发布抒情合唱单曲《在月蚀里抱紧我》（Hold Me Close），8月底另推出跨界单曲《Skibidi》。',
    sourceName: 'Spotify 正版曲库',
    sourceUrl: 'https://open.spotify.com/artist/7Dx7RhX0mFuXhCOUgB01uM'
  },
  {
    id: 'brief-2025-07-tour',
    date: '2025-07-13',
    year: 2025,
    tag: '巡演舞台',
    headline: '《JJ20 FINAL LAP》北京鸟巢连演 9 场收官，全系列累计 104 场',
    summary: '继2025年先后唱响香港启德主场馆与台北大巨蛋后，林俊杰于6月底至7月13日在北京国家体育场连开9场，历时近三年的“JJ20”系列巡演以45城104场圆满落幕。',
    sourceName: '中央社 CNA（公开检索）',
    sourceUrl: 'https://www.cna.com.tw/search/hysearchws.aspx?q=%E6%9E%97%E4%BF%8A%E6%9D%B0'
  },
  {
    id: 'brief-2024-12',
    date: '2024-12-28',
    year: 2024,
    tag: '巡演舞台',
    headline: '推出主题曲《光阴副本》并于新加坡启航 JJ20 FINAL LAP 巡演',
    summary: '2024年12月24日同步发行巡演主题曲《光阴副本》与英文版《Turn Of A Page》，12月28日至29日在新加坡国家体育场正式开启27场升级版全球巡演。',
    sourceName: '维基百科巡演年表',
    sourceUrl: 'https://zh.wikipedia.org/wiki/%E6%9E%97%E4%BF%8A%E6%9D%B0'
  },
  {
    id: 'brief-2024-06',
    date: '2024-06-29',
    year: 2024,
    tag: '奖项荣誉',
    headline: '凭《重拾_快乐》与《愿与愁》入围第 35 届台湾金曲奖两项大奖',
    summary: '在第35届台湾金曲奖中，林俊杰凭借出道20周年专辑《重拾_快乐》与主打单曲《愿与愁》分别获得最佳华语男歌手奖与最佳作曲人奖提名。',
    sourceName: '台湾金曲奖官网（GMA）',
    sourceUrl: 'https://gma.tavis.tw/'
  },
  {
    id: 'brief-2024-book',
    date: '2024-03-27',
    year: 2024,
    tag: '出版纪实',
    headline: '出版出道 20 周年个人文字传记《超越音符：林俊杰20周年》',
    summary: '林俊杰与编剧何昕明合著的首部个人文字传记《超越音符：林俊杰20周年》正式出版，以三幕剧结构记录出道二十年的音乐创作历程。',
    sourceName: '维基百科公开书目',
    sourceUrl: 'https://zh.wikipedia.org/wiki/%E6%9E%97%E4%BF%8A%E6%9D%B0'
  }
];
