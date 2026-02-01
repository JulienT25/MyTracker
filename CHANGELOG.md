# Changelog

Toutes les modifications notables de MyTracker seront documentées dans ce fichier.

Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/),
et ce projet adhère au [Semantic Versioning](https://semver.org/lang/fr/).

## [Non publié]

### À venir
- Synchronisation cloud (Firebase/Supabase)
- Widget écran d'accueil
- Graphiques avancés de progression
- Support multi-langues

---

## [1.0.0] - 2026-01-22

### 🎉 Première version publique

#### Fonctionnalités principales
- ✅ **Gestion d'habitudes** : Création, modification, suppression et réorganisation par drag & drop
- 📊 **Statistiques complètes** : Vues hebdomadaire, mensuelle et annuelle avec graphiques
- 📅 **Calendrier interactif** : Modification de l'historique sur n'importe quel jour passé
- 🔥 **Système de séries** : Suivi des streaks actuels et records personnels
- 🏆 **Badges** : 10 badges déblocables selon vos accomplissements
- 😊 **Suivi d'humeur** : Enregistrement quotidien de votre humeur (5 niveaux)
- 🎨 **Deux thèmes** : Mode Nuit (dark) et Jour (light) avec transitions fluides
- 🔔 **Notifications** : Rappels quotidiens personnalisables
- 💾 **Export/Import** : Sauvegarde en JSON et export CSV pour Excel
- 📱 **Partage** : Carte visuelle des statistiques hebdomadaires

#### Interface
- Design moderne et épuré sans emojis
- Indicateurs visuels avec cercles colorés
- 6 catégories prédéfinies (Santé, Travail, Apprentissage, Bien-être, Social, Créatif)
- Types d'habitudes : positives et négatives
- Fréquences flexibles : quotidien, hebdomadaire, mensuel

#### Technique
- React Native 0.81.5
- Expo SDK ~54.0.0
- AsyncStorage pour stockage local
- Support Android et iOS

---

## Format des versions

### [X.Y.Z] - AAAA-MM-JJ

**Types de changements** :
- `Ajouté` - Nouvelles fonctionnalités
- `Modifié` - Changements de fonctionnalités existantes
- `Déprécié` - Fonctionnalités bientôt retirées
- `Retiré` - Fonctionnalités retirées
- `Corrigé` - Corrections de bugs
- `Sécurité` - Corrections de vulnérabilités

**Versioning** :
- Version MAJEURE (X) : changements incompatibles avec versions précédentes
- Version MINEURE (Y) : nouvelles fonctionnalités rétrocompatibles
- Version PATCH (Z) : corrections de bugs rétrocompatibles
