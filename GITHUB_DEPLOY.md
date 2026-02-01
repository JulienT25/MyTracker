# 📋 Checklist de déploiement GitHub

Ce fichier vous guide pas à pas pour publier MyTracker sur GitHub.

## ✅ Avant de publier

### 1. Vérifier le code

- [ ] L'app fonctionne sans erreurs
- [ ] Tous les fichiers sensibles sont dans `.gitignore`
- [ ] Pas de clés API, tokens ou secrets dans le code
- [ ] Les dépendances sont à jour : `npm audit`
- [ ] Code testé sur Android et/ou iOS

### 2. Préparer la documentation

- [ ] README.md complété et à jour
- [ ] Screenshots ajoutés dans `screenshots/`
- [ ] CHANGELOG.md reflète la version actuelle
- [ ] LICENSE contient vos informations
- [✅] Remplacer tous les `votre-username` par votre vrai username GitHub
- [✅] Remplacer `votre.email@example.com` par votre vraie adresse

### 3. Vérifier les fichiers

```bash
# Ces fichiers doivent exister :
✓ README.md
✓ LICENSE
✓ .gitignore
✓ CONTRIBUTING.md
✓ CODE_OF_CONDUCT.md
✓ CHANGELOG.md
✓ SECURITY.md
✓ QUICKSTART.md
✓ .github/ISSUE_TEMPLATE/bug_report.md
✓ .github/ISSUE_TEMPLATE/feature_request.md
✓ .github/PULL_REQUEST_TEMPLATE.md
✓ .github/workflows/ci.yml
```

## 🚀 Publication sur GitHub

### Option A : Nouveau repository (Interface Web)

1. **Créer le repository**
   - Allez sur [github.com/new](https://github.com/new)
   - Nom : `mytracker` ou `habit-tracker`
   - Description : "Application mobile moderne pour suivre vos habitudes quotidiennes - React Native & Expo"
   - Visibilité : **Public** (recommandé pour open source)
   - ❌ Ne pas initialiser avec README, .gitignore ou license

2. **Pousser le code existant**
   ```bash
   cd c:\Users\Julien\OneDrive\Bureau\VS\habit-tracker
   
   # Initialiser Git (si pas déjà fait)
   git init
   
   # Ajouter tous les fichiers
   git add .
   
   # Premier commit
   git commit -m "🎉 Initial commit - MyTracker v2.0"
   
   # Lier au repository GitHub
   git remote add origin https://github.com/VOTRE-USERNAME/mytracker.git
   
   # Pousser
   git branch -M main
   git push -u origin main
   ```

### Option B : Avec GitHub CLI

```bash
# Installer GitHub CLI : https://cli.github.com/

# Se connecter
gh auth login

# Créer et pousser
gh repo create mytracker --public --source=. --remote=origin --push
```

## 📝 Après publication

### 1. Configurer le repository

Sur GitHub, allez dans **Settings** :

#### About (en haut à droite)
- [ ] Ajouter la description
- [ ] Ajouter le website (si vous en avez un)
- [ ] Ajouter les topics : `react-native`, `expo`, `habit-tracker`, `mobile-app`, `android`, `ios`, `productivity`

#### Repository Settings
- [ ] Features : Cocher **Issues** et **Discussions**
- [ ] Pull Requests : Cocher **Allow squash merging**
- [ ] Danger Zone : Vérifier que le repo est bien **Public**

### 2. Ajouter des badges

Le README contient déjà des badges, mais vous pouvez en ajouter :

```markdown
![GitHub stars](https://img.shields.io/github/stars/JulienT25/mytracker?style=social)
![GitHub forks](https://img.shields.io/github/forks/JulienT25/mytracker?style=social)
![GitHub issues](https://img.shields.io/github/issues/JulienT25/mytracker)
![GitHub license](https://img.shields.io/github/license/JulienT25/mytracker)
```

### 3. Créer une Release

```bash
# Créer un tag
git tag -a v2.0.0 -m "Release v2.0.0 - Redesign complet"
git push origin v2.0.0
```

Ou via l'interface GitHub :
1. Allez dans **Releases** > **Create a new release**
2. Tag : `v2.0.0`
3. Title : `MyTracker v2.0.0 - Redesign Professionnel`
4. Description : Copiez depuis CHANGELOG.md
5. Attachez l'APK si vous l'avez buildé
6. Publiez

### 4. Activer GitHub Pages (optionnel)

Si vous voulez une page web pour le projet :
1. Settings > Pages
2. Source : Deploy from a branch
3. Branch : `main` / `docs` (créez un dossier docs avec index.html)

### 5. Configurer les Discussions

1. Settings > Features > Cocher **Discussions**
2. Créer des catégories :
   - 💡 Ideas (Idées de features)
   - 🙏 Q&A (Questions)
   - 📣 Announcements (Annonces)
   - 💬 General (Discussions générales)

### 6. Ajouter un README profile (optionnel)

Épinglez le repository sur votre profil GitHub.

## 📱 Build et distribution APK

### 1. Build avec EAS

```bash
# Installer EAS CLI
npm install -g eas-cli

# Se connecter à Expo
eas login

# Configurer (première fois)
eas build:configure

# Build Android
eas build --platform android --profile preview
```

### 2. Télécharger l'APK

Une fois le build terminé :
- Téléchargez l'APK depuis [expo.dev](https://expo.dev)
- Ou utilisez : `eas build:download`

### 3. Ajouter à GitHub Release

1. Allez dans votre Release (ex: v2.0.0)
2. **Edit release**
3. **Attach binaries** : Glissez-déposez votre APK
4. Nommez-le : `mytracker-v2.0.0.apk`
5. **Update release**

### 4. Mettre à jour le README

```markdown
## 📥 Téléchargement

### Android
[📥 Télécharger MyTracker v1.0.0 APK](https://github.com/JulienT25/mytracker/releases/latest/download/mytracker-v1.0.0.apk)

**Installation** :
1. Téléchargez l'APK
2. Autorisez l'installation depuis des sources inconnues
3. Installez et profitez !
```

## 🔄 Workflow de mise à jour

Pour les futures mises à jour :

```bash
# 1. Faire vos modifications
git add .
git commit -m "feat: ajout de nouvelle fonctionnalité"

# 2. Mettre à jour le CHANGELOG.md

# 3. Mettre à jour la version dans package.json
# "version": "2.1.0"

# 4. Créer un tag
git tag -a v2.1.0 -m "Release v2.1.0"

# 5. Pousser
git push origin main
git push origin v2.1.0

# 6. Créer une release sur GitHub avec le nouveau tag

# 7. Build et attacher l'APK
eas build --platform android --profile preview
```

## 🎯 Checklist finale

Avant de considérer le projet comme "publié" :

- [ ] Repository créé et code poussé
- [ ] README avec screenshots
- [ ] Tous les fichiers de documentation présents
- [ ] Topics/tags ajoutés au repository
- [ ] Issues et Discussions activés
- [ ] Release v2.0.0 créée
- [ ] APK buildé et attaché à la release
- [ ] Liens dans le README fonctionnels
- [ ] Pas d'informations sensibles dans le code public
- [ ] Code of Conduct et Contributing guides en place
- [ ] License correcte

## 📣 Promouvoir le projet

Une fois publié :

- [ ] Poster sur Reddit : r/reactnative, r/expo, r/productivity
- [ ] Tweeter avec hashtags : #ReactNative #Expo #HabitTracker
- [ ] Ajouter sur des listes "awesome" : awesome-react-native
- [ ] Partager sur Dev.to, Hashnode
- [ ] Annoncer sur Discord/Slack React Native
- [ ] Ajouter sur Product Hunt (optionnel)

## 🎉 Félicitations !

Votre projet est maintenant open source et accessible à tous ! 🚀

---

**Ressources utiles** :
- [GitHub Docs](https://docs.github.com)
- [Expo Docs](https://docs.expo.dev)
- [Semantic Versioning](https://semver.org)
- [Keep a Changelog](https://keepachangelog.com)
