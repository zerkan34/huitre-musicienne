// Backend minimal for "L'Huître Musicienne" (Express + Supabase)
// File: server.js
/*
- Uses Supabase (Postgres) as database
- Auth handled client-side with Supabase Auth (recommended)
- This server uses the Supabase SERVICE_ROLE key for trusted server actions
- Endpoints:
GET /health
GET /lists -> lists for the user (requires Authorization: Bearer <access_token>)
POST /lists -> create a list
GET /lists/:id/items -> items in a list
POST /lists/:id/items -> add item
PATCH /items/:id -> update item (quantity, checked)
POST /lists/:id/confirm -> confirm list (mark confirmed_by, confirmed_at)
GET /lists/:id/pdf -> generate a simple PDF (HTML->PDF)

To run:
- Fill .env with SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
- npm install
- node server.js
*/

import express from 'express';
import bodyParser from 'body-parser';
import { createClient } from '@supabase/supabase-js';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(bodyParser.json());
app.use(cors());

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
const PORT = process.env.PORT || 4000;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY || !SUPABASE_ANON_KEY) {
    console.error('Missing SUPABASE_URL, SUPABASE_SERVICE_KEY, or SUPABASE_ANON_KEY in environment');
    process.exit(1);
}

// Supabase clients
const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
const supabaseAnon = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

console.log('✅ Supabase clients initialized');

// Middleware to verify Supabase JWT - REAL VALIDATION with Supabase
async function authMiddleware(req, res, next) {
    const auth = req.headers.authorization;
    
    console.log('🔐 Auth middleware - checking token...');
    console.log('📋 Headers received:', {
        authorization: auth ? `Bearer ${auth.replace('Bearer ', '').substring(0, 20)}...` : 'Missing',
        'user-agent': req.headers['user-agent']?.substring(0, 50)
    });
    
    if (!auth) {
        console.error('❌ No Authorization header');
        return res.status(401).json({ error: 'No Authorization header' });
    }
    
    const token = auth.replace('Bearer ', '').trim();
    
    if (!token) {
        console.error('❌ Empty token');
        return res.status(401).json({ error: 'Empty token' });
    }
    
    try {
        console.log('🧪 Verifying token with Supabase...');
        
        // REAL validation with Supabase instead of just jwt.decode()
        const { data, error } = await supabaseAnon.auth.getUser(token);
        
        if (error || !data?.user) {
            console.error('❌ Invalid token:', {
                error: error?.message,
                hasData: !!data,
                hasUser: !!data?.user
            });
            return res.status(401).json({ error: 'Invalid token', details: error?.message });
        }
        
        console.log('✅ Token validation successful:', {
            userId: data.user.id,
            email: data.user.email,
            tokenLength: token.length
        });
        
        req.user = data.user;
        return next();
        
    } catch (err) {
        console.error('❌ Auth middleware error:', err.message);
        return res.status(401).json({ error: 'Unauthorized', details: err.message });
    }
}

// Root route for quick manual checks
app.get('/', (req, res) => {
    res.type('html').send(`
        <!doctype html>
        <html>
        <head><meta charset="utf-8"><title>L'Huître Musicienne API</title></head>
        <body style="font-family: Arial, sans-serif; padding: 20px;">
          <h1>🐚 L'Huître Musicienne API</h1>
          <p>Backend is running on port ${PORT}.</p>
          <ul>
            <li><a href="/health">/health</a> (JSON)</li>
            <li>Protected endpoints (require Authorization: Bearer &lt;token&gt;):</li>
            <ul>
              <li>GET /lists</li>
              <li>POST /lists</li>
              <li>GET /lists/:id/items</li>
              <li>POST /lists/:id/items</li>
            </ul>
          </ul>
        </body>
        </html>
    `);
});

app.get('/health', (req, res) => res.json({ status: 'ok', message: "L'Huître Musicienne backend", timestamp: new Date().toISOString() }));

// Get all lists for the current user
app.get('/lists', authMiddleware, async (req, res) => {
    const user_id = req.user.id;
    
    const { data, error } = await supabaseAdmin
        .from('lists')
        .select('id, title, confirmed, confirmed_at, created_at')
        .eq('owner_id', user_id)
        .order('created_at', { ascending: false });
    
    if (error) return res.status(500).json({ error });
    res.json(data);
});

// Create a new list
app.post('/lists', authMiddleware, async (req, res) => {
    const user_id = req.user.id;
    const { title } = req.body;
    
    const { data, error } = await supabaseAdmin
        .from('lists')
        .insert([{ title: title || "Ma Liste", owner_id: user_id }])
        .select()
        .single();
    
    if (error) return res.status(500).json({ error });
    res.status(201).json(data);
});

// Get items for a list
app.get('/lists/:id/items', authMiddleware, async (req, res) => {
    const listId = req.params.id;
    
    const { data, error } = await supabaseAdmin
        .from('items')
        .select('*')
        .eq('list_id', listId)
        .order('category', { ascending: true })
        .order('name', { ascending: true });
    
    if (error) return res.status(500).json({ error });
    res.json(data);
});

// Add item to a list
app.post('/lists/:id/items', authMiddleware, async (req, res) => {
    const listId = req.params.id;
    const { name, category, quantity = 1 } = req.body;
    
    if (!name || !category) {
        return res.status(400).json({ error: 'Name and category are required' });
    }
    
    const { data, error } = await supabaseAdmin
        .from('items')
        .insert([{
            list_id: listId,
            name,
            category,
            quantity,
            checked: false
        }])
        .select()
        .single();
    
    if (error) return res.status(500).json({ error });
    res.status(201).json(data);
});

// Update item (quantity, checked status)
app.patch('/items/:id', authMiddleware, async (req, res) => {
    const itemId = req.params.id;
    const updates = req.body;
    
    // Only allow certain fields to be updated
    const allowedFields = ['quantity', 'checked'];
    const filteredUpdates = {};
    
    for (const [key, value] of Object.entries(updates)) {
        if (allowedFields.includes(key)) {
            filteredUpdates[key] = value;
        }
    }
    
    if (Object.keys(filteredUpdates).length === 0) {
        return res.status(400).json({ error: 'No valid fields to update' });
    }
    
    const { data, error } = await supabaseAdmin
        .from('items')
        .update(filteredUpdates)
        .eq('id', itemId)
        .select()
        .single();
    
    if (error) return res.status(500).json({ error });
    res.json(data);
});

// Confirm a list (mark as confirmed)
app.post('/lists/:id/confirm', authMiddleware, async (req, res) => {
    const listId = req.params.id;
    const user_id = req.user.id;
    
    const { data, error } = await supabaseAdmin
        .from('lists')
        .update({
            confirmed: true,
            confirmed_at: new Date().toISOString(),
            confirmed_by: user_id
        })
        .eq('id', listId)
        .eq('owner_id', user_id)
        .select()
        .single();
    
    if (error) return res.status(500).json({ error });
    res.json(data);
});

// Generate PDF for a list
app.get('/lists/:id/pdf', authMiddleware, async (req, res) => {
    const listId = req.params.id;
    const user_id = req.user.id;
    // PDF generation is disabled by default on Render to avoid Chromium download during build.
    // Enable by setting environment variable ENABLE_PDF=true and ensuring Puppeteer/Chromium is available.
    if (process.env.ENABLE_PDF !== 'true') {
        return res.status(501).json({
            error: 'PDF generation disabled',
            hint: 'Set ENABLE_PDF=true in environment and deploy with Puppeteer/Chromium support to enable this endpoint.'
        });
    }

    try {
        // Get list info
        const { data: list, error: listError } = await supabaseAdmin
            .from('lists')
            .select('*')
            .eq('id', listId)
            .eq('owner_id', user_id)
            .single();
        
        if (listError || !list) {
            return res.status(404).json({ error: 'List not found' });
        }
        
        // Get items
        const { data: items, error: itemsError } = await supabaseAdmin
            .from('items')
            .select('*')
            .eq('list_id', listId)
            .eq('checked', true)
            .order('category', { ascending: true })
            .order('name', { ascending: true });
        
        if (itemsError) return res.status(500).json({ error: itemsError });
        
        // Group items by category
        const itemsByCategory = {};
        items.forEach(item => {
            if (!itemsByCategory[item.category]) {
                itemsByCategory[item.category] = [];
            }
            itemsByCategory[item.category].push(item);
        });
        
        // Generate HTML for PDF
        let html = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; margin-bottom: 30px; }
                .title { font-size: 18px; font-weight: bold; text-transform: uppercase; margin-bottom: 8px; }
                .subtitle { font-size: 16px; font-weight: 500; }
                .category { margin-bottom: 25px; }
                .category h3 { background: #f7fafc; padding: 12px 20px; border-left: 5px solid #2d3748; margin: 0 0 15px 0; color: #2d3748; font-size: 18px; }
                .item { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #e2e8f0; margin-left: 20px; }
                .item-left { display: flex; align-items: center; }
                .checkbox { width: 20px; height: 20px; border: 2px solid #2d3748; border-radius: 3px; margin-right: 15px; background: white; display: flex; align-items: center; justify-content: center; color: #2d3748; font-weight: bold; font-size: 14px; }
                .item-name { color: #2d3748; font-size: 16px; font-weight: 500; }
                .quantity { background: #2d3748; border: 2px solid #1a202c; color: white; padding: 6px 12px; border-radius: 20px; font-weight: bold; min-width: 30px; text-align: center; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1 class="title">L'HUÎTRE MUSICIENNE</h1>
                <h2 class="subtitle">Liste de Courses - Accès Privé</h2>
            </div>
        `;
        
        // Add categories and items
        for (const [category, categoryItems] of Object.entries(itemsByCategory)) {
            html += `
                <div class="category">
                    <h3>${category}</h3>
            `;
            
            categoryItems.forEach(item => {
                html += `
                    <div class="item">
                        <div class="item-left">
                            <span class="checkbox">✓</span>
                            <span class="item-name">${item.name}</span>
                        </div>
                        <span class="quantity">×${item.quantity}</span>
                    </div>
                `;
            });
            
            html += `</div>`;
        }
        
        html += `
        </body>
        </html>
        `;
        
        // Generate PDF using Puppeteer (dynamic import)
        const { default: puppeteer } = await import('puppeteer');
        const browser = await puppeteer.launch({
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();
        await page.setContent(html);
        const pdf = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: {
                top: '20mm',
                bottom: '20mm',
                left: '15mm',
                right: '15mm'
            }
        });
        await browser.close();
        
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${list.title || 'liste'}.pdf"`);
        res.send(pdf);
        
    } catch (error) {
        console.error('PDF Generation error:', error);
        res.status(500).json({ error: 'PDF generation failed' });
    }
});

// Delete an item
app.delete('/items/:id', authMiddleware, async (req, res) => {
    const itemId = req.params.id;
    
    const { error } = await supabaseAdmin
        .from('items')
        .delete()
        .eq('id', itemId);
    
    if (error) return res.status(500).json({ error });
    res.status(204).send();
});

// Delete a list and all its items
app.delete('/lists/:id', authMiddleware, async (req, res) => {
    const listId = req.params.id;
    const user_id = req.user.id;
    
    // First delete all items in the list
    await supabaseAdmin
        .from('items')
        .delete()
        .eq('list_id', listId);
    
    // Then delete the list
    const { error } = await supabaseAdmin
        .from('lists')
        .delete()
        .eq('id', listId)
        .eq('owner_id', user_id);
    
    if (error) return res.status(500).json({ error });
    res.status(204).send();
});

app.listen(PORT, () => {
    console.log(`🚀 L'Huître Musicienne Backend running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
});
