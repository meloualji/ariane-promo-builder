'use strict';

/**
 * Étape 2 (Analyse) du pipeline cible : Données → Analyse → Recommandations
 * → Décision & Export (décision verrouillée 2.7, ADR 006). Cette fonction
 * est le cœur du nouveau Promo Builder — remplace la génération visuelle
 * comme finalité principale de l'outil.
 *
 * Volontairement PAS de prédiction de CA/volume post-promo : sans données
 * d'élasticité prix historiques (aucune promotion comparable mesurée à ce
 * jour), toute estimation chiffrée serait un chiffre inventé (Master Prompt
 * §29 — jamais de faux résultat). Le score et les raisons sont qualitatifs
 * et traçables ; la décision finale reste humaine (§17 : "Le système ne
 * doit pas activer automatiquement une promotion").
 *
 * @param {{
 *   serviceId: string,
 *   name: string,
 *   revenueMad: number,
 *   marginRate: number,      // 0 à 1
 *   volume: number,          // nombre de ventes sur la période
 *   targetVolume: number,    // objectif de période (fourni par la responsable)
 * }} service
 * @returns {{
 *   serviceId: string,
 *   name: string,
 *   score: number,           // 0 à 100
 *   underperformanceRatio: number,
 *   marginRate: number,
 *   reasons: string[],
 *   confidence: 'low' | 'medium' | 'high',
 * }}
 */
function scoreCandidate(service) {
  if (service.targetVolume <= 0) {
    throw new Error('targetVolume doit être strictement positif');
  }

  const underperformanceRatio = clamp((service.targetVolume - service.volume) / service.targetVolume, 0, 1);
  const marginRate = clamp(service.marginRate, 0, 1);

  const score = Math.round(100 * (0.6 * underperformanceRatio + 0.4 * marginRate));

  const reasons = [];
  if (underperformanceRatio > 0.3) {
    reasons.push(`Volume ${Math.round(underperformanceRatio * 100)}% sous l'objectif de période`);
  }
  if (marginRate > 0.5) {
    reasons.push('Marge élevée : la promotion reste rentable même à prix réduit');
  }
  if (marginRate < 0.2) {
    reasons.push('Marge faible : une promotion risque de ne plus être rentable');
  }
  if (underperformanceRatio <= 0.1) {
    reasons.push("Déjà proche ou au-dessus de l'objectif : promotion peu nécessaire");
  }
  if (reasons.length === 0) {
    reasons.push('Performance conforme aux attentes, pas de signal fort');
  }

  // Confiance qualitative, pas un intervalle statistique — trop peu
  // d'historique de promotions comparables pour en calculer un vrai.
  const confidence = service.volume >= 20 ? 'high' : service.volume >= 5 ? 'medium' : 'low';

  return {
    serviceId: service.serviceId,
    name: service.name,
    score,
    underperformanceRatio,
    marginRate,
    reasons,
    confidence,
  };
}

/**
 * Étape 3 (Recommandations) : trie et classe. Le tri seul ne constitue pas
 * une décision — voir Étape 4 (Décision & Export), toujours actionnée par un
 * humain (BO/PB-04).
 */
function rankCandidates(services) {
  return services.map(scoreCandidate).sort((a, b) => b.score - a.score);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

module.exports = { scoreCandidate, rankCandidates };
