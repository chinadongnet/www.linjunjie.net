import type { HarmonyFormulaId, TrackTheoryProfile } from '../types/archive';

/**
 * 客观乐理元数据样本库（38 首跨时代代表作，完整覆盖全部 15 张录音室专辑与 4 首标志性非专辑单曲，2003—2023）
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
  // =========================================================================
  // 2003 《乐行者》 Music Voyager (ARCHIVE № 01)
  // =========================================================================
  {
    trackId: 'mv-03',
    keyLabel: 'B 大调',
    keyRoot: 'B',
    mode: 'major',
    modulationNote: '全曲稳定于 B 大调，借由主歌低音铺陈与副歌高音攀升构建展翅起飞的纵深感',
    bpm: 69,
    tempoFeel: '慢板流行抒情',
    timeSignature: '4/4',
    vocalRange: {
      low: 'F♯3',
      high: 'B4',
      lowMidi: 54,
      highMidi: 71,
      note: '主歌低回克制，副歌包含频繁真假音过渡并攀升至 B4'
    },
    instrumentation: ['钢琴', '原声吉他', '温暖弦乐组', '抒情鼓组', '电贝斯'],
    harmonyFormula: {
      id: 'pachelbel-canon',
      name: '卡农进行（Pachelbel 通用级数）',
      roman: 'I–V–vi–iii–IV–I–IV–V',
      degrees: ['I', 'V', 'vi', 'iii', 'IV', 'I', 'IV', 'V'],
      chordsInKey: ['B', 'F♯', 'G♯m', 'D♯m', 'E', 'B', 'E', 'F♯'],
      description: '顺阶下行的经典八小节大调级数骨架，赋予出道早期代表作清澈而充满希望的推进力。'
    },
    styleTags: ['出道专辑主打', '钢琴抒情', '真假音转换'],
    theoryNote: '《乐行者》最具代表性的抒情曲之一，在 B 大调明亮音色中确立了林俊杰早期清亮抒情辨识度。'
  },
  {
    trackId: 'mv-05',
    keyLabel: 'C 大调',
    keyRoot: 'C',
    mode: 'major',
    modulationNote: '纯 C 大调无升降号体系，以极简节奏留白和渐进弦乐凸显深情叙事',
    bpm: 61,
    tempoFeel: '极慢板抒情 R&B',
    timeSignature: '4/4',
    vocalRange: {
      low: 'C3',
      high: 'A4',
      lowMidi: 48,
      highMidi: 69,
      note: '跨度均衡自然，以中音区暖声质感与尾音转音控制见长'
    },
    instrumentation: ['电钢琴', '尼龙弦吉他', '舒缓弦乐铺底', '轻缓 R&B 鼓组', '贝斯'],
    harmonyFormula: {
      id: 'pop-1564',
      name: '1564 流行四和弦（Axis 进行）',
      roman: 'I–V–vi–IV',
      degrees: ['I', 'V', 'vi', 'IV'],
      chordsInKey: ['C', 'G', 'Am', 'F'],
      description: '简洁纯粹的通用大调四和弦框架，在 61 BPM 极慢速下留出充裕的人声呼吸与共鸣空间。'
    },
    styleTags: ['极慢板抒情', '出道早期 R&B', '舒适音域'],
    theoryNote: '以 61 BPM 极慢拍配合克制电钢琴与轻柔 R&B 节奏型，展现 2003 年新人时期已趋成熟的编曲克制力。'
  },

  // =========================================================================
  // 2004 《第二天堂》 Haven (ARCHIVE № 02)
  // =========================================================================
  {
    trackId: 'hv-05',
    keyLabel: 'G 大调',
    keyRoot: 'G',
    mode: 'major',
    modulationNote: '全曲明亮 G 大调，辅以轻松切分律动与口哨式明快装饰音色',
    bpm: 90,
    tempoFeel: '中速轻快民谣流行',
    timeSignature: '4/4',
    vocalRange: {
      low: 'D3',
      high: 'A4',
      lowMidi: 50,
      highMidi: 69,
      note: '集中于明朗舒适的中高音区间，副歌融入俏皮 R&B 转音装饰'
    },
    instrumentation: ['原声木吉他', '跳跃钢琴', '轻巧鼓刷与打击乐', '口琴/风琴点缀', '原声贝斯'],
    harmonyFormula: {
      id: 'pop-1564',
      name: '1564 流行四和弦（Axis 进行）',
      roman: 'I–V–vi–IV',
      degrees: ['I', 'V', 'vi', 'IV'],
      chordsInKey: ['G', 'D', 'Em', 'C'],
      description: '轻松温暖的大调四和弦循环，配合 90 BPM 跳跃切分节奏天然契合生活化小品气质。'
    },
    styleTags: ['民谣流行小品', '中速轻快', '生活化叙事'],
    theoryNote: '在《第二天堂》偏宏大的科幻与古风概念之间，以简洁木吉他与明朗 G 大调提供轻松愉悦的听觉调剂。'
  },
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
    trackId: 'hv-12',
    keyLabel: 'A 小调',
    keyRoot: 'A',
    mode: 'minor',
    modulationNote: 'A 小调主轴下借由戏剧化副歌织体与尾段爆发性长音推高悲情张力',
    bpm: 74,
    tempoFeel: '中慢板戏剧 R&B',
    timeSignature: '4/4',
    vocalRange: {
      low: 'E3',
      high: 'B4',
      lowMidi: 52,
      highMidi: 71,
      note: '主歌低缓铺垫，副歌与尾段真假音大跨度交替直达 B4'
    },
    instrumentation: ['钢琴', '失真电吉他', '悲情弦乐组', 'R&B 鼓组', '合成器氛围音色'],
    harmonyFormula: {
      id: 'minor-descending',
      name: '小调自然下行进行',
      roman: 'i–♭VII–♭VI–V',
      degrees: ['i', '♭VII', '♭VI', 'V'],
      chordsInKey: ['Am', 'G', 'F', 'E'],
      description: '经典小调顺阶下行进行，在大属和弦 E 的引导下营造宿命般的深沉戏剧回响。'
    },
    styleTags: ['小调抒情', '戏剧 R&B', '高动态跨度'],
    theoryNote: '在 74 BPM 小调律动中叠加摇滚电吉他与弦乐齐奏，体现林俊杰早期暗色调叙事曲的成熟掌控。'
  },

  // =========================================================================
  // 2005 《编号89757》 No.89757 (ARCHIVE № 03)
  // =========================================================================
  {
    trackId: 'n89-02',
    keyLabel: 'A 小调 / C 大调',
    keyRoot: 'A',
    mode: 'minor',
    modulationNote: 'A 小调舞曲框架中融入异域增二度色彩音阶与电子合成器切分',
    bpm: 106,
    tempoFeel: '中快板异域舞曲 R&B',
    timeSignature: '4/4',
    vocalRange: {
      low: 'E3',
      high: 'A4',
      lowMidi: 52,
      highMidi: 69,
      note: '咬字节奏密集紧凑，穿插说唱式语感与高辨识度 R&B 转音'
    },
    instrumentation: ['合成器主音', '中东风格打击乐采样', '电子舞曲鼓机', '电吉他切音', '合成贝斯'],
    harmonyFormula: {
      id: 'minor-tension',
      name: '小调戏剧张力循环',
      roman: 'i–♭VI–♭III–V',
      degrees: ['i', '♭VI', '♭III', 'V'],
      chordsInKey: ['Am', 'F', 'C', 'E'],
      description: '以小调主和弦与大属和弦 V 构成高张力循环，在 106 BPM 快拍中极具神秘舞曲驱动力。'
    },
    styleTags: ['异域舞曲', '快板 R&B', '神秘科幻概念'],
    theoryNote: '106 BPM 成为样本库最快节奏曲目之一，借由中东色彩音阶装饰与强电子律动塑造强烈听觉画面感。'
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
    trackId: 'n89-13',
    keyLabel: 'C 大调',
    keyRoot: 'C',
    mode: 'major',
    modulationNote: 'C 大调男女对唱编排，声部交错与三度/六度平行和声贯穿副歌',
    bpm: 88,
    tempoFeel: '中速清新男女对唱',
    timeSignature: '4/4',
    vocalRange: {
      low: 'F3',
      high: 'G4',
      lowMidi: 53,
      highMidi: 67,
      note: '男声部处于极舒适中音区间（14 半音跨度），大众对唱友好度极高'
    },
    instrumentation: ['原声木吉他', '清脆电钢琴', '柔和弦乐', '轻盈流行鼓组', '贝斯'],
    harmonyFormula: {
      id: 'pop-4536',
      name: '4536251 华语抒情经典进行',
      roman: 'IV–V–iii–vi–ii–V–I',
      degrees: ['IV', 'V', 'iii', 'vi', 'ii', 'V', 'I'],
      chordsInKey: ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C'],
      description: '清透明朗的 4536251 经典大调功能走向，配合 88 BPM 轻松律动营造夏日微风般的清新质感。'
    },
    styleTags: ['男女对唱', '校园清新流行', '最亲民音域'],
    theoryNote: '男声部分仅横跨约 1.2 个八度，以清亮木吉他与顺滑五度圈和声奠定高传唱夏日对唱范式。'
  },

  // =========================================================================
  // 2006 《曹操》 Cao Cao (ARCHIVE № 04)
  // =========================================================================
  {
    trackId: 'cc-01',
    keyLabel: 'E♭ 大调',
    keyRoot: 'Eb',
    mode: 'major',
    modulationNote: '全曲稳居 E♭ 大调，以细腻 R&B 和声延伸音（七/九和弦色彩）修饰抒情氛围',
    bpm: 64,
    tempoFeel: '慢板 R&B 告白情歌',
    timeSignature: '4/4',
    vocalRange: {
      low: 'E♭3',
      high: 'A4',
      lowMidi: 51,
      highMidi: 69,
      note: '主歌低沉耳语，副歌转音柔和连贯，最高音停留在舒适的 A4 附近'
    },
    instrumentation: ['电钢琴', '清音电吉他', '柔和 R&B 鼓组', '温润弦乐', '电贝斯'],
    harmonyFormula: {
      id: 'pop-1364',
      name: '1364 宽广抒情循环',
      roman: 'I–iii–vi–IV',
      degrees: ['I', 'iii', 'vi', 'IV'],
      chordsInKey: ['E♭', 'Gm', 'Cm', 'A♭'],
      description: '由主和弦平顺滑向三级、六级与四级的柔和循环，极易衬托私密而深情的 R&B 人声线条。'
    },
    styleTags: ['词曲编制作全包办', '慢板 R&B', '浪漫告白'],
    theoryNote: '林俊杰独立包办词曲编制作的温柔开篇曲，以 64 BPM 慢板舒展律动与专辑同名摇滚曲形成鲜明反差。'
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

  // =========================================================================
  // 2007 《西界》 Westside (ARCHIVE № 05)
  // =========================================================================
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
    trackId: 'ws-11',
    keyLabel: 'D♭ 大调（C♯ 大调）',
    keyRoot: 'Db',
    mode: 'major',
    modulationNote: 'D♭ 大调深情推进，桥段通过大幅音高爬升与强弱混切换构成全曲核心张力',
    bpm: 76,
    tempoFeel: '中慢板大气抒情',
    timeSignature: '4/4',
    vocalRange: {
      low: 'D♭3',
      high: 'B♭4',
      lowMidi: 49,
      highMidi: 70,
      note: '音域横跨 21 半音，桥段强混与弱混瞬间切换极度考验声带控制力'
    },
    instrumentation: ['钢琴', '宽阔弦乐编制', '木吉他', '过载电吉他', '真鼓与贝斯'],
    harmonyFormula: {
      id: 'pop-4536',
      name: '4536251 华语抒情经典进行',
      roman: 'IV–V–iii–vi–ii–V–I',
      degrees: ['IV', 'V', 'iii', 'vi', 'ii', 'V', 'I'],
      chordsInKey: ['G♭', 'A♭', 'Fm', 'B♭m', 'E♭m', 'A♭', 'D♭'],
      description: '在温厚柔和的 D♭ 大调五降号色彩下展开 4536251 功能进行，深情且具备饱满层次。'
    },
    styleTags: ['硬核唱功情歌', 'D♭ 大调色彩', '桥段爆发'],
    theoryNote: '兼顾低音厚沉度与高音穿透力，是《西界》专辑“明暗对照”概念中极具情感重量的抒情代表作。'
  },

  // =========================================================================
  // 2008 《JJ陆》 Sixology (ARCHIVE № 06)
  // =========================================================================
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
    trackId: 'sx-07',
    keyLabel: 'C 大调',
    keyRoot: 'C',
    mode: 'major',
    modulationNote: '全曲稳固于 C 大调，借由电子晶莹音色前奏渐入弦乐摇滚副歌',
    bpm: 62,
    tempoFeel: '极慢板电子抒情',
    timeSignature: '4/4',
    vocalRange: {
      low: 'C3',
      high: 'B4',
      lowMidi: 48,
      highMidi: 71,
      note: '跨度接近两个八度（23 半音），主歌沉静而副歌高音连续托起'
    },
    instrumentation: ['合成器音色', '钢琴', '失真电吉他', '弦乐组', '真鼓与电贝斯'],
    harmonyFormula: {
      id: 'pachelbel-canon',
      name: '卡农进行（Pachelbel 通用级数）',
      roman: 'I–V–vi–iii–IV–I–IV–V',
      degrees: ['I', 'V', 'vi', 'iii', 'IV', 'I', 'IV', 'V'],
      chordsInKey: ['C', 'G', 'Am', 'Em', 'F', 'C', 'F', 'G'],
      description: '最纯净直观的 C 大调卡农顺阶低音公式，在 62 BPM 慢速中呈现出开阔澄澈的科技浪漫感。'
    },
    styleTags: ['极慢板抒情', '电子流行融合', '宽跨度'],
    theoryNote: '将数码时代清冷电子音色与温暖 C 大调卡农级数结合，成为 2008 年最具时代记忆点的代表抒情作。'
  },
  {
    trackId: 'sx-10',
    keyLabel: 'F♯ 小调 / A 大调',
    keyRoot: 'F#',
    mode: 'minor',
    modulationNote: '以 F♯ 小调忧郁主色起步，副歌自然融入关系大调 A 大调情感释放',
    bpm: 60,
    tempoFeel: '极慢板苦情抒情',
    timeSignature: '4/4',
    vocalRange: {
      low: 'F♯3',
      high: 'A4',
      lowMidi: 54,
      highMidi: 69,
      note: '副歌大面积密集停留于 F♯4–A4 换声区边缘，爆发情绪张力极强'
    },
    instrumentation: ['钢琴', '失真电吉他', '悲伤弦乐组', '慢板重鼓', '电贝斯'],
    harmonyFormula: {
      id: 'minor-descending',
      name: '小调自然下行进行',
      roman: 'i–♭VII–♭VI–V',
      degrees: ['i', '♭VII', '♭VI', 'V'],
      chordsInKey: ['F♯m', 'E', 'D', 'C♯'],
      description: '60 BPM 极慢速小调下行骨架，每小节停顿沉重，赋予苦情摇滚抒情强烈的痛感与宣泄力。'
    },
    styleTags: ['极慢板 60 BPM', '小调抒情', '换声区张力'],
    theoryNote: '样本库速度最慢（60 BPM）的代表曲之一，不依赖超高音而以密集换声区咬字制造极高情感浓度。'
  },

  // =========================================================================
  // 2009 《100天》 Hundred Days (ARCHIVE № 07)
  // =========================================================================
  {
    trackId: 'hd-02',
    keyLabel: 'C 大调',
    keyRoot: 'C',
    mode: 'major',
    modulationNote: '全曲稳定于 C 大调，借由乐队化真器演奏与中速鼓点逐步累积磅礴气势',
    bpm: 96,
    tempoFeel: '中速乐队化抒情摇滚',
    timeSignature: '4/4',
    vocalRange: {
      low: 'E3',
      high: 'C5',
      lowMidi: 52,
      highMidi: 72,
      note: '主歌沉稳厚实，副歌与尾段强混爆发直抵 High C（C5）'
    },
    instrumentation: ['原声钢琴', '清音与过载电吉他', '大型真鼓组', '管弦乐弦乐', '电贝斯'],
    harmonyFormula: {
      id: 'pop-6415',
      name: '6415 抒情张力四和弦',
      roman: 'vi–IV–I–V',
      degrees: ['vi', 'IV', 'I', 'V'],
      chordsInKey: ['Am', 'F', 'C', 'G'],
      description: '在 96 BPM 中速律动下展开的 6415 级数循环，由低谷沉思稳步推向破晓般的厚重释放。'
    },
    styleTags: ['真乐器乐队编制', 'High C 爆发', '金曲奖入围专辑核心'],
    theoryNote: '记录声带休养后浴火重生的同名主打，96 BPM 扎实鼓点配真实乐器群奏，音色粗粝而充满生命力。'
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

  // =========================================================================
  // 2010 《她说 概念自选辑》 She Says (ARCHIVE № 08)
  // =========================================================================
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
    trackId: 'ss-02',
    keyLabel: 'D♭ 大调（C♯ 大调）',
    keyRoot: 'Db',
    mode: 'major',
    modulationNote: '自选翻唱版重新调整为适配男声的 D♭ 大调并强化原声吉他与弦乐推进',
    bpm: 94,
    tempoFeel: '中速温暖抒情',
    timeSignature: '4/4',
    vocalRange: {
      low: 'D♭3',
      high: 'B♭4',
      lowMidi: 49,
      highMidi: 70,
      note: '副歌高音落于 A♭4–B♭4 区间，兼具明亮穿透与释怀感'
    },
    instrumentation: ['原声木吉他', '流行钢琴', '温暖弦乐', '轻快流行鼓组', '电贝斯'],
    harmonyFormula: {
      id: 'pop-4536',
      name: '4536251 华语抒情经典进行',
      roman: 'IV–V–iii–vi–ii–V–I',
      degrees: ['IV', 'V', 'iii', 'vi', 'ii', 'V', 'I'],
      chordsInKey: ['G♭', 'A♭', 'Fm', 'B♭m', 'E♭m', 'A♭', 'D♭'],
      description: '在 94 BPM 轻盈中速下演绎 4536251 级数，将原曲伤感转化为明朗温暖的释怀律动。'
    },
    styleTags: ['自写翻唱重编', '中速温暖抒情', 'D♭ 大调'],
    theoryNote: '由原写给徐若瑄的女声版重构为男声中速抒情编配，直观展现同一旋律框架下的调性与配器迁移。'
  },
  {
    trackId: 'ss-11',
    keyLabel: 'G 大调',
    keyRoot: 'G',
    mode: 'major',
    modulationNote: '男声自选版定调 G 大调，采用极简钢琴与人声对话式渐强编配',
    bpm: 61,
    tempoFeel: '极慢板钢琴抒情',
    timeSignature: '4/4',
    vocalRange: {
      low: 'D3',
      high: 'B4',
      lowMidi: 50,
      highMidi: 71,
      note: '主歌低沉克制，副歌后半段高音长音推至 B4，强弱反差极大'
    },
    instrumentation: ['独奏三角钢琴', '大提琴低音衬托', '抒情弦乐团', '极简打击乐'],
    harmonyFormula: {
      id: 'pop-4536',
      name: '4536251 华语抒情经典进行',
      roman: 'IV–V–iii–vi–ii–V–I',
      degrees: ['IV', 'V', 'iii', 'vi', 'ii', 'V', 'I'],
      chordsInKey: ['C', 'D', 'Bm', 'Em', 'Am', 'D', 'G'],
      description: '华语抒情曲最经典的五度圈功能级数，在 61 BPM 极慢速钢琴织体中将怀旧感放大到极致。'
    },
    styleTags: ['自写翻唱经典', '极慢板 61 BPM', '钢琴弦乐'],
    theoryNote: '林俊杰早年为张惠妹创作的经典作品自演绎版，极简钢琴留白凸显气息线条与情感递增。'
  },

  // =========================================================================
  // 2011 《学不会》 Lost N Found (ARCHIVE № 09)
  // =========================================================================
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

  // =========================================================================
  // 2013 《因你而在》 Stories Untold (ARCHIVE № 10)
  // =========================================================================
  {
    trackId: 'su-03',
    keyLabel: 'A 小调 / C 大调摇滚',
    keyRoot: 'A',
    mode: 'minor',
    modulationNote: '以 A 小调硬朗乐队框架驱动，穿插双主唱声部交替与重失真副歌段落',
    bpm: 82,
    tempoFeel: '中速摇滚（双倍律动约 164）',
    timeSignature: '4/4',
    vocalRange: {
      low: 'E3',
      high: 'B4',
      lowMidi: 52,
      highMidi: 71,
      note: '融合激昂喊唱与穿透性摇滚高音，副歌强混爆发力十足'
    },
    instrumentation: ['双轨失真电吉他', '硬核摇滚鼓组', '电贝斯', '合成器铺底', '双主唱声部'],
    harmonyFormula: {
      id: 'minor-descending',
      name: '小调摇滚下行四和弦',
      roman: 'i–♭VII–♭VI–V',
      degrees: ['i', '♭VII', '♭VI', 'V'],
      chordsInKey: ['Am', 'G', 'F', 'E'],
      description: '摇滚现场极具冲击力的小调下行强力和弦循环，配合双吉他扫弦形成暗夜骑士般的压迫推进感。'
    },
    styleTags: ['跨界摇滚合唱', '乐队化强力和弦', '十周年主打'],
    theoryNote: '与五月天阿信跨刀合作的摇滚力作，通过双人声色对比与紧密强力和弦展现硬朗摇滚格局。'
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

  // =========================================================================
  // 2014 《新地球》 Genesis (ARCHIVE № 11)
  // =========================================================================
  {
    trackId: 'gn-06',
    keyLabel: 'G 大调',
    keyRoot: 'G',
    mode: 'major',
    modulationNote: 'G 大调男女对唱编排，中后段男女声部高音交织重叠强化戏剧层次',
    bpm: 88,
    tempoFeel: '中速深情对唱',
    timeSignature: '4/4',
    vocalRange: {
      low: 'D3',
      high: 'B4',
      lowMidi: 50,
      highMidi: 71,
      note: '男声从温厚中低音爬升至 B4，与女声高音和声交错对答'
    },
    instrumentation: ['钢琴', '抒情木吉他', '宽广弦乐组', '流行鼓组', '电贝斯'],
    harmonyFormula: {
      id: 'pop-1564',
      name: '1564 流行四和弦（Axis 进行）',
      roman: 'I–V–vi–IV',
      degrees: ['I', 'V', 'vi', 'IV'],
      chordsInKey: ['G', 'D', 'Em', 'C'],
      description: '开阔明亮的大调四和弦框架，为两位高爆发力歌手的对位和声留下清晰稳固的和声支点。'
    },
    styleTags: ['实力男女对唱', '对位和声', 'G 大调'],
    theoryNote: '与邓紫棋强强联合的深情对唱，后段双声部交叠编排充分利用 88 BPM 稳健拍点放大戏剧冲突。'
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

  // =========================================================================
  // 2015 《和自己对话》 From M.E. To Myself (ARCHIVE № 12)
  // =========================================================================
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
    trackId: 'me-04',
    keyLabel: 'C 大调 / 五声抒情',
    keyRoot: 'C',
    mode: 'pentatonic-fusion',
    modulationNote: '纯 C 大调搭配东方五声转音语汇，零转调而以弦乐空间感营造水墨留白',
    bpm: 68,
    tempoFeel: '慢板新中式抒情 R&B',
    timeSignature: '4/4',
    vocalRange: {
      low: 'C3',
      high: 'A4',
      lowMidi: 48,
      highMidi: 69,
      note: '整体处于温润亲民音区，核心韵味在于柔和气声与微幅五声转音'
    },
    instrumentation: ['假人头双耳录音', '原声木吉他', '流行钢琴', '细腻弦乐组', '轻柔打击乐'],
    harmonyFormula: {
      id: 'pop-4536',
      name: '4536251 华语抒情经典进行',
      roman: 'IV–V–iii–vi–ii–V–I',
      degrees: ['IV', 'V', 'iii', 'vi', 'ii', 'V', 'I'],
      chordsInKey: ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C'],
      description: '温润舒缓的 C 大调 4536251 功能走向，衬托细腻东方语汇与立体声亲密听感。'
    },
    styleTags: ['双耳立体声录音', '温润五声抒情', '舒适音域'],
    theoryNote: '《和自己对话》中最具亲近感的抒情小品之一，以假人头录音呈现仿佛近耳弹唱的温暖空间定位。'
  },

  // =========================================================================
  // 2017 《伟大的渺小》 Message in a Bottle (ARCHIVE № 13)
  // =========================================================================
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
    trackId: 'mb-07',
    keyLabel: 'C 大调 → D♭ 大调',
    keyRoot: 'C',
    mode: 'major',
    modulationNote: '后半段经过升半音转调（C 大调 → D♭ 大调），结合高密度咬字推向情绪极限',
    bpm: 68,
    tempoFeel: '慢板深沉史诗抒情',
    timeSignature: '4/4',
    vocalRange: {
      low: 'C3',
      high: 'C5',
      lowMidi: 48,
      highMidi: 72,
      note: '跨越整整两个八度（24 半音），后段密集闭口音强混冲击 B4–C5，公认超高难度曲目'
    },
    instrumentation: ['厚重三角钢琴', '交响弦乐团', '大提琴低音线', '电影感打击乐', '失真吉他'],
    harmonyFormula: {
      id: 'pop-6415',
      name: '6415 抒情张力四和弦',
      roman: 'vi–IV–I–V',
      degrees: ['vi', 'IV', 'I', 'V'],
      chordsInKey: ['Am', 'F', 'C', 'G'],
      description: '从六级暗色小和弦起势的 6415 级数骨架，配合后段升半音转调呈现出昼夜拉扯的厚重张力。'
    },
    styleTags: ['两八度大跨度', '升半音转调', 'High C 极限唱功'],
    theoryNote: 'C3 至 C5 整整两个八度的宽幅跨越配后段升半音转调，是《伟大的渺小》专辑最具声乐挑战性的代表作。'
  },

  // =========================================================================
  // 2019–2021 非专辑代表单曲 Standalone Singles
  // =========================================================================
  {
    trackId: 'sg-30',
    keyLabel: 'C 大调',
    keyRoot: 'C',
    mode: 'major',
    modulationNote: '全曲稳居 C 大调，以 100 BPM 稳步律动搭配吉他与钢琴逐步展开情绪',
    bpm: 100,
    tempoFeel: '中快板影视抒情摇滚',
    timeSignature: '4/4',
    vocalRange: {
      low: 'C3',
      high: 'B4',
      lowMidi: 48,
      highMidi: 71,
      note: '跨度 23 半音，主歌克制低回，副歌以扎实胸混声直推高音区'
    },
    instrumentation: ['钢琴', '原声与电吉他', '电影感弦乐', '扎实摇滚鼓组', '电贝斯'],
    harmonyFormula: {
      id: 'pop-1364',
      name: '1364 宽广抒情循环',
      roman: 'I–iii–vi–IV',
      degrees: ['I', 'iii', 'vi', 'IV'],
      chordsInKey: ['C', 'Em', 'Am', 'F'],
      description: '由主和弦与三级小和弦平缓切入的 1364 进行，在 100 BPM 中快板中营造克制又倔强的叙事张力。'
    },
    styleTags: ['电影《少年的你》主题曲', '中快板抒情', '非专辑单曲'],
    theoryNote: '电影《少年的你》主题曲，在 100 BPM 稳健节奏下用极富厚度的胸混声传递少年隐忍与守护感。'
  },
  {
    trackId: 'sg-32',
    keyLabel: 'E 大调',
    keyRoot: 'E',
    mode: 'major',
    modulationNote: 'E 大调明亮通透，以连贯的八度爬升与细腻混声贯穿全曲',
    bpm: 82,
    tempoFeel: '中慢板治愈流行',
    timeSignature: '4/4',
    vocalRange: {
      low: 'E3',
      high: 'B4',
      lowMidi: 52,
      highMidi: 71,
      note: '引子自低音 E3 起笔，副歌大面积在换声区内平滑切换至 B4'
    },
    instrumentation: ['清澈钢琴', '空间感合成器音垫', '温暖弦乐组', '现代流行鼓组', '贝斯'],
    harmonyFormula: {
      id: 'pop-4536',
      name: '4536251 华语抒情经典进行',
      roman: 'IV–V–iii–vi–ii–V–I',
      degrees: ['IV', 'V', 'iii', 'vi', 'ii', 'V', 'I'],
      chordsInKey: ['A', 'B', 'G♯m', 'C♯m', 'F♯m', 'B', 'E'],
      description: '在光感十足的 E 大调四升号色彩中运行 4536251 级数，兼具开阔空间感与温柔治愈力。'
    },
    styleTags: ['星耀樟宜主题曲', 'E 大调光感', '换声区教科书'],
    theoryNote: '新加坡星耀樟宜主题曲，以 82 BPM 流畅节奏与晶莹空间混响塑造时间流转与重逢意象。'
  },
  {
    trackId: 'sg-34',
    keyLabel: 'A♭ 大调 → B♭ 大调',
    keyRoot: 'Ab',
    mode: 'pentatonic-fusion',
    modulationNote: '后段采用经典升全音转调（A♭ 大调 → B♭ 大调），将东方浪漫叙事推至高潮',
    bpm: 68,
    tempoFeel: '慢板中国风抒情',
    timeSignature: '4/4',
    vocalRange: {
      low: 'E♭3',
      high: 'C5',
      lowMidi: 51,
      highMidi: 72,
      note: '主歌温润低回，升全音转调后强混高音直抵 C5，转音细节丰富'
    },
    instrumentation: ['钢琴', '古筝 / 民族弹拨', '二胡与弦乐团', '流行鼓组', '原声吉他'],
    harmonyFormula: {
      id: 'pop-4536',
      name: '4536251 华语抒情经典进行',
      roman: 'IV–V–iii–vi–ii–V–I',
      degrees: ['IV', 'V', 'iii', 'vi', 'ii', 'V', 'I'],
      chordsInKey: ['D♭', 'E♭', 'Cm', 'Fm', 'B♭m', 'E♭', 'A♭'],
      description: '结合五声婉转语汇与 4536251 抒情级数，并在后段升全音移调，凸显中国风大歌的圆满张力。'
    },
    styleTags: ['中国风代表单曲', '升全音转调', 'High C'],
    theoryNote: '方文山作词的中国风人气单曲，A♭ 大调转 B♭ 大调的升全音设计令整曲具备极强的仪式感与画面张力。'
  },

  // =========================================================================
  // 2020 《幸存者 • 如你》 Drifter • Like You Do (ARCHIVE № 14)
  // =========================================================================
  {
    trackId: 'dl-02',
    keyLabel: 'D 大调',
    keyRoot: 'D',
    mode: 'major',
    modulationNote: '以细腻和声离调与弦乐对位烘托平行时空意象',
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

  // =========================================================================
  // 2021 非专辑代表单曲 Standalone Single
  // =========================================================================
  {
    trackId: 'sg-42',
    keyLabel: 'C 大调',
    keyRoot: 'C',
    mode: 'major',
    modulationNote: 'C 大调温暖展开，中后段融入大合唱和声层叠增强凝聚力',
    bpm: 72,
    tempoFeel: '慢板温暖励志抒情',
    timeSignature: '4/4',
    vocalRange: {
      low: 'C3',
      high: 'B4',
      lowMidi: 48,
      highMidi: 71,
      note: '低音贴耳温柔，副歌伴随宽阔和声群推进至 B4，兼具疗愈感与爆发力'
    },
    instrumentation: ['温暖钢琴', '清音吉他', '宏大弦乐编排', '多人合唱和声', '流行鼓组'],
    harmonyFormula: {
      id: 'pop-1564',
      name: '1564 流行四和弦（Axis 进行）',
      roman: 'I–V–vi–IV',
      degrees: ['I', 'V', 'vi', 'IV'],
      chordsInKey: ['C', 'G', 'Am', 'F'],
      description: '在 72 BPM 温暖速度中铺陈纯净 C 大调四和弦，后段叠加多人合唱极具体育场大合唱凝聚力。'
    },
    styleTags: ['圣所 FINALE 主题曲', '温暖励志', '非专辑单曲'],
    theoryNote: '《圣所 FINALE》终点站线上演唱会主题曲，以质朴 C 大调四和弦与合唱织体汇聚温暖光芒感。'
  },

  // =========================================================================
  // 2023 《重拾_快乐》 Happily, Painfully After (ARCHIVE № 15)
  // =========================================================================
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
  },
  {
    trackId: 'hp-12',
    keyLabel: 'G 大调',
    keyRoot: 'G',
    mode: 'major',
    modulationNote: '明朗 G 大调融合流行电子律动与体育场合唱织体，烘托 20 周年庆典氛围',
    bpm: 74,
    tempoFeel: '中慢板励志流行（电子律动双倍感约 148）',
    timeSignature: '4/4',
    vocalRange: {
      low: 'D3',
      high: 'B4',
      lowMidi: 50,
      highMidi: 71,
      note: '主歌轻快叙事，副歌明亮开阔并攀升至 B4，兼具舞台煽动力'
    },
    instrumentation: ['现代合成器音色', '清亮电吉他', '钢琴', '律动鼓组', '体育场人群和声'],
    harmonyFormula: {
      id: 'pop-1564',
      name: '1564 流行四和弦（Axis 进行）',
      roman: 'I–V–vi–IV',
      degrees: ['I', 'V', 'vi', 'IV'],
      chordsInKey: ['G', 'D', 'Em', 'C'],
      description: '极具庆典感与大合唱传唱度的 G 大调四和弦框架，契合 JJ20 世界巡演万人共振场景。'
    },
    styleTags: ['JJ20 巡演主题曲', '20 周年纪念', '电子流行'],
    theoryNote: '出道 20 周年 JJ20 巡演主题曲，将现代合成器质感与明朗 G 大调四和弦结合，凸显成长与欢庆气息。'
  }
];

export const THEORY_BY_TRACK_ID: Record<string, TrackTheoryProfile> = Object.fromEntries(
  TRACK_THEORY_PROFILES.map((item) => [item.trackId, item])
);
