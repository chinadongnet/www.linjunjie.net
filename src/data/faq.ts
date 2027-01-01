import { AWARD_RECORDS } from './awards';
import { STUDIO_ALBUMS } from './discography';
import { SITE_META } from './profile';
import {
  DREAM_VOICE_SONGS,
  OTHER_RELEASES,
  PUBLISHED_BOOKS,
  SCREEN_WORKS,
  STANDALONE_SINGLES
} from './singles';
import { SONGWRITING_CREDITS, TOTAL_CAREER_CREATIONS } from './songwriting';
import { CONCERT_TOURS, GUEST_APPEARANCES, OTHER_CONCERTS } from './tours';

export interface ArchiveFaqItem {
  id: string;
  question: string;
  answer: string;
}

const albumTrackCount = STUDIO_ALBUMS.reduce((sum, album) => sum + album.tracks.length, 0);
const totalTourShows = CONCERT_TOURS.reduce((sum, tour) => sum + tour.totalShows, 0);
const gmaAllCount = AWARD_RECORDS.filter((a) => a.group === 'gma').length;
const gmaWonCount = AWARD_RECORDS.filter((a) => a.group === 'gma' && a.outcome === 'won').length;
const latestSingle = STANDALONE_SINGLES[0];
const latestGuest = GUEST_APPEARANCES[0];

/**
 * 首页可见 FAQ 与 Schema.org FAQPage JSON-LD / llms-full.txt 共用同一客观数据源，
 * 确保搜索引擎结构化数据、AI 检索索引与页面实际展示文字 100% 一致。
 */
export const ARCHIVE_FAQS: ArchiveFaqItem[] = [
  {
    id: 'faq-discography',
    question: '林俊杰出道至今共发行了多少张录音室专辑与单曲？',
    answer: `自 2003 年 4 月 10 日凭首张全创作专辑《乐行者》出道至今（${SITE_META.coverageSpan}，更新至 ${SITE_META.lastUpdated}），林俊杰共发行 ${STUDIO_ALBUMS.length} 张正规录音室专辑（收录 ${albumTrackCount} 首专辑曲目），代表作涵盖《第二天堂（江南）》《编号89757》《曹操》《JJ陆》《她说》《学不会》《因你而在》《新地球》《和自己对话》《伟大的渺小》《幸存者 • 如你》及 20 周年专辑《重拾_快乐》；另编目 ${OTHER_RELEASES.length} 张现场/精选/EP 发行、${STANDALONE_SINGLES.length} 首独立与合作单曲（最新至 ${latestSingle?.releaseDate ?? '2027-01-01'}《${latestSingle?.title ?? '光预告破晓'}》）及 ${DREAM_VOICE_SONGS.length} 首《梦想的声音》改编舞台曲目。`
  },
  {
    id: 'faq-awards',
    question: '林俊杰获得过几次台湾金曲奖（GMA）？2026 年最新奖项记录是什么？',
    answer: `林俊杰在台湾金曲奖累计入围 ${gmaAllCount} 次、获奖 ${gmaWonCount} 次：包括第 15 届最佳演唱新人奖（《乐行者》）、第 25 届最佳国语男歌手奖（《因你而在》），以及第 27 届最佳国语男歌手奖与最佳作曲人奖（《和自己对话》／《不为谁而作的歌》）。2026 年凭电影《他年她日》主题曲《瞬间的瞬间》入围香港电影金像奖最佳原创电影歌曲，并于 2026 年新加坡词曲版权协会（COMPASS）颁奖礼再获年度本地歌手并凭《可惜没如果》入选名人堂。本站总计整理 ${AWARD_RECORDS.length} 条公开获奖与提名台账。`
  },
  {
    id: 'faq-tours',
    question: '林俊杰举办过几轮个人世界巡回演唱会？累计多少场次？',
    answer: `自 2006 年启动首次个人巡演以来，林俊杰共举办 6 大系列（${CONCERT_TOURS.length} 个阶段）世界巡回演唱会，逐场编目达 ${totalTourShows} 场，包括《就是俊杰》《杰伴2009》《I AM》《时线 TimeLine》《圣所 Sanctuary》及《JJ20 / JJ20 FINAL LAP》。其中《JJ20》全系列横跨 2022 至 2025 年、走过 45 城共 104 场，并于 2025 年 6 月至 7 月在北京国家体育场（鸟巢）连演 9 场收官。本站另录 ${OTHER_CONCERTS.length} 场专场/音乐节及 ${GUEST_APPEARANCES.length} 次演唱会嘉宾记录（更新至 ${latestGuest?.date ?? '2026-12-26'} ${latestGuest?.artist ?? '刘德华'}香港红馆场次）。`
  },
  {
    id: 'faq-songwriting',
    question: '林俊杰为其他歌手创作或制作过哪些代表歌曲？',
    answer: `本站整理了林俊杰自 2000 年以来为其他歌手担任作曲、作词、编曲或制作的 ${SONGWRITING_CREDITS.length} 首幕后作品（全生涯公开音乐创作总数 ${TOTAL_CAREER_CREATIONS} 首），代表作品包括张惠妹《记得》、王心凌《当你》、陈奕迅《阴天快乐》《你给我听好》、S.H.E《一眼万年》、飞轮海与 Hebe《只对你有感觉》、徐若瑄《爱笑的眼睛》及郭静《心墙》等；此外还收录 ${PUBLISHED_BOOKS.length} 条出版书籍 ISBN 与 ${SCREEN_WORKS.length} 条公开影视综艺履历。`
  },
  {
    id: 'faq-official-compliance',
    question: 'www.linjunjie.net 是官方网站吗？为何不展示完整歌词与下载链接？',
    answer:
      '不是。www.linjunjie.net 是非官方个人纯文字资料整理站，与林俊杰本人及 JFJ Productions 无关，全程非商业化、零广告、零评论区。为严格遵守著作权法与平台合规边界，本站仅整理公开客观音乐目录与演艺事实，绝不展示任何歌词文本、不搬运长文报道、不涉八卦隐私，也不提供任何未授权音频或网盘资源；全部收听入口均直链 Apple Music、Spotify、QQ音乐、网易云音乐及 YouTube 官方频道等正版平台。'
  },
  {
    id: 'faq-contribute',
    question: '如何支持本站、补充客观资料或提交版权下架联系？',
    answer:
      '本站全部源码与公开档案数据开源托管于 GitHub（github.com/chinadongnet/www.linjunjie.net）。欢迎免费为仓库点亮 GitHub Star 支持持续维护，或直接提交 Pull Request / Issue 补充最新公开作品、巡演场次与事实勘误；所有修改均须通过自动化合规检查后方可合并上线。如涉及版权或合规移除需求，请直接通过 GitHub 侵权下架 Issue 通道联系（无需发送邮件）。'
  }
];
