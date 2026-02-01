# 📸 Screenshots

Ce dossier contient les captures d'écran de l'application MyTracker pour la documentation GitHub.

## 📋 Screenshots requis

Pour que la documentation soit complète, ajoutez les captures suivantes :

### 1. `home.jpg` - Écran d'accueil
- Vue principale avec liste des habitudes
- Montrer quelques habitudes (certaines complétées, d'autres non)
- Afficher les séries (streaks)
- Visible : FAB (+), Header avec titre et boutons

**Conseils** :
- Utilisez des données réalistes (pas "Test 1", "Test 2")
- Capturez en thème sombre (Nuit) pour uniformité
- Résolution : ~1080x2400px (portrait)

### 2. `habits.jpg` - Modal de création/édition
- Modal ouvert pour créer une nouvelle habitude
- Tous les champs visibles
- Montrer la sélection de catégorie avec les cercles colorés

**Conseils** :
- Remplissez partiellement le formulaire
- Montrez le design épuré sans emojis
- Capturez le clavier si possible

### 3. `stats.jpg` - Statistiques
- Vue des statistiques (hebdomadaire, mensuelle ou annuelle)
- Graphiques et données visibles
- Pourcentages et comparaisons

**Conseils** :
- Utilisez des données accumulées (pas de stats vides)
- Montrez le calendrier mensuel si possible
- Capturez avec plusieurs habitudes pour rendre intéressant

### 4. `settings.jpg` - Paramètres
- Écran des réglages complet
- Montrer les sections : Général, Apparence, Notifications, Préférences
- Indicateurs visuels (cercles colorés avec points)

**Conseils** :
- Défilez pour montrer plusieurs sections
- Capture nette et centrée
- Thème sombre pour cohérence

### 5. `badges.jpg` (Optionnel)
- Modal des badges débloqués
- Montrer plusieurs badges pour progression

### 6. `weekly-report.jpg` (Optionnel)
- Rapport hebdomadaire avec carte de partage
- Vue du lundi au dimanche
- Bouton de partage visible

## 🎨 Directives de capture

### Format
- **Format** : JPG ou PNG
- **Orientation** : Portrait (vertical)
- **Résolution** : 1080x2400px minimum (ratio 9:16)
- **Taille de fichier** : < 500KB par image (optimisé pour web)

### Qualité
- ✅ Images nettes et claires
- ✅ Pas de barre de notifications avec infos personnelles
- ✅ Pas d'heure/date sensible visible
- ✅ Luminosité correcte
- ✅ Pas de reflets ou flou

### Contenu
- ✅ Données réalistes et pertinentes
- ✅ Plusieurs habitudes pour montrer la richesse
- ✅ Stats avec progression visible
- ✅ Thème cohérent (de préférence "Nuit")
- ❌ Pas de données de test évidentes
- ❌ Pas de contenu NSFW ou inapproprié

## 📱 Comment capturer

### Sur Android
1. Boutons **Volume Bas + Power** simultanément
2. Les screenshots sont dans `Photos > Screenshots`

### Sur iOS
- **iPhone avec Face ID** : Bouton Latéral + Volume Haut
- **iPhone avec bouton Home** : Bouton Power + Home

### Dans Expo Go
Les captures natives fonctionnent normalement dans Expo Go.

## 🖼️ Optimisation des images

Avant de commit, optimisez vos images :

```bash
# Avec ImageMagick (si installé)
convert home.png -quality 85 home.jpg
convert home.jpg -resize 1080x2400 home.jpg

# Ou utilisez des outils en ligne
# - TinyPNG.com
# - Squoosh.app
# - ImageOptim (macOS)
```

## 📐 Dimensions recommandées

Pour le README, les images seront affichées à **250px de largeur**. Les dimensions originales devraient être :
- Largeur : 1080px minimum
- Hauteur : 2400px minimum
- Ratio : 9:16 (smartphone moderne)

## ✅ Checklist avant commit

- [ ] Toutes les images nécessaires sont présentes
- [ ] Format JPG avec compression ~85%
- [ ] Taille de fichier < 500KB par image
- [ ] Noms de fichiers en minuscules : `home.jpg`, `stats.jpg`, etc.
- [ ] Pas d'informations personnelles sensibles
- [ ] Qualité d'image nette et professionnelle
- [ ] Thème cohérent sur toutes les captures

## 📝 Mise à jour du README

Une fois les screenshots ajoutés, mettez à jour le README.md :

```markdown
## 📸 Screenshots

<p align="center">
  <img src="screenshots/home.jpg" width="250" alt="Écran d'accueil" />
  <img src="screenshots/habits.jpg" width="250" alt="Gestion des habitudes" />
  <img src="screenshots/stats.jpg" width="250" alt="Statistiques" />
</p>
```

---

**Note** : Ces images sont essentielles pour donner aux visiteurs un aperçu rapide de l'app. Prenez le temps de capturer des screenshots de qualité professionnelle ! 📸✨
