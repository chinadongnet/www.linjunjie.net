import { AWARD_RECORDS } from '../data/awards';
import { NEWS_BRIEFS } from '../data/briefs';
import { STUDIO_ALBUMS } from '../data/discography';
import {
  DREAM_VOICE_SONGS,
  OTHER_RELEASES,
  PUBLISHED_BOOKS,
  SCREEN_WORKS,
  STANDALONE_SINGLES
} from '../data/singles';
import { SONGWRITING_CREDITS } from '../data/songwriting';
import { TIMELINE_EVENTS } from '../data/timeline';
import { CONCERT_TOURS, GUEST_APPEARANCES, OTHER_CONCERTS } from '../data/tours';
import type { RouteId } from '../types/archive';
import { buildPinyinInitials } from './pinyinInitials';
import { normalizeForSearch } from './textNormalize';

export interface SearchHit {
  id: string;
  group: '专辑与发行' | '曲目与单曲' | '为他人创作' | '巡演与舞台' | '奖项荣誉' | '大事记' | '简讯与书目影视';
  title: string;
  subtitle: string;
  year?: number;
  route: RouteId;
  targetId?: string;
  seedQuery?: string;
}

interface IndexedEntry extends SearchHit {
  haystack: string;
  titleNorm: string;
  pinyinTitle: string;
  pinyinAll: string;
}

let cachedIndex: IndexedEntry[] | null = null;

function buildIndex(): IndexedEntry[] {
  if (cachedIndex) return cachedIndex;
  const entries: (SearchHit & { haystack: string })[] = [];

  for (const album of STUDIO_ALBUMS) {
    entries.push({
      id: `album:${album.id}`,
      group: '专辑与发行',
      title: `《${album.title}》（${album.englishTitle}）`,
      subtitle: `${album.releaseDate} · ${album.label} · ${album.tracks.length} 首曲目`,
      year: album.year,
      route: 'discography',
      targetId: album.id,
      haystack: normalizeForSearch(
        `${album.title} ${album.englishTitle} ${album.releaseDate} ${album.label} ${album.conceptSummary} ${(album.gmaHighlights ?? []).join(' ')}`
      )
    });

    for (const track of album.tracks) {
      entries.push({
        id: `track:${track.id}`,
        group: '曲目与单曲',
        title: track.title,
        subtitle: `收录于《${album.title}》（${album.year}）${track.featuring ? ` · feat. ${track.featuring}` : ''}${track.englishTitle ? ` · ${track.englishTitle}` : ''}`,
        year: album.year,
        route: 'tracks',
        targetId: track.id,
        seedQuery: track.title,
        haystack: normalizeForSearch(
          `${track.title} ${track.englishTitle ?? ''} ${album.title} ${track.featuring ?? ''} ${track.originalArtist ?? ''} ${track.note ?? ''} ${album.year}`
        )
      });
    }
  }

  for (const single of STANDALONE_SINGLES) {
    entries.push({
      id: `single:${single.id}`,
      group: '曲目与单曲',
      title: single.title,
      subtitle: `官方单曲 · ${single.releaseDate}${single.featuring ? ` · 合作：${single.featuring}` : ''} · ${single.albumNote}`,
      year: single.year,
      route: 'tracks',
      targetId: single.id,
      seedQuery: single.title,
      haystack: normalizeForSearch(
        `${single.title} ${single.releaseDate} ${single.featuring ?? ''} ${single.albumNote} ${single.year}`
      )
    });
  }

  for (const dv of DREAM_VOICE_SONGS) {
    entries.push({
      id: `dv:${dv.id}`,
      group: '曲目与单曲',
      title: `${dv.title}（《梦想的声音》改编）`,
      subtitle: `${dv.releaseDate} · 原唱：${dv.originalArtist} · ${dv.program}`,
      year: dv.year,
      route: 'tracks',
      targetId: dv.id,
      seedQuery: dv.title,
      haystack: normalizeForSearch(
        `${dv.title} ${dv.originalArtist} ${dv.program} 梦想的声音 ${dv.year}`
      )
    });
  }

  for (const rel of OTHER_RELEASES) {
    entries.push({
      id: `other:${rel.id}`,
      group: '专辑与发行',
      title: rel.title,
      subtitle: `${rel.releaseDate} · ${rel.label}`,
      year: rel.year,
      route: 'discography',
      targetId: rel.id,
      haystack: normalizeForSearch(`${rel.title} ${rel.summary} ${rel.label} ${rel.year}`)
    });
  }

  for (const sw of SONGWRITING_CREDITS) {
    entries.push({
      id: `sw:${sw.id}`,
      group: '为他人创作',
      title: `《${sw.title}》 — ${sw.artist}`,
      subtitle: `${sw.year} · 《${sw.album}》 · ${sw.roles.join(' / ')}`,
      year: sw.year,
      route: 'songwriting',
      targetId: sw.id,
      seedQuery: sw.title,
      haystack: normalizeForSearch(
        `${sw.title} ${sw.artist} ${sw.album} ${sw.roles.join(' ')} ${sw.note ?? ''} ${sw.year}`
      )
    });
  }

  for (const tour of CONCERT_TOURS) {
    entries.push({
      id: `tour:${tour.id}`,
      group: '巡演与舞台',
      title: tour.title,
      subtitle: `${tour.dateRange} · 共 ${tour.totalShows} 场`,
      year: tour.startYear,
      route: 'tours',
      targetId: tour.id,
      haystack: normalizeForSearch(
        `${tour.title} ${tour.englishTitle} ${tour.dateRange} ${tour.summary} ${tour.highlights.join(' ')}`
      )
    });
    for (const stop of tour.stops) {
      entries.push({
        id: `stop:${tour.id}:${stop.showNo}:${stop.date}`,
        group: '巡演与舞台',
        title: `${stop.date} ${stop.city} · ${stop.venue}`,
        subtitle: `${tour.title} 第 ${stop.showNo} 场${stop.guest ? ` · 嘉宾：${stop.guest}` : ''}`,
        year: Number(stop.date.slice(0, 4)) || tour.startYear,
        route: 'tours',
        targetId: tour.id,
        seedQuery: stop.date,
        haystack: normalizeForSearch(
          `${tour.title} ${stop.date} ${stop.region} ${stop.city} ${stop.venue} ${stop.guest ?? ''}`
        )
      });
    }
  }

  for (const oc of OTHER_CONCERTS) {
    entries.push({
      id: `oc:${oc.id}`,
      group: '巡演与舞台',
      title: `${oc.name}（${oc.category}）`,
      subtitle: `${oc.date} · ${oc.city} · ${oc.venue}`,
      year: oc.year,
      route: 'tours',
      targetId: oc.id,
      seedQuery: oc.name,
      haystack: normalizeForSearch(`${oc.name} ${oc.category} ${oc.date} ${oc.region} ${oc.city} ${oc.venue} ${oc.note ?? ''}`)
    });
  }

  for (const ga of GUEST_APPEARANCES) {
    entries.push({
      id: `ga:${ga.id}`,
      group: '巡演与舞台',
      title: `嘉宾出演：${ga.artist}《${ga.concert}》`,
      subtitle: `${ga.date} · ${ga.location} · 曲目：${ga.songs}`,
      year: ga.year,
      route: 'tours',
      targetId: ga.id,
      seedQuery: ga.artist,
      haystack: normalizeForSearch(`${ga.artist} ${ga.concert} ${ga.location} ${ga.songs} ${ga.date} 嘉宾`)
    });
  }

  for (const award of AWARD_RECORDS) {
    entries.push({
      id: `award:${award.id}`,
      group: '奖项荣誉',
      title: `${award.ceremony} · ${award.category}`,
      subtitle: `${award.year} · ${award.work}（${award.outcome === 'won' ? '获奖' : '入围'}）`,
      year: award.year,
      route: 'awards',
      targetId: award.id,
      seedQuery: `${award.ceremony} ${award.year}`,
      haystack: normalizeForSearch(
        `${award.ceremony} ${award.edition ?? ''} ${award.category} ${award.work} ${award.note ?? ''} ${award.year}`
      )
    });
  }

  for (const ev of TIMELINE_EVENTS) {
    entries.push({
      id: `tl:${ev.id}`,
      group: '大事记',
      title: `${ev.dateLabel} · ${ev.title}`,
      subtitle: ev.summary,
      year: ev.year,
      route: 'timeline',
      targetId: ev.id,
      haystack: normalizeForSearch(`${ev.dateLabel} ${ev.title} ${ev.summary} ${ev.year}`)
    });
  }

  for (const brief of NEWS_BRIEFS) {
    entries.push({
      id: `brief:${brief.id}`,
      group: '简讯与书目影视',
      title: brief.headline,
      subtitle: `${brief.date} · ${brief.sourceName}`,
      year: brief.year,
      route: 'briefs',
      targetId: brief.id,
      haystack: normalizeForSearch(`${brief.headline} ${brief.summary} ${brief.sourceName} ${brief.tag} ${brief.date}`)
    });
  }

  for (const bk of PUBLISHED_BOOKS) {
    entries.push({
      id: `bk:${bk.id}`,
      group: '简讯与书目影视',
      title: `《${bk.title}》（${bk.year} · ${bk.region}）`,
      subtitle: `书籍 · ${bk.publisher} · ${bk.isbn}`,
      year: bk.year,
      route: 'discography',
      targetId: bk.id,
      haystack: normalizeForSearch(`${bk.title} ${bk.author} ${bk.publisher} ${bk.isbn} ${bk.region} ${bk.year} 书籍`)
    });
  }

  for (const sc of SCREEN_WORKS) {
    entries.push({
      id: `sc:${sc.id}`,
      group: '简讯与书目影视',
      title: `《${sc.title}》（${sc.category}）`,
      subtitle: `${sc.dateLabel} · ${sc.detail}`,
      year: sc.year,
      route: 'discography',
      targetId: sc.id,
      haystack: normalizeForSearch(`${sc.title} ${sc.category} ${sc.detail} ${sc.dateLabel}`)
    });
  }

  const finalized = entries.map((e) => {
    const titleNorm = normalizeForSearch(e.title);
    const pinyinTitle = buildPinyinInitials(e.title);
    const pinyinAll = `${pinyinTitle} ${buildPinyinInitials(e.subtitle)}`;
    return { ...e, titleNorm, pinyinTitle, pinyinAll };
  });

  cachedIndex = finalized;
  return finalized;
}

export function searchArchive(rawQuery: string, limit = 45): SearchHit[] {
  const q = normalizeForSearch(rawQuery);
  if (!q) return [];
  const terms = q.split(' ').filter(Boolean);
  const index = buildIndex();

  const scored: { entry: IndexedEntry; score: number }[] = [];
  for (const entry of index) {
    let totalScore = 0;
    let allMatched = true;
    for (const term of terms) {
      const isAsciiPinyin = /^[a-z]{2,}$/.test(term);
      if (entry.titleNorm === term) {
        totalScore += 120;
      } else if (entry.titleNorm.includes(term)) {
        totalScore += 65;
      } else if (isAsciiPinyin && entry.pinyinTitle.split(' ').some((w) => w === term || w.startsWith(term))) {
        totalScore += 55;
      } else if (entry.haystack.includes(term)) {
        totalScore += 25;
      } else if (isAsciiPinyin && entry.pinyinAll.includes(term)) {
        totalScore += 15;
      } else {
        allMatched = false;
        break;
      }
    }
    if (allMatched) {
      scored.push({ entry, score: totalScore });
    }
  }

  scored.sort((a, b) => b.score - a.score || (b.entry.year ?? 0) - (a.entry.year ?? 0));
  return scored.slice(0, limit).map((s) => s.entry);
}
