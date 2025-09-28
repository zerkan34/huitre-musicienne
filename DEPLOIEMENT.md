# L'Huître Musicienne - Guide de Déploiement Fullstack

## 🚀 Architecture Complète

L'application est maintenant **fullstack** avec :
- **Frontend** : HTML/CSS/JS avec Supabase Auth
- **Backend** : Express.js + Supabase PostgreSQL
- **Base de données** : PostgreSQL via Supabase
- **Auth** : Supabase Authentication

## 📁 Fichiers de Déploiement

### **Frontend (`/dist/`)**
- `index.html` - Interface principale avec Supabase intégré
- `login.html` - Page d'authentification 
- `config.js` - Configuration Supabase et API
- `script.js` - Logique frontend avec appels API
- `styles.css` - Styles responsive mobile/desktop

### **Backend (`/backend/`)**
- `server.js` - Serveur Express avec endpoints REST
- `package.json` - Dépendances Node.js
- `db/schema.sql` - Schéma PostgreSQL pour Supabase
- `.env.example` - Template de configuration

## ⚙️ Configuration Étape par Étape

### **1. Setup Supabase**
1. Créez un projet sur [supabase.com](https://supabase.com)
2. Dans l'éditeur SQL, exécutez `backend/db/schema.sql`
3. Récupérez vos clés dans Settings > API :
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY` (pour frontend)
   - `SUPABASE_SERVICE_KEY` (pour backend)

### **2. Configuration Frontend**
Modifiez `dist/config.js` :
```javascript
const CONFIG = {
    SUPABASE_URL: 'https://votre-projet.supabase.co',
    SUPABASE_ANON_KEY: 'votre-anon-key',
    API_BASE_URL: 'http://localhost:4000', // ou votre URL backend
};
```

### **3. Configuration Backend**
Créez `backend/.env` :
```bash
SUPABASE_URL=https://votre-projet.supabase.co
SUPABASE_SERVICE_KEY=votre-service-key
PORT=4000
```

Installez les dépendances :
```bash
cd backend
npm install
```

### **4. Démarrage**

**Backend :**
```bash
cd backend
npm start
```

**Frontend :**
Servez le dossier `dist/` avec un serveur web :
```bash
cd dist
python -m http.server 8080
# ou
npx serve .
```

## 🌐 Déploiement Production

### **Frontend**
- **Netlify/Vercel** : Drag & drop du dossier `dist/`
- **GitHub Pages** : Push du dossier `dist/`

### **Backend** 
- **Railway/Render** : Deploy du dossier `backend/`
- **Heroku** : `git push heroku main`

### **Variables d'environnement**
Configurez les variables dans votre plateforme :
- `SUPABASE_URL`
- `SUPABASE_SERVICE_KEY` 
- `PORT` (optionnel)

Mettez à jour `API_BASE_URL` dans `config.js` avec votre URL backend déployée.

## 🔧 Fonctionnalités Intégrées

### **Authentification**
- Login/Register via Supabase Auth
- JWT tokens automatiques
- Session persistante

### **Données Synchronisées**
- Articles sauvés en temps réel dans PostgreSQL
- Synchronisation multi-appareils
- Mode offline avec localStorage

### **API Endpoints**
- `GET /lists` - Listes utilisateur
- `POST /lists/:id/items` - Ajouter article
- `PATCH /items/:id` - Modifier quantité
- `GET /lists/:id/pdf` - Générer PDF via Puppeteer

### **Sécurité**
- Row Level Security (RLS) sur Supabase
- Validation côté serveur
- Tokens JWT vérifiés

## 🛠️ Développement

Pour développer localement :
1. Backend sur port 4000
2. Frontend sur port 8080  
3. CORS activé pour cross-origin

## ✅ Application Prête

L'application est maintenant **fullstack complète** avec :
- ✅ UI responsive mobile/desktop
- ✅ Authentification sécurisée
- ✅ Base de données persistante
- ✅ Génération PDF côté serveur
- ✅ Synchronisation temps réel
- ✅ Mode offline de secours
