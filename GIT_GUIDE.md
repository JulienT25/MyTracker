# 📚 Guide Git - MyTracker

Guide rapide des commandes Git pour contribuer à MyTracker.

## 🚀 Premier démarrage

### Cloner le repository

```bash
# HTTPS (recommandé pour commencer)
git clone https://github.com/JulienT25/mytracker.git
cd mytracker

# SSH (si configuré)
git clone git@github.com:JulienT25/mytracker.git
cd mytracker
```

### Configuration initiale

```bash
# Votre identité
git config user.name "Julien"
git config user.email "julien.turbelin@outlook.fr"

# Vérifier la configuration
git config --list
```

## 📝 Workflow basique

### 1. Vérifier l'état

```bash
# Voir les fichiers modifiés
git status

# Voir les différences
git diff

# Voir les différences d'un fichier spécifique
git diff App.js
```

### 2. Ajouter des changements

```bash
# Ajouter un fichier spécifique
git add App.js

# Ajouter tous les fichiers modifiés
git add .

# Ajouter tous les fichiers d'un dossier
git add screenshots/
```

### 3. Commiter

```bash
# Commit avec message court
git commit -m "fix: correction du bug de notifications"

# Commit avec message détaillé
git commit -m "feat: ajout du mode sombre automatique" -m "Le thème change maintenant automatiquement selon l'heure du jour"

# Modifier le dernier commit (avant push)
git commit --amend
```

### 4. Pousser vers GitHub

```bash
# Premier push
git push -u origin main

# Push suivants
git push

# Push d'une branche spécifique
git push origin feature/ma-feature
```

## 🌿 Gestion des branches

### Créer et utiliser des branches

```bash
# Créer une nouvelle branche
git branch feature/nouvelle-fonctionnalité

# Changer de branche
git checkout feature/nouvelle-fonctionnalité

# Créer et changer en une commande
git checkout -b feature/nouvelle-fonctionnalité

# Voir toutes les branches
git branch -a

# Voir la branche actuelle
git branch --show-current
```

### Fusionner des branches

```bash
# Retourner sur main
git checkout main

# Mettre à jour main depuis GitHub
git pull origin main

# Fusionner votre branche
git merge feature/nouvelle-fonctionnalité

# Pousser le merge
git push
```

### Supprimer une branche

```bash
# Supprimer localement (après merge)
git branch -d feature/nouvelle-fonctionnalité

# Forcer la suppression
git branch -D feature/ancienne-fonctionnalité

# Supprimer sur GitHub
git push origin --delete feature/nouvelle-fonctionnalité
```

## 🔄 Mettre à jour votre code

### Récupérer les changements

```bash
# Récupérer sans fusionner
git fetch origin

# Récupérer et fusionner
git pull origin main

# Avec rebase (garde l'historique propre)
git pull --rebase origin main
```

### Résoudre les conflits

```bash
# 1. Tirer les changements
git pull origin main
# Conflit détecté !

# 2. Ouvrir les fichiers en conflit
# Cherchez les marqueurs : <<<<<<< HEAD

# 3. Résoudre manuellement les conflits

# 4. Marquer comme résolu
git add fichier-conflictuel.js

# 5. Finaliser le merge
git commit -m "merge: résolution des conflits avec main"

# 6. Pousser
git push
```

## 🏷️ Tags et Releases

### Créer un tag

```bash
# Tag annoté (recommandé)
git tag -a v2.0.0 -m "Release v2.0.0 - Redesign complet"

# Tag léger
git tag v2.0.0

# Voir tous les tags
git tag

# Pousser un tag
git push origin v2.0.0

# Pousser tous les tags
git push --tags
```

### Supprimer un tag

```bash
# Supprimer localement
git tag -d v2.0.0

# Supprimer sur GitHub
git push origin --delete v2.0.0
```

## 📜 Historique

### Voir l'historique

```bash
# Historique complet
git log

# Format compact
git log --oneline

# Avec graphique
git log --oneline --graph --all

# Derniers N commits
git log -n 5

# Historique d'un fichier
git log -- App.js

# Qui a modifié quelle ligne
git blame App.js
```

## ↩️ Annuler des changements

### Avant le commit

```bash
# Annuler les modifications d'un fichier
git checkout -- App.js

# Annuler tous les changements non commités
git checkout .

# Retirer un fichier du staging
git reset App.js

# Retirer tous les fichiers du staging
git reset
```

### Après le commit (local)

```bash
# Annuler le dernier commit (garde les changements)
git reset --soft HEAD~1

# Annuler le dernier commit (supprime les changements)
git reset --hard HEAD~1

# Annuler N commits en arrière
git reset --soft HEAD~3
```

### Après le push (public)

```bash
# Créer un commit qui annule
git revert HEAD

# Annuler un commit spécifique
git revert abc123
```

## 🔍 Utilitaires

### Nettoyer le dépôt

```bash
# Voir ce qui sera nettoyé
git clean -n

# Supprimer les fichiers non suivis
git clean -f

# Supprimer aussi les dossiers
git clean -fd
```

### Sauvegarder temporairement

```bash
# Mettre de côté les changements
git stash

# Voir les stashes
git stash list

# Récupérer le dernier stash
git stash pop

# Récupérer un stash spécifique
git stash apply stash@{0}

# Supprimer un stash
git stash drop stash@{0}
```

### Rechercher dans l'historique

```bash
# Rechercher dans les commits
git log --grep="notification"

# Rechercher dans le code
git log -S "AsyncStorage"

# Voir qui a introduit un bug
git bisect start
git bisect bad  # commit actuel est mauvais
git bisect good v1.0.0  # cette version était bonne
# Git teste les commits entre les deux
```

## 📋 Messages de commit

### Convention de nommage

```bash
# Format
type(scope): description courte

# Types
feat: nouvelle fonctionnalité
fix: correction de bug
docs: documentation
style: formatage, pas de changement de code
refactor: refonte du code
perf: amélioration de performance
test: ajout/modification de tests
chore: maintenance, dépendances

# Exemples
git commit -m "feat(habits): ajout du drag and drop"
git commit -m "fix(stats): correction du calcul de streak"
git commit -m "docs(readme): mise à jour installation"
git commit -m "style(app): formatage avec prettier"
git commit -m "refactor(storage): simplification AsyncStorage"
git commit -m "perf(render): optimisation des rendus"
git commit -m "chore(deps): mise à jour des dépendances"
```

## 🚨 Commandes d'urgence

### Tout est cassé !

```bash
# Annuler TOUS les changements locaux
git reset --hard HEAD
git clean -fd

# Repartir du dernier commit GitHub
git fetch origin
git reset --hard origin/main
```

### J'ai commité sur la mauvaise branche !

```bash
# 1. Noter le hash du commit
git log --oneline

# 2. Changer de branche
git checkout bonne-branche

# 3. Cherry-pick le commit
git cherry-pick abc123

# 4. Retourner sur l'ancienne branche
git checkout mauvaise-branche

# 5. Annuler le commit
git reset --hard HEAD~1
```

### J'ai push des secrets par accident !

```bash
# 1. Supprimer le fichier
git rm fichier-avec-secret.env

# 2. Commit
git commit -m "chore: suppression fichier avec secrets"

# 3. Ajouter au .gitignore
echo "*.env" >> .gitignore
git add .gitignore
git commit -m "chore: ajout .env au gitignore"

# 4. Push
git push

# 5. IMPORTANT : Révoquer les secrets exposés !
# Les changer dans vos services
```

## 📚 Ressources

- [Pro Git Book](https://git-scm.com/book/fr/v2)
- [Git Cheat Sheet](https://education.github.com/git-cheat-sheet-education.pdf)
- [GitHub Docs](https://docs.github.com)
- [Conventional Commits](https://www.conventionalcommits.org)

## 💡 Tips

```bash
# Alias utiles à ajouter dans ~/.gitconfig
[alias]
  st = status
  co = checkout
  br = branch
  ci = commit
  unstage = reset HEAD --
  last = log -1 HEAD
  visual = log --oneline --graph --all --decorate

# Utilisation
git st  # au lieu de git status
git co main  # au lieu de git checkout main
```

---

**Besoin d'aide ?** Consultez `git help <commande>` ou la [documentation Git](https://git-scm.com/doc).
