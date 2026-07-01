const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testAuth() {
  console.log('Testing Supabase Auth with SMTP...');
  const { data, error } = await supabase.auth.signInWithOtp({
    email: 'kaukab2612@gmail.com',
  });
  
  if (error) {
    console.error('ERROR OBJECT:', error);
    console.error('ERROR JSON:', JSON.stringify(error, null, 2));
    console.error('ERROR MESSAGE:', error.message);
    console.error('ERROR NAME:', error.name);
    console.error('ERROR STATUS:', error.status);
  } else {
    console.log('SUCCESS!', data);
  }
}

testAuth();
