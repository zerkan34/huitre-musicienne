#!/usr/bin/env node

/**
 * Script de test pour l'API L'Huître Musicienne
 * Usage: node test-api.js
 */

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:4001';

async function testAPI() {
    console.log('🧪 Test de l\'API L\'Huître Musicienne\n');
    
    try {
        // Test 1: Health Check
        console.log('1. Test Health Check...');
        const healthResponse = await fetch(`${BASE_URL}/health`);
        const healthData = await healthResponse.json();
        
        if (healthResponse.ok) {
            console.log('✅ Health Check OK:', healthData.message);
        } else {
            console.log('❌ Health Check échoué');
            return;
        }
        
        // Test 2: Test des endpoints protégés (sans token)
        console.log('\n2. Test endpoints protégés (sans authentification)...');
        const listsResponse = await fetch(`${BASE_URL}/lists`);
        
        if (listsResponse.status === 401) {
            console.log('✅ Authentification requise (comme attendu)');
        } else {
            console.log('⚠️  Authentification non requise (inattendu)');
        }
        
        console.log('\n🎉 Tests de base réussis !');
        console.log('\nPour tester complètement l\'API :');
        console.log('1. Créez un utilisateur dans Supabase Auth');
        console.log('2. Utilisez le frontend pour tester les fonctionnalités');
        console.log('3. Vérifiez les logs du serveur pour les requêtes');
        
    } catch (error) {
        console.log('❌ Erreur lors du test:', error.message);
        console.log('\nVérifiez que :');
        console.log('- Le serveur backend est démarré (npm run dev)');
        console.log('- Le serveur écoute sur le port 4001');
        console.log('- Supabase est correctement configuré');
    }
}

testAPI();
