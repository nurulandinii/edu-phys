import { supabase } from './supabase-client.js';

async function testConnection() {
  const { error } = await supabase.auth.getSession();

  if (error) {
    console.error('Koneksi gagal:', error.message);
  } else {
    console.log('Supabase berhasil merespons!');
  }
}

testConnection();