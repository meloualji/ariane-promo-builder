'use strict';

const express = require('express');
const { rankCandidates } = require('../analysis/candidateScoring');

/**
 * PB-02/PB-03 — Analyse & Recommandations.
 *
 * Prend en entrée des statistiques déjà agrégées par période (CA, marge,
 * volume, objectif) plutôt que de lire directement une base — aucune
 * connexion à PostgreSQL (ariane-infra) n'est encore câblée depuis ce
 * service. En attendant un endpoint dédié côté server-v2 exposant ces
 * agrégats par prestation, l'appelant (back-office ou script) doit fournir
 * ces données lui-même.
 */
const router = express.Router();

router.post('/candidates', (req, res) => {
  const services = req.body.services;
  if (!Array.isArray(services) || services.length === 0) {
    res.status(400).json({ error: 'validation_error', message: 'services (tableau non vide) requis' });
    return;
  }

  try {
    res.json({ candidates: rankCandidates(services) });
  } catch (err) {
    res.status(400).json({ error: 'validation_error', message: err.message });
  }
});

module.exports = router;
