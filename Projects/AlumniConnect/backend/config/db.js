const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('CRITICAL: Supabase URL and Service Role Key are required in environment variables!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false
  }
});

const connectDB = async () => {
  try {
    // Verify connection to the database
    const { error } = await supabase.from('users').select('id').limit(1);
    if (error) {
      throw error;
    }
    console.log('Supabase Connection Connected & Verified');
  } catch (error) {
    console.error(`Database Connection Error: ${error.message}`);
    process.exit(1);
  }
};

connectDB.supabase = supabase;

module.exports = connectDB;
