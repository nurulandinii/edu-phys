import { createClient } from
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://hvxuylalmkogbrmygiiz.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_8SvO4v1RW-C6lwq-_swN0A_744TXWB7';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
// Membuat Supabase bisa diakses oleh script lain
window.supabase = supabase;

// Mengambil elemen halaman
const authSection = document.getElementById('authSection');
const lmsApp = document.getElementById('lmsApp');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const authMessage = document.getElementById('authMessage');

// Membuat tombol logout
const logoutButton = document.createElement('button');
logoutButton.textContent = 'Keluar';
logoutButton.style.cssText =
    'margin:15px;padding:10px 18px;cursor:pointer;';

if (lmsApp) {
    lmsApp.prepend(logoutButton);
}

// Menampilkan halaman sesuai status login
function tampilkanHalaman(user) {
    if (!authSection || !lmsApp) return;

    if (user) {
        authSection.style.display = 'none';
        lmsApp.style.display = '';

        const nama =
            user.user_metadata?.full_name || user.email || 'Siswa';

        const sapaan = document.querySelector('.student');

        if (sapaan) {
            sapaan.textContent = `Selamat Datang, ${nama}!`;
        }

        logoutButton.style.display = 'inline-block';
    } else {
        authSection.style.display = '';
        lmsApp.style.display = 'none';
        logoutButton.style.display = 'none';
    }
}

// Menampilkan pesan
function tampilkanPesan(pesan) {
    if (authMessage) {
        authMessage.textContent = pesan;
    }
}

// REGISTRASI SISWA
if (registerForm) {
    registerForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        tampilkanPesan('Sedang membuat akun...');

        const nama = document.getElementById('registerName').value.trim();
        const nomorInduk = document.getElementById('registerNumber').value.trim();
        const kelas = document.getElementById('registerClass').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const password = document.getElementById('registerPassword').value;

        const { data, error } = await supabase.auth.signUp({
            email: email,
            password: password,
            options: {
                data: {
                    full_name: nama,
                    student_number: nomorInduk,
                    class_name: kelas
                }
            }
        });

        if (error) {
            tampilkanPesan('Registrasi gagal: ' + error.message);
            return;
        }

        if (data.session) {
            tampilkanPesan('Registrasi berhasil!');
            tampilkanHalaman(data.user);
        } else {
            tampilkanPesan(
                'Registrasi berhasil. Silakan periksa email untuk konfirmasi, lalu login.'
            );
        }

        registerForm.reset();
    });
}

// LOGIN SISWA
if (loginForm) {
    loginForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        tampilkanPesan('Sedang memeriksa akun...');

        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            tampilkanPesan('Login gagal: ' + error.message);
            return;
        }

        tampilkanPesan('Login berhasil!');
        tampilkanHalaman(data.user);
        loginForm.reset();
    });
}

// LOGOUT SISWA
logoutButton.addEventListener('click', async function () {
    const { error } = await supabase.auth.signOut();

    if (error) {
        tampilkanPesan('Gagal keluar: ' + error.message);
        return;
    }

    tampilkanPesan('Kamu sudah keluar dari akun.');
    tampilkanHalaman(null);
});

// Memeriksa apakah pengguna sudah login
async function periksaSesi() {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
        tampilkanPesan('Gagal memeriksa sesi: ' + error.message);
        return;
    }

    tampilkanHalaman(data.session?.user ?? null);
}

periksaSesi();

// Memperbarui tampilan ketika status login berubah
supabase.auth.onAuthStateChange((_event, session) => {
    tampilkanHalaman(session?.user ?? null);
});