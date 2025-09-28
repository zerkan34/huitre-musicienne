# L'Huître Musicienne - Backend API

Backend Express.js avec Supabase pour l'application de liste de courses "L'Huître Musicienne".

## 🚀 Installation

1. **Installer les dépendances :**
```bash
npm install
```

2. **Configuration Supabase :**
   - Créez un projet sur [Supabase](https://supabase.com)
   - Exécutez le script `db/schema.sql` dans l'éditeur SQL de Supabase
   - Copiez `.env.example` vers `.env` et remplissez les variables

3. **Variables d'environnement (.env) :**
```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
PORT=4000
```

4. **Démarrer le serveur :**
```bash
# Mode développement
npm run dev

# Mode production
npm start
```

## 📚 API Endpoints

### Authentification
Tous les endpoints (sauf `/health`) nécessitent un token JWT Supabase dans le header :
```
Authorization: Bearer <supabase-jwt-token>
```

### Endpoints disponibles

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/health` | Check de santé du serveur |
| `GET` | `/lists` | Récupérer toutes les listes de l'utilisateur |
| `POST` | `/lists` | Créer une nouvelle liste |
| `GET` | `/lists/:id/items` | Récupérer les articles d'une liste |
| `POST` | `/lists/:id/items` | Ajouter un article à une liste |
| `PATCH` | `/items/:id` | Mettre à jour un article (quantité, checked) |
| `POST` | `/lists/:id/confirm` | Confirmer une liste |
| `GET` | `/lists/:id/pdf` | Générer un PDF de la liste |
| `DELETE` | `/items/:id` | Supprimer un article |
| `DELETE` | `/lists/:id` | Supprimer une liste et tous ses articles |

## 📋 Exemples d'utilisation

### Créer une liste
```bash
POST /lists
Content-Type: application/json
Authorization: Bearer <token>

{
  "title": "Ma Liste de Courses"
}
```

### Ajouter un article
```bash
POST /lists/:id/items
Content-Type: application/json
Authorization: Bearer <token>

{
  "name": "Citrons",
  "category": "FRUITS & LÉGUMES",
  "quantity": 2
}
```

### Mettre à jour un article
```bash
PATCH /items/:id
Content-Type: application/json
Authorization: Bearer <token>

{
  "checked": true,
  "quantity": 3
}
```

## 🗄️ Structure de la base de données

### Table `lists`
- `id` (UUID) - Identifiant unique
- `title` (VARCHAR) - Nom de la liste
- `owner_id` (UUID) - ID de l'utilisateur propriétaire
- `confirmed` (BOOLEAN) - Liste confirmée ou non
- `confirmed_at` (TIMESTAMP) - Date de confirmation
- `confirmed_by` (UUID) - ID de l'utilisateur qui a confirmé
- `created_at` / `updated_at` (TIMESTAMP)

### Table `items`
- `id` (UUID) - Identifiant unique
- `list_id` (UUID) - Référence vers la liste
- `name` (VARCHAR) - Nom de l'article
- `category` (VARCHAR) - Catégorie (ex: "FRUITS & LÉGUMES")
- `quantity` (INTEGER) - Quantité
- `checked` (BOOLEAN) - Article coché ou non
- `created_at` / `updated_at` (TIMESTAMP)

## 🔒 Sécurité

- **Authentification :** JWT Supabase côté client
- **Autorisation :** Row Level Security (RLS) sur Supabase
- **CORS :** Activé pour les requêtes cross-origin
- **Validation :** Validation des champs obligatoires

## 🛠️ Technologies utilisées

- **Express.js** - Framework web Node.js
- **Supabase** - Base de données PostgreSQL et authentification
- **Puppeteer** - Génération de PDF
- **jsonwebtoken** - Décoding des tokens JWT
- **CORS** - Cross-Origin Resource Sharing

## 📝 Notes de développement

- Les tokens JWT sont décodés côté serveur pour extraire l'ID utilisateur
- La génération PDF utilise le même style que l'interface frontend
- Les politiques RLS garantissent que les utilisateurs ne peuvent accéder qu'à leurs propres données
- Puppeteer nécessite Chrome/Chromium installé sur le serveur
