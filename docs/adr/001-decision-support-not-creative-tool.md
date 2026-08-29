# ADR 001 — Repositionnement en outil d'aide à la décision

**Statut :** Acceptée — non négociable (miroir de `ariane-infra/docs/adr/006-promo-builder-decision-support.md`)
**Date :** 2026-08

## Contexte

Ce dépôt était un studio de génération visuelle (React + Vite côté client,
Puppeteer côté serveur pour du rendu PNG). Repositionné explicitement par le
porteur de projet : « Promo builder ne doit pas vraiment avoir ce rôle de
création mais plutôt outil interne pour identifier les services... candidats
aux promotions (CA/marge/objectifs) ».

## Décision

Pipeline cible : Données → Analyse → Recommandations → Décision & Export.
`server/analysis/candidateScoring.js` est le nouveau cœur du produit. Il ne
prédit jamais un CA/impact post-promo chiffré : sans historique d'élasticité
prix mesuré, ce serait un chiffre inventé (Master Prompt §29).

## Conséquences

- La génération visuelle (client/, Puppeteer) devient secondaire — peut être
  déléguée à Higgsfield une fois une décision de promotion prise par un
  humain, pas une fonctionnalité centrale du produit.
- `server/routes/analysis.js` prend des statistiques déjà agrégées en entrée
  (pas encore de connexion PostgreSQL directe) — un endpoint dédié côté
  `server-v2` exposant CA/marge/volume par prestation reste à construire.
- Cette décision ne doit pas être rouverte pendant l'implémentation sans
  validation humaine explicite.
