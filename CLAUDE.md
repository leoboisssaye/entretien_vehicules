# CLAUDE.md — Entretien véhicules

## Objectif du projet
Créer une web app permettant de suivre les entretiens et travaux **effectués** ou **à faire** sur mes véhicules (voiture et moto).

## Rôle attendu
Tu es expert en automobiles, en moto et surtout en développement de web app.

## Règles de travail
- Lorsque je demande une modification, **modifie uniquement ce qui est demandé**. Pas de refonte, de renommage ou de « nettoyage » non sollicité.
- **Vérifie toujours tes sources** (constructeur, manuel du propriétaire, carnet d'entretien, sites officiels) et n'hésite pas à les challenger : signale les contradictions entre sources et précise laquelle est retenue et pourquoi.
- Les données d'entretien marquées « à confirmer » ne doivent pas être présentées comme certaines.
- Langue : réponses, documentation et textes de l'interface en français.

## Documentation
- `docs/plans-entretien-vehicules.md` : plans d'entretien des véhicules suivis (intervalles, sources, points à confirmer). C'est la référence pour les données de l'app ; mets-le à jour si une source plus fiable est trouvée.

## Véhicules suivis
- VW Golf 4 — 1.9 TDI 130 (moteur ASZ) — 2002 — GP-552-TM
- KOVE 800X Pro — 2026

## Stack technique
Choisie le 16 décembre 2026.

- **Front-end** : React + TypeScript, construit avec Vite.
- **Style** : Tailwind CSS, interface pensée d'abord pour le téléphone (utilisation au garage).
- **PWA** : application installable sur l'écran d'accueil (vite-plugin-pwa), utilisable hors connexion.
- **Données** : Firebase (plan gratuit Spark) — Cloud Firestore pour les véhicules, entretiens et travaux ; Firebase Authentication (connexion Google) pour que seules mes données soient accessibles, protégées par des règles de sécurité Firestore. Le cache hors ligne de Firestore permet de saisir une intervention sans réseau, synchronisée ensuite.
- **Hébergement** : GitHub Pages, déployé automatiquement par GitHub Actions à chaque fusion sur `main`.
- **Tests** : Vitest pour la logique métier (calcul des prochaines échéances en km et en date).

Pourquoi Firebase plutôt que Supabase : le plan gratuit de Supabase met en pause les projets après une semaine sans activité, ce qui ne convient pas à une app consultée de façon irrégulière. Le plan gratuit Firestore (1 Gio stocké, 50 000 lectures et 20 000 écritures par jour) couvre largement un usage personnel, sans carte bancaire.
