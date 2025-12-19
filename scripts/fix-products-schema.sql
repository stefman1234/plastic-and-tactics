-- Fix products table schema to match API expectations

-- Add category_id column
ALTER TABLE products
ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES categories(id) ON DELETE SET NULL;

-- Add is_active column
ALTER TABLE products
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Add specifications column for additional product data
ALTER TABLE products
ADD COLUMN IF NOT EXISTS specifications JSONB DEFAULT '{}';

-- Make SKU nullable since we generate it in the API
ALTER TABLE products
ALTER COLUMN sku DROP NOT NULL;

-- Create index for category_id
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);

-- Create index for is_active
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);

-- Add image_url column to categories if it doesn't exist
ALTER TABLE categories
ADD COLUMN IF NOT EXISTS image_url TEXT;
