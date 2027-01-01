import type {
  DreamVoiceSong,
  OtherRelease,
  PublishedBook,
  ScreenWork,
  StandaloneSingle
} from '../types/archive';

export const STANDALONE_SINGLES: StandaloneSingle[] = [
  {
    "id": "sg-99",
    "title": "光预告破晓",
    "releaseDate": "2027-01-01",
    "year": 2027,
    "era": "independent",
    "kind": "lead",
    "albumNote": "非专辑单曲（The Promise of Dawn · 2027元旦上线）"
  },
  {
    "id": "sg-98",
    "title": "江南（王者荣耀特别版）",
    "releaseDate": "2026-12-25",
    "year": 2026,
    "era": "independent",
    "kind": "lead",
    "albumNote": "非专辑特别版单曲（王者荣耀王昭君「梦江南」主题合作）"
  },
  {
    "id": "sg-60",
    "title": "Rise Without A Sound",
    "releaseDate": "2026-10-10",
    "year": 2026,
    "era": "independent",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-59",
    "title": "我对缘分小心翼翼",
    "releaseDate": "2026-02-27",
    "year": 2026,
    "era": "independent",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-58",
    "title": "明日坐标",
    "releaseDate": "2025-10-09",
    "year": 2025,
    "era": "independent",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-73",
    "title": "为你揭晓",
    "releaseDate": "2025-10-02",
    "year": 2025,
    "era": "independent",
    "kind": "collab",
    "featuring": "张艺兴",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-57",
    "title": "瞬间的瞬间",
    "releaseDate": "2025-09-15",
    "year": 2025,
    "era": "independent",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-56",
    "title": "Skibidi",
    "releaseDate": "2025-08-29",
    "year": 2025,
    "era": "independent",
    "kind": "lead",
    "featuring": "成龙",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-55",
    "title": "在月蚀里抱紧我",
    "releaseDate": "2025-07-06",
    "year": 2025,
    "era": "independent",
    "kind": "lead",
    "featuring": "A-Lin",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-53",
    "title": "光阴副本",
    "releaseDate": "2024-12-24",
    "year": 2024,
    "era": "independent",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-54",
    "title": "Turn Of A Page",
    "releaseDate": "2024-12-24",
    "year": 2024,
    "era": "independent",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-52",
    "title": "绝不绝",
    "releaseDate": "2024-07-20",
    "year": 2024,
    "era": "independent",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-72",
    "title": "俯冲的灵魂",
    "releaseDate": "2024-04-22",
    "year": 2024,
    "era": "independent",
    "kind": "collab",
    "featuring": "动力火车",
    "albumNote": "结伴"
  },
  {
    "id": "sg-71",
    "title": "The Show (Steve Aoki & Lucas & Steve Remix)",
    "releaseDate": "2024-01-12",
    "year": 2024,
    "era": "independent",
    "kind": "collab",
    "featuring": "史蒂夫·青木、卢卡斯和史蒂夫（Lucas & Steve）",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-97",
    "title": "Hanggang",
    "releaseDate": "2023-10-27",
    "year": 2023,
    "era": "independent",
    "kind": "featured",
    "featuring": "Troy Laureta",
    "albumNote": "Dalamhati: A Troy Laureta OPM Collective, Vol. 3"
  },
  {
    "id": "sg-70",
    "title": "The Show",
    "releaseDate": "2023-05-26",
    "year": 2023,
    "era": "independent",
    "kind": "collab",
    "featuring": "史蒂夫·青木",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-51",
    "title": "愿与愁",
    "releaseDate": "2023-04-14",
    "year": 2023,
    "era": "independent",
    "kind": "lead",
    "albumNote": "重拾_快乐"
  },
  {
    "id": "sg-50",
    "title": "In The Joy",
    "releaseDate": "2023-04-07",
    "year": 2023,
    "era": "independent",
    "kind": "lead",
    "featuring": "安德森·帕克（Anderson .Paak）",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-49",
    "title": "谢幕",
    "releaseDate": "2023-03-25",
    "year": 2023,
    "era": "independent",
    "kind": "lead",
    "albumNote": "重拾_快乐"
  },
  {
    "id": "sg-48",
    "title": "7千3百多天",
    "releaseDate": "2022-11-01",
    "year": 2022,
    "era": "independent",
    "kind": "lead",
    "albumNote": "重拾_快乐"
  },
  {
    "id": "sg-47",
    "title": "那些你很冒险的梦 (JJ20版)",
    "releaseDate": "2022-09-15",
    "year": 2022,
    "era": "independent",
    "kind": "lead",
    "albumNote": "重拾_快乐（实体版）"
  },
  {
    "id": "sg-45",
    "title": "无拘",
    "releaseDate": "2022-08-19",
    "year": 2022,
    "era": "independent",
    "kind": "lead",
    "albumNote": "重拾_快乐（实体版）"
  },
  {
    "id": "sg-46",
    "title": "From The Ashes",
    "releaseDate": "2022-08-19",
    "year": 2022,
    "era": "independent",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-43",
    "title": "一定会",
    "releaseDate": "2021-11-29",
    "year": 2021,
    "era": "warner",
    "kind": "lead",
    "albumNote": "重拾_快乐（实体版）"
  },
  {
    "id": "sg-44",
    "title": "After The Rain",
    "releaseDate": "2021-11-29",
    "year": 2021,
    "era": "warner",
    "kind": "lead",
    "albumNote": "重拾_快乐（实体版）"
  },
  {
    "id": "sg-69",
    "title": "At Least I Had You",
    "releaseDate": "2021-11-19",
    "year": 2021,
    "era": "warner",
    "kind": "collab",
    "featuring": "陈卓义",
    "albumNote": "重拾_快乐（实体版）"
  },
  {
    "id": "sg-96",
    "title": "Lose Control",
    "releaseDate": "2021-09-03",
    "year": 2021,
    "era": "warner",
    "kind": "featured",
    "albumNote": "尚气与十环传奇：音乐专辑"
  },
  {
    "id": "sg-42",
    "title": "裹着心的光",
    "releaseDate": "2021-06-09",
    "year": 2021,
    "era": "warner",
    "kind": "lead",
    "albumNote": "重拾_快乐（实体版）"
  },
  {
    "id": "sg-95",
    "title": "手牵手2021",
    "releaseDate": "2021-06-05",
    "year": 2021,
    "era": "warner",
    "kind": "featured",
    "featuring": "群星",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-41",
    "title": "Bedroom",
    "releaseDate": "2021-04-23",
    "year": 2021,
    "era": "warner",
    "kind": "lead",
    "featuring": "安妮-玛丽",
    "albumNote": "幸存者·如你"
  },
  {
    "id": "sg-68",
    "title": "CHECKMATE (R3HAB Remix)",
    "releaseDate": "2021-04-16",
    "year": 2021,
    "era": "warner",
    "kind": "collab",
    "featuring": "郑容和",
    "albumNote": "和.唱"
  },
  {
    "id": "sg-67",
    "title": "过",
    "releaseDate": "2020-12-17",
    "year": 2020,
    "era": "warner",
    "kind": "collab",
    "featuring": "王嘉尔",
    "albumNote": "重拾_快乐（实体版）"
  },
  {
    "id": "sg-40",
    "title": "Not Tonight (Tomorrow Sounds Good Steve Aoki Remix)",
    "releaseDate": "2020-12-08",
    "year": 2020,
    "era": "warner",
    "kind": "lead",
    "featuring": "史蒂夫·青木",
    "albumNote": "幸存者·如你"
  },
  {
    "id": "sg-39",
    "title": "交换余生",
    "releaseDate": "2020-09-16",
    "year": 2020,
    "era": "warner",
    "kind": "lead",
    "albumNote": "幸存者·如你"
  },
  {
    "id": "sg-38",
    "title": "Stay With You (英文版)",
    "releaseDate": "2020-08-09",
    "year": 2020,
    "era": "warner",
    "kind": "lead",
    "featuring": "孙燕姿",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-37",
    "title": "无滤镜",
    "releaseDate": "2020-07-30",
    "year": 2020,
    "era": "warner",
    "kind": "lead",
    "featuring": "藤原浩",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-66",
    "title": "Hello",
    "releaseDate": "2020-04-24",
    "year": 2020,
    "era": "warner",
    "kind": "collab",
    "featuring": "萧敬腾",
    "albumNote": "重拾_快乐（实体版）"
  },
  {
    "id": "sg-36",
    "title": "Stay with You",
    "releaseDate": "2020-01-28",
    "year": 2020,
    "era": "warner",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-33",
    "title": "As I Believe",
    "releaseDate": "2019-10-17",
    "year": 2019,
    "era": "warner",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-35",
    "title": "Wonderland",
    "releaseDate": "2019-10-14",
    "year": 2019,
    "era": "warner",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-34",
    "title": "将故事写成我们",
    "releaseDate": "2019-09-20",
    "year": 2019,
    "era": "warner",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-32",
    "title": "对的时间点",
    "releaseDate": "2019-08-26",
    "year": 2019,
    "era": "warner",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-31",
    "title": "SHOW THE WORLD",
    "releaseDate": "2019-06-20",
    "year": 2019,
    "era": "warner",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-30",
    "title": "我们很好",
    "releaseDate": "2019-06-13",
    "year": 2019,
    "era": "warner",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-94",
    "title": "Our Singapore 2019",
    "releaseDate": "2019-05-22",
    "year": 2019,
    "era": "warner",
    "kind": "featured",
    "featuring": "群星",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-29",
    "title": "进阶",
    "releaseDate": "2018-12-27",
    "year": 2018,
    "era": "warner",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-65",
    "title": "飞云之下",
    "releaseDate": "2018-04-23",
    "year": 2018,
    "era": "warner",
    "kind": "collab",
    "featuring": "韩红",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-64",
    "title": "Despacito 缓缓",
    "releaseDate": "2018-01-26",
    "year": 2018,
    "era": "warner",
    "kind": "collab",
    "featuring": "路易斯·冯西",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-63",
    "title": "Checkmate",
    "releaseDate": "2018-01-19",
    "year": 2018,
    "era": "warner",
    "kind": "collab",
    "featuring": "郑容和",
    "albumNote": "美好的一天 / 新地球（新地球-人、中国大陆版）"
  },
  {
    "id": "sg-28",
    "title": "黑夜问白天",
    "releaseDate": "2017-12-25",
    "year": 2017,
    "era": "warner",
    "kind": "lead",
    "albumNote": "伟大的渺小"
  },
  {
    "id": "sg-27",
    "title": "小瓶子",
    "releaseDate": "2017-11-27",
    "year": 2017,
    "era": "warner",
    "kind": "lead",
    "albumNote": "伟大的渺小"
  },
  {
    "id": "sg-25",
    "title": "伟大的渺小",
    "releaseDate": "2017-11-24",
    "year": 2017,
    "era": "warner",
    "kind": "lead",
    "albumNote": "伟大的渺小"
  },
  {
    "id": "sg-26",
    "title": "Until The Day",
    "releaseDate": "2017-11-24",
    "year": 2017,
    "era": "warner",
    "kind": "lead",
    "albumNote": "伟大的渺小"
  },
  {
    "id": "sg-24",
    "title": "丹宁执着",
    "releaseDate": "2017-08-23",
    "year": 2017,
    "era": "warner",
    "kind": "lead",
    "featuring": "消除联萌",
    "albumNote": "伟大的渺小"
  },
  {
    "id": "sg-93",
    "title": "梦想之城",
    "releaseDate": "2017-01-27",
    "year": 2017,
    "era": "warner",
    "kind": "featured",
    "featuring": "李玟",
    "albumNote": "2017年中央电视台春节联欢晚会"
  },
  {
    "id": "sg-23",
    "title": "2infinity And Beyond",
    "releaseDate": "2016-09-15",
    "year": 2016,
    "era": "warner",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-22",
    "title": "超越无限",
    "releaseDate": "2016-06-21",
    "year": 2016,
    "era": "warner",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-21",
    "title": "不为谁而作的歌",
    "releaseDate": "2015-12-03",
    "year": 2015,
    "era": "warner",
    "kind": "lead",
    "albumNote": "和自己对话"
  },
  {
    "id": "sg-20",
    "title": "Dreams",
    "releaseDate": "2015-10-23",
    "year": 2015,
    "era": "warner",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-19",
    "title": "只要有你的地方",
    "releaseDate": "2015-10-15",
    "year": 2015,
    "era": "warner",
    "kind": "lead",
    "albumNote": "和自己对话"
  },
  {
    "id": "sg-18",
    "title": "全面开战",
    "releaseDate": "2015-09-25",
    "year": 2015,
    "era": "warner",
    "kind": "lead",
    "featuring": "林志颖",
    "albumNote": "和自己对话"
  },
  {
    "id": "sg-17",
    "title": "你,有没有过",
    "releaseDate": "2015-07-21",
    "year": 2015,
    "era": "warner",
    "kind": "lead",
    "albumNote": "和自己对话"
  },
  {
    "id": "sg-92",
    "title": "Our Singapore",
    "releaseDate": "2015-07-04",
    "year": 2015,
    "era": "warner",
    "kind": "featured",
    "albumNote": "My August 9th - 50 Wonderful Years"
  },
  {
    "id": "sg-16",
    "title": "I Pray for You",
    "releaseDate": "2015-07-02",
    "year": 2015,
    "era": "warner",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-15",
    "title": "御龙三国志",
    "releaseDate": "2012-12-29",
    "year": 2012,
    "era": "warner",
    "kind": "lead",
    "albumNote": "御龙在天 游戏原声带"
  },
  {
    "id": "sg-91",
    "title": "为你加油",
    "releaseDate": "2011-09-10",
    "year": 2011,
    "era": "warner",
    "kind": "featured",
    "featuring": "群星",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-90",
    "title": "孩子",
    "releaseDate": "2011-03-21",
    "year": 2011,
    "era": "warner",
    "kind": "featured",
    "featuring": "群星",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-89",
    "title": "Home",
    "releaseDate": "2011-02-16",
    "year": 2011,
    "era": "warner",
    "kind": "featured",
    "featuring": "群星",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-13",
    "title": "完美新世界",
    "releaseDate": "2010-11-03",
    "year": 2010,
    "era": "ocean-butterflies",
    "kind": "lead",
    "albumNote": "她说"
  },
  {
    "id": "sg-88",
    "title": "快乐的牧场",
    "releaseDate": "2010-10-22",
    "year": 2010,
    "era": "ocean-butterflies",
    "kind": "featured",
    "albumNote": "恋花"
  },
  {
    "id": "sg-87",
    "title": "天涯共此时",
    "releaseDate": "2010-10-11",
    "year": 2010,
    "era": "ocean-butterflies",
    "kind": "featured",
    "featuring": "李宇春、莫文蔚、信",
    "albumNote": "亚运金曲十五首"
  },
  {
    "id": "sg-12",
    "title": "I Am",
    "releaseDate": "2010-08-20",
    "year": 2010,
    "era": "ocean-butterflies",
    "kind": "lead",
    "albumNote": "她说"
  },
  {
    "id": "sg-86",
    "title": "我飞故我在",
    "releaseDate": "2010-07-19",
    "year": 2010,
    "era": "ocean-butterflies",
    "kind": "featured",
    "featuring": "张靓颖",
    "albumNote": "歌舞青春 (中国版) 电影原声带"
  },
  {
    "id": "sg-11",
    "title": "真材实料的我",
    "releaseDate": "2010-07-07",
    "year": 2010,
    "era": "ocean-butterflies",
    "kind": "lead",
    "albumNote": "她说（中国大陆版）"
  },
  {
    "id": "sg-14",
    "title": "Cheer Singapore",
    "releaseDate": "2010-04-16",
    "year": 2010,
    "era": "ocean-butterflies",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-62",
    "title": "感动每一刻",
    "releaseDate": "2010-04-14",
    "year": 2010,
    "era": "ocean-butterflies",
    "kind": "collab",
    "featuring": "孙燕姿、阿杜、蔡健雅",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-85",
    "title": "凑热闹（说唱）",
    "releaseDate": "2010-04-09",
    "year": 2010,
    "era": "ocean-butterflies",
    "kind": "featured",
    "albumNote": "成人礼"
  },
  {
    "id": "sg-61",
    "title": "梦想的翅膀",
    "releaseDate": "2009-12-21",
    "year": 2009,
    "era": "ocean-butterflies",
    "kind": "collab",
    "featuring": "阿杜、金莎、BY2",
    "albumNote": "中国2010年上海世博会歌曲专辑 / The Very Best of A-Do"
  },
  {
    "id": "sg-84",
    "title": "遥控",
    "releaseDate": "2009-11-21",
    "year": 2009,
    "era": "ocean-butterflies",
    "kind": "featured",
    "featuring": "MastaMic、DJ Tommy",
    "albumNote": "Vinyl-CD-MP3"
  },
  {
    "id": "sg-83",
    "title": "微笑上海",
    "releaseDate": "2009-10-13",
    "year": 2009,
    "era": "ocean-butterflies",
    "kind": "featured",
    "featuring": "群星",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-82",
    "title": "Cheer Up!",
    "releaseDate": "2009-07-20",
    "year": 2009,
    "era": "ocean-butterflies",
    "kind": "featured",
    "featuring": "群星",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-81",
    "title": "信心旅行",
    "releaseDate": "2009-07-03",
    "year": 2009,
    "era": "ocean-butterflies",
    "kind": "featured",
    "featuring": "何耀珊",
    "albumNote": "信心地图"
  },
  {
    "id": "sg-10",
    "title": "表达爱",
    "releaseDate": "2009-02-14",
    "year": 2009,
    "era": "ocean-butterflies",
    "kind": "lead",
    "featuring": "廖君",
    "albumNote": "100天"
  },
  {
    "id": "sg-80",
    "title": "新年到",
    "releaseDate": "2008-12-01",
    "year": 2008,
    "era": "ocean-butterflies",
    "kind": "featured",
    "featuring": "群星",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-79",
    "title": "抢玫瑰",
    "releaseDate": "2008-07-10",
    "year": 2008,
    "era": "ocean-butterflies",
    "kind": "featured",
    "featuring": "林宇中",
    "albumNote": "干物世界"
  },
  {
    "id": "sg-9",
    "title": "点一把火炬",
    "releaseDate": "2008-06-24",
    "year": 2008,
    "era": "ocean-butterflies",
    "kind": "lead",
    "albumNote": "JJ陆"
  },
  {
    "id": "sg-78",
    "title": "相信爱",
    "releaseDate": "2008-05-14",
    "year": 2008,
    "era": "ocean-butterflies",
    "kind": "featured",
    "featuring": "群星",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-77",
    "title": "北京欢迎你",
    "releaseDate": "2008-04-30",
    "year": 2008,
    "era": "ocean-butterflies",
    "kind": "featured",
    "featuring": "群星",
    "albumNote": "北京2008年奥运会歌曲专辑"
  },
  {
    "id": "sg-8",
    "title": "听见幸福",
    "releaseDate": "2008-03-28",
    "year": 2008,
    "era": "ocean-butterflies",
    "kind": "lead",
    "featuring": "林宇中",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-7",
    "title": "期待爱",
    "releaseDate": "2008-01-21",
    "year": 2008,
    "era": "ocean-butterflies",
    "kind": "lead",
    "featuring": "金莎",
    "albumNote": "期待爱 / JJ陆"
  },
  {
    "id": "sg-76",
    "title": "唱响世界",
    "releaseDate": "2008-01-15",
    "year": 2008,
    "era": "ocean-butterflies",
    "kind": "featured",
    "featuring": "群星",
    "albumNote": "海蝶夯之唱响世界"
  },
  {
    "id": "sg-6",
    "title": "Hurray，一起摇",
    "releaseDate": "2007-11-08",
    "year": 2007,
    "era": "ocean-butterflies",
    "kind": "lead",
    "albumNote": "非专辑单曲"
  },
  {
    "id": "sg-5",
    "title": "发现爱",
    "releaseDate": "2007-02-14",
    "year": 2007,
    "era": "ocean-butterflies",
    "kind": "lead",
    "featuring": "金莎",
    "albumNote": "西界"
  },
  {
    "id": "sg-4",
    "title": "忘记",
    "releaseDate": "2006-12-29",
    "year": 2006,
    "era": "ocean-butterflies",
    "kind": "lead",
    "albumNote": "2006就是俊杰世界巡回演唱会"
  },
  {
    "id": "sg-75",
    "title": "聆听世界",
    "releaseDate": "2006-11-03",
    "year": 2006,
    "era": "ocean-butterflies",
    "kind": "featured",
    "featuring": "群星",
    "albumNote": "海蝶音乐15周年精选集"
  },
  {
    "id": "sg-3",
    "title": "流行主教",
    "releaseDate": "2006-01-23",
    "year": 2006,
    "era": "ocean-butterflies",
    "kind": "lead",
    "albumNote": "曹操（新马版、中国大陆预购版）"
  },
  {
    "id": "sg-2",
    "title": "进化论",
    "releaseDate": "2006-01-20",
    "year": 2006,
    "era": "ocean-butterflies",
    "kind": "lead",
    "albumNote": "曹操"
  },
  {
    "id": "sg-1",
    "title": "被风吹过的夏天",
    "releaseDate": "2005-03-06",
    "year": 2005,
    "era": "ocean-butterflies",
    "kind": "lead",
    "featuring": "金莎",
    "albumNote": "空气 / 编号89757（新马版、中国大陆预购版）"
  },
  {
    "id": "sg-74",
    "title": "小说",
    "releaseDate": "2003-12-24",
    "year": 2003,
    "era": "ocean-butterflies",
    "kind": "featured",
    "featuring": "阿杜",
    "albumNote": "哈啰"
  }
];

export const DREAM_VOICE_SONGS: DreamVoiceSong[] = [
  {
    "id": "dv-1",
    "title": "我怀念的",
    "releaseDate": "2016-11-11",
    "year": 2016,
    "originalArtist": "孙燕姿",
    "program": "梦想的声音 (第一季)"
  },
  {
    "id": "dv-2",
    "title": "你是我的唯一",
    "releaseDate": "2016-11-18",
    "year": 2016,
    "originalArtist": "巫启贤",
    "program": "梦想的声音 (第一季)"
  },
  {
    "id": "dv-3",
    "title": "打错了 + It's Your Chance",
    "releaseDate": "2016-11-25",
    "year": 2016,
    "originalArtist": "王菲 / 蔡健雅",
    "program": "梦想的声音 (第一季)"
  },
  {
    "id": "dv-4",
    "title": "女儿情",
    "releaseDate": "2016-12-09",
    "year": 2016,
    "originalArtist": "吴静",
    "program": "梦想的声音 (第一季)"
  },
  {
    "id": "dv-5",
    "title": "爱",
    "releaseDate": "2016-12-09",
    "year": 2016,
    "originalArtist": "莫文蔚",
    "program": "梦想的声音 (第一季)"
  },
  {
    "id": "dv-6",
    "title": "精舞门",
    "releaseDate": "2016-12-23",
    "year": 2016,
    "originalArtist": "罗志祥",
    "program": "梦想的声音 (第一季)"
  },
  {
    "id": "dv-7",
    "title": "爱要怎么说出口",
    "releaseDate": "2017-01-01",
    "year": 2017,
    "originalArtist": "赵传",
    "program": "梦想的声音 (第一季)"
  },
  {
    "id": "dv-8",
    "title": "末班车",
    "releaseDate": "2017-01-06",
    "year": 2017,
    "originalArtist": "萧煌奇",
    "program": "梦想的声音 (第一季)"
  },
  {
    "id": "dv-9",
    "title": "追风筝的孩子",
    "releaseDate": "2017-01-13",
    "year": 2017,
    "originalArtist": "羽泉",
    "program": "梦想的声音 (第一季)"
  },
  {
    "id": "dv-10",
    "title": "崇拜",
    "releaseDate": "2017-01-13",
    "year": 2017,
    "originalArtist": "梁静茹",
    "program": "梦想的声音 (第一季)"
  },
  {
    "id": "dv-11",
    "title": "至少还有你",
    "releaseDate": "2017-10-27",
    "year": 2017,
    "originalArtist": "林忆莲",
    "program": "梦想的声音 (第二季)"
  },
  {
    "id": "dv-12",
    "title": "爱你",
    "releaseDate": "2017-11-03",
    "year": 2017,
    "originalArtist": "陈芳语",
    "program": "梦想的声音 (第二季)"
  },
  {
    "id": "dv-13",
    "title": "匆匆那年（和张靓颖合唱）",
    "releaseDate": "2017-11-17",
    "year": 2017,
    "originalArtist": "王菲",
    "program": "梦想的声音 (第二季)"
  },
  {
    "id": "dv-14",
    "title": "输了你赢了世界又如何",
    "releaseDate": "2017-11-24",
    "year": 2017,
    "originalArtist": "优客李林",
    "program": "梦想的声音 (第二季)"
  },
  {
    "id": "dv-15",
    "title": "除了爱你还能爱",
    "releaseDate": "2017-12-01",
    "year": 2017,
    "originalArtist": "动力火车",
    "program": "梦想的声音 (第二季)"
  },
  {
    "id": "dv-16",
    "title": "我们的时光",
    "releaseDate": "2017-12-08",
    "year": 2017,
    "originalArtist": "TFBOYS",
    "program": "梦想的声音 (第二季)"
  },
  {
    "id": "dv-17",
    "title": "凤凰于飞",
    "releaseDate": "2017-12-15",
    "year": 2017,
    "originalArtist": "刘欢",
    "program": "梦想的声音 (第二季)"
  },
  {
    "id": "dv-18",
    "title": "小瓶子",
    "releaseDate": "2017-12-29",
    "year": 2017,
    "originalArtist": "林俊杰",
    "program": "梦想的声音 (第二季)"
  },
  {
    "id": "dv-19",
    "title": "忘了你忘了我",
    "releaseDate": "2018-01-05",
    "year": 2018,
    "originalArtist": "王杰",
    "program": "梦想的声音 (第二季)"
  },
  {
    "id": "dv-20",
    "title": "好心情（作为合作艺人和张靓颖合唱）",
    "releaseDate": "2018-01-05",
    "year": 2018,
    "originalArtist": "李玟",
    "program": "梦想的声音 (第二季)"
  },
  {
    "id": "dv-21",
    "title": "我们的爱",
    "releaseDate": "2018-01-12",
    "year": 2018,
    "originalArtist": "F.I.R.飞儿乐团",
    "program": "梦想的声音 (第二季)"
  },
  {
    "id": "dv-22",
    "title": "江南（作为合作艺人和林忆莲合唱）",
    "releaseDate": "2018-01-19",
    "year": 2018,
    "originalArtist": "林俊杰",
    "program": "梦想的声音 (第二季)"
  },
  {
    "id": "dv-23",
    "title": "知足",
    "releaseDate": "2018-01-19",
    "year": 2018,
    "originalArtist": "五月天",
    "program": "梦想的声音 (第二季)"
  },
  {
    "id": "dv-24",
    "title": "不能说的秘密",
    "releaseDate": "2018-10-26",
    "year": 2018,
    "originalArtist": "周杰伦",
    "program": "梦想的声音 (第三季)"
  },
  {
    "id": "dv-25",
    "title": "雪落下的声音",
    "releaseDate": "2018-11-02",
    "year": 2018,
    "originalArtist": "陆虎",
    "program": "梦想的声音 (第三季)"
  },
  {
    "id": "dv-26",
    "title": "独角戏",
    "releaseDate": "2018-11-09",
    "year": 2018,
    "originalArtist": "许茹芸",
    "program": "梦想的声音 (第三季)"
  },
  {
    "id": "dv-27",
    "title": "我们",
    "releaseDate": "2018-11-16",
    "year": 2018,
    "originalArtist": "陈奕迅",
    "program": "梦想的声音 (第三季)"
  },
  {
    "id": "dv-28",
    "title": "Lemon Tree",
    "releaseDate": "2018-11-23",
    "year": 2018,
    "originalArtist": "苏慧伦 / 傻瓜花园",
    "program": "梦想的声音 (第三季)"
  },
  {
    "id": "dv-29",
    "title": "爱情多恼河",
    "releaseDate": "2018-11-30",
    "year": 2018,
    "originalArtist": "熊天平",
    "program": "梦想的声音 (第三季)"
  },
  {
    "id": "dv-30",
    "title": "爱的初体验 + Back To Black",
    "releaseDate": "2018-12-07",
    "year": 2018,
    "originalArtist": "张震岳 / 艾米·怀恩豪斯",
    "program": "梦想的声音 (第三季)"
  },
  {
    "id": "dv-31",
    "title": "领悟",
    "releaseDate": "2018-12-14",
    "year": 2018,
    "originalArtist": "辛晓琪",
    "program": "梦想的声音 (第三季)"
  },
  {
    "id": "dv-32",
    "title": "像我这样的人",
    "releaseDate": "2018-12-21",
    "year": 2018,
    "originalArtist": "毛不易",
    "program": "梦想的声音 (第三季)"
  },
  {
    "id": "dv-33",
    "title": "小情歌（和谭维维合唱）",
    "releaseDate": "2018-12-29",
    "year": 2018,
    "originalArtist": "苏打绿",
    "program": "梦想的声音 (第三季)"
  },
  {
    "id": "dv-34",
    "title": "我相信（和胡彦斌、谭维维、彭席彦合唱）",
    "releaseDate": "2019-01-04",
    "year": 2019,
    "originalArtist": "张靓颖",
    "program": "梦想的声音 (第三季)"
  },
  {
    "id": "dv-35",
    "title": "进阶",
    "releaseDate": "2019-01-11",
    "year": 2019,
    "originalArtist": "林俊杰",
    "program": "梦想的声音 (第三季)"
  },
  {
    "id": "dv-36",
    "title": "我相信（和王嘉尔、胡彦斌、张靓颖、谭维维、彭席彦合唱）",
    "releaseDate": "2019-01-11",
    "year": 2019,
    "originalArtist": "张靓颖",
    "program": "梦想的声音 (第三季)"
  },
  {
    "id": "dv-37",
    "title": "起风了",
    "releaseDate": "未播出",
    "year": 2016,
    "originalArtist": "买辣椒也用券 / 高桥优",
    "program": "梦想的声音 (第三季)"
  }
];

export const OTHER_RELEASES: OtherRelease[] = [
  {
    "id": "rel-2",
    "title": "Start Track（全球限量卡带时空胶囊精装套组）",
    "releaseDate": "2024-12-15",
    "year": 2024,
    "type": "boxset",
    "label": "海蝶音乐",
    "format": "卡带",
    "summary": "发行日期：2024年12月15日 / 唱片公司：海蝶音乐 / 格式：卡带"
  },
  {
    "id": "rel-1",
    "title": "Start（全球限量暖心橘套装彩胶BOX）",
    "releaseDate": "2024-03-21",
    "year": 2024,
    "type": "boxset",
    "label": "海蝶音乐",
    "format": "LP",
    "summary": "发行日期：2024年3月21日 / 唱片公司：海蝶音乐 / 格式：LP"
  },
  {
    "id": "rel-7",
    "title": "JJ的咖啡调调, Vol. 2",
    "releaseDate": "2022-12-24",
    "year": 2022,
    "type": "live",
    "label": "就是俊杰音乐",
    "format": "数字下载 · 流媒体",
    "summary": "发行日期：2022年12月24日 / 唱片公司：就是俊杰音乐 / 格式：数字下载 · 流媒体"
  },
  {
    "id": "rel-6",
    "title": "JJ的咖啡调调, Vol. 1",
    "releaseDate": "2022-12-23",
    "year": 2022,
    "type": "live",
    "label": "就是俊杰音乐",
    "format": "数字下载 · 流媒体",
    "summary": "发行日期：2022年12月23日 / 唱片公司：就是俊杰音乐 / 格式：数字下载 · 流媒体"
  },
  {
    "id": "rel-17",
    "title": "Like You Do（如你）",
    "releaseDate": "2021-04-23",
    "year": 2021,
    "type": "ep",
    "label": "华纳音乐",
    "format": "CD · 数字下载 · 流媒体",
    "summary": "发行日期：2021年4月23日 / 唱片公司：华纳音乐 / 格式：CD · 数字下载 · 流媒体"
  },
  {
    "id": "rel-19",
    "title": "感爵这一刻（Just Jazzin’）",
    "releaseDate": "2020-12-22",
    "year": 2020,
    "type": "single-album",
    "label": "华纳音乐",
    "format": "数字下载 · 流媒体",
    "summary": "发行日期：2020年12月22日 / 唱片公司：华纳音乐 / 格式：数字下载 · 流媒体"
  },
  {
    "id": "rel-16",
    "title": "幸存者（Drifter）",
    "releaseDate": "2020-10-20",
    "year": 2020,
    "type": "ep",
    "label": "华纳音乐",
    "format": "CD · 数字下载 · 流媒体",
    "summary": "发行日期：2020年10月20日 / 唱片公司：华纳音乐 / 格式：CD · 数字下载 · 流媒体"
  },
  {
    "id": "rel-11",
    "title": "林俊杰2003年－2010年作品精选集",
    "releaseDate": "2016-01-08",
    "year": 2016,
    "type": "compilation",
    "label": "海蝶音乐",
    "format": "数字下载 · 流媒体",
    "summary": "发行日期：2016年1月8日 / 唱片公司：海蝶音乐 / 格式：数字下载 · 流媒体"
  },
  {
    "id": "rel-18",
    "title": "和自己对话-感动双推荐（中国大陆）",
    "releaseDate": "2015-12-18",
    "year": 2015,
    "type": "single-album",
    "label": "华纳音乐",
    "format": "数字下载 · 流媒体",
    "summary": "发行日期：2015年12月18日 / 唱片公司：华纳音乐 / 格式：数字下载 · 流媒体"
  },
  {
    "id": "rel-10",
    "title": "JJ 林俊杰 历年精选（香港）",
    "releaseDate": "2015-02-10",
    "year": 2015,
    "type": "compilation",
    "label": "海蝶音乐",
    "format": "K2HD · CD",
    "summary": "发行日期：2015年2月10日 / 唱片公司：海蝶音乐 / 格式：K2HD · CD"
  },
  {
    "id": "rel-15",
    "title": "iTunes Session",
    "releaseDate": "2014-07-18",
    "year": 2014,
    "type": "ep",
    "label": "华纳音乐",
    "format": "数字下载",
    "summary": "发行日期：2014年7月18日 / 唱片公司：华纳音乐 / 格式：数字下载"
  },
  {
    "id": "rel-9",
    "title": "他是...JJ林俊杰",
    "releaseDate": "2012-12-21",
    "year": 2012,
    "type": "compilation",
    "label": "海蝶音乐",
    "format": "2CD+DVD · 数字下载 · 流媒体",
    "summary": "发行日期：2012年12月21日 / 唱片公司：海蝶音乐 / 格式：2CD+DVD · 数字下载 · 流媒体"
  },
  {
    "id": "rel-5",
    "title": "I AM世界巡回演唱会 小巨蛋",
    "releaseDate": "2011-11-08",
    "year": 2011,
    "type": "live",
    "label": "海蝶音乐",
    "format": "2CD+DVD · 数字下载 · 流媒体",
    "summary": "发行日期：2011年11月8日 / 唱片公司：海蝶音乐 / 格式：2CD+DVD · 数字下载 · 流媒体"
  },
  {
    "id": "rel-14",
    "title": "100天Love音乐实录",
    "releaseDate": "2010-07-02",
    "year": 2010,
    "type": "video",
    "label": "海蝶音乐",
    "format": "DVD",
    "summary": "发行日期：2010年7月2日 / 唱片公司：海蝶音乐 / 格式：DVD"
  },
  {
    "id": "rel-8",
    "title": "期待爱（新加坡/马来西亚）",
    "releaseDate": "2008-02-20",
    "year": 2008,
    "type": "compilation",
    "label": "海蝶音乐",
    "format": "2CD+DVD · 2CD+VCD",
    "summary": "发行日期：2008年2月20日 / 唱片公司：海蝶音乐 / 格式：2CD+DVD · 2CD+VCD"
  },
  {
    "id": "rel-13",
    "title": "06-07双霸合辑",
    "releaseDate": "2007-11-06",
    "year": 2007,
    "type": "video",
    "label": "海蝶音乐",
    "format": "DVD",
    "summary": "发行日期：2007年11月6日 / 唱片公司：海蝶音乐 / 格式：DVD"
  },
  {
    "id": "rel-4",
    "title": "音乐进化全过程（中国大陆）",
    "releaseDate": "2007-01-24",
    "year": 2007,
    "type": "live",
    "label": "海蝶音乐",
    "format": "CD · 卡带",
    "summary": "发行日期：2007年1月24日 / 唱片公司：海蝶音乐 / 格式：CD · 卡带"
  },
  {
    "id": "rel-3",
    "title": "2006就是俊杰世界巡回演唱会",
    "releaseDate": "2006-12-29",
    "year": 2006,
    "type": "live",
    "label": "海蝶音乐",
    "format": "CD · DVD · VCD · 数字下载 · 流媒体",
    "summary": "发行日期：2006年12月29日 / 唱片公司：海蝶音乐 / 格式：CD · DVD · VCD · 数字下载 · 流媒体"
  },
  {
    "id": "rel-12",
    "title": "24首K歌金曲（新加坡）",
    "releaseDate": "2005-08-01",
    "year": 2005,
    "type": "video",
    "label": "海蝶音乐",
    "format": "DVD · VCD",
    "summary": "发行日期：2005年8月1日 / 唱片公司：海蝶音乐 / 格式：DVD · VCD"
  }
];

export const PUBLISHED_BOOKS: PublishedBook[] = [
  {
    "id": "bk-9",
    "title": "超越音符：林俊杰20周年（平装版）",
    "publishDate": "2024-12-24",
    "year": 2024,
    "author": "林俊杰 / 何昕明",
    "region": "台湾",
    "publisher": "时报出版",
    "isbn": "ISBN 9786264190657"
  },
  {
    "id": "bk-10",
    "title": "超越音符：林俊杰20周年（精装礼盒版）",
    "publishDate": "2024-12-24",
    "year": 2024,
    "author": "林俊杰 / 何昕明",
    "region": "台湾",
    "publisher": "时报出版",
    "isbn": "—"
  },
  {
    "id": "bk-7",
    "title": "超越音符：林俊杰20周年（通行版）",
    "publishDate": "2024-11-21",
    "year": 2024,
    "author": "林俊杰 / 何昕明",
    "region": "中国大陆",
    "publisher": "江苏凤凰文艺出版社",
    "isbn": "ISBN 9787559490742"
  },
  {
    "id": "bk-8",
    "title": "超越音符：林俊杰20周年（限量珍藏版）",
    "publishDate": "2024-11-21",
    "year": 2024,
    "author": "林俊杰 / 何昕明",
    "region": "中国大陆",
    "publisher": "江苏凤凰文艺出版社",
    "isbn": "ISBN 9787559490759"
  },
  {
    "id": "bk-5",
    "title": "记得",
    "publishDate": "2012-03-27",
    "year": 2012,
    "author": "林俊杰",
    "region": "台湾",
    "publisher": "美好事物媒体整合有限公司",
    "isbn": "ISBN 9789868593497"
  },
  {
    "id": "bk-6",
    "title": "记得",
    "publishDate": "2012-03-27",
    "year": 2012,
    "author": "林俊杰",
    "region": "中国大陆",
    "publisher": "湖南文艺出版社",
    "isbn": "ISBN 9787540454272"
  },
  {
    "id": "bk-4",
    "title": "原来我不帅：JJ宅男初体验",
    "publishDate": "2008-02-29",
    "year": 2008,
    "author": "卫视中文台",
    "region": "台湾",
    "publisher": "圆神出版",
    "isbn": "ISBN 9789861332338"
  },
  {
    "id": "bk-3",
    "title": "乐行者：林俊杰",
    "publishDate": "2008-01-01",
    "year": 2008,
    "author": "榆杨",
    "region": "中国大陆",
    "publisher": "中国城市出版社",
    "isbn": "ISBN 9787507419542"
  },
  {
    "id": "bk-1",
    "title": "进化论",
    "publishDate": "2006-01-20",
    "year": 2006,
    "author": "林俊杰",
    "region": "台湾",
    "publisher": "海蝶音乐",
    "isbn": "ISBN 0891490272"
  },
  {
    "id": "bk-2",
    "title": "进化论",
    "publishDate": "2006-01-20",
    "year": 2006,
    "author": "林俊杰",
    "region": "中国大陆",
    "publisher": "中国文联出版社",
    "isbn": "ISBN 9787505952348"
  }
];

export const SCREEN_WORKS: ScreenWork[] = [
  {
    "id": "sc-7",
    "category": "正规电影/纪录片",
    "year": 2026,
    "dateLabel": "2026年",
    "title": "熊猫计划之部落奇遇记",
    "detail": "导演：许宏宇 · 角色：林俊杰 · 客串演出"
  },
  {
    "id": "sc-34",
    "category": "电视节目",
    "year": 2020,
    "dateLabel": "2020年",
    "title": "歌手·当打之年",
    "detail": "湖南卫视 · 身份：总决赛 · 助唱嘉宾"
  },
  {
    "id": "sc-22",
    "category": "音乐电影",
    "year": 2018,
    "dateLabel": "2018年",
    "title": "我继续",
    "detail": "导演：胡瑞财 · 合作：张怀秋、张书豪"
  },
  {
    "id": "sc-33",
    "category": "电视节目",
    "year": 2018,
    "dateLabel": "2018年",
    "title": "梦想的声音 (第三季)",
    "detail": "浙江卫视 · 身份：导师 · 全12期"
  },
  {
    "id": "sc-6",
    "category": "正规电影/纪录片",
    "year": 2017,
    "dateLabel": "2017年",
    "title": "一路逆风",
    "detail": "导演：尼克·威克姆 · 角色：林俊杰 · 客串演出"
  },
  {
    "id": "sc-21",
    "category": "音乐电影",
    "year": 2017,
    "dateLabel": "2017年",
    "title": "回家的路",
    "detail": "导演：陈映蓉 · 合作：徐华谦、姚以缇 / 周洺甫、谢岩希 · 《伟大的渺小》前导微电影"
  },
  {
    "id": "sc-31",
    "category": "电视节目",
    "year": 2017,
    "dateLabel": "2017年",
    "title": "奔跑吧",
    "detail": "浙江卫视 · 身份：嘉宾 · 1期"
  },
  {
    "id": "sc-32",
    "category": "电视节目",
    "year": 2017,
    "dateLabel": "2017年",
    "title": "梦想的声音 (第二季)",
    "detail": "浙江卫视 · 身份：导师 · 全12期"
  },
  {
    "id": "sc-3",
    "category": "正规电影/纪录片",
    "year": 2016,
    "dateLabel": "2016年",
    "title": "消失的爱人",
    "detail": "导演：黄真真 · 角色：Jimmy · 首部主演的电影"
  },
  {
    "id": "sc-4",
    "category": "正规电影/纪录片",
    "year": 2016,
    "dateLabel": "2016年",
    "title": "听・见 林俊杰",
    "detail": "导演：Raye · 角色：林俊杰 · 首部个人音乐纪实电影"
  },
  {
    "id": "sc-5",
    "category": "正规电影/纪录片",
    "year": 2016,
    "dateLabel": "2016年",
    "title": "我们唱着的歌",
    "detail": "导演：邓宝翠 · 角色：林俊杰 · 新加坡校园民谣纪录片"
  },
  {
    "id": "sc-28",
    "category": "电视节目",
    "year": 2016,
    "dateLabel": "2016年",
    "title": "谁是大歌神",
    "detail": "浙江卫视 · 身份：隐藏的歌手 · 2期"
  },
  {
    "id": "sc-29",
    "category": "电视节目",
    "year": 2016,
    "dateLabel": "2016年",
    "title": "我是歌手 (第四季)",
    "detail": "湖南卫视 · 身份：总决赛 · 助唱嘉宾"
  },
  {
    "id": "sc-30",
    "category": "电视节目",
    "year": 2016,
    "dateLabel": "2016年",
    "title": "梦想的声音 (第一季)",
    "detail": "浙江卫视 · 身份：导师 · 全12期"
  },
  {
    "id": "sc-36",
    "category": "游戏配乐",
    "year": 2016,
    "dateLabel": "2016年",
    "title": "时光守护者（The Timekeeper）音乐包",
    "detail": "游戏：Dota2"
  },
  {
    "id": "sc-2",
    "category": "正规电影/纪录片",
    "year": 2015,
    "dateLabel": "2015年",
    "title": "大囍临门",
    "detail": "导演：黄朝亮 · 角色：林俊杰 · 客串演出"
  },
  {
    "id": "sc-27",
    "category": "电视节目",
    "year": 2015,
    "dateLabel": "2015年",
    "title": "中国好声音 (第四季)",
    "detail": "浙江卫视 · 身份：梦想导师 · 1期"
  },
  {
    "id": "sc-20",
    "category": "音乐电影",
    "year": 2014,
    "dateLabel": "2014年",
    "title": "可惜没如果",
    "detail": "导演：陈映蓉 · 合作：Angelababy、张怀秋"
  },
  {
    "id": "sc-25",
    "category": "电视节目",
    "year": 2014,
    "dateLabel": "2014年",
    "title": "我是歌手 (第二季)",
    "detail": "湖南卫视 · 身份：总决赛 · 助唱嘉宾"
  },
  {
    "id": "sc-26",
    "category": "电视节目",
    "year": 2014,
    "dateLabel": "2014年",
    "title": "奔跑吧兄弟",
    "detail": "浙江卫视 · 身份：嘉宾 · 1期"
  },
  {
    "id": "sc-10",
    "category": "音乐电影",
    "year": 2013,
    "dateLabel": "2013年",
    "title": "十年（上）（因你而在）",
    "detail": "导演：张荣吉 · 合作：蔡卓妍 · 《因你而在》专辑预告片"
  },
  {
    "id": "sc-11",
    "category": "音乐电影",
    "year": 2013,
    "dateLabel": "2013年",
    "title": "时之繁花（修炼爱情）",
    "detail": "导演：徐筠轩 · 合作：郭采洁（配音） · 动画作品"
  },
  {
    "id": "sc-12",
    "category": "音乐电影",
    "year": 2013,
    "dateLabel": "2013年",
    "title": "黑蚀（黑暗骑士）",
    "detail": "导演：比尔贾 · 合作：阿信、纪培慧"
  },
  {
    "id": "sc-13",
    "category": "音乐电影",
    "year": 2013,
    "dateLabel": "2013年",
    "title": "第十堂课（裂缝中的阳光）",
    "detail": "导演：珍妮花 · 合作：张嘉年"
  },
  {
    "id": "sc-14",
    "category": "音乐电影",
    "year": 2013,
    "dateLabel": "2013年",
    "title": "镜十夜（零度的亲吻）",
    "detail": "导演：徐筠庭 · 合作：王诗安"
  },
  {
    "id": "sc-15",
    "category": "音乐电影",
    "year": 2013,
    "dateLabel": "2013年",
    "title": "小时候（飞机）",
    "detail": "导演：陈映之 · 合作：林俊峰"
  },
  {
    "id": "sc-16",
    "category": "音乐电影",
    "year": 2013,
    "dateLabel": "2013年",
    "title": "实话谁说（友人说）",
    "detail": "导演：David Barker · 合作：张怀秋"
  },
  {
    "id": "sc-17",
    "category": "音乐电影",
    "year": 2013,
    "dateLabel": "2013年",
    "title": "那一个晚上10pm（One Shot）",
    "detail": "导演：廖明毅 · 合作：张家慧、黄建玮、贾孝国"
  },
  {
    "id": "sc-18",
    "category": "音乐电影",
    "year": 2013,
    "dateLabel": "2013年",
    "title": "十秒的冲动",
    "detail": "导演：傅天余 · 合作：张卓楠、曾恺弦"
  },
  {
    "id": "sc-19",
    "category": "音乐电影",
    "year": 2013,
    "dateLabel": "2013年",
    "title": "十年（下）（以后要做的事）",
    "detail": "导演：陈映蓉 · 合作：路嘉欣、徐华谦"
  },
  {
    "id": "sc-35",
    "category": "电影配乐",
    "year": 2011,
    "dateLabel": "2011年",
    "title": "夏日乐悠悠",
    "detail": "导演：马楚成 · 配乐：《Love U U》、《海底之心 (Feat.Angelababy)》"
  },
  {
    "id": "sc-9",
    "category": "音乐电影",
    "year": 2010,
    "dateLabel": "2010年",
    "title": "她说",
    "detail": "导演：傅天余 · 合作：简嫚书"
  },
  {
    "id": "sc-24",
    "category": "电视剧",
    "year": 2008,
    "dateLabel": "2008年",
    "title": "原来我不帅",
    "detail": "导演：张哲书 · 角色：庄俊维 · 首部主演的电视剧"
  },
  {
    "id": "sc-1",
    "category": "正规电影/纪录片",
    "year": 2007,
    "dateLabel": "2007年",
    "title": "东海战",
    "detail": "导演：卓韦宾 · 角色：小龙王（配音） · 动画电影"
  },
  {
    "id": "sc-8",
    "category": "音乐电影",
    "year": 2007,
    "dateLabel": "2007年",
    "title": "杀手",
    "detail": "导演：比尔贾 · 合作：杨俐思"
  },
  {
    "id": "sc-23",
    "category": "电视剧",
    "year": 2006,
    "dateLabel": "2006年",
    "title": "花样少年少女",
    "detail": "导演：王明台 · 角色：卢静莃 · 客串演出第4、5集"
  }
];
