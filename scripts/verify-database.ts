import { config } from 'dotenv';
import { resolve } from 'path';

// Load environment variables
config({ path: resolve(__dirname, '../.env.local') });

import { supabaseAdmin } from '../lib/supabase';

async function verifyDatabase() {
  console.log('🔍 Verifying Supabase database setup...\n');

  try {
    // Check if we can connect
    const { data: connectionTest, error: connectionError } = await supabaseAdmin
      .from('users')
      .select('count')
      .limit(1);

    if (connectionError && connectionError.code === '42P01') {
      console.error('❌ Users table not found! Please run the schema first.');
      process.exit(1);
    }

    console.log('✅ Database connection successful!\n');

    // List of expected tables
    const expectedTables = [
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

    let allTablesExist = true;

    for (const table of expectedTables) {
      try {
        const { error } = await supabaseAdmin
          .from(table)
          .select('count')
          .limit(0);

        if (error) {
          console.log(`  ❌ ${table} - NOT FOUND`);
          allTablesExist = false;
        } else {
          console.log(`  ✅ ${table}`);
        }
      } catch (err) {
        console.log(`  ❌ ${table} - ERROR`);
        allTablesExist = false;
      }
    }

    console.log('\n📊 Database Statistics:\n');

    // Check user count
    const { count: userCount } = await supabaseAdmin
      .from('users')
      .select('*', { count: 'exact', head: true });
    console.log(`  Users: ${userCount || 0}`);

    // Check product count
    const { count: productCount } = await supabaseAdmin
      .from('products')
      .select('*', { count: 'exact', head: true });
    console.log(`  Products: ${productCount || 0}`);

    // Check admin users
    const { data: adminUsers, error: adminError } = await supabaseAdmin
      .from('users')
      .select('email, role')
      .in('role', ['admin', 'staff']);

    if (!adminError && adminUsers && adminUsers.length > 0) {
      console.log('\n👥 Admin Users:');
      adminUsers.forEach(user => {
        console.log(`  - ${user.email} (${user.role})`);
      });
    } else {
      console.log('\n⚠️  No admin users found. You need to create one!');
    }

    if (allTablesExist) {
      console.log('\n✅ All tables verified successfully!');
      console.log('\n🎉 Database setup complete! Ready to build features.');
    } else {
      console.log('\n❌ Some tables are missing. Please run the complete schema.');
      process.exit(1);
    }

  } catch (error) {
    console.error('❌ Error verifying database:', error);
    process.exit(1);
  }
}

verifyDatabase();
