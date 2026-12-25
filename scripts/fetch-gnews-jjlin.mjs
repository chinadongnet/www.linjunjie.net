import fs from 'node:fs';
import path from 'node:path';

const GNEWS_BASE_URL = 'http://127.0.0.1:3090';
const MORNING_DIGEST_RAW_PATH =
  'E:\\aiAgent\\a-production\\home-lab\\projects\\gnews\\data\\reports\\morning-digest-raw-latest.txt';
const ROOT = process.cwd();

const SOURCE_TIERS = {
  official_release: new Set([
    'apple-music-jjlin-releases',
    'ncm-jjlin-releases',
    'youtube-jjlin-official',
    'youtube-jfj-productions'
  ]),
  official_social: new Set([
    'weibo-jjlin-official',
    'weibo-jfj-productions',
    'weibo-jjfederation'
  ]),
  media_news: new Set([
    'galert-jjlin-cn',
    'galert-jjlin-hk-tw',
    'galert-jjlin-global-en',
    'bing-news-jjlin-zh',
    'bing-news-jjlin-en'
  ])
};

const EXCLUDED_SOURCES = new Set([
  'bilibili-jjlin-videos',
  'tieba-jjlin-good',
  'tieba-jjlin-forum',
  'community-jjlin-discussions'
]);

const COMPLIANCE_EXCLUDE_RE =
  /女友|绯闻|恋情|庆生|私下|偶遇|被捕获|被捕獲|酒店|航班|林妈|林媽|家人|身家|girlfriend|net worth|dating|rumor|wedding/i;

function parseArgs(argv) {
  let hours = 24;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--hours' && argv[i + 1]) {
      const parsed = Number(argv[i + 1]);
      if (Number.isFinite(parsed) && parsed > 0) {
        hours = parsed;
      }
      i += 1;
    } else if (argv[i].startsWith('--hours=')) {
      const parsed = Number(argv[i].slice('--hours='.length));
      if (Number.isFinite(parsed) && parsed > 0) {
        hours = parsed;
      }
    }
  }
  return { hours };
}

function classifySource(slug) {
  if (EXCLUDED_SOURCES.has(slug)) return null;
  if (SOURCE_TIERS.official_release.has(slug)) return 'official_release';
  if (SOURCE_TIERS.official_social.has(slug)) return 'official_social';
  if (SOURCE_TIERS.media_news.has(slug)) return 'media_news';
  return null;
}

async function fetchJson(url, timeoutMs = 5000) {
  const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

function extractTopicDFromRawDigest() {
  try {
    if (!fs.existsSync(MORNING_DIGEST_RAW_PATH)) {
      return { available: false, path: MORNING_DIGEST_RAW_PATH, lines: [] };
    }
    const content = fs.readFileSync(MORNING_DIGEST_RAW_PATH, 'utf8');
    const lines = content.split(/\r?\n/);
    const startIdx = lines.findIndex((l) => l.includes('--- 专题 D：林俊杰（JJ Lin）全网动态'));
    if (startIdx === -1) {
      return { available: true, path: MORNING_DIGEST_RAW_PATH, found_section: false, lines: [] };
    }
    const out = [];
    for (let i = startIdx + 1; i < lines.length; i += 1) {
      const line = lines[i];
      if (/^(?:【|--- )/.test(line.trim())) break;
      if (line.trim()) out.push(line.trim());
    }
    return { available: true, path: MORNING_DIGEST_RAW_PATH, found_section: true, lines: out };
  } catch (err) {
    return {
      available: false,
      path: MORNING_DIGEST_RAW_PATH,
      error: err instanceof Error ? err.message : String(err),
      lines: []
    };
  }
}

function readExistingSiteState() {
  const state = {
    lastUpdated: null,
    recent_briefs: [],
    recent_singles: [],
    max_single_id_num: 0
  };

  try {
    const profilePath = path.join(ROOT, 'src/data/profile.ts');
    const profileText = fs.readFileSync(profilePath, 'utf8');
    const m = profileText.match(/lastUpdated:\s*'([^']+)'/);
    if (m) state.lastUpdated = m[1];
  } catch {
    // ignore missing file
  }

  try {
    const briefsPath = path.join(ROOT, 'src/data/briefs.ts');
    const briefsText = fs.readFileSync(briefsPath, 'utf8');
    const blocks = briefsText.match(/\{[^{}]*id:\s*'brief-[^']+'[^{}]*\}/g) ?? [];
    state.recent_briefs = blocks.slice(0, 5).map((blk) => ({
      id: blk.match(/id:\s*'([^']+)'/)?.[1] ?? '',
      date: blk.match(/date:\s*'([^']+)'/)?.[1] ?? '',
      headline: blk.match(/headline:\s*'([^']+)'/)?.[1] ?? '',
      sourceUrl: blk.match(/sourceUrl:\s*'([^']+)'/)?.[1] ?? ''
    }));
  } catch {
    // ignore missing file
  }

  try {
    const singlesPath = path.join(ROOT, 'src/data/singles.ts');
    const singlesText = fs.readFileSync(singlesPath, 'utf8');
    const allIds = [...singlesText.matchAll(/"id":\s*"sg-(\d+)"/g)].map((m) => Number(m[1]));
    state.max_single_id_num = allIds.length > 0 ? Math.max(...allIds) : 0;

    const blocks = singlesText.match(/\{[^{}]*"id":\s*"sg-\d+"[^{}]*\}/g) ?? [];
    state.recent_singles = blocks.slice(0, 5).map((blk) => ({
      id: blk.match(/"id":\s*"([^"]+)"/)?.[1] ?? '',
      title: blk.match(/"title":\s*"([^"]+)"/)?.[1] ?? '',
      releaseDate: blk.match(/"releaseDate":\s*"([^"]+)"/)?.[1] ?? ''
    }));
  } catch {
    // ignore missing file
  }

  return state;
}

function isWithinWindow(item, cutoffMs) {
  const pubRaw = item.published_at;
  const fetchRaw = item.fetched_at;
  const pubMs = pubRaw ? Date.parse(pubRaw) : Number.NaN;
  const fetchMs = fetchRaw ? Date.parse(fetchRaw) : Number.NaN;
  return (
    (Number.isFinite(pubMs) && pubMs >= cutoffMs) ||
    (Number.isFinite(fetchMs) && fetchMs >= cutoffMs)
  );
}

async function main() {
  const { hours } = parseArgs(process.argv.slice(2));
  const nowMs = Date.now();
  const cutoffMs = nowMs - hours * 3600 * 1000;

  const result = {
    ok: true,
    generated_at: new Date(nowMs).toISOString(),
    window_hours: hours,
    window_start_utc: new Date(cutoffMs).toISOString(),
    api_status: 'ok',
    api_error: null,
    sources_scanned: [],
    items_by_tier: {
      official_release: [],
      official_social: [],
      media_news: []
    },
    filtered_out_compliance: [],
    filtered_out_noise_count: 0,
    morning_digest_topic_d: extractTopicDFromRawDigest(),
    existing_site_state: readExistingSiteState()
  };

  try {
    const rawSources = await fetchJson(`${GNEWS_BASE_URL}/api/v1/sources?limit=300`, 5000);
    const sourcesList = Array.isArray(rawSources)
      ? rawSources
      : rawSources?.items ?? rawSources?.sources ?? [];

    const matchedSources = sourcesList
      .map((s) => ({ ...s, tier: classifySource(String(s.slug ?? '')) }))
      .filter((s) => s.tier !== null);

    for (const src of matchedSources) {
      result.sources_scanned.push({
        id: src.id,
        slug: src.slug,
        name: src.name,
        tier: src.tier
      });

      const url = `${GNEWS_BASE_URL}/api/v1/articles?source_id=${encodeURIComponent(src.id)}&limit=20`;
      let payload;
      try {
        payload = await fetchJson(url, 5000);
      } catch (err) {
        result.sources_scanned[result.sources_scanned.length - 1].error =
          err instanceof Error ? err.message : String(err);
        continue;
      }

      const items = Array.isArray(payload) ? payload : payload?.items ?? [];
      for (const it of items) {
        const itemUrl = String(it.canonical_url ?? it.url ?? '');
        if (itemUrl.includes('/cheese/play/')) {
          result.filtered_out_noise_count += 1;
          continue;
        }
        if (!isWithinWindow(it, cutoffMs)) continue;

        const title = String(it.title ?? '').trim();
        const summary = String(it.summary_zh ?? it.summary ?? '').trim();
        const entry = {
          source_slug: src.slug,
          source_name: src.name,
          tier: src.tier,
          published_at: it.published_at ?? null,
          fetched_at: it.fetched_at ?? null,
          veracity_status: it.veracity_status ?? null,
          title,
          url: itemUrl,
          summary: summary.slice(0, 320)
        };

        if (COMPLIANCE_EXCLUDE_RE.test(`${title} ${summary}`)) {
          result.filtered_out_compliance.push({
            ...entry,
            reason: 'matched_privacy_or_gossip_guard'
          });
          continue;
        }

        result.items_by_tier[src.tier].push(entry);
      }
    }
  } catch (err) {
    result.api_status = 'unavailable';
    result.api_error = err instanceof Error ? err.message : String(err);
    result.ok = Boolean(result.morning_digest_topic_d?.lines?.length);
  }

  for (const tier of Object.keys(result.items_by_tier)) {
    result.items_by_tier[tier].sort((a, b) =>
      String(b.published_at ?? '').localeCompare(String(a.published_at ?? ''))
    );
  }

  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

main().catch((err) => {
  process.stderr.write(`fetch-gnews-jjlin failed: ${err instanceof Error ? err.stack : String(err)}\n`);
  process.exit(1);
});
