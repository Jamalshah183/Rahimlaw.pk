export const RAHIM_IMGBB_VIEWER_URL = 'https://ibb.co/ymRNcV88';
export const RAHIM_IMGBB_DIRECT_URL = 'https://i.ibb.co/hxMgJCKK/Untitled-design.png';

export const TEAM_ASSET_URLS: Record<'rahim' | 'hasan' | 'mehak' | 'khadija', string> = {
  rahim: RAHIM_IMGBB_DIRECT_URL,
  hasan: 'https://i.ibb.co/TMRTWPsg/Untitled-design-3.png',
  mehak: 'https://i.ibb.co/BhkgySS/Untitled-design-4.png',
  khadija: 'https://i.ibb.co/xqBpmvmr/Untitled-design-5.png',
};

export const LOCAL_TEAM_FALLBACK_URLS: Record<'rahim' | 'hasan' | 'mehak' | 'khadija', string> = {
  rahim: '/team/rahim-nawaz-khan-abbasi.png',
  hasan: '/team/hasan-rashid-qamar.png',
  mehak: '/team/mehak-ali.png',
  khadija: '/team/khadija-sharafat-khan.png',
};

const KNOWN_IMGBB_DIRECT_MAP: Record<string, string> = {
  // Mr. Rahim Nawaz Khan Abbasi (https://ibb.co/ymRNcV88)
  'https://ibb.co/ymrncv88': TEAM_ASSET_URLS.rahim,
  'https://i.ibb.co/ymrncv88/untitled-design.png': TEAM_ASSET_URLS.rahim,
  'https://i.ibb.co/v0nlc3vv/untitled-design.png': TEAM_ASSET_URLS.rahim,
  'https://ibb.co/j9cnc5r6': TEAM_ASSET_URLS.rahim,
  'https://i.ibb.co/nqhgx0lg/untitled-design.png': TEAM_ASSET_URLS.rahim,

  // Mr. Hasan Rashid Qamar (https://ibb.co/Ld6PN93Z)
  'https://ibb.co/ld6pn93z': TEAM_ASSET_URLS.hasan,
  'https://i.ibb.co/ld6pn93z/untitled-design-3.png': TEAM_ASSET_URLS.hasan,
  'https://i.ibb.co/9h2vzy7r/untitled-design-3.png': TEAM_ASSET_URLS.hasan,

  // Ms. Mehak Ali (https://ibb.co/mnpH9MM)
  'https://ibb.co/mnph9mm': TEAM_ASSET_URLS.mehak,
  'https://i.ibb.co/mnph9mm/untitled-design-4.png': TEAM_ASSET_URLS.mehak,
  'https://i.ibb.co/ltkcx22/untitled-design-4.png': TEAM_ASSET_URLS.mehak,

  // Barrister Khadija Sharafat Khan (https://ibb.co/pjMtWDWk)
  'https://ibb.co/pjmtwdwk': TEAM_ASSET_URLS.khadija,
  'https://i.ibb.co/pjmtwdwk/untitled-design-5.png': TEAM_ASSET_URLS.khadija,
  'https://i.ibb.co/vyz7hyhk/untitled-design-5.png': TEAM_ASSET_URLS.khadija,

  // Legacy dead Khadija ImgBB link
  'https://ibb.co/xgrcrtg': TEAM_ASSET_URLS.khadija,
  'https://i.ibb.co/wwjm4fr/untitled-design-5.png': TEAM_ASSET_URLS.khadija,
};

/**
 * Extracts a raw image URL if the user pasted an ImgBB HTML <img src="...">
 * or BBCode [img]...[/img] embed snippet instead of the plain direct link.
 */
export function extractUrlFromEmbed(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';

  const bbImgMatch = trimmed.match(/\[img\](https?:\/\/[^\s\[]+)\[\/img\]/i);
  if (bbImgMatch?.[1]) return bbImgMatch[1].trim();

  const htmlImgMatch = trimmed.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (htmlImgMatch?.[1]) return htmlImgMatch[1].trim();

  return trimmed;
}

export function isImgbbViewerPageUrl(url: string): boolean {
  const cleaned = url.trim().replace(/\/+$/, '');
  return /^https?:\/\/(?:www\.)?ibb\.co\/[A-Za-z0-9_-]+$/i.test(cleaned);
}

export function getTeamMemberFallbackImage(idOrName?: string): string {
  const key = (idOrName || '').toLowerCase();
  if (key.includes('hasan') || key.includes('qamar')) return LOCAL_TEAM_FALLBACK_URLS.hasan;
  if (key.includes('mehak')) return LOCAL_TEAM_FALLBACK_URLS.mehak;
  if (key.includes('khadija')) return LOCAL_TEAM_FALLBACK_URLS.khadija;
  return LOCAL_TEAM_FALLBACK_URLS.rahim;
}

export function getDefaultTeamImage(idOrName?: string): string {
  const key = (idOrName || '').toLowerCase();
  if (key.includes('hasan') || key.includes('qamar')) return TEAM_ASSET_URLS.hasan;
  if (key.includes('mehak')) return TEAM_ASSET_URLS.mehak;
  if (key.includes('khadija')) return TEAM_ASSET_URLS.khadija;
  return TEAM_ASSET_URLS.rahim;
}

/**
 * Normalizes team member image URLs:
 * - Unwraps HTML/BBCode embed snippets
 * - Converts known ImgBB viewer/thumb links (e.g. https://ibb.co/ymRNcV88) to full direct i.ibb.co CDN URLs
 * - Repairs stale Vite dev/hashed asset paths (/src/assets/... or /assets/...-HASH.png)
 */
export function normalizeTeamImageInput(rawUrl?: string, memberIdOrName?: string): string {
  const extracted = extractUrlFromEmbed(rawUrl || '');
  if (!extracted) {
    return getDefaultTeamImage(memberIdOrName);
  }

  const normalizedKey = extracted.replace(/\/+$/, '').toLowerCase();
  if (KNOWN_IMGBB_DIRECT_MAP[normalizedKey]) {
    return KNOWN_IMGBB_DIRECT_MAP[normalizedKey];
  }

  // Repair legacy Vite hashed or dev-only local asset paths saved into Firestore
  if (
    normalizedKey.includes('rahim_nawaz_khan_abbasi') ||
    normalizedKey.includes('principal_advocate_studio')
  ) {
    return TEAM_ASSET_URLS.rahim;
  }
  if (normalizedKey.includes('hasan_rashid_qamar') || normalizedKey.includes('hasan-rashid-qamar')) {
    return TEAM_ASSET_URLS.hasan;
  }
  if (normalizedKey.includes('mehak_ali') || normalizedKey.includes('mehak-ali')) {
    return TEAM_ASSET_URLS.mehak;
  }
  if (normalizedKey.includes('khadija_sharafat_khan') || normalizedKey.includes('khadija-sharafat-khan')) {
    return TEAM_ASSET_URLS.khadija;
  }

  return extracted;
}

export function formatShareableImageLink(url?: string): string {
  const cleaned = normalizeTeamImageInput(url);
  if (cleaned.startsWith('/') && typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${cleaned}`;
  }
  return cleaned;
}
