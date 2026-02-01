# 🚀 Guide de démarrage rapide

Ce guide vous aidera à installer et lancer MyTracker en quelques minutes.

## 📋 Prérequis

Avant de commencer, assurez-vous d'avoir :
- ✅ **Node.js** v14 ou supérieur ([Télécharger](https://nodejs.org/))
- ✅ **npm** ou **yarn** (inclus avec Node.js)
- ✅ **Smartphone** Android ou iOS

## 🎯 Installation en 3 étapes

### 1️⃣ Télécharger le projet

```bash
# Cloner le repository
git clone https://github.com/JulienT25/mytracker.git

# Aller dans le dossier
cd mytracker
```

### 2️⃣ Installer les dépendances

```bash
# Avec npm
npm install

# OU avec yarn
yarn install
```

### 3️⃣ Lancer l'application

```bash
# Démarrer le serveur de développement
npm start

# OU
npx expo start
```

Un QR code apparaîtra dans votre terminal et votre navigateur.

## 📱 Tester sur votre smartphone

### Option A : Expo Go (Recommandé - Le plus simple)

1. **Téléchargez Expo Go** sur votre smartphone :
   - 🤖 [Android - Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)
   - 🍎 [iOS - App Store](https://apps.apple.com/app/expo-go/id982107779)

2. **Scannez le QR code** :
   - Android : Ouvrez Expo Go et scannez directement
   - iOS : Utilisez l'appareil photo natif puis ouvrez dans Expo Go

3. **L'app se charge automatiquement** 🎉

### Option B : Émulateur (Pour développeurs)

#### Android Studio
```bash
npm start -- --android
```

#### Xcode (macOS uniquement)
```bash
npm start -- --ios
```

## 🎨 Premiers pas dans l'app

### Créer votre première habitude

1. Appuyez sur le bouton **+** (coin inférieur droit)
2. Remplissez les informations :
   - **Nom** : ex. "Méditation"
   - **Type** : Positive ou Négative
   - **Catégorie** : Bien-être (cercle rose)
   - **Fréquence** : Quotidien (7 jours/semaine)
3. Appuyez sur **Créer l'habitude**

### Marquer une habitude comme complétée

- Appuyez sur le cercle à gauche du nom de l'habitude
- Il devient vert avec une coche ✓
- Votre série (streak) s'incrémente !

### Consulter vos statistiques

- Appuyez sur **Stats** en bas de l'écran
- Explorez :
  - 📊 **Rapport hebdomadaire** : Vue du lundi au dimanche
  - 📅 **Stats mensuelles** : Calendrier interactif
  - 📈 **Stats annuelles** : Vue d'ensemble de l'année
  - 🏆 **Badges** : Vos accomplissements

### Personnaliser l'apparence

1. Appuyez sur **Réglages** (icône engrenage en haut à droite)
2. Section **Apparence** :
   - Choisissez entre thème **Nuit** ou **Jour**
3. Section **Notifications** :
   - Activez les rappels quotidiens
   - Choisissez l'heure

## 🔧 Commandes utiles

```bash
# Lancer en mode développement
npm start

# Lancer avec tunnel (pas besoin de réseau local)
npm start -- --tunnel

# Effacer le cache et relancer
npm start -- --clear

# Lancer directement sur Android
npm start -- --android

# Lancer directement sur iOS (macOS)
npm start -- --ios
```

## ❓ Problèmes courants

### Le QR code ne fonctionne pas
```bash
# Lancez en mode tunnel
npm start -- --tunnel
```

### Erreur "Metro bundler"
```bash
# Effacez le cache
rm -rf node_modules
npm install
npm start -- --clear
```

### "Unable to resolve module"
```bash
# Réinstallez les dépendances
rm -rf node_modules package-lock.json
npm install
```

### Notifications ne fonctionnent pas
- Vérifiez les permissions dans les réglages de votre téléphone
- Sur iOS, les notifications ne fonctionnent pas dans Expo Go (nécessite build)

## 📚 Ressources supplémentaires

- 📖 [README complet](README.md)
- 🤝 [Guide de contribution](CONTRIBUTING.md)
- 📝 [Changelog](CHANGELOG.md)
- 🐛 [Signaler un bug](https://github.com/JulienT25/mytracker/issues/new?template=bug_report.md)
- 💡 [Proposer une feature](https://github.com/JulienT25/mytracker/issues/new?template=feature_request.md)

## 🎉 Vous êtes prêt !

MyTracker est maintenant opérationnel sur votre appareil. Commencez à suivre vos habitudes et à transformer votre vie ! 💪

---

**Besoin d'aide ?** Ouvrez une [issue](https://github.com/JulienT25/mytracker/issues) ou consultez la [documentation complète](README.md).
