# 🤝 Guide de contribution

Merci de votre intérêt pour contribuer à MyTracker ! Ce guide vous aidera à démarrer.

## 📋 Table des matières

- [Code de conduite](#code-de-conduite)
- [Comment contribuer](#comment-contribuer)
- [Processus de développement](#processus-de-développement)
- [Style de code](#style-de-code)
- [Commits](#commits)
- [Pull Requests](#pull-requests)

## 🤗 Code de conduite

En participant à ce projet, vous acceptez de respecter les autres contributeurs et de maintenir un environnement accueillant et professionnel.

## 💡 Comment contribuer

### Signaler un bug

1. Vérifiez que le bug n'a pas déjà été signalé dans les [Issues](https://github.com/JulienT25/mytracker/issues)
2. Créez une nouvelle issue avec le template "Bug Report"
3. Incluez :
   - Description claire du problème
   - Étapes pour reproduire
   - Comportement attendu vs actuel
   - Screenshots si possible
   - Version de l'app et OS

### Proposer une fonctionnalité

1. Vérifiez que la fonctionnalité n'est pas déjà proposée
2. Créez une issue avec le template "Feature Request"
3. Décrivez clairement la fonctionnalité et son utilité
4. Discutez de l'implémentation avec les mainteneurs

### Contribuer au code

1. **Fork** le repository
2. **Clone** votre fork :
   ```bash
   git clone https://github.com/votre-username/mytracker.git
   cd mytracker
   ```
3. **Installez** les dépendances :
   ```bash
   npm install
   ```
4. **Créez** une branche :
   ```bash
   git checkout -b feature/ma-nouvelle-fonctionnalite
   ```
5. **Développez** et testez vos changements
6. **Committez** avec des messages clairs
7. **Push** vers votre fork
8. **Ouvrez** une Pull Request

## 🔧 Processus de développement

### Configuration

```bash
# Installer les dépendances
npm install

# Lancer en mode développement
npm start

# Tester sur un appareil
# Scannez le QR code avec Expo Go
```

### Tests

Avant de soumettre :
- ✅ L'app démarre sans erreur
- ✅ Toutes les fonctionnalités testées fonctionnent
- ✅ Pas de warnings dans la console
- ✅ Interface responsive sur différentes tailles d'écran
- ✅ Thèmes light et dark testés

## 🎨 Style de code

### JavaScript/React

```javascript
// ✅ Bon
const handlePress = () => {
  console.log('Pressed');
};

// ❌ Éviter
const handlePress = () => { console.log('Pressed'); };
```

### Composants React Native

```javascript
// ✅ Bon - Composant fonctionnel avec hooks
function MyComponent({ title, onPress }) {
  const [count, setCount] = useState(0);
  
  return (
    <TouchableOpacity onPress={onPress}>
      <Text>{title}</Text>
    </TouchableOpacity>
  );
}

// ✅ Bon - Styles séparés
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
});
```

### Conventions de nommage

- **Variables/Functions** : `camelCase`
- **Composants** : `PascalCase`
- **Constantes** : `UPPER_SNAKE_CASE`
- **Fichiers** : `kebab-case.js` ou `PascalCase.js` pour composants

## 📝 Commits

### Format

```
type(scope): description courte

Description détaillée si nécessaire

Fixes #123
```

### Types

- **feat**: Nouvelle fonctionnalité
- **fix**: Correction de bug
- **docs**: Documentation
- **style**: Formatage, style (pas de changement de code)
- **refactor**: Refactoring du code
- **perf**: Amélioration de performance
- **test**: Ajout/modification de tests
- **chore**: Maintenance, dépendances

### Exemples

```bash
feat(habits): add drag and drop reordering
fix(stats): correct weekly streak calculation
docs(readme): update installation instructions
style(app): format code with prettier
refactor(storage): simplify AsyncStorage operations
```

## 🔀 Pull Requests

### Checklist

Avant de soumettre votre PR :

- [ ] Mon code suit le style du projet
- [ ] J'ai testé mes changements
- [ ] J'ai mis à jour la documentation si nécessaire
- [ ] Mes commits ont des messages clairs
- [ ] Il n'y a pas de conflits avec la branche main
- [ ] L'app fonctionne sur Android et iOS (si possible)

### Description

Incluez dans votre PR :
- **Quoi** : Qu'est-ce qui change ?
- **Pourquoi** : Pourquoi ce changement est nécessaire ?
- **Comment** : Comment avez-vous implémenté le changement ?
- **Tests** : Comment avez-vous testé ?
- **Screenshots** : Si changement visuel

### Template

```markdown
## Description
Brève description des changements

## Type de changement
- [ ] Bug fix
- [ ] Nouvelle fonctionnalité
- [ ] Breaking change
- [ ] Documentation

## Comment tester
1. Lancer l'app
2. Aller dans...
3. Vérifier que...

## Screenshots
(Si applicable)

## Checklist
- [ ] Code testé
- [ ] Documentation mise à jour
- [ ] Pas de warnings
```

## 🚀 Processus de review

1. Un mainteneur reviewera votre PR
2. Des changements peuvent être demandés
3. Une fois approuvée, votre PR sera mergée
4. Votre contribution sera mentionnée dans les release notes !

## ❓ Questions

Des questions ? N'hésitez pas à :
- Ouvrir une issue de type "Question"
- Contacter les mainteneurs

## 🙏 Merci !

Chaque contribution compte et aide à améliorer MyTracker pour tous ! 🎉
