import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildFeed, readCampaign, toPlainText } from './sync-support.mjs';

const NOW = new Date('2026-12-31T16:00:00Z');

function campaign(extra = {}) {
  return {
    _id: 'c1',
    slug: 'projetoholloway',
    supports: { total: { value: 45, count: 3 } },
    otherSupports: {},
    goals: [
      { title: 'Segunda', desc: '<p>B &amp; C</p>', value: 120 },
      { title: 'Primeira', desc: '<p>A</p>', value: 70 },
    ],
    ...extra,
  };
}

test('soma os apoios, ordena as metas e limpa o HTML', () => {
  const feed = buildFeed(campaign({ otherSupports: { value: 5 } }), [], NOW);
  assert.equal(feed.monthlyBrl, 50);
  assert.equal(feed.supporterCount, 3);
  assert.deepEqual(
    feed.goals.map((goal) => [goal.title, goal.description]),
    [
      ['Primeira', 'A'],
      ['Segunda', 'B & C'],
    ]
  );
});

test('guarda só nome e data de quem é público, do mais novo ao mais antigo', () => {
  const feed = buildFeed(
    campaign(),
    [
      { name: 'Antiga', supportDate: '2026-12-10T10:00:00Z', email: 'x@example.com', image: 'x' },
      { name: 'Nova', supportDate: '2026-12-30T10:00:00Z' },
      { name: ' ' },
    ],
    NOW
  );
  assert.deepEqual(feed.supporters, [
    { name: 'Nova', since: '2026-12-30' },
    { name: 'Antiga', since: '2026-12-10' },
  ]);
});

test('respeita os números que a campanha escondeu', () => {
  const feed = buildFeed(
    campaign({ privateValues: true, privateSupportersNumber: true }),
    [],
    NOW
  );
  assert.equal(feed.monthlyBrl, null);
  assert.equal(feed.supporterCount, null);
});

test('para com erro se o APOIA.se mudar o formato', () => {
  assert.throws(() => readCampaign({ campaigns: [] }));
  assert.throws(() => readCampaign({ campaigns: [{ slug: 'projetoholloway', _id: 'c1' }] }));
  assert.throws(() =>
    buildFeed(campaign({ supports: { total: { value: '45', count: 3 } } }), [], NOW)
  );
});

test('texto malformado não derruba o robô', () => {
  assert.equal(toPlainText('a&#99999999;b &foo; <b>c</b>', 50), 'a&#99999999;b &foo; c');
  assert.equal(toPlainText(undefined, 10), '');
});
