import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ffqequpkomfpzsreyzgk.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmcWVxdXBrb21mcHpzcmV5emdrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYxMjE5MTQsImV4cCI6MjA4MTY5NzkxNH0.vzHdO_QgLEBzetSWCHxeKdpSQXIrdQT0Myk4slOzRvI';

const supabase = createClient(supabaseUrl, supabaseKey);

console.log('🔍 Verifying Supabase database setup...\n');

// Test connection and check tables
const tables = [
  'users',
  'products',
  'categories',
  'product_categories',
  'orders',
  'order_items',
  'gaming_tables',
  'bookings',
  'news',
  'carts',
  'discount_codes',
  'loyalty_points',
  'points_transactions'
];

console.log('📋 Checking tables...\n');

for (const table of tables) {
  try {
    const { error, count } = await supabase
      .from(table)
      .select('*', { count: 'exact', head: true });

    if (error) {
      console.log(`  ❌ ${table} - ${error.message}`);
    } else {
      console.log(`  ✅ ${table} (${count || 0} records)`);
    }
  } catch (err) {
    console.log(`  ❌ ${table} - ${err.message}`);
  }
}

console.log('\n✅ Database verification complete!');
