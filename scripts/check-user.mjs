import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ffqequpkomfpzsreyzgk.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmcWVxdXBrb21mcHpzcmV5emdrIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjEyMTkxNCwiZXhwIjoyMDgxNjk3OTE0fQ.Ftm-tp50EIOYlBN7J1qURIP1wBDn5MzQK2kmDKMd0-o';

const supabase = createClient(supabaseUrl, supabaseKey);

console.log('🔍 Checking users in database...\n');

// Check users in auth.users
const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();

if (authError) {
  console.error('❌ Error fetching auth users:', authError);
} else {
  console.log(`✅ Found ${authUsers.users.length} users in auth.users:\n`);
  authUsers.users.forEach(user => {
    console.log(`  - ${user.email} (ID: ${user.id})`);
  });
}

// Check users in users table
const { data: profileUsers, error: profileError } = await supabase
  .from('users')
  .select('*');

if (profileError) {
  console.error('\n❌ Error fetching profile users:', profileError);
} else {
  console.log(`\n✅ Found ${profileUsers.length} users in users table:\n`);
  profileUsers.forEach(user => {
    console.log(`  - ${user.email} (Role: ${user.role})`);
  });
}
