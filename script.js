

import { supabase } from './supabase-client.js';

// Mengambil identitas siswa yang sedang login
async function getSiswaLogin() {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
        throw new Error('Silakan login terlebih dahulu.');
    }

    return data.user;
}
/* =====================================
   EDUPHYS - PHYSICS LEARNING SPACE
   JavaScript
===================================== */

// TAMPILAN NOTIFIKASI
function showMessage(message) {
    alert(message);
}

// NAVIGASI MENU
document.querySelectorAll('.sidebar a').forEach(link => {
    link.addEventListener('click', function () {
        document.querySelectorAll('.sidebar a')
            .forEach(item => item.classList.remove('active'));

        this.classList.add('active');
    });
});

// MENAMPILKAN TANGGAL
function updateDate() {
    const dateElement = document.getElementById('current-date');

    if (dateElement) {
        dateElement.textContent =
            new Date().toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
    }
}

updateDate();

// MENYIMPAN JAWABAN LKPD
function saveLKPD() {
    const nama = document.getElementById('nama-siswa');
    const jawaban = document.getElementById('jawaban-lkpd');

    if (!nama || !jawaban) {
        showMessage('Form LKPD belum tersedia.');
        return;
    }

    if (nama.value.trim() === '' ||
        jawaban.value.trim() === '') {
        showMessage('Silakan isi nama dan jawaban terlebih dahulu.');
        return;
    }

    localStorage.setItem('namaSiswa', nama.value);
    localStorage.setItem('jawabanLKPD', jawaban.value);

    showMessage('Jawaban LKPD berhasil disimpan di browser!');
}

// MEMUAT JAWABAN LKPD
function loadLKPD() {
    const nama = document.getElementById('nama-siswa');
    const jawaban = document.getElementById('jawaban-lkpd');

    if (nama) {
        nama.value = localStorage.getItem('namaSiswa') || '';
    }

    if (jawaban) {
        jawaban.value = localStorage.getItem('jawabanLKPD') || '';
    }
}

loadLKPD();

// KUIS PEMBELAJARAN
function checkQuiz() {
    const questions = document.querySelectorAll(
        '.quiz-question'
    );

    if (questions.length === 0) {
        showMessage('Soal kuis belum tersedia.');
        return;
    }

    let score = 0;
    let answered = 0;

    questions.forEach(question => {
        const selected = question.querySelector(
            'input[type="radio"]:checked'
        );

        if (selected) {
            answered++;

            if (selected.value === question.dataset.answer) {
                score++;
            }
        }
    });

    if (answered < questions.length) {
        showMessage('Silakan jawab semua pertanyaan terlebih dahulu.');
        return;
    }

    const finalScore = Math.round(
        (score / questions.length) * 100
    );

    const result = document.getElementById('quiz-result');

    if (result) {
        result.innerHTML = `
            <h3>Hasil Kuis EDUPHYS</h3>
            <p>Jawaban benar: ${score} dari ${questions.length}</p>
            <h2>Nilai: ${finalScore}</h2>
            <p>${finalScore >= 75
                ? 'Selamat! Kamu telah mencapai target pembelajaran.'
                : 'Tetap semangat dan pelajari kembali materi.'}</p>
        `;
    }
}

// TAHUN FOOTER
const yearElement = document.getElementById('year');

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}
// FITUR PRESENSI EDUPHYS

const statusPresensi = document.querySelectorAll(
    'input[name="status"]'
);

const buktiContainer =
    document.getElementById("buktiContainer");

const alasanContainer =
    document.getElementById("alasanContainer");

const buktiSakit =
    document.getElementById("buktiSakit");

statusPresensi.forEach(function(radio) {

    radio.addEventListener("change", function() {

        const status = this.value;

        buktiContainer.style.display =
            status === "Sakit" ? "block" : "none";

        alasanContainer.style.display =
            status === "Izin" || status === "Sakit"
            ? "block" : "none";

        buktiSakit.required = status === "Sakit";

    });

});

// Validasi file surat sakit
buktiSakit.addEventListener("change", function() {

    const file = this.files[0];

    if (!file) return;

    const formatDiizinkan = [
        "application/pdf",
        "image/jpeg",
        "image/png"
    ];

    if (!formatDiizinkan.includes(file.type)) {
        alert("Format file harus PDF, JPG, atau PNG.");
        this.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert("Ukuran file maksimal 5 MB.");
        this.value = "";
        return;
    }

});
// ============================================
// EDUPHYS - SISTEM UMPAN BALIK PRETEST & POSTTEST
// ============================================

// Kunci jawaban
const kunciPretest = [
    "B", "A", "C", "D", "B",
    "A", "C", "D", "A", "E"
];

const kunciPosttest = [
    "A", "B", "C", "B", "B",
    "C", "D", "E", "B", "C"
];

// Penjelasan setiap soal pretest
const penjelasanPretest = [
    "Pensil terlihat bengkok karena cahaya mengalami pembiasan ketika melewati air dan udara.",
    "Pembiasan atau refraksi adalah perubahan arah rambat cahaya ketika melewati dua medium berbeda.",
    "Garis normal merupakan garis yang tegak lurus terhadap permukaan batas dua medium.",
    "Kecepatan cahaya berkurang ketika berpindah dari udara menuju air.",
    "Hukum Snellius menjelaskan hubungan sudut datang, sudut bias, dan indeks bias.",
    "Cahaya mendekati garis normal ketika masuk dari medium kurang rapat optik ke medium lebih rapat optik.",
    "Indeks bias berkaitan dengan perbandingan kecepatan cahaya di ruang hampa dan dalam medium.",
    "Dispersi merupakan peristiwa penguraian cahaya putih menjadi berbagai warna.",
    "Lensa cembung memiliki sifat mengumpulkan sinar cahaya.",
    "Serat optik memanfaatkan prinsip pemantulan internal total."
];

// Penjelasan setiap soal posttest
const penjelasanPosttest = [
    "Pembiasan adalah perubahan arah rambat cahaya ketika melewati dua medium berbeda.",
    "Pembiasan terjadi karena kecepatan rambat cahaya berubah ketika memasuki medium berbeda.",
    "Garis normal adalah garis yang tegak lurus terhadap permukaan batas dua medium.",
    "Cahaya dari udara menuju air membelok mendekati garis normal.",
    "Hukum Snellius dinyatakan dengan n₁ sin i = n₂ sin r.",
    "Indeks bias n = c/v = 3 × 10⁸ / 2 × 10⁸ = 1,5.",
    "Semakin besar indeks bias, semakin kecil kecepatan cahaya dalam medium.",
    "Pemantulan internal total terjadi saat cahaya bergerak dari medium lebih rapat ke kurang rapat dan sudut datang melebihi sudut kritis.",
    "Lensa cembung bersifat mengumpulkan sinar cahaya.",
    "Rumus lensa 1/f = 1/s + 1/s'. Hasil perhitungan jarak bayangan adalah 15 cm."
];

// Topik berdasarkan nomor soal
const topikSoal = [
    "Pengertian pembiasan cahaya",
    "Konsep refraksi",
    "Garis normal",
    "Arah pembiasan cahaya",
    "Hukum Snellius",
    "Indeks bias",
    "Hubungan indeks bias dan kecepatan cahaya",
    "Dispersi dan pemantulan internal total",
    "Lensa cembung",
    "Penerapan konsep optik"
];

// Rekomendasi pembelajaran
const rekomendasiMateri = {
    "Pengertian pembiasan cahaya":
        "Pelajari kembali pengertian pembiasan dan contoh peristiwa pensil dalam air.",

    "Konsep refraksi":
        "Pelajari perbedaan pembiasan dan pemantulan cahaya.",

    "Garis normal":
        "Pelajari cara menentukan garis normal pada bidang batas dua medium.",

    "Arah pembiasan cahaya":
        "Pelajari arah pembelokan cahaya dari medium kurang rapat ke lebih rapat optik.",

    "Hukum Snellius":
        "Pelajari rumus Hukum Snellius dan latihan menentukan sudut bias.",

    "Indeks bias":
        "Pelajari rumus indeks bias dan contoh perhitungannya.",

    "Hubungan indeks bias dan kecepatan cahaya":
        "Pelajari hubungan indeks bias dengan kecepatan cahaya dalam medium.",

    "Dispersi dan pemantulan internal total":
        "Pelajari perbedaan dispersi dan pemantulan internal total.",

    "Lensa cembung":
        "Pelajari sifat lensa cembung dan pembentukan bayangan.",

    "Penerapan konsep optik":
        "Pelajari penerapan pembiasan cahaya pada lensa dan serat optik."
};


// ============================================
// FUNGSI UTAMA PENILAIAN
// ============================================

function prosesPenilaian(jenisTes, kunci, penjelasan) {

    const section = document.getElementById(jenisTes);
    const pertanyaan = section.querySelectorAll(".quiz-question");

    let benar = 0;
    let salah = 0;
    let kosong = 0;
    let daftarSalah = [];

    let hasilRinci = "";

    pertanyaan.forEach((soal, index) => {

        const jawaban = soal.querySelector(
            'input[type="radio"]:checked'
        );

        const jawabanSiswa = jawaban ? jawaban.value : null;
        const jawabanBenar = kunci[index];

        if (!jawabanSiswa) {
            kosong++;
        } else if (jawabanSiswa === jawabanBenar) {
            benar++;
        } else {
            salah++;
            daftarSalah.push(index);
        }

        hasilRinci += `
            <div class="feedback-item">
                <h4>Soal ${index + 1}</h4>
                <p>Jawaban kamu:
                    <b>${jawabanSiswa || "Tidak dijawab"}</b>
                </p>
                <p>Jawaban benar:
                    <b>${jawabanBenar}</b>
                </p>
                <p>
                    ${jawabanSiswa === jawabanBenar
                        ? "✓ Jawaban benar"
                        : "✗ Jawaban perlu diperbaiki"}
                </p>
                <p><b>Pembahasan:</b> ${penjelasan[index]}</p>
            </div>
        `;
    });

    if (kosong > 0) {
        alert("Masih ada soal yang belum dijawab. Silakan lengkapi semua soal.");
        return;
    }

    const nilai = benar * 10;

    const hasil = {
        jenis: jenisTes,
        benar: benar,
        salah: salah,
        nilai: nilai,
        waktu: new Date().toISOString(),
        kesulitan: daftarSalah
    };

    // Simpan hasil di browser
    localStorage.setItem(
        "eduphys_" + jenisTes,
        JSON.stringify(hasil)
    );

    tampilkanUmpanBalik(
        jenisTes,
        nilai,
        benar,
        salah,
        daftarSalah,
        hasilRinci
    );
}


// ============================================
// TAMPILAN UMPAN BALIK
// ============================================

function tampilkanUmpanBalik(
    jenisTes,
    nilai,
    benar,
    salah,
    daftarSalah,
    hasilRinci
) {

    const target = jenisTes === "pretest"
        ? document.getElementById("hasil-pretest")
        : document.getElementById("hasilPosttest");

    let pesan;

    if (nilai >= 80) {
        pesan = "Hebat! Pemahaman konsep pembiasan cahaya kamu sudah baik.";
    } else if (nilai >= 60) {
        pesan = "Bagus! Namun, masih ada beberapa konsep yang perlu dipelajari kembali.";
    } else {
        pesan = "Jangan menyerah! Mari pelajari kembali materi pembiasan cahaya secara bertahap.";
    }

    let daftarRekomendasi = "";

    const topikPerluDipelajari = [
        ...new Set(
            daftarSalah.map(index => topikSoal[index])
        )
    ];

    if (topikPerluDipelajari.length === 0) {
        daftarRekomendasi = `
            <p>Selamat! Pertahankan pemahamanmu dengan mengerjakan latihan lanjutan.</p>
        `;
    } else {
        topikPerluDipelajari.forEach(topik => {
            daftarRekomendasi += `
                <li>
                    <b>${topik}</b><br>
                    ${rekomendasiMateri[topik]}
                </li>
            `;
        });
    }

    target.style.display = "block";

    target.innerHTML = `
        <div class="ai-feedback">

            <h2>🤖 Umpan Balik Pembelajaran EDUPHYS</h2>

            <h3>Hasil ${jenisTes === "pretest" ? "Pretest" : "Posttest"}</h3>

            <div class="feedback-score">
                <h1>${nilai}/100</h1>
                <p>Nilai kamu</p>
            </div>

            <div class="feedback-stats">
                <div>
                    <h3>${benar}</h3>
                    <p>Jawaban benar</p>
                </div>

                <div>
                    <h3>${salah}</h3>
                    <p>Jawaban salah</p>
                </div>
            </div>

            <h3>Analisis Pembelajaran</h3>

            <p>${pesan}</p>

            <h3>Pembahasan Jawaban</h3>

            ${hasilRinci}

            <h3>📚 Rekomendasi Pembelajaran</h3>

            <ul>
                ${daftarRekomendasi}
            </ul>

            <p class="feedback-closing">
                Teruslah belajar dan tingkatkan pemahamanmu
                mengenai pembiasan cahaya bersama EDUPHYS!
            </p>

        </div>
    `;

    target.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// ============================================
// FUNGSI PRETEST
// ============================================

window.periksaKuis = function(jenisTes) {

    if (jenisTes !== "pretest") return;

    prosesPenilaian(
        "pretest",
        kunciPretest,
        penjelasanPretest
    );
};


// ============================================
// FUNGSI POSTTEST
// ============================================

document.addEventListener("DOMContentLoaded", function() {

    const formPosttest = document.getElementById("posttestForm");

    if (formPosttest) {

        formPosttest.addEventListener("submit", function(event) {

            event.preventDefault();

            prosesPenilaian(
                "posttest",
                kunciPosttest,
                penjelasanPosttest
            );

        });
    }

});
// PENGATURAN DEADLINE LKPD

document.addEventListener("DOMContentLoaded", function () {

  const inputDeadline = document.getElementById("deadline-guru");
  const tombolSimpan = document.getElementById("btn-simpan-deadline");
  const infoDeadline = document.getElementById("info-deadline");
  const statusDeadline = document.getElementById("status-deadline");
  const tombolKirim = document.getElementById("btn-kirim-lkpd");

  if (!inputDeadline || !tombolSimpan || !tombolKirim) return;

  // Ambil deadline yang pernah disimpan
  let deadlineTersimpan = localStorage.getItem("deadlineLKPD");

  function tampilkanDeadline() {
    deadlineTersimpan = localStorage.getItem("deadlineLKPD");

    if (deadlineTersimpan) {
      const tanggal = new Date(deadlineTersimpan);

      infoDeadline.textContent =
        "Deadline pengumpulan: " +
        tanggal.toLocaleString("id-ID", {
          dateStyle: "full",
          timeStyle: "short"
        });

      inputDeadline.value = deadlineTersimpan;
    } else {
      infoDeadline.textContent =
        "Deadline belum ditentukan oleh guru.";
    }
  }

  tampilkanDeadline();

  // Guru menyimpan atau mengubah deadline
  tombolSimpan.addEventListener("click", function () {

    if (!inputDeadline.value) {
      statusDeadline.textContent =
        "Silakan tentukan tanggal dan waktu deadline.";

      return;
    }

    const tanggalDipilih = new Date(inputDeadline.value);

    if (isNaN(tanggalDipilih.getTime())) {
      statusDeadline.textContent =
        "Tanggal deadline tidak valid.";

      return;
    }

    localStorage.setItem(
      "deadlineLKPD",
      inputDeadline.value
    );

    statusDeadline.textContent =
      "Deadline berhasil disimpan.";

    tampilkanDeadline();
  });

  // Periksa status ketika siswa mengirim LKPD
  tombolKirim.addEventListener("click", function () {

    deadlineTersimpan = localStorage.getItem("deadlineLKPD");

    if (!deadlineTersimpan) {
      statusDeadline.textContent =
        "LKPD belum memiliki deadline dari guru.";
      return;
    }

    const sekarang = new Date();
    const batasWaktu = new Date(deadlineTersimpan);

    if (sekarang > batasWaktu) {
      statusDeadline.textContent =
        "Status pengumpulan: TERLAMBAT. LKPD tetap dapat dikumpulkan.";
    } else {
      statusDeadline.textContent =
        "Status pengumpulan: TEPAT WAKTU.";
    }

  }, true);

});
// PEMERIKSAAN REMEDIAL
function periksaRemedial() {
    const kunci = ["A", "B", "C", "B", "C"];
    let benar = 0;

    for (let i = 1; i <= 5; i++) {
        const jawaban = document.querySelector(
            `input[name="r${i}"]:checked`
        );

        if (!jawaban) {
            alert("Silakan jawab semua soal remedial!");
            return;
        }

        if (jawaban.value === kunci[i - 1]) {
            benar++;
        }
    }

    const nilai = benar * 20;

    document.getElementById("hasil-remedial").innerHTML =
        `<h3>Hasil Remedial</h3>
        <p>Jawaban benar: ${benar} dari 5 soal</p>
        <p>Nilai: ${nilai}</p>
        <p>${nilai >= 80
            ? "Bagus! Kamu telah mencapai ketuntasan remedial."
            : "Tetap semangat! Pelajari kembali materi yang belum dipahami."}</p>`;
}

// PENGAYAAN
function kirimPengayaan() {
    const jawaban1 = document.getElementById("pengayaan1").value.trim();
    const jawaban2 = document.getElementById("pengayaan2").value.trim();
    const jawaban3 = document.getElementById("pengayaan3").value.trim();

    if (!jawaban1 || !jawaban2 || !jawaban3) {
        alert("Silakan isi seluruh tugas pengayaan!");
        return;
    }

    document.getElementById("hasil-pengayaan").innerHTML =
        `<h3>Tugas Pengayaan Berhasil Dikirim!</h3>
        <p>Jawaban kamu sudah tercatat pada halaman ini.</p>
        <p>Silakan diskusikan hasil pekerjaan dengan guru.</p>`;
}
// MEMINTA PETUNJUK DARI AI

async function mintaPetunjukAI() {

    const jenis = document.getElementById("ai-jenis").value;
    const soal = document.getElementById("ai-soal").value.trim();
    const jawaban = document.getElementById("ai-jawaban").value.trim();

    if (!soal || !jawaban) {
        alert("Silakan isi soal dan jawaban terlebih dahulu!");
        return;
    }

    const loading = document.getElementById("ai-loading");
    const hasil = document.getElementById("ai-hasil");

    loading.style.display = "block";
    hasil.style.display = "none";

    document.getElementById("ai-ulangan").style.display = "none";

    try {

        const response = await fetch("/api/ai-feedback", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                jenis: jenis,
                soal: soal,
                jawaban: jawaban
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "AI gagal memberikan petunjuk.");
        }

        hasil.innerHTML = `
            <h4>🤖 Petunjuk dari AI</h4>
            <p>${data.feedback}</p>
        `;

        hasil.style.display = "block";

        document.getElementById("ai-ulangan").style.display = "block";

    } catch (error) {

        hasil.innerHTML = `
            <p>Maaf, AI belum dapat dihubungi.</p>
            <p>${error.message}</p>
        `;

        hasil.style.display = "block";

    } finally {
        loading.style.display = "none";
    }
}


// MEMERIKSA JAWABAN ULANG

async function periksaJawabanUlang() {

    const jawabanUlang =
        document.getElementById("ai-jawaban-ulang").value.trim();

    const soal =
        document.getElementById("ai-soal").value.trim();

    if (!jawabanUlang) {
        alert("Silakan masukkan jawaban perbaikan kamu!");
        return;
    }

    const hasil = document.getElementById("ai-hasil-ulangan");

    hasil.innerHTML = "AI sedang memeriksa jawaban kamu...";

    try {

        const response = await fetch("/api/ai-recheck", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                soal: soal,
                jawaban: jawabanUlang
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Pemeriksaan gagal.");
        }

        hasil.innerHTML = `
            <div class="ai-hasil">
                <h4>${data.correct ? "🎉 Jawaban Benar!" : "💡 Masih Perlu Diperbaiki"}</h4>
                <p>${data.feedback}</p>
            </div>
        `;

    } catch (error) {

        hasil.innerHTML = "Tidak dapat memeriksa jawaban. Silakan coba lagi.";

    }
}

/* =========================================
   EDUPHYS - INTEGRASI PRESENSI SUPABASE
========================================= */

document.addEventListener('DOMContentLoaded', async function () {

    const form = document.getElementById('presensiForm');

    if (!form) return;

    const namaInput = document.getElementById('namaPresensi');
    const kelasInput = document.getElementById('kelasPresensi');
    const tanggalInput = document.getElementById('tanggalPresensi');
    const alasanInput = document.getElementById('alasanPresensi');
    const hasil = document.getElementById('hasilPresensi');

    // Tanggal otomatis hari ini
    tanggalInput.value = new Date().toLocaleDateString('en-CA');

    // Mengambil data siswa yang login
    async function isiProfilSiswa() {

        const { data: authData, error: authError } =
            await supabase.auth.getUser();

        if (authError || !authData.user) {
            hasil.textContent = 'Silakan login terlebih dahulu.';
            return;
        }

        const { data: profile, error } = await supabase
            .from('profiles')
            .select('full_name, student_number, class_name')
            .eq('id', authData.user.id)
            .single();

        if (error) {
            hasil.textContent = 'Gagal mengambil profil siswa: ' + error.message;
            return;
        }

        namaInput.value = profile.full_name || '';
        kelasInput.value = profile.class_name || '';

        namaInput.readOnly = true;
        kelasInput.readOnly = true;
    }

    await isiProfilSiswa();

    // Kirim presensi ke Supabase
    form.addEventListener('submit', async function (event) {

        event.preventDefault();

        hasil.textContent = 'Sedang menyimpan presensi...';

        try {

            const { data: authData, error: authError } =
                await supabase.auth.getUser();

            if (authError || !authData.user) {
                throw new Error('Silakan login terlebih dahulu.');
            }

            const user = authData.user;

            const status = form.querySelector(
                'input[name="status"]:checked'
            )?.value;

            if (!status) {
                throw new Error('Pilih status kehadiran.');
            }

            const notes = alasanInput?.value.trim() || '';

            if ((status === 'Izin' || status === 'Sakit') && !notes) {
                throw new Error('Silakan isi alasan presensi.');
            }

            const dataPresensi = {
                student_id: user.id,
                attendance_date: tanggalInput.value,
                status: status,
                notes: notes
            };

            const { error } = await supabase
                .from('attendance')
                .insert(dataPresensi);

            if (error) throw error;

            hasil.textContent =
                'Presensi berhasil dikirim ke EDUPHYS!';

            form.reset();

            tanggalInput.value =
                new Date().toLocaleDateString('en-CA');

            await isiProfilSiswa();

        } catch (error) {

            hasil.textContent =
                'Presensi gagal disimpan: ' + error.message;

        }

    });

});
