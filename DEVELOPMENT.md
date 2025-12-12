# Guide de développement - Google Calendar Addiction Controller

## Structure du projet

```
gcal-web-controller/
├── manifest.json          # Configuration de l'extension
├── background.js          # Script d'arrière-plan (OAuth, vérification calendrier)
├── content.js            # Script de contenu (interception pages)
├── popup.html            # Interface popup
├── popup.js              # Logique popup
├── options.html          # Page de configuration
├── options.js            # Logique page de configuration
├── icons/                # Icônes de l'extension
├── README.md             # Documentation utilisateur
└── LICENSE               # Licence MIT
```

## Architecture technique

### Background Script (`background.js`)
- **Authentification OAuth** avec Google Calendar API
- **Vérification périodique** des événements (toutes les minutes)
- **Stockage** des plateformes blacklistées
- **Communication** avec content scripts

### Content Script (`content.js`)
- **Injection** dans toutes les pages web
- **Vérification** si la page doit être bloquée
- **Redirection** vers Google Calendar si bloquée

### Popup (`popup.html/js`)
- **Interface utilisateur** pour gérer la blacklist
- **Ajout/modification/suppression** des plateformes
- **Gestion** des domaines multiples par plateforme

### Options (`options.html/js`)
- **Guide de configuration** complet
- **Tests de connexion** Google Calendar
- **Documentation** utilisateur intégrée

## APIs utilisées

### Firefox WebExtensions APIs
- `browser.runtime` : Communication entre scripts
- `browser.storage` : Stockage local/sync des données
- `browser.identity` : Authentification OAuth Google
- `browser.tabs` : Gestion des onglets

### Google Calendar API
- **Endpoint** : `https://www.googleapis.com/calendar/v3/calendars/primary/events`
- **Permissions** : `calendar.readonly`
- **Authentification** : OAuth 2.0

## Flux de données

```mermaid
graph TD
    A[Page Web] --> B[Content Script]
    B --> C[Background Script]
    C --> D[Google Calendar API]
    D --> C
    C --> E[Storage]
    C --> B
    B --> F[Redirection ou Autorisation]
    
    G[Popup] --> C
    C --> G
    
    H[Options] --> C
    C --> H
```

## Configuration pour développeurs

### 1. Setup initial
```bash
git clone <repository>
cd gcal-web-controller
```

### 2. Configuration Google Cloud
Suivez le guide dans `README.md` pour configurer :
- Projet Google Cloud
- API Calendar
- OAuth credentials

### 3. Installation en mode développement
1. Ouvrez Firefox
2. Allez dans `about:debugging`
3. Cliquez "Cette extension Firefox"
4. "Charger un module temporaire"
5. Sélectionnez `manifest.json`

### 4. Test et debug
- **Console** : F12 dans la popup/options
- **Background** : `about:debugging` > Extension > "Examiner"
- **Logs** : `console.log` dans tous les scripts

## Fonctionnalités avancées

### Détection intelligente
- Vérification des **domaines et sous-domaines**
- Support des **URLs avec paramètres**
- **Insensibilité à la casse** pour les noms de plateformes

### Optimisation performances
- **Cache** des tokens d'authentification
- **Debouncing** des requêtes Calendar API
- **Stockage efficace** avec browser.storage.sync

### Sécurité
- **Permissions minimales** requises
- **Gestion des erreurs** OAuth
- **Validation** des entrées utilisateur

## Extension et contribution

### Ajouter une nouvelle plateforme par défaut
Dans `background.js`, modifiez `DEFAULT_PLATFORMS` :
```javascript
const DEFAULT_PLATFORMS = {
    'nouvelle_plateforme': ['domaine1.com', 'domaine2.com']
};
```

### Modifier la fréquence de vérification
Dans `background.js`, changez l'intervalle :
```javascript
calendarCheckInterval = setInterval(checkCalendarEvents, 30000); // 30 secondes
```

### Ajouter des fonctionnalités popup
1. Modifiez `popup.html` pour l'UI
2. Ajoutez la logique dans `popup.js`
3. Gérez les messages dans `background.js`

## Déploiement

### Firefox Add-ons
1. Créez un compte [Firefox Developer Hub](https://addons.mozilla.org/developers/)
2. Zipper tous les fichiers (sauf `.git`, `node_modules`)
3. Uploader sur AMO (addons.mozilla.org)
4. Attendre validation Mozilla

### Distribution privée
- Packager en fichier `.xpi`
- Distribuer via votre propre site
- Instructions d'installation manuelle

## Roadmap

### Fonctionnalités futures
- [ ] Support de multiples calendriers
- [ ] Notifications de déblocage
- [ ] Statistiques d'utilisation
- [ ] Thèmes personnalisables
- [ ] Import/export de configuration
- [ ] Mode de restriction progressive

### Améliorations techniques
- [ ] Migration vers Manifest V3 (quand supporté par Firefox)
- [ ] Tests unitaires automatisés
- [ ] CI/CD avec GitHub Actions
- [ ] Localisation multilingue

## Support

Pour toute question technique :
1. Consultez les **issues GitHub**
2. Ouvrez une **nouvelle issue** avec :
   - Version Firefox
   - Logs d'erreur
   - Étapes de reproduction

Bon développement ! 🚀