import { useEffect, useState } from 'react';
import { APK_RELEASE } from '../data/mockData';

const GITHUB_LATEST_RELEASE_API =
  'https://api.github.com/repos/AlexandreBolsoni/projeto-holloway/releases/latest';

export interface LiveGithubReleaseState {
  version: string;
  downloadUrl: string;
  releasePageUrl: string;
  releaseDate: string;
  sizeLabel: string;
}

interface GithubReleaseAssetPayload {
  name?: unknown;
  browser_download_url?: unknown;
  size?: unknown;
}

interface GithubReleasePayload {
  tag_name?: unknown;
  html_url?: unknown;
  published_at?: unknown;
  assets?: unknown;
}

const INITIAL_STATE: LiveGithubReleaseState = {
  version: APK_RELEASE.version,
  downloadUrl: APK_RELEASE.downloadUrl,
  releasePageUrl: APK_RELEASE.repoUrl,
  releaseDate: APK_RELEASE.releaseDate,
  sizeLabel: APK_RELEASE.sizeLabel,
};

let cachedRelease: LiveGithubReleaseState | null = null;
let inflightRequest: Promise<LiveGithubReleaseState> | null = null;

function formatIsoDateShortPtBr(iso: string): string | null {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  const formatted = parsed.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return formatted.replace(/\./g, '').replace(/ de /g, ' ');
}

function formatBytesToMbPtBr(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1).replace('.', ',')} MB`;
}

async function fetchLatestGithubRelease(): Promise<LiveGithubReleaseState> {
  if (cachedRelease) return cachedRelease;
  if (inflightRequest) return inflightRequest;

  inflightRequest = fetch(GITHUB_LATEST_RELEASE_API, {
    headers: { Accept: 'application/vnd.github+json' },
    cache: 'no-store',
  })
    .then(async (response) => {
      if (!response.ok) {
        return INITIAL_STATE;
      }
      const rel = (await response.json()) as GithubReleasePayload;
      const tagName =
        typeof rel.tag_name === 'string' && rel.tag_name.trim().length > 0
          ? rel.tag_name.trim()
          : APK_RELEASE.version;

      const releaseHtmlUrl =
        typeof rel.html_url === 'string' && rel.html_url.trim().length > 0
          ? rel.html_url.trim()
          : APK_RELEASE.repoUrl;

      const publishedDate =
        typeof rel.published_at === 'string'
          ? formatIsoDateShortPtBr(rel.published_at)
          : null;

      const assets = Array.isArray(rel.assets)
        ? (rel.assets as GithubReleaseAssetPayload[])
        : [];

      const apkAsset = assets.find(
        (asset) =>
          typeof asset?.name === 'string' &&
          asset.name.toLowerCase().endsWith('.apk')
      );

      const directApkUrl =
        apkAsset &&
        typeof apkAsset.browser_download_url === 'string' &&
        apkAsset.browser_download_url.length > 0
          ? apkAsset.browser_download_url
          : APK_RELEASE.downloadUrl;

      const hasValidSize =
        apkAsset && typeof apkAsset.size === 'number' && apkAsset.size > 0;

      const resolved: LiveGithubReleaseState = {
        version: tagName,
        downloadUrl: directApkUrl,
        releasePageUrl: releaseHtmlUrl,
        releaseDate: publishedDate || APK_RELEASE.releaseDate,
        sizeLabel: hasValidSize
          ? formatBytesToMbPtBr(apkAsset.size as number)
          : APK_RELEASE.sizeLabel,
      };

      cachedRelease = resolved;
      return resolved;
    })
    .catch(() => INITIAL_STATE)
    .finally(() => {
      inflightRequest = null;
    });

  return inflightRequest;
}

export function useGithubRelease(): LiveGithubReleaseState {
  const [releaseState, setReleaseState] = useState<LiveGithubReleaseState>(
    () => cachedRelease || INITIAL_STATE
  );

  useEffect(() => {
    let active = true;
    void fetchLatestGithubRelease().then((latest) => {
      if (active) {
        setReleaseState(latest);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return releaseState;
}

/** "v1.2.0" -> "1.2.0" */
export function formatVersion(version: string): string {
  return version.replace(/^v/i, '');
}
