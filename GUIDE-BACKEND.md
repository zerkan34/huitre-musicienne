# 🎵 Guide de Configuration Backend - L'Huître Musicienne

## 🚀 Démarrage Rapide

### Étape 1 : Créer le projet Supabase

1. **Allez sur [supabase.com](https://supabase.com)**
2. **Créez un compte ou connectez-vous**
3. **Cliquez sur "New Project"**
4. **Remplissez :**
   - Name: `huitre-musicienne`
   - Database Password: (choisissez un mot de passe fort)
   - Region: `Europe (West)` (pour de meilleures performances)
5. **Attendez que le projet soit créé (1-2 minutes)**

### Étape 2 : Récupérer les clés API

1. **Dans votre projet Supabase, allez dans `Settings` > `API`**
2. **Copiez ces 3 valeurs :**
   - **Project URL** (ex: `https://abcdefgh.supabase.co`)
   - **anon public** (clé publique)
   - **service_role** (clé privée - gardez-la secrète !)

### Étape 3 : Configuration automatique

```bash
cd backend
node configure.js
```

Suivez les instructions et collez vos clés Supabase.

### Étape 4 : Créer les tables dans Supabase

1. **Dans Supabase, allez dans `SQL Editor`** (icône `</>`)
2. **Créez une nouvelle requête**
3. **Copiez tout le contenu du fichier `backend/db/schema.sql`**
4. **Collez-le dans l'éditeur et cliquez sur `Run`**

### Étape 5 : Démarrer le backend

```bash
# Option 1: Script automatique (Windows)
start-backend.bat

# Option 2: Commande manuelle
npm run dev
```

### Étape 6 : Tester l'API

```bash
node test-api.js
```

## 🔧 Configuration Manuelle

Si vous préférez configurer manuellement, éditez le fichier `backend/.env` :

```env
PORT=4001
SUPABASE_URL=https://votre-projet.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 📡 Endpoints API

Une fois configuré, votre API sera disponible sur `http://localhost:4001` :

- `GET /health` - Vérification de santé
- `GET /lists` - Listes de l'utilisateur (authentifié)
- `POST /lists` - Créer une liste (authentifié)
- `GET /lists/:id/items` - Articles d'une liste (authentifié)
- `POST /lists/:id/items` - Ajouter un article (authentifié)
- `PATCH /items/:id` - Modifier un article (authentifié)
- `GET /lists/:id/pdf` - Générer PDF (authentifié)

## 🔐 Authentification

L'authentification se fait via Supabase Auth côté frontend. Le backend vérifie les tokens JWT automatiquement.

## 🐛 Dépannage

### Erreur "Missing SUPABASE_URL"
- Vérifiez que le fichier `.env` existe et contient les bonnes valeurs
- Relancez `node configure.js` si nécessaire

### Erreur de connexion à Supabase
- Vérifiez que les clés API sont correctes
- Vérifiez que le projet Supabase est actif
- Vérifiez votre connexion internet

### Tables non trouvées
- Assurez-vous d'avoir exécuté le script `db/schema.sql` dans Supabase
- Vérifiez dans l'onglet "Table Editor" de Supabase que les tables `lists` et `items` existent

## 📞 Support

En cas de problème :
1. Vérifiez les logs du serveur backend
2. Testez avec `node test-api.js`
3. Vérifiez la console développeur du frontend
4. Consultez les logs Supabase dans l'onglet "Logs"

## 🎉 Félicitations !

Une fois configuré, votre application L'Huître Musicienne aura :
- ✅ Authentification utilisateur
- ✅ Sauvegarde cloud des listes
- ✅ Synchronisation multi-appareils
- ✅ Génération de PDF
- ✅ Sécurité des données
