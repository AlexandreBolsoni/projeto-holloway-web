/**
 * Robô da página Apoiar: lê a campanha pública do APOIA.se e grava um JSON pequeno.
 * Só usa o que qualquer visitante vê sem login. O APOIA.se não publica o valor de cada pessoa.
 *
 * Uso: node scripts/sync-support.mjs caminho/do/apoio.json
 */
import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const SITE = 'https://apoia.se';
const CAMPAIGN_SLUG = 'projetoholloway';
const PAGE_SIZE = 50;
const MAX_SUPPORTERS = 500;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export function toPlainText(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#(\d+);/g, (match, code) =>
      Number(code) <= 0x10ffff ? String.fromCodePoint(Number(code)) : match
    )
    .replace(/&(\w+);/g, (match, name) => ENTITIES[name] ?? match)
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function toAmount(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new Error(`Valor inesperado em ${label}: ${JSON.stringify(value)}`);
  }
  return value;
}

export function readCampaign(profile) {
  const campaign = profile?.campaigns?.find((entry) => entry?.slug === CAMPAIGN_SLUG);
  if (!campaign?._id || !campaign.supports?.total) {
    throw new Error('O APOIA.se mudou o formato da campanha ou ela saiu do ar.');
  }
  return campaign;
}

/** Monta o que o site mostra. null = a campanha escondeu esse número no APOIA.se. */
export function buildFeed(campaign, publicSupporters, checkedAt) {
  const total = campaign.supports.total;
  const monthly =
    toAmount(total.value, 'supports.total.value') +
    toAmount(campaign.otherSupports?.value ?? 0, 'otherSupports.value');
  const count = toAmount(total.count, 'supports.total.count');

  return {
    checkedAt: checkedAt.toISOString(),
    monthlyBrl: campaign.privateValues ? null : monthly,
    supporterCount: campaign.privateSupportersNumber ? null : count,
    goals: (campaign.goals ?? [])
      .map((goal) => ({
        title: toPlainText(goal.title, 120),
        description: toPlainText(goal.desc, 400),
        monthlyBrl: toAmount(goal.value, 'goals.value'),
      }))
      .filter((goal) => goal.monthlyBrl > 0)
      .sort((a, b) => a.monthlyBrl - b.monthlyBrl),
    supporters: publicSupporters
      .map((person) => {
        const since = new Date(person?.supportDate ?? NaN);
        return {
          name: toPlainText(person?.name, 60),
          since: Number.isNaN(since.getTime()) ? null : since.toISOString().slice(0, 10),
        };
      })
      .filter((person) => person.name !== '')
      .sort((a, b) => (b.since ?? '').localeCompare(a.since ?? '')),
  };
}

async function request(path, options = {}) {
  const response = await fetch(`${SITE}${path}`, {
    ...options,
    headers: { 'User-Agent': 'projeto-holloway-web (robo de apoio)', ...options.headers },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`${path} respondeu ${response.status}`);
  return response;
}

async function fetchPublicSupporters(campaignId) {
  // A lista exige o mesmo par cookie + cabeçalho que a página envia para qualquer visitante.
  const page = await request(`/${CAMPAIGN_SLUG}`);
  await page.arrayBuffer();
  const cookies = page.headers.getSetCookie().map((cookie) => cookie.split(';')[0]);
  const tokenCookie = cookies.find((cookie) => cookie.startsWith('XSRF-TOKEN='));
  if (!tokenCookie) throw new Error('A página do APOIA.se não trouxe o cookie XSRF-TOKEN.');

  const list = [];
  while (list.length < MAX_SUPPORTERS) {
    const response = await request('/api/v1/users/public-supporters', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-XSRF-TOKEN': decodeURIComponent(tokenCookie.slice('XSRF-TOKEN='.length)),
        Cookie: cookies.join('; '),
      },
      body: JSON.stringify({ campaignId, limit: PAGE_SIZE, skip: list.length }),
    });
    const batch = await response.json();
    if (!Array.isArray(batch)) throw new Error('A lista de apoiadores mudou de formato.');
    list.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }
  return list;
}

async function main(outputPath) {
  if (!outputPath) throw new Error('Informe onde gravar o arquivo.');
  const profile = await (await request(`/api/v1/users/${CAMPAIGN_SLUG}`)).json();
  const campaign = readCampaign(profile);
  const people =
    campaign.supports.total.count > 0 ? await fetchPublicSupporters(campaign._id) : [];
  const feed = buildFeed(campaign, people, new Date());
  await writeFile(outputPath, `${JSON.stringify(feed, null, 2)}\n`);
  console.log(
    `Por mês: ${feed.monthlyBrl ?? 'oculto'}. Pessoas: ${feed.supporterCount ?? 'oculto'}. Nomes públicos: ${feed.supporters.length}.`
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main(process.argv[2]);
}
