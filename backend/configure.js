#!/usr/bin/env node

/**
 * Script de configuration automatique pour L'Huître Musicienne Backend
 * Usage: node configure.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(query) {
    return new Promise(resolve => rl.question(query, resolve));
}

async function main() {
    console.log('🎵 Configuration de L\'Huître Musicienne Backend\n');
    
    console.log('Veuillez avoir créé votre projet Supabase et avoir sous la main :');
    console.log('- Project URL (ex: https://abcdefgh.supabase.co)');
    console.log('- Anon public key');
    console.log('- Service role key');
    console.log('');
    
    const supabaseUrl = await question('Project URL Supabase: ');
    const anonKey = await question('Anon public key: ');
    const serviceKey = await question('Service role key: ');
    const port = await question('Port du serveur (défaut: 4001): ') || '4001';
    
    const envContent = `PORT=${port}
SUPABASE_URL=${supabaseUrl}
SUPABASE_ANON_KEY=${anonKey}
SUPABASE_SERVICE_KEY=${serviceKey}

# Configuration générée automatiquement le ${new Date().toLocaleString('fr-FR')}
# L'Huître Musicienne Backend API
`;

    const envPath = path.join(__dirname, '.env');
    fs.writeFileSync(envPath, envContent);
    
    console.log('\n✅ Configuration sauvegardée dans .env');
    console.log('\n📋 Prochaines étapes :');
    console.log('1. Allez dans votre projet Supabase');
    console.log('2. Ouvrez l\'éditeur SQL (icône </> dans la sidebar)');
    console.log('3. Copiez-collez le contenu du fichier db/schema.sql');
    console.log('4. Exécutez le script SQL');
    console.log('5. Lancez le backend avec: npm run dev');
    console.log('\n🚀 Votre backend sera disponible sur http://localhost:' + port);
    
    rl.close();
}

main().catch(console.error);
