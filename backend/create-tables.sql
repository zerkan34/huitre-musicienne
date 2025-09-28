-- Script SQL à exécuter dans Supabase SQL Editor
-- Copiez-collez ce contenu dans l'éditeur SQL de votre projet Supabase

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table des listes de courses
CREATE TABLE IF NOT EXISTS lists (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title VARCHAR(255) NOT NULL DEFAULT 'Ma Liste',
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    confirmed BOOLEAN DEFAULT FALSE,
    confirmed_at TIMESTAMP WITH TIME ZONE,
    confirmed_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table des articles dans les listes
CREATE TABLE IF NOT EXISTS items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    list_id UUID NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    quantity INTEGER DEFAULT 1 CHECK (quantity > 0),
    checked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_lists_owner_id ON lists(owner_id);
CREATE INDEX IF NOT EXISTS idx_items_list_id ON items(list_id);
CREATE INDEX IF NOT EXISTS idx_items_category ON items(category);
CREATE INDEX IF NOT EXISTS idx_items_checked ON items(checked);

-- Politique de sécurité RLS (Row Level Security)
ALTER TABLE lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;

-- Politiques pour les listes
DROP POLICY IF EXISTS "Users can view their own lists" ON lists;
CREATE POLICY "Users can view their own lists" ON lists
    FOR SELECT USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users can create their own lists" ON lists;
CREATE POLICY "Users can create their own lists" ON lists
    FOR INSERT WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users can update their own lists" ON lists;
CREATE POLICY "Users can update their own lists" ON lists
    FOR UPDATE USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users can delete their own lists" ON lists;
CREATE POLICY "Users can delete their own lists" ON lists
    FOR DELETE USING (auth.uid() = owner_id);

-- Politiques pour les articles
DROP POLICY IF EXISTS "Users can view items in their lists" ON items;
CREATE POLICY "Users can view items in their lists" ON items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM lists 
            WHERE lists.id = items.list_id 
            AND lists.owner_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Users can create items in their lists" ON items;
CREATE POLICY "Users can create items in their lists" ON items
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM lists 
            WHERE lists.id = items.list_id 
            AND lists.owner_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Users can update items in their lists" ON items;
CREATE POLICY "Users can update items in their lists" ON items
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM lists 
            WHERE lists.id = items.list_id 
            AND lists.owner_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Users can delete items in their lists" ON items;
CREATE POLICY "Users can delete items in their lists" ON items
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM lists 
            WHERE lists.id = items.list_id 
            AND lists.owner_id = auth.uid()
        )
    );

-- Trigger pour mettre à jour updated_at automatiquement
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_lists_updated_at ON lists;
CREATE TRIGGER update_lists_updated_at BEFORE UPDATE ON lists
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_items_updated_at ON items;
CREATE TRIGGER update_items_updated_at BEFORE UPDATE ON items
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
