import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const gamingTables = [
  {
    name: 'Table 1',
    size: '6x4 feet',
    game_types: ['Warhammer 40K', 'Kill Team'],
    max_players: 2,
    status: 'available',
    zone: 'Main Hall',
  },
  {
    name: 'Table 2',
    size: '6x4 feet',
    game_types: ['Warhammer 40K', 'Kill Team'],
    max_players: 2,
    status: 'available',
    zone: 'Main Hall',
  },
  {
    name: 'Table 3',
    size: '6x4 feet',
    game_types: ['Warhammer 40K', 'Age of Sigmar'],
    max_players: 2,
    status: 'available',
    zone: 'Main Hall',
  },
  {
    name: 'Table 4',
    size: '4x4 feet',
    game_types: ['Age of Sigmar', 'Warcry'],
    max_players: 2,
    status: 'available',
    zone: 'Side Room',
  },
  {
    name: 'Table 5',
    size: '4x4 feet',
    game_types: ['Kill Team', 'Necromunda'],
    max_players: 4,
    status: 'available',
    zone: 'Side Room',
  },
  {
    name: 'Table 6 (Premium)',
    size: '8x4 feet',
    game_types: ['Warhammer 40K', 'Age of Sigmar', 'Apocalypse'],
    max_players: 4,
    status: 'available',
    zone: 'Premium Area',
  },
];

async function seedTables() {
  console.log('Seeding gaming tables...');

  for (const table of gamingTables) {
    const { data, error } = await supabase
      .from('gaming_tables')
      .insert(table)
      .select()
      .single();

    if (error) {
      console.error(`Error creating ${table.name}:`, error.message);
    } else {
      console.log(`✓ Created ${table.name}`);
    }
  }

  console.log('\nGaming tables seeded successfully!');
}

seedTables().catch(console.error);
