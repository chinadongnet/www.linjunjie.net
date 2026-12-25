export interface LicensedLink {
  platform: string;
  shortLabel: string;
  url: string;
}

/**
 * 严格遵循反盗版外链白名单规范：
 * 所有生成的音乐收听外链仅指向正版授权流媒体及官方频道检索页，
 * 绝不输出任何网盘、第三方免费下载站或音视频文件直链。
 */
export function buildLicensedSearchLinks(title: string, extraQuery = ''): LicensedLink[] {
  const query = `林俊杰 ${title}${extraQuery ? ` ${extraQuery}` : ''}`.trim();
  const encoded = encodeURIComponent(query);
  const titleOnlyEncoded = encodeURIComponent(title.trim());

  return [
    {
      platform: 'Apple Music',
      shortLabel: 'Apple',
      url: `https://music.apple.com/search?term=${encoded}`
    },
    {
      platform: 'Spotify',
      shortLabel: 'Spotify',
      url: `https://open.spotify.com/search/${encoded}`
    },
    {
      platform: 'QQ 音乐',
      shortLabel: 'QQ音乐',
      url: `https://y.qq.com/n/ryqq/search?w=${encoded}`
    },
    {
      platform: '网易云音乐',
      shortLabel: '网易云',
      url: `https://music.163.com/#/search/m/?s=${encoded}`
    },
    {
      platform: 'YouTube 官方频道',
      shortLabel: 'YouTube',
      url: `https://www.youtube.com/@jjlin/search?query=${titleOnlyEncoded}`
    }
  ];
}
