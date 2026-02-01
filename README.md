# 🎯 MyTracker - Habit Tracker App

Une application mobile moderne et élégante pour suivre vos habitudes quotidiennes, avec un design professionnel et des statistiques détaillées. Interface épurée sans emojis, focus sur l'expérience utilisateur.

![Version](https://img.shields.io/badge/version-1.0-blue)
![React Native](https://img.shields.io/badge/React%20Native-0.81.5-61DAFB?logo=react)
![Expo](https://img.shields.io/badge/Expo-~54.0.0-000020?logo=expo)
![License](https://img.shields.io/badge/license-MIT-green)

## 📸 Screenshots

<!-- Ajoutez vos screenshots ici -->
<p align="center">
  <img src="screenshots/home.jpg" width="250" alt="Écran d'accueil" />
  <img src="screenshots/habits.jpg" width="250" alt="Gestion des habitudes" />
  <img src="screenshots/stats.jpg" width="250" alt="Statistiques" />
</p>

## ✨ Fonctionnalités principales

### Gestion des habitudes
- **Création personnalisée** avec catégories colorées et types (positive/négative)
- **Fréquences flexibles** : quotidien, hebdomadaire, mensuel
- **6 catégories** avec indicateurs visuels : Santé, Travail, Apprentissage, Bien-être, Social, Créatif
- **Réorganisation intuitive** par glisser-déposer
- **Modification de l'historique** : ajustez n'importe quel jour passé en un clic
- **Design épuré** : interface moderne sans emojis, focus sur la lisibilité

### Statistiques avancées
- **Rapport hebdomadaire** : vue calendaire du lundi au dimanche avec partage
- **Calendrier mensuel** interactif avec les vrais jours du mois
- **Séries (streaks)** : suivi de la série actuelle et record personnel
- **Comparaison mensuelle** avec évolution en pourcentage par rapport au mois précédent
- **Statistiques annuelles** : vue d'ensemble sur l'année complète
- **Partage professionnel** : exportez vos statistiques avec une carte visuelle élégante

### Interface & Design
- **2 thèmes soignés** : Nuit (dark) et Jour (light) avec transitions fluides
- **Design moderne** : interface épurée, professionnelle, sans emojis
- **Animations fluides** : transitions et interactions naturelles et réactives
- **Suivi d'humeur** quotidien avec 5 niveaux (visages expressifs)
- **Notifications élégantes** : toast design moderne en haut d'écran
- **Rappels quotidiens** personnalisables

### Système de badges
Débloquez 10 badges progressifs :
- **Débutant** : Premier pas, Série de 7 jours
- **Intermédiaire** : Série de 30 jours, Semaine parfaite
- **Avancé** : Série de 100 jours, Centurion
- **Expert** : Multitâche (5+ habitudes), Ambitieux (10+ habitudes)
- **Légende** : Pour les plus déterminés

### Gestion des données
- **Export CSV** pour analyse dans Excel/Google Sheets
- **Import/Export JSON** pour sauvegarde complète de vos données
- **Archives mensuelles** automatiques pour historique
- **Partage moderne** avec carte visuelle des statistiques hebdomadaires

## 🚀 Installation et lancement

### Prérequis
- Node.js (v14 ou supérieur) - [Télécharger](https://nodejs.org/)
- npm ou yarn
- Expo CLI : `npm install -g expo-cli`

**Pour tester l'app** :
- **Méthode recommandée** : Expo Go app ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) | [iOS](https://apps.apple.com/app/expo-go/id982107779))
- Alternative : Android Studio ou Xcode

### Installation locale

```bash
# 1. Cloner le repository
git clone https://github.com/JulienT25/mytracker.git
cd mytracker

# 2. Installer les dépendances
npm install
# ou avec yarn
yarn install

# 3. Lancer l'application
npm start
# ou avec expo directement
npx expo start

# Options de lancement
npm start -- --tunnel    # Pour accès via tunnel (sans réseau local)
npm start -- --android   # Lancer directement sur Android
npm start -- --ios       # Lancer directement sur iOS (macOS uniquement)
```

### Tester avec Expo Go (Recommandé)

1. **Installez Expo Go** sur votre smartphone
   - [Android - Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)
   - [iOS - App Store](https://apps.apple.com/app/expo-go/id982107779)

2. **Lancez le serveur de développement**
   ```bash
   npm start
   # ou
   npx expo start --tunnel
   ```

3. **Scannez le QR code**
   - Android : Scannez avec l'app Expo Go
   - iOS : Scannez avec l'appareil photo natif

L'application se chargera automatiquement sur votre appareil !

## 📦 Build APK/IPA pour production

### Configuration EAS Build

```bash
# 1. Installer EAS CLI
npm install -g eas-cli

# 2. Se connecter à Expo
eas login

# 3. Configurer le projet (si première fois)
eas build:configure
```

### Build Android (APK)

```bash
# Build de développement (APK)
eas build --platform android --profile preview

# Build de production (AAB pour Play Store)
eas build --platform android --profile production
```

### Build iOS (IPA)

```bash
# Build de développement
eas build --platform ios --profile preview

# Build de production (pour App Store)
eas build --platform ios --profile production
```

**Note** : Le build iOS nécessite un compte Apple Developer (99$/an).

### Télécharger votre build

Après le build :
1. Rendez-vous sur [expo.dev/accounts/[username]/projects/mytracker/builds](https://expo.dev)
2. Téléchargez l'APK ou l'IPA
3. Distribuez via :
   - **GitHub Releases** (recommandé pour open source)
   - **Google Drive** avec lien public
   - **Firebase App Distribution** (pour bêta-testeurs)
   - **TestFlight** (iOS uniquement)

### Alternative : Build local

```bash
# Android (génère APK local)
npx expo build:android -t apk

# iOS (nécessite macOS avec Xcode)
npx expo build:ios
```

## 🛠️ Technologies

### Core
- **React Native** 0.81.5 - Framework mobile cross-platform
- **Expo** ~54.0.0 - Toolchain et environnement de développement
- **React** 19.1.0 - Bibliothèque UI déclarative
- **React Hooks** - Gestion d'état moderne (useState, useEffect, useCallback, useMemo)

### Stockage & Données
- **AsyncStorage** - Stockage persistant local clé-valeur
- **Expo FileSystem** - Gestion des fichiers (export CSV/JSON)
- **Expo Sharing** - API de partage natif iOS/Android

### Notifications & Interactions
- **Expo Notifications** - Notifications push locales avec scheduling
- **Haptic Feedback** - Retours tactiles natifs
- Système de rappels quotidiens programmables

### UI/UX
- **StyleSheet API** - Styles optimisés React Native
- **Animated API** - Animations performantes 60fps
- **ScrollView & FlatList** - Listes optimisées et scrolling fluide
- **Modal & TouchableOpacity** - Composants interactifs natifs

### Fonctionnalités modernes
- Design sans emojis, interface épurée professionnelle
- Indicateurs visuels colorés (cercles avec points)
- Thèmes dynamiques (dark/light)
- Export de données (CSV pour Excel, JSON pour backup)
- Drag & Drop pour réorganisation
- Calendrier interactif avec gestion des jours réels du mois

## 📁 Structure du projet

```
habit-tracker/
├── App.js                          # Composant principal et logique métier
├── app.json                        # Configuration Expo/React Native
├── package.json                    # Dépendances et scripts
├── babel.config.js                 # Configuration Babel
├── eas.json                        # Configuration EAS Build
├── create-icon.js                  # Script génération d'icône
├── .gitignore                      # Fichiers ignorés par Git
├── LICENSE                         # Licence MIT
├── README.md                       # Documentation (ce fichier)
├── CONTRIBUTING.md                 # Guide de contribution
│
├── assets/                         # Ressources statiques
│   ├── icon.png                    # Icône de l'app (1024x1024)
│   ├── adaptive-icon.png           # Icône adaptive Android
│   ├── splash.png                  # Écran de démarrage
│   └── favicon.png                 # Favicon web
│
├── screenshots/                    # Screenshots pour documentation
│   ├── home.jpg                    # Écran d'accueil
│   ├── habits.jpg                  # Gestion des habitudes
│   ├── stats.jpg                   # Statistiques
│   └── settings.jpg                # Paramètres
│
└── .github/                        # Configuration GitHub
    ├── ISSUE_TEMPLATE/
    │   ├── bug_report.md           # Template signalement de bug
    │   └── feature_request.md      # Template demande de feature
    └── PULL_REQUEST_TEMPLATE.md    # Template pull request
```

### Architecture du code (App.js)

Le fichier principal est organisé en sections :

```javascript
// 1. Imports et constantes
import { ... } from 'react-native';
const THEMES = { ... };
const CATEGORIES = [ ... ];

// 2. Composants UI réutilisables
function HabitCard({ ... }) { ... }
function HabitModal({ ... }) { ... }
function SettingsScreen({ ... }) { ... }

// 3. Modals de statistiques
function WeeklyReport({ ... }) { ... }
function MonthlyStatsModal({ ... }) { ... }
function YearlyStatsModal({ ... }) { ... }

// 4. Composant principal App
export default function App() {
  // État et logique métier
  // Rendu de l'interface
}

// 5. Styles
const styles = StyleSheet.create({ ... });
```

## 🎨 Personnalisation

### Modifier les couleurs des thèmes

Les couleurs sont définies dans l'objet `THEMES` au début de [App.js](App.js) :

```javascript
const THEMES = {
  night: {
    background: '#0A0E27',      // Fond principal
    surface: '#1A1F3A',         // Cartes et surfaces
    primary: '#6366F1',         // Couleur d'accentuation
    success: '#10B981',         // Couleur de succès
    text: '#E2E8F0',           // Texte principal
    textSecondary: '#94A3B8',  // Texte secondaire
    border: '#2D3250',         // Bordures
  },
  day: {
    background: '#F8FAFC',
    surface: '#FFFFFF',
    primary: '#6366F1',
    // ...
  }
};
```

### Ajouter une catégorie personnalisée

Ajoutez une nouvelle entrée dans le tableau `CATEGORIES` :

```javascript
const CATEGORIES = [
  // Catégories existantes...
  { 
    id: 'custom',           // ID unique
    name: 'Ma Catégorie',   // Nom affiché
    color: '#FF5733'        // Couleur hexadécimale
  },
];
```

L'indicateur visuel (cercle coloré avec point) sera automatiquement généré.

### Personnaliser les badges

Modifiez le tableau `BADGES` pour ajuster les conditions ou ajouter de nouveaux badges :

```javascript
const BADGES = [
  { 
    id: 'custom_badge',
    name: 'Mon Badge',
    desc: 'Description de mon badge',
    color: '#FFD700',
    condition: (stats) => {
      // Logique personnalisée
      return stats.totalCompleted >= 50;
    }
  },
  // ...
];
```

### Changer les fréquences disponibles

Les fréquences prédéfinies sont dans `FREQUENCY_PRESETS` :

```javascript
const FREQUENCY_PRESETS = [
  { label: 'Quotidien', days: 7 },
  { label: 'Semaine (5j)', days: 5 },
  { label: '3 fois/semaine', days: 3 },
  // Ajoutez vos propres fréquences
  { label: 'Personnalisé', days: 4 },
];
```

### Modifier les notifications

Configuration des notifications dans la fonction `scheduleNotification` :

```javascript
await Notifications.scheduleNotificationAsync({
  content: {
    title: "Votre titre personnalisé",
    body: "Votre message personnalisé",
    sound: true,  // Son de notification
    priority: Notifications.AndroidNotificationPriority.HIGH,
  },
  trigger: {
    hour: 20,     // Heure (20h par défaut)
    minute: 0,    // Minutes
    repeats: true,
  },
});
```

## 🤝 Contribution

Les contributions sont les bienvenues et encouragées ! Que ce soit pour :
- 🐛 Signaler des bugs
- 💡 Proposer de nouvelles fonctionnalités
- 📝 Améliorer la documentation
- 🔧 Soumettre des corrections de code
- 🌍 Ajouter des traductions

### Comment contribuer

1. **Fork** le repository
2. **Créez** une branche pour votre fonctionnalité
   ```bash
   git checkout -b feature/ma-super-feature
   ```
3. **Committez** vos changements
   ```bash
   git commit -m 'feat: ajout de ma super feature'
   ```
4. **Push** vers votre fork
   ```bash
   git push origin feature/ma-super-feature
   ```
5. **Ouvrez** une Pull Request

### Guidelines

- Consultez [CONTRIBUTING.md](CONTRIBUTING.md) pour les détails
- Utilisez des commits clairs et descriptifs
- Testez vos changements sur Android et iOS si possible
- Respectez le style de code existant
- Ajoutez des commentaires pour le code complexe
- Mettez à jour la documentation si nécessaire

### Bon premier ticket

Cherchez les issues avec le label `good first issue` pour démarrer facilement !

## 📝 Roadmap & Idées futures

### Fonctionnalités prévues

- [ ] **Synchronisation cloud** (Firebase/Supabase)
  - Backup automatique dans le cloud
  - Synchronisation multi-appareils
  
- [ ] **Widget écran d'accueil**
  - Vue rapide des habitudes du jour
  - Actions rapides depuis l'écran d'accueil
  
- [ ] **Graphiques avancés**
  - Graphiques en courbe pour progression
  - Heatmap annuel style GitHub
  - Comparaisons par période
  
- [ ] **Objectifs à long terme**
  - Définir des objectifs sur plusieurs mois
  - Milestones et récompenses
  
- [ ] **Social & Communauté**
  - Partage de profils publics
  - Défis entre amis
  - Leaderboards optionnels
  
- [ ] **Intelligence & Insights**
  - Suggestions basées sur vos habitudes
  - Rappels intelligents selon votre historique
  - Analyse de corrélations (habitudes/humeur)
  
- [ ] **Internationalisation**
  - Support multi-langues (EN, FR, ES, DE)
  - Formats de date localisés
  
- [ ] **Accessibilité**
  - Mode daltonien
  - Support lecteur d'écran amélioré
  - Tailles de police ajustables
  
- [ ] **Améliorations UX**
  - Mode focus (masquer les distractions)
  - Thème automatique selon l'heure
  - Backup automatique programmable
  - Templates d'habitudes populaires

### Suggestions bienvenues !

Vous avez des idées ? [Ouvrez une issue](https://github.com/JulienT25/mytracker/issues/new?template=feature_request.md) avec le tag "enhancement".

## 🐛 Signalement de bugs

Vous avez trouvé un bug ? Aidez-nous à l'améliorer !

1. Vérifiez qu'il n'a pas déjà été signalé dans [les issues](https://github.com/JulienT25/mytracker/issues)
2. [Créez une nouvelle issue](https://github.com/JulienT25/mytracker/issues/new?template=bug_report.md)
3. Incluez :
   - Description détaillée du problème
   - Étapes pour reproduire le bug
   - Comportement attendu vs actuel
   - Screenshots si possible
   - Version de l'app et système d'exploitation
   - Logs d'erreur si disponibles

Plus vous fournissez d'informations, plus vite nous pourrons corriger le bug !

## ❓ Support & Questions

### FAQ

**Q : L'app est-elle disponible sur Play Store / App Store ?**  
R : Pas encore, mais vous pouvez installer l'APK directement ou utiliser Expo Go.

**Q : Mes données sont-elles synchronisées entre appareils ?**  
R : Pas encore. Pour l'instant, utilisez l'export/import JSON pour transférer vos données.

**Q : Comment sauvegarder mes données ?**  
R : Allez dans Réglages > Données > Exporter les données (JSON). Conservez ce fichier en sécurité.

**Q : L'app fonctionne-t-elle hors ligne ?**  
R : Oui, toutes les fonctionnalités sont disponibles hors ligne. Les données sont stockées localement.

**Q : Puis-je personnaliser les catégories ?**  
R : Actuellement, les 6 catégories sont fixes. Une version future permettra d'ajouter des catégories personnalisées.

**Q : Les notifications ne fonctionnent pas**  
R : Vérifiez que vous avez autorisé les notifications dans les paramètres de votre téléphone pour cette app.

### Besoin d'aide ?

- 📖 Consultez la [documentation complète](https://github.com/JulienT25/mytracker/wiki)
- 💬 [Ouvrez une discussion](https://github.com/JulienT25/mytracker/discussions)
- 🐛 [Signalez un bug](https://github.com/JulienT25/mytracker/issues/new?template=bug_report.md)

## 📄 Licence

Ce projet est sous licence MIT. Vous êtes libre de :

- ✅ Utiliser le code à des fins commerciales
- ✅ Modifier le code source
- ✅ Distribuer des versions modifiées
- ✅ Utiliser en privé

**Conditions** :
- Inclure la licence et le copyright dans toute copie
- Les modifications ne sont pas garanties

Voir le fichier [LICENSE](LICENSE) pour plus de détails.

```
MIT License - Copyright (c) 2026 Julien
```

## 👤 Auteur

**Julien**

- 💻 GitHub: [@JulienT25](https://github.com/JulienT25)
- 📧 Email: votre.email@example.com
- 🐦 Twitter: [@votre-handle](https://twitter.com/votre-handle) (optionnel)
- 💼 LinkedIn: [Votre Profil](https://linkedin.com/in/votre-profil) (optionnel)

N'hésitez pas à me contacter pour toute question ou suggestion !

## 🙏 Remerciements

- **React Native & Expo** - Pour le framework et les outils fantastiques
- **Communauté open source** - Pour l'inspiration et les ressources
- **Bêta-testeurs** - Pour leurs retours précieux
- **Contributors** - Merci à tous ceux qui contribuent au projet

### Inspirations design

- Tendances UI/UX modernes (Glassmorphism, Neumorphism)
- Apps de productivité populaires
- Principes de design épuré et minimaliste

## ⭐ Remerciement spécial

Si ce projet vous aide ou vous plaît :
- ⭐ **Star** le repository
- 🍴 **Fork** pour vos propres projets
- 📢 **Partagez** avec d'autres développeurs
- 💬 **Contribuez** en ouvrant des issues ou PRs

Chaque étoile motive à continuer d'améliorer le projet ! 🚀

---

<p align="center">
  <b>Développé avec ❤️ et React Native</b><br>
  <sub>MyTracker - Suivez vos habitudes, transformez votre vie</sub>
</p>

<p align="center">
  <a href="#-mytracker---habit-tracker-app">Retour en haut ⬆️</a>
</p>
