'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { scoreCandidate, rankCandidates } = require('./candidateScoring');

test('scoreCandidate() donne un score élevé à une prestation sous-performante à forte marge', () => {
  const result = scoreCandidate({
    serviceId: 's1',
    name: 'Candy Lips',
    revenueMad: 4000,
    marginRate: 0.7,
    volume: 5,
    targetVolume: 20,
  });
  assert.ok(result.score > 60, `score attendu > 60, obtenu ${result.score}`);
  assert.ok(result.reasons.some((r) => r.includes("sous l'objectif")));
  assert.ok(result.reasons.some((r) => r.includes('Marge élevée')));
});

test('scoreCandidate() donne un score faible à une prestation déjà performante', () => {
  const result = scoreCandidate({
    serviceId: 's2',
    name: 'Microblading',
    revenueMad: 20000,
    marginRate: 0.4,
    volume: 25,
    targetVolume: 20,
  });
  assert.ok(result.score < 30, `score attendu < 30, obtenu ${result.score}`);
});

test('scoreCandidate() signale une marge faible comme un risque, pas un simple facteur neutre', () => {
  const result = scoreCandidate({
    serviceId: 's3',
    name: 'Soin visage',
    revenueMad: 1000,
    marginRate: 0.1,
    volume: 3,
    targetVolume: 20,
  });
  assert.ok(result.reasons.some((r) => r.includes('Marge faible')));
});

test("scoreCandidate() rejette un targetVolume à 0 plutôt qu'une division par zéro silencieuse", () => {
  assert.throws(() =>
    scoreCandidate({ serviceId: 's4', name: 'X', revenueMad: 0, marginRate: 0.5, volume: 0, targetVolume: 0 })
  );
});

test('scoreCandidate() classe la confiance selon le volume de données disponible', () => {
  const low = scoreCandidate({ serviceId: 's5', name: 'X', revenueMad: 0, marginRate: 0.5, volume: 2, targetVolume: 10 });
  const medium = scoreCandidate({ serviceId: 's6', name: 'X', revenueMad: 0, marginRate: 0.5, volume: 8, targetVolume: 10 });
  const high = scoreCandidate({ serviceId: 's7', name: 'X', revenueMad: 0, marginRate: 0.5, volume: 30, targetVolume: 10 });
  assert.equal(low.confidence, 'low');
  assert.equal(medium.confidence, 'medium');
  assert.equal(high.confidence, 'high');
});

test('rankCandidates() trie du score le plus élevé au plus faible', () => {
  const ranked = rankCandidates([
    { serviceId: 'a', name: 'A', revenueMad: 0, marginRate: 0.1, volume: 25, targetVolume: 20 },
    { serviceId: 'b', name: 'B', revenueMad: 0, marginRate: 0.8, volume: 2, targetVolume: 20 },
  ]);
  assert.equal(ranked[0].serviceId, 'b');
  assert.equal(ranked[1].serviceId, 'a');
});

test('rankCandidates() ne fabrique jamais un impact CA/marge chiffré (pas de champ prédictif inventé)', () => {
  const [result] = rankCandidates([
    { serviceId: 's1', name: 'X', revenueMad: 1000, marginRate: 0.5, volume: 5, targetVolume: 20 },
  ]);
  assert.equal('projectedRevenueMad' in result, false);
  assert.equal('projectedImpactMad' in result, false);
});
