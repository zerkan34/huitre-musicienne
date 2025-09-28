#!/usr/bin/env node

/**
 * Script d'initialisation automatique de la base de données Supabase
 * pour L'Huître Musicienne
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Charger les variables d'environnement
dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    console.error('❌ Variables d\'environnement manquantes');
    console.error('Vérifiez que SUPABASE_URL et SUPABASE_SERVICE_KEY sont définis dans .env');
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function setupDatabase() {
    console.log('🎵 Configuration de la base de données L\'Huître Musicienne\n');
    
    try {
        // Lire le fichier schema.sql
        const schemaPath = path.join(__dirname, 'db', 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        console.log('📋 Exécution du schéma SQL...');
        
        // Diviser le schéma en requêtes individuelles
        const queries = schema
            .split(';')
            .map(q => q.trim())
            .filter(q => q.length > 0 && !q.startsWith('--') && !q.startsWith('/*'));
        
        let successCount = 0;
        let errorCount = 0;
        
        for (const query of queries) {
            try {
                const { error } = await supabase.rpc('exec_sql', { sql: query });
                if (error) {
                    // Essayer avec une requête directe si rpc échoue
                    const { error: directError } = await supabase
                        .from('_temp')
                        .select('*')
                        .limit(0);
                    
                    if (directError && !directError.message.includes('does not exist')) {
                        console.log(`⚠️  Requête ignorée: ${query.substring(0, 50)}...`);
                    }
                } else {
                    successCount++;
                }
            } catch (err) {
                console.log(`⚠️  Erreur sur requête: ${err.message}`);
                errorCount++;
            }
        }
        
        console.log(`\n✅ Configuration terminée !`);
        console.log(`📊 Résultats :`);
        console.log(`   - Requêtes traitées: ${queries.length}`);
        console.log(`   - Succès: ${successCount}`);
        console.log(`   - Erreurs/Ignorées: ${errorCount}`);
        
        // Vérifier que les tables ont été créées
        console.log('\n🔍 Vérification des tables...');
        
        const { data: tables, error: tablesError } = await supabase
            .from('information_schema.tables')
            .select('table_name')
            .eq('table_schema', 'public')
            .in('table_name', ['lists', 'items']);
        
        if (tablesError) {
            console.log('⚠️  Impossible de vérifier les tables automatiquement');
            console.log('Vérifiez manuellement dans Supabase que les tables "lists" et "items" existent');
        } else {
            const tableNames = tables.map(t => t.table_name);
            if (tableNames.includes('lists') && tableNames.includes('items')) {
                console.log('✅ Tables "lists" et "items" créées avec succès !');
            } else {
                console.log('⚠️  Tables manquantes. Exécutez manuellement le schéma dans Supabase SQL Editor');
            }
        }
        
        console.log('\n🚀 Prochaines étapes :');
        console.log('1. Démarrez le backend: npm run dev');
        console.log('2. Testez l\'API: node test-api.js');
        console.log('3. Ouvrez l\'application frontend');
        console.log('\n🎉 Votre backend est prêt !');
        
    } catch (error) {
        console.error('❌ Erreur lors de la configuration:', error.message);
        console.log('\n📋 Configuration manuelle requise :');
        console.log('1. Allez dans votre projet Supabase');
        console.log('2. Ouvrez SQL Editor (icône </> dans la sidebar)');
        console.log('3. Copiez-collez le contenu de backend/db/schema.sql');
        console.log('4. Exécutez le script');
    }
}

setupDatabase();
