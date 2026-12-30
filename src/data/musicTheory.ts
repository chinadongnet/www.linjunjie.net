import type { HarmonyFormulaId, TrackTheoryProfile } from '../types/archive';

/**
 * 客观乐理元数据样本库（首批精选 16 首跨时代代表作，覆盖 2004—2023）
 * 严格限定于调性、BPM、拍号、人声音域、乐器编制及通用教科书级数和声公式等客观事实，
 * 不包含任何受版权保护的歌曲旋律记谱、MIDI 复原文件或歌词内容。
 */

export const HARMONY_FORMULA_LABELS: Record<
  HarmonyFormulaId,
  { short: string; roman: string; title: string }
> = {
  'pachelbel-canon': {
    short: '卡农进行',
    roman: 'I–V–vi–iii–IV–I–IV–V',
    title: '卡农进行（Pachelbel 通用级数）'
  },
  'pop-4536': {
    short: '4536251 进行',
    roman: 'IV–V–iii–vi–ii–V–I',
    title: '4536251 华语抒情经典进行'
  },
  'pop-1564': {
    short: '1564 四和弦',
    roman: 'I–V–vi–IV',
    title: '1564 流行四和弦（Axis 进行）'
  },
  'pop-6415': {
    short: '6415 四和弦',
    roman: 'vi–IV–I–V',
    title: '6415 抒情张力四和弦'
  },
  'pop-1364': {
    short: '1364 循环',
    roman: 'I–iii–vi–IV',
    title: '1364 宽广抒情循环'
  },
  'minor-descending': {
    short: '小调下行',
    roman: 'i–♭VII–♭VI–V',
    title: '小调自然下行四和弦（安达卢西亚终止变形）'
  },
  'minor-tension': {
    short: '小调张力循环',
    roman: 'i–♭VI–♭III–V',
    title: '小调戏剧张力循环'
  }
};

export const TRACK_THEORY_PROFILES: TrackTheoryProfile[] = [
  {
    trackId: 'hv-06',
    keyLabel: 'B♭ 大调 / G 五声羽调式',
    keyRoot: 'Bb',
    mode: 'pentatonic-fusion',
    modulationNote: '全曲稳固于 B♭ / G 羽调式体系，未作大段移调转调',
    bpm: 66,
    tempoFeel: '慢板抒情 R&B',
    timeSignature: '4/4',
    vocalRange: {
      low: 'E3',
      high: 'C♯5',
      lowMidi: 52,
      highMidi: 73,
      note: '主歌低回叙事，副歌高音与转音触及 C♯5'
    },
    instrumentation: ['钢琴', '古筝音色', '中国笛', 'R&B 节奏鼓组', '合成器弦乐', '贝斯'],
    harmonyFormula: {
      id: 'minor-descending',
      name: '小调自然下行进行',
      roman: 'i–♭VII–♭VI–V',
      degrees: ['i', '♭VII', '♭VI', 'V'],
      chordsInKey: ['Gm', 'F', 'E♭', 'D'],
      description: '流行与古风中极常见的小调下行级数骨架，搭配东方五声色彩可营造流动叙事感。'
    },
    styleTags: ['中国风 R&B', '五声调式', '金曲奖作曲入围'],
    theoryNote: '将中国传统五声羽调式与西方 R&B 和声律动结合，依靠副歌音区跨越而非频繁转调制造层次。'
  },
  {
    trackId: 'n89-12',
    keyLabel: 'E♭ 大调',
    keyRoot: 'Eb',
    mode: 'major',
    modulationNote: '全曲保持 E♭ 大调，以弦乐织体加厚与音区爬升推进高潮',
    bpm: 68,
    tempoFeel: '慢板流行抒情',
    timeSignature: '4/4',
    vocalRange: {
      low: 'E♭3',
      high: 'B4',
      lowMidi: 51,
      highMidi: 71,
      note: '副歌长音高潮落于 B4，典型男高音抒情跨度'
    },
    instrumentation: ['三角钢琴', '管弦乐弦乐组', '原声吉他', '真鼓', '电贝斯'],
    harmonyFormula: {
      id: 'pachelbel-canon',
      name: '卡农进行（Pachelbel 通用级数）',
      roman: 'I–V–vi–iii–IV–I–IV–V',
      degrees: ['I', 'V', 'vi', 'iii', 'IV', 'I', 'IV', 'V'],
      chordsInKey: ['E♭', 'B♭', 'Cm', 'Gm', 'A♭', 'E♭', 'A♭', 'B♭'],
      description: '自巴洛克时期沿用至今的通用顺阶低音下行和声公式，赋予抒情曲稳健的时间流动感。'
    },
    styleTags: ['抒情流行', '弦乐铺陈', '科幻概念终章'],
    theoryNote: '采用经典大调抒情骨架与长线条弦乐铺底，副歌强调高音持续力与饱满共鸣。'
  },
  {
    trackId: 'cc-02',
    keyLabel: 'E 小调',
    keyRoot: 'E',
    mode: 'minor',
    modulationNote: '全曲立足 E 小调，间奏穿插传统打击乐节奏型形成张力对比',
    bpm: 76,
    tempoFeel: '中速流行摇滚',
    timeSignature: '4/4',
    vocalRange: {
      low: 'E3',
      high: 'E5',
      lowMidi: 52,
      highMidi: 76,
      note: '强混声摇滚爆发段与长音高潮最高触及 E5'
    },
    instrumentation: ['失真电吉他', '重型摇滚鼓组', '中国大鼓', '民族吹管采样', '电贝斯'],
    harmonyFormula: {
      id: 'minor-descending',
      name: '小调摇滚下行四和弦',
      roman: 'i–♭VII–♭VI–V',
      degrees: ['i', '♭VII', '♭VI', 'V'],
      chordsInKey: ['Em', 'D', 'C', 'B'],
      description: '摇滚与史诗风格中最具驱动力的通用小调下行循环，末级属和弦 V 带来强烈回归张力。'
    },
    styleTags: ['J-Fusion', '中国风摇滚', '超高音域'],
    theoryNote: '重失真电吉他强力和弦与民族大鼓交错，音域横跨两个八度，展现典型的流行摇滚爆发力。'
  },
  {
    trackId: 'ws-02',
    keyLabel: 'A 小调',
    keyRoot: 'A',
    mode: 'minor',
    modulationNote: 'A 小调基调下运用半音经过和声强化悬疑氛围',
    bpm: 100,
    tempoFeel: '中快板暗黑律动',
    timeSignature: '4/4',
    vocalRange: {
      low: 'E3',
      high: 'B4',
      lowMidi: 52,
      highMidi: 71,
      note: '主歌贴近低音区压迫耳语，副歌拉升至 B4 形成强动态反差'
    },
    instrumentation: ['合成器贝斯', '电子碎拍鼓机', '断奏弦乐', '失真效果器', '电钢琴'],
    harmonyFormula: {
      id: 'minor-tension',
      name: '小调戏剧张力循环',
      roman: 'i–♭VI–♭III–V',
      degrees: ['i', '♭VI', '♭III', 'V'],
      chordsInKey: ['Am', 'F', 'C', 'E'],
      description: '常用于戏剧化流行与暗黑舞曲的小调四和弦框架，借由大属和弦 V 强化紧迫感。'
    },
    styleTags: ['暗黑电子 R&B', '中快板', '戏剧概念'],
    theoryNote: '以 100 BPM 颗粒感电子低音与断奏弦乐构成紧凑律动，打破常规抒情模板的编曲实验。'
  },
  {
    trackId: 'sx-03',
    keyLabel: 'G 大调',
    keyRoot: 'G',
    mode: 'major',
    modulationNote: '全曲明朗 G 大调，兼顾男女对唱舒适音域与三度和声叠录',
    bpm: 92,
    tempoFeel: '中速轻快对唱',
    timeSignature: '4/4',
    vocalRange: {
      low: 'D3',
      high: 'A4',
      lowMidi: 50,
      highMidi: 69,
      note: '男声部处于舒适中音至中高音区间，传唱门槛友好'
    },
    instrumentation: ['原声木吉他', '轻快钢琴', '铃鼓与轻击乐', '温暖弦乐', '电贝斯'],
    harmonyFormula: {
      id: 'pachelbel-canon',
      name: '卡农进行（Pachelbel 通用级数）',
      roman: 'I–V–vi–iii–IV–I–IV–V',
      degrees: ['I', 'V', 'vi', 'iii', 'IV', 'I', 'IV', 'V'],
      chordsInKey: ['G', 'D', 'Em', 'Bm', 'C', 'G', 'C', 'D'],
      description: '明朗轻快的八小节顺阶和声公式，在甜蜜流行对唱曲目中具备极高亲和力。'
    },
    styleTags: ['男女对唱', '轻快流行', '舒适音域'],
    theoryNote: '92 BPM 中速节拍配轻盈分解木吉他与铃鼓，整体和声干净明亮，突出对唱默契感。'
  },
  {
    trackId: 'sx-05',
    keyLabel: 'A♭ 大调 / F 五声调式',
    keyRoot: 'Ab',
    mode: 'pentatonic-fusion',
    modulationNote: '主副歌于 A♭ 大调与民族五声色彩之间自然衔接',
    bpm: 75,
    tempoFeel: '中慢板中国风',
    timeSignature: '4/4',
    vocalRange: {
      low: 'E♭3',
      high: 'B♭4',
      lowMidi: 51,
      highMidi: 70,
      note: '气声与真假音转换细腻流畅，高音触及 B♭4'
    },
    instrumentation: ['琵琶', '古筝', '箫 / 竹笛', '流行钢琴', '弦乐组', '流行鼓组'],
    harmonyFormula: {
      id: 'pop-4536',
      name: '4536251 华语抒情经典进行',
      roman: 'IV–V–iii–vi–ii–V–I',
      degrees: ['IV', 'V', 'iii', 'vi', 'ii', 'V', 'I'],
      chordsInKey: ['D♭', 'E♭', 'Cm', 'Fm', 'B♭m', 'E♭', 'A♭'],
      description: '华语流行曲最具代表性的通用五度圈下行级数公式，能自然托起委婉绵长的旋律线条。'
    },
    styleTags: ['中国风', '五声色彩', '民族弹拨乐'],
    theoryNote: '琵琶与古筝承担前奏与间奏音色锚点，主副歌以 4536251 现代和声功能支撑古典意境。'
  },
  {
    trackId: 'hd-06',
    keyLabel: 'E♭ 大调',
    keyRoot: 'Eb',
    mode: 'major',
    modulationNote: '全曲稳固于 E♭ 大调，依靠切分律动与转位和声低音线推高情绪',
    bpm: 66,
    tempoFeel: '慢板 R&B 抒情',
    timeSignature: '4/4',
    vocalRange: {
      low: 'E♭3',
      high: 'B4',
      lowMidi: 51,
      highMidi: 71,
      note: '副歌强混声集中于 G4–B4 区间，动态撕裂感与情感拉扯强烈'
    },
    instrumentation: ['钢琴', '木吉他分解', '电吉他过载', '真鼓', '弦乐队'],
    harmonyFormula: {
      id: 'pop-4536',
      name: '4536251 华语抒情经典进行',
      roman: 'IV–V–iii–vi–ii–V–I',
      degrees: ['IV', 'V', 'iii', 'vi', 'ii', 'V', 'I'],
      chordsInKey: ['A♭', 'B♭', 'Gm', 'Cm', 'Fm', 'B♭', 'E♭'],
      description: '经典下属起步的流行抒情级数进行，配合低音顺阶连接常带来强烈的情感推进感。'
    },
    styleTags: ['经典情歌', '高张力混声', '慢板 R&B'],
    theoryNote: '在 66 BPM 慢拍中嵌入密集切分节奏，结合真实乐器动态收放突出《100天》专辑的本色编制。'
  },
  {
    trackId: 'ss-01',
    keyLabel: 'C 大调',
    keyRoot: 'C',
    mode: 'major',
    modulationNote: '纯 C 大调无转调，以独奏钢琴逐步引入室内弦乐编制',
    bpm: 85,
    tempoFeel: '中慢板钢琴抒情',
    timeSignature: '4/4',
    vocalRange: {
      low: 'C3',
      high: 'A4',
      lowMidi: 48,
      highMidi: 69,
      note: '低音稳沉、高音适中（最高约 A4），侧重语气细腻度与气息线条'
    },
    instrumentation: ['大三角钢琴', '大提琴独奏', '室内弦乐组', '轻鼓刷', '贝斯'],
    harmonyFormula: {
      id: 'pop-1564',
      name: '1564 流行四和弦（Axis 进行）',
      roman: 'I–V–vi–IV',
      degrees: ['I', 'V', 'vi', 'IV'],
      chordsInKey: ['C', 'G', 'Am', 'F'],
      description: '全球流行乐应用最广泛的通用四和弦骨架，大调明暗交替平衡，极利于人声叙事表达。'
    },
    styleTags: ['钢琴叙事', '室内乐编配', '大众友好音域'],
    theoryNote: '以纯钢琴与大提琴勾勒克制温润的听觉留白，是林俊杰中音区叙事质感的代表性编曲样本。'
  },
  {
    trackId: 'lf-02',
    keyLabel: 'F♯ 大调',
    keyRoot: 'F#',
    mode: 'major',
    modulationNote: 'F♯ 大调贯穿全曲，尾段加厚管弦乐铜管与打击乐层次',
    bpm: 62,
    tempoFeel: '极慢板交响抒情',
    timeSignature: '4/4',
    vocalRange: {
      low: 'F♯3',
      high: 'C♯5',
      lowMidi: 54,
      highMidi: 73,
      note: '副歌高音长音集中并触及 C♯5，对气息支撑要求极高'
    },
    instrumentation: ['古典钢琴', '交响化弦乐团', '铜管 / 定音鼓铺底', '摇滚鼓组', '电吉他'],
    harmonyFormula: {
      id: 'pachelbel-canon',
      name: '卡农进行（Pachelbel 通用级数）',
      roman: 'I–V–vi–iii–IV–I–IV–V',
      degrees: ['I', 'V', 'vi', 'iii', 'IV', 'I', 'IV', 'V'],
      chordsInKey: ['F♯', 'C♯', 'D♯m', 'A♯m', 'B', 'F♯', 'B', 'C♯'],
      description: '极慢速 62 BPM 下展开的宽阔卡农级数走向，赋予大型弦乐编制充分的呼吸与铺陈空间。'
    },
    styleTags: ['交响化流行', '极慢板', '高难长音'],
    theoryNote: '62 BPM 极慢板配合交响化弦乐团与铜管铺底，令每一个长乐句的高音持续力都成为焦点。'
  },
  {
    trackId: 'lf-04',
    keyLabel: 'D 大调',
    keyRoot: 'D',
    mode: 'major',
    modulationNote: '全曲立足 D 大调，主副歌保持高位张力推进',
    bpm: 68,
    tempoFeel: '慢板钢琴抒情（双倍律动约 136）',
    timeSignature: '4/4',
    vocalRange: {
      low: 'A3',
      high: 'B4',
      lowMidi: 57,
      highMidi: 71,
      note: '音区重心偏高，副歌密集停留于 A4–B4 区间，考验中高音续航'
    },
    instrumentation: ['原声钢琴', '清音电吉他', '弦乐四重奏', '流行鼓组', '电贝斯'],
    harmonyFormula: {
      id: 'pop-4536',
      name: '4536251 华语抒情经典进行',
      roman: 'IV–V–iii–vi–ii–V–I',
      degrees: ['IV', 'V', 'iii', 'vi', 'ii', 'V', 'I'],
      chordsInKey: ['G', 'A', 'F♯m', 'Bm', 'Em', 'A', 'D'],
      description: '流畅的华语抒情功能进行，在 D 大调清亮音色下呈现明快而略带怅惘的听感。'
    },
    styleTags: ['钢琴抒情', '中高音续航', '流媒体长青曲'],
    theoryNote: '表面节奏平稳但整体人声音区居高不下，吉他与钢琴双织体支撑出清澈的流行摇滚抒情质感。'
  },
  {
    trackId: 'su-04',
    keyLabel: 'E♭ 大调 → E 大调',
    keyRoot: 'Eb',
    mode: 'major',
    modulationNote: '尾段大副歌采用经典升半音转调（E♭ 大调 → E 大调）推向情感顶点',
    bpm: 68,
    tempoFeel: '慢板戏剧抒情',
    timeSignature: '4/4',
    vocalRange: {
      low: 'E♭3',
      high: 'C5',
      lowMidi: 51,
      highMidi: 72,
      note: '后段升半音转调后强混声直冲 High C（C5），典型高爆发力作品'
    },
    instrumentation: ['钢琴', '宏大弦乐编排', '木吉他', '过载电吉他', '真鼓与电贝斯'],
    harmonyFormula: {
      id: 'pop-6415',
      name: '6415 抒情张力四和弦',
      roman: 'vi–IV–I–V',
      degrees: ['vi', 'IV', 'I', 'V'],
      chordsInKey: ['Cm', 'A♭', 'E♭', 'B♭'],
      description: '由关系小调六级起步的通用四和弦进行，先抑后扬，极适合承载深沉悲剧感与大副歌爆发。'
    },
    styleTags: ['升半音转调', 'High C 爆发', '出道十周年代表作'],
    theoryNote: '前段克制内敛，尾段凭借升半音转调与厚重弦乐把情绪与音高壁垒同步拉升至顶点。'
  },
  {
    trackId: 'gn-07',
    keyLabel: 'A 小调 → C 大调',
    keyRoot: 'C',
    mode: 'major',
    modulationNote: '经典关系大小调切换：主歌 A 小调低回倾诉 → 副歌转入 C 大调释怀爆发',
    bpm: 80,
    tempoFeel: '中慢板钢琴叙事',
    timeSignature: '4/4',
    vocalRange: {
      low: 'E3',
      high: 'A4',
      lowMidi: 52,
      highMidi: 69,
      note: '最高音约 A4，以细微强弱层次与换声区柔顺过渡为核心难点'
    },
    instrumentation: ['独奏钢琴', '细腻弦乐铺陈', '原声吉他', '轻缓鼓组', '贝斯'],
    harmonyFormula: {
      id: 'pop-4536',
      name: '4536251 华语抒情经典进行',
      roman: 'IV–V–iii–vi–ii–V–I',
      degrees: ['IV', 'V', 'iii', 'vi', 'ii', 'V', 'I'],
      chordsInKey: ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C'],
      description: '不改变调号即实现主音重心由 Am 向 C 大调的自然翻转，强化“遗憾到坦然”的对比。'
    },
    styleTags: ['关系大小调切换', '钢琴叙事', '高传唱度'],
    theoryNote: '主副歌共享零升降号体系却实现小调暗色向大调亮色的主音转移，结构工整凝练。'
  },
  {
    trackId: 'me-02',
    keyLabel: 'D 大调',
    keyRoot: 'D',
    mode: 'major',
    modulationNote: '全曲稳定于 D 大调，借下属小和弦色彩与管弦乐层叠建立立体纵深',
    bpm: 73,
    tempoFeel: '慢板交响流行（双倍拍约 146）',
    timeSignature: '4/4',
    vocalRange: {
      low: 'F♯3',
      high: 'C5',
      lowMidi: 54,
      highMidi: 72,
      note: '副歌密集停留于换声点 A4 并连续推至 High C（C5），公认高难唱功试金石'
    },
    instrumentation: ['假人头双耳实景录音', '三角钢琴', '40 人编制弦乐团', '真鼓', '多人和声组'],
    harmonyFormula: {
      id: 'pop-1364',
      name: '1364 宽广抒情循环',
      roman: 'I–iii–vi–IV',
      degrees: ['I', 'iii', 'vi', 'IV'],
      chordsInKey: ['D', 'F♯m', 'Bm', 'G'],
      description: '从主和弦经三级和弦平缓过渡至六级与四级，听觉开阔通透，常与下属小和弦交替制造情感落差。'
    },
    styleTags: ['金曲奖最佳作曲', '双耳立体声录音', 'High C'],
    theoryNote: '第 27 届金曲奖最佳作曲人获奖作；极简四和弦骨架承载大幅音高跨越与 40 人编制弦乐声场。'
  },
  {
    trackId: 'mb-02',
    keyLabel: 'D 大调',
    keyRoot: 'D',
    mode: 'major',
    modulationNote: 'D 大调 6/8 复合拍子，以宽广空间感混响与三连音摇曳感推进',
    bpm: 96,
    tempoFeel: '中速 6/8 复合拍史诗感',
    timeSignature: '6/8',
    vocalRange: {
      low: 'D3',
      high: 'B4',
      lowMidi: 50,
      highMidi: 71,
      note: '从低音区耳语跨越至副歌持续高音 B4，极度考验强弱动态控制'
    },
    instrumentation: ['大气钢琴', '电影配乐式弦乐', '合成器氛围音垫', '厚重军鼓 / 通鼓', '延音电吉他'],
    harmonyFormula: {
      id: 'pop-6415',
      name: '6415 抒情张力四和弦',
      roman: 'vi–IV–I–V',
      degrees: ['vi', 'IV', 'I', 'V'],
      chordsInKey: ['Bm', 'G', 'D', 'A'],
      description: '在 6/8 拍三连音律动下驱动的 6415 级数循环，天然带有电影配乐般的开阔摇曳与史诗感。'
    },
    styleTags: ['6/8 复合拍', '电影感配器', '金曲奖 6 项入围核心曲'],
    theoryNote: '林俊杰代表作中少见的 6/8 拍大气抒情范式，通过极低音量铺垫与宽声场鼓组放大史诗对比。'
  },
  {
    trackId: 'dl-02',
    keyLabel: 'D 大调',
    keyRoot: 'D',
    mode: 'major',
    modulationNote: 'D 大调为主，融入细腻过渡和声与弦乐对位烘托平行时空意象',
    bpm: 66,
    tempoFeel: '慢板温暖叙事',
    timeSignature: '4/4',
    vocalRange: {
      low: 'D3',
      high: 'A4',
      lowMidi: 50,
      highMidi: 69,
      note: '以温暖气声低音与清亮混声衔接为主，音域温和而富有呼吸感'
    },
    instrumentation: ['温暖钢琴', '原声木吉他', '抒情弦乐组', '合成器空间音色', '轻缓鼓组'],
    harmonyFormula: {
      id: 'pop-1564',
      name: '1564 流行四和弦（Axis 进行）',
      roman: 'I–V–vi–IV',
      degrees: ['I', 'V', 'vi', 'IV'],
      chordsInKey: ['D', 'A', 'Bm', 'G'],
      description: '清澈稳定的大调通用四和弦，通过细腻的钢琴分解与高音弦乐对位体现层次而不显沉重。'
    },
    styleTags: ['平行时空概念', '气声质感', '钢琴弦乐'],
    theoryNote: '不刻意追求极限高音，而以 66 BPM 舒缓节拍和精致弦乐织体强化温暖叙事张力。'
  },
  {
    trackId: 'hp-01',
    keyLabel: 'F 大调',
    keyRoot: 'F',
    mode: 'major',
    modulationNote: 'F 大调主轴，尾段副歌通过密集和声织体与高音延续将张力推满',
    bpm: 74,
    tempoFeel: '中慢板宏大抒情',
    timeSignature: '4/4',
    vocalRange: {
      low: 'E3',
      high: 'C5',
      lowMidi: 52,
      highMidi: 72,
      note: '后段高音持续冲击 C5，兼具厚度与穿透力，入围第 35 届金曲奖最佳作曲人'
    },
    instrumentation: ['三角钢琴', '大型弦乐编制', '过载电吉他铺陈', '宏大鼓组', '多人和声合唱'],
    harmonyFormula: {
      id: 'pop-4536',
      name: '4536251 华语抒情经典进行',
      roman: 'IV–V–iii–vi–ii–V–I',
      degrees: ['IV', 'V', 'iii', 'vi', 'ii', 'V', 'I'],
      chordsInKey: ['B♭', 'C', 'Am', 'Dm', 'Gm', 'C', 'F'],
      description: '经典华语抒情级数框架在现代宏大摇滚弦乐编配下的成熟演绎，兼具宽广与沉厚张力。'
    },
    styleTags: ['金曲奖作曲入围', '20 周年代表作', 'High C'],
    theoryNote: '出道 20 周年《重拾_快乐》开篇主打，以极富雕塑感的弦乐与合唱和声托举 F 大调高音长乐句。'
  }
];

export const THEORY_BY_TRACK_ID: Record<string, TrackTheoryProfile> = Object.fromEntries(
  TRACK_THEORY_PROFILES.map((item) => [item.trackId, item])
);
