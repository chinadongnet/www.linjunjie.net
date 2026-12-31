export type EraId = 'pre-debut' | 'ocean-butterflies' | 'warner' | 'independent';

export type TrackTag =
  | 'lead'
  | 'duet'
  | 'instrumental'
  | 'english'
  | 'bonus'
  | 'ost'
  | 'self-cover'
  | 'gma-nominated'
  | 'gma-won';

export interface AlbumTrack {
  id: string;
  no: number;
  disc?: number;
  title: string;
  englishTitle?: string;
  featuring?: string;
  originalArtist?: string;
  note?: string;
  jjRoles?: string[];
  tags: TrackTag[];
}

export interface StudioAlbum {
  id: string;
  catalogNo: string;
  order: number;
  title: string;
  englishTitle: string;
  releaseDate: string;
  year: number;
  label: string;
  era: EraId;
  language: string;
  editionNote?: string;
  conceptSummary: string;
  gmaHighlights?: string[];
  accentHue: string;
  tracks: AlbumTrack[];
}

export interface StandaloneSingle {
  id: string;
  title: string;
  releaseDate: string;
  year: number;
  era: EraId;
  kind: 'lead' | 'collab' | 'featured';
  featuring?: string;
  albumNote: string;
}

export interface DreamVoiceSong {
  id: string;
  title: string;
  releaseDate: string;
  year: number;
  originalArtist: string;
  program: string;
}

export interface OtherRelease {
  id: string;
  title: string;
  releaseDate: string;
  year: number;
  type: 'boxset' | 'live' | 'compilation' | 'video' | 'ep' | 'single-album';
  label: string;
  format?: string;
  summary: string;
}

export interface PublishedBook {
  id: string;
  title: string;
  publishDate: string;
  year: number;
  author: string;
  region: string;
  publisher: string;
  isbn: string;
}

export interface ScreenWork {
  id: string;
  category: string;
  year: number;
  dateLabel: string;
  title: string;
  detail: string;
}

export interface SongwritingCredit {
  id: string;
  year: number;
  title: string;
  artist: string;
  album: string;
  roles: ('作词' | '作曲' | '编曲' | '制作')[];
  isCoPerform?: boolean;
  selfCoveredInSheSays?: boolean;
  note?: string;
}

export interface TourStop {
  showNo: string;
  date: string;
  region: string;
  city: string;
  venue: string;
  guest?: string;
  phase?: string;
}

export interface ConcertTour {
  id: string;
  order: number;
  title: string;
  englishTitle: string;
  dateRange: string;
  startYear: number;
  endYear: number;
  totalShows: number;
  citiesCount: number;
  attendanceNote?: string;
  summary: string;
  highlights: string[];
  stops: TourStop[];
}

export interface OtherConcert {
  id: string;
  category: '单独演唱会' | '线上演唱会' | '合作演唱会' | '音乐节';
  name: string;
  date: string;
  year: number;
  region: string;
  city: string;
  venue: string;
  note?: string;
}

export interface GuestAppearance {
  id: string;
  date: string;
  year: number;
  artist: string;
  concert: string;
  location: string;
  songs: string;
}

export interface TourRecord {
  id: string;
  tour: string;
  time: string;
  record: string;
}

export interface AwardRecord {
  id: string;
  year: number;
  ceremony: string;
  edition?: string;
  category: string;
  work: string;
  outcome: 'won' | 'nominated';
  group: 'gma' | 'major' | 'other' | 'honor';
  note?: string;
}

export interface TimelineEvent {
  id: string;
  year: number;
  dateLabel: string;
  era: EraId;
  category: 'music' | 'tour' | 'award' | 'milestone';
  title: string;
  summary: string;
  relatedAlbumId?: string;
  relatedTourId?: string;
}

export interface NewsBrief {
  id: string;
  date: string;
  year: number;
  tag: '音乐发行' | '巡演舞台' | '奖项荣誉' | '出版纪实';
  headline: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
}

export interface OfficialPlatform {
  id: string;
  name: string;
  category: 'streaming' | 'video' | 'reference';
  description: string;
  url: string;
  badge: string;
}

export type TheoryMode = 'major' | 'minor' | 'pentatonic-fusion';

export type HarmonyFormulaId =
  | 'pachelbel-canon'
  | 'pop-4536'
  | 'pop-1564'
  | 'pop-6415'
  | 'pop-1364'
  | 'minor-descending'
  | 'minor-tension';

export interface TrackTheoryProfile {
  trackId: string;
  keyLabel: string;
  keyRoot: 'C' | 'Db' | 'D' | 'Eb' | 'E' | 'F' | 'F#' | 'G' | 'Ab' | 'A' | 'Bb' | 'B';
  mode: TheoryMode;
  modulationNote: string;
  bpm: number;
  tempoFeel: string;
  timeSignature: '4/4' | '6/8';
  vocalRange: {
    low: string;
    high: string;
    lowMidi: number;
    highMidi: number;
    note: string;
  };
  instrumentation: string[];
  harmonyFormula: {
    id: HarmonyFormulaId;
    name: string;
    roman: string;
    degrees: string[];
    chordsInKey: string[];
    description: string;
  };
  styleTags: string[];
  theoryNote: string;
}

export type RouteId =
  | 'overview'
  | 'discography'
  | 'tracks'
  | 'theory'
  | 'songwriting'
  | 'tours'
  | 'awards'
  | 'timeline'
  | 'briefs'
  | 'library'
  | 'compliance';

export type ThemeMode = 'paper' | 'night' | 'minimal';
export type FontScale = 'sm' | 'md' | 'lg';
export type ScriptMode = 'hans' | 'hant';
