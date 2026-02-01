# 🔒 Politique de sécurité

## Versions supportées

Les versions suivantes de MyTracker reçoivent actuellement des mises à jour de sécurité :

| Version | Supportée          |
| ------- | ------------------ |
| 2.x     | ✅ Oui             |
| 1.x     | ⚠️ Correctifs critiques uniquement |
| < 1.0   | ❌ Non             |

## 🐛 Signaler une vulnérabilité

La sécurité de MyTracker est importante. Si vous découvrez une vulnérabilité de sécurité, merci de nous la signaler de manière responsable.

### Processus de signalement

**⚠️ NE PAS créer d'issue publique pour les vulnérabilités de sécurité**

À la place :

1. **Envoyez un email privé** à : `julien.turbelin@outlook.fr`
   - Sujet : `[SECURITY] MyTracker - Description courte`
   
2. **Incluez dans votre rapport** :
   - Description détaillée de la vulnérabilité
   - Étapes pour reproduire le problème
   - Versions affectées
   - Impact potentiel
   - Suggestions de correction (si vous en avez)
   - Votre nom/pseudo pour les crédits (optionnel)

3. **Réponse attendue** :
   - Accusé de réception : < 48 heures
   - Évaluation initiale : < 7 jours
   - Correctif si vulnérabilité confirmée : selon gravité

### Ce qui constitue une vulnérabilité

**✅ À signaler** :
- Fuite de données utilisateur (habitudes, statistiques personnelles)
- Accès non autorisé aux données locales
- Injection de code ou XSS
- Vulnérabilités dans les dépendances avec impact réel
- Problèmes d'authentification/autorisation
- Exposition d'informations sensibles

**❌ Hors scope** :
- Bugs fonctionnels (utilisez les issues GitHub normales)
- Problèmes d'UI/UX
- Problèmes de performance
- Suggestions de features
- Vulnérabilités théoriques sans impact pratique

## 🔐 Bonnes pratiques de sécurité

### Pour les utilisateurs

- ✅ Téléchargez uniquement depuis les sources officielles
- ✅ Vérifiez les permissions demandées par l'app
- ✅ Gardez l'app à jour
- ✅ Sauvegardez vos données régulièrement (export JSON)
- ✅ Ne partagez pas vos exports de données publiquement

### Pour les développeurs/contributeurs

- ✅ Ne committez jamais de clés API, tokens ou secrets
- ✅ Vérifiez les dépendances avec `npm audit`
- ✅ Utilisez les variables d'environnement pour les configs sensibles
- ✅ Validez toutes les entrées utilisateur
- ✅ Suivez le principe du moindre privilège

## 🛡️ Mesures de sécurité en place

### Stockage des données
- **Local uniquement** : Toutes les données sont stockées localement sur l'appareil
- **AsyncStorage** : Stockage sécurisé natif iOS/Android
- **Pas de cloud** : Aucune donnée n'est envoyée à des serveurs externes (pour l'instant)
- **Exports chiffrables** : Les utilisateurs peuvent chiffrer leurs exports JSON

### Permissions
- **Minimales** : Seules les permissions strictement nécessaires sont demandées
  - Notifications : Pour les rappels
  - Stockage : Pour les exports de données
  - Pas d'accès : contacts, localisation, caméra, micro, etc.

### Code
- **Open source** : Code transparent et vérifiable par la communauté
- **Dépendances auditées** : Vérifications régulières avec `npm audit`
- **Pas de tracking** : Aucune analytics ou tracking tiers

## 📜 Divulgation responsable

Nous nous engageons à :
- 🤝 Travailler avec les chercheurs en sécurité de manière collaborative
- ⚡ Corriger rapidement les vulnérabilités confirmées
- 📢 Communiquer de manière transparente (après correction)
- 🏆 Créditer les découvreurs (si souhaité)

### Timeline de divulgation

1. **Jour 0** : Réception du rapport
2. **J+2** : Accusé de réception
3. **J+7** : Évaluation et classification
4. **J+30** : Correction déployée (vulnérabilités critiques)
5. **J+90** : Divulgation publique coordonnée

## 🏆 Hall of Fame

Chercheurs en sécurité ayant contribué :

<!-- Les contributeurs seront ajoutés ici -->
*Soyez le premier à contribuer !*

---

Merci de nous aider à garder MyTracker sûr et sécurisé pour tous ! 🔒
