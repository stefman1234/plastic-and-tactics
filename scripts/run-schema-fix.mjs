import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '..', '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Read the SQL file
const sqlFile = readFileSync(join(__dirname, 'fix-products-schema.sql'), 'utf8');

// Split by semicolons and execute each statement
const statements = sqlFile
  .split(';')
  .map(s => s.trim())
  .filter(s => s.length > 0 && !s.startsWith('--'));

console.log('Running schema fixes...\n');

for (const statement of statements) {
  if (statement) {
    console.log('Executing:', statement.substring(0, 100) + '...');

    const { error } = await supabase.rpc('exec_sql', { sql_query: statement });

    if (error) {
      // Try alternative method using the REST API directly
      const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': supabaseServiceKey,
          'Authorization': `Bearer ${supabaseServiceKey}`
        },
        body: JSON.stringify({ sql_query: statement })
      });

      if (!response.ok) {
        console.log('  Note: You may need to run this SQL manually in Supabase SQL Editor');
      } else {
        console.log('  ✅ Success');
      }
    } else {
      console.log('  ✅ Success');
    }
  }
}

console.log('\nSchema fix complete!');
console.log('\nIf you see errors above, please run the SQL in scripts/fix-products-schema.sql');
console.log('directly in your Supabase SQL Editor at:');
console.log(`${supabaseUrl.replace('.supabase.co', '')}/project/_/sql`);
