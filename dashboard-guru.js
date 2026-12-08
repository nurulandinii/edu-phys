import { supabase } from './supabase-client.js';

const $ = (id) => document.getElementById(id);
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString('id-ID');
}

function showTable(targetId, headers, rows) {
  const target = $(targetId);
  if (!rows.length) {
    target.innerHTML = '<p class="empty">Belum ada data yang tercatat.</p>';
    return;
  }
  target.innerHTML = `<table><thead><tr>${headers.map(h => `<th>${escapeHTML(h)}</th>`).join('')}</tr></thead><tbody>${
    rows.map(row => `<tr>${row.map(cell => `<td>${cell ?? '-'}</td>`).join('')}</tr>`).join('')
  }</tbody></table>`;
}

function safeLink(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return `<a href="${escapeHTML(parsed.href)}" target="_blank" rel="noopener noreferrer">Buka file</a>`;
    }
  } catch (_) {}
  return '-';
}

function setSignedIn(isSignedIn) {
  $('loginPanel').classList.toggle('hidden', isSignedIn);
  $('dashboard').classList.toggle('hidden', !isSignedIn);
}


async function checkTeacher(session) {
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id, full_name, role')
    .eq('id', session.user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Tidak dapat memeriksa profil: ${error.message}`);
  }

  if (!profile || profile.role !== 'teacher') {
    await supabase.auth.signOut();
    throw new Error('Akun ini bukan akun guru EDUPHYS. Silakan masuk dengan akun guru.');
  }

  $('teacherName').textContent =
    `Masuk sebagai ${profile.full_name || session.user.email}`;
}


async function loadDashboard() {
  $('loadMessage').textContent = 'Sedang mengambil data dari Supabase...';
  const [
    profilesRes, attendanceRes, activitiesRes,
    lkpdRes, attemptsRes
  ] = await Promise.all([
    supabase.from('profiles').select('id, full_name, student_number, role').eq('role', 'student').order('full_name'),
    supabase.from('attendance').select('id, student_id, attendance_date, status, created_at').order('attendance_date', { ascending: false }).limit(500),
    supabase.from('activities').select('id, student_id, activity_type, item_name, metadata, created_at').order('created_at', { ascending: false }).limit(500),
    supabase.from('lkpd_submissions').select('id, student_id, lkpd_name, answer_text, file_url, submitted_at').order('submitted_at', { ascending: false }).limit(500),
    supabase.from('quiz_attempts').select('id, student_id, quiz_type, answers, submitted_at').order('submitted_at', { ascending: false }).limit(500)
  ]);

  const errors = [profilesRes, attendanceRes, activitiesRes, lkpdRes, attemptsRes]
    .filter(result => result.error)
    .map(result => result.error.message);
  if (errors.length) {
    $('loadMessage').textContent = `Sebagian data belum dapat dimuat: ${errors.join(' | ')}`;
    return;
  }

  const students = profilesRes.data || [];
  const attendance = attendanceRes.data || [];
  const activities = activitiesRes.data || [];
  const lkpd = lkpdRes.data || [];
  const attempts = attemptsRes.data || [];
  const names = new Map(students.map(student => [student.id, student.full_name || '(Nama belum diisi)']));

  $('totalStudents').textContent = students.length;
  $('totalAttendance').textContent = attendance.length;
  $('totalLKPD').textContent = lkpd.length;
  $('totalQuizzes').textContent = attempts.length;

  showTable('studentsTable', ['Nama siswa', 'Nomor siswa'], students.map(s => [
    escapeHTML(s.full_name || '-'), escapeHTML(s.student_number || '-')
  ]));

  showTable('attendanceTable', ['Nama siswa', 'Tanggal', 'Status', 'Waktu tercatat'], attendance.map(a => [
    escapeHTML(names.get(a.student_id) || 'Akun siswa tidak ditemukan'),
    escapeHTML(a.attendance_date || '-'),
    `<span class="pill">${escapeHTML(a.status || '-')}</span>`,
    escapeHTML(formatDate(a.created_at))
  ]));

  showTable('activitiesTable', ['Nama siswa', 'Jenis aktivitas', 'Materi/kegiatan', 'Waktu'], activities.map(a => [
    escapeHTML(names.get(a.student_id) || 'Akun siswa tidak ditemukan'),
    escapeHTML(a.activity_type || '-'),
    escapeHTML(a.item_name || '-'),
    escapeHTML(formatDate(a.created_at))
  ]));

  showTable('lkpdTable', ['Nama siswa', 'Nama LKPD', 'Jawaban', 'File', 'Waktu'], lkpd.map(item => [
    escapeHTML(names.get(item.student_id) || 'Akun siswa tidak ditemukan'),
    escapeHTML(item.lkpd_name),
    escapeHTML(item.answer_text ? (item.answer_text.length > 180 ? item.answer_text.slice(0, 180) + '…' : item.answer_text) : '-'),
    safeLink(item.file_url),
    escapeHTML(formatDate(item.submitted_at))
  ]));

  const attemptIds = attempts.map(a => a.id);
  let grades = [];
  if (attemptIds.length) {
    const { data, error } = await supabase
      .from('quiz_grades')
      .select('attempt_id, score, feedback, graded_at')
      .in('attempt_id', attemptIds);
    if (error) {
      $('loadMessage').textContent = `Data utama dimuat, tetapi nilai belum dapat diambil: ${error.message}`;
    } else {
      grades = data || [];
    }
  }

  const gradeMap = new Map(grades.map(g => [g.attempt_id, g]));
  showTable('quizTable', ['Nama siswa', 'Jenis tes', 'Waktu pengumpulan', 'Nilai', 'Umpan balik'], attempts.map(a => {
    const grade = gradeMap.get(a.id);
    return [
      escapeHTML(names.get(a.student_id) || 'Akun siswa tidak ditemukan'),
      escapeHTML(a.quiz_type),
      escapeHTML(formatDate(a.submitted_at)),
      escapeHTML(grade?.score ?? 'Belum dinilai'),
      escapeHTML(grade?.feedback || '-')
    ];
  }));

  if (!$('loadMessage').textContent.startsWith('Data utama dimuat')) {
    $('loadMessage').textContent = 'Data berhasil diperbarui. Tabel akan terisi setelah aktivitas siswa benar-benar dikirim ke Supabase.';
  }
}

async function openDashboard(session) {
  await checkTeacher(session);
  setSignedIn(true);
  await loadDashboard();
}

$('loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = $('loginButton');
  $('loginMessage').textContent = '';
  button.disabled = true;
  button.textContent = 'Memeriksa akun...';
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: $('email').value.trim(),
      password: $('password').value
    });
    if (error) throw error;
    await openDashboard(data.session);
  } catch (error) {
    $('loginMessage').textContent = error.message || 'Login gagal.';
    setSignedIn(false);
  } finally {
    button.disabled = false;
    button.textContent = 'Masuk ke Dashboard';
  }
});

$('refreshButton').addEventListener('click', loadDashboard);
$('logoutButton').addEventListener('click', async () => {
  await supabase.auth.signOut();
  setSignedIn(false);
  $('password').value = '';
});

const { data: sessionData } = await supabase.auth.getSession();
if (sessionData.session) {
  try {
    await openDashboard(sessionData.session);
  } catch (error) {
    setSignedIn(false);
    $('loginMessage').textContent = error.message;
  }
} else {
  setSignedIn(false);
}