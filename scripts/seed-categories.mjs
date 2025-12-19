import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env.local
dotenv.config({ path: join(__dirname, '..', '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const categories = [
  {
    name: 'Warhammer 40,000',
    slug: 'warhammer-40k',
    description: 'Miniatures, paints, and accessories for Warhammer 40,000'
  },
  {
    name: 'Age of Sigmar',
    slug: 'age-of-sigmar',
    description: 'Miniatures, paints, and accessories for Warhammer Age of Sigmar'
  },
  {
    name: 'Paints & Tools',
    slug: 'paints-tools',
    description: 'Hobby paints, brushes, tools, and modeling supplies'
  },
  {
    name: 'Books & Codexes',
    slug: 'books-codexes',
    description: 'Rulebooks, codexes, campaign books, and lore'
  },
  {
    name: 'Gaming Accessories',
    slug: 'gaming-accessories',
    description: 'Dice, templates, measuring tools, and gaming aids'
  },
  {
    name: 'Terrain',
    slug: 'terrain',
    description: 'Scenery, terrain pieces, and gaming mats'
  }
];

async function seedCategories() {
  console.log('Starting category seeding...');

  for (const category of categories) {
    console.log(`Creating category: ${category.name}`);

    const { data, error } = await supabase
      .from('categories')
      .insert(category)
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        console.log(`  ⚠ Category "${category.name}" already exists, skipping...`);
      } else {
        console.error(`  ❌ Error creating category "${category.name}":`, error);
      }
    } else {
      console.log(`  ✅ Created category: ${data.name} (ID: ${data.id})`);
    }
  }

  console.log('\nCategory seeding completed!');
}

seedCategories().catch(console.error);
