// Penyaji langkah bertipe "latihan" (dipakai layar langkah, step.js). DESAIN.md 3.4 dan 4.
// - Kotak soal sticky (bisa dilipat), tahap satu per satu.
// - Kolom jawaban + Cek → umpan balik (benar / salahUmum / belum tepat).
// - Hint 3 level, dibuka satu per satu; jawaban akhir tidak pernah dibuka lewat hint.
// - "Lihat pembahasan" setelah 3× salah DAN semua hint dibuka.
// - Cek ulang (self-verification) setelah tahap terakhir.
// - Panel Tanya Pembimbing (konteks: soal + pertanyaan tahap; tanpa kunci jawaban).
// Pencatatan di state.latihan[id]: percobaan, hintDipakai, benar, pembahasanDibuka, selesai.
import { bacaState, ubahState } from '../state.js';
import { teksHTML, teksBarisHTML } from '../components/teks.js';
import { visualHTML } from '../components/visuals.js';
import { daftarHintHTML, labelTombolHint, LEVEL_HINT } from '../components/hint-panel.js';
import { chatPanelHTML, pasangChatPanel } from '../components/chat-panel.js';
import { periksaJawaban } from '../penilai.js';

function catat(id, ubah) {
  if (!id) return;
  ubahState((s) => {
    const c = s.latihan[id] ?? { percobaan: 0, hintDipakai: 0, benar: false, pembahasanDibuka: false, selesai: false };
    ubah(c);
    s.latihan[id] = c;
  });
}

function cekUlangData(c) {
  if (!c) return null;
  return typeof c === 'string' ? { pertanyaan: c, benar: 'Ya', penjelasan: '' } : c;
}

export function latihan(l, { mundur, perbaruiNav = () => {} }) {
  const tahap = l.tahap ?? [];
  const total = tahap.length;
  const cekUlang = cekUlangData(l.cekUlang);
  const pernahSelesai = Boolean(bacaState().latihan[l.id]?.selesai);

  // Status tiap tahap di layar ini.
  const st = tahap.map(() => ({ selesai: pernahSelesai, benar: false, salah: 0, hint: 0, pembahasan: false, umpan: '' }));
  let cekUlangDijawab = pernahSelesai || !cekUlang;
  let i = mundur && pernahSelesai ? total - 1 : 0;
  let el = {};

  function selesaikanLatihan() {
    catat(l.id, (c) => {
      c.selesai = true;
      c.benar = st.every((t) => t.benar) && !st.some((t) => t.pembahasan);
    });
  }

  function tampilkanUmpan(html) {
    st[i].umpan = html;
    el.umpan.innerHTML = html;
  }

  function perbaruiTombolHint() {
    const t = st[i];
    const jumlah = Math.min(tahap[i].hint?.length ?? 0, LEVEL_HINT);
    el.hint.textContent = labelTombolHint(t.hint, jumlah);
    el.hint.disabled = t.hint >= jumlah;
  }

  function perbaruiPembahasan() {
    const t = st[i];
    const boleh = !t.selesai && t.salah >= 3 && t.hint >= Math.min(tahap[i].hint?.length ?? 0, LEVEL_HINT);
    el.tombolPembahasan.hidden = !boleh || !tahap[i].pembahasan;
  }

  function tampilkanCekUlang() {
    if (!cekUlang || i !== total - 1 || !st[i].selesai) {
      el.cekUlang.hidden = true;
      return;
    }
    el.cekUlang.hidden = false;
  }

  function tampilkanTahap() {
    const t = st[i];
    el.info.textContent = `Tahap ${i + 1} dari ${total}`;
    el.pertanyaan.innerHTML = teksBarisHTML(tahap[i].pertanyaan);
    el.input.value = '';
    // Tahap yang sudah selesai di layar ini dikunci; tahap dari kunjungan lalu boleh dikerjakan lagi.
    const terkunci = t.selesai && (t.benar || t.pembahasan);
    el.input.disabled = terkunci;
    el.cek.disabled = terkunci;
    el.umpan.innerHTML = t.umpan;
    el.hints.innerHTML = daftarHintHTML(tahap[i].hint, t.hint);
    el.pembahasan.innerHTML = t.pembahasan ? `<p class="pembahasan-judul">Pembahasan</p>${teksHTML(tahap[i].pembahasan)}` : '';
    el.pembahasan.hidden = !t.pembahasan;
    perbaruiTombolHint();
    perbaruiPembahasan();
    tampilkanCekUlang();
    perbaruiNav();
  }

  function tahapSelesai() {
    el.input.disabled = true;
    el.cek.disabled = true;
    perbaruiPembahasan();
    if (i === total - 1 && !cekUlang) selesaikanLatihan();
    tampilkanCekUlang();
    perbaruiNav();
  }

  function cek() {
    const t = st[i];
    const hasil = periksaJawaban(el.input.value, tahap[i]);
    if (hasil.status === 'kosong') {
      tampilkanUmpan('<p class="umpan-info">Tulis jawabanmu dulu, lalu tekan Cek.</p>');
      el.input.focus();
      return;
    }
    catat(l.id, (c) => { c.percobaan += 1; });

    if (hasil.status === 'benar') {
      t.benar = true;
      t.selesai = true;
      const lanjut = i < total - 1 ? '<p class="umpan-info">Tekan Lanjut untuk tahap berikutnya.</p>' : '';
      tampilkanUmpan(`<p class="umpan-benar"><span aria-hidden="true">✓</span> Benar.</p>${teksHTML(tahap[i].penjelasan)}${lanjut}`);
      tahapSelesai();
      return;
    }

    t.salah += 1;
    const jumlahHint = Math.min(tahap[i].hint?.length ?? 0, LEVEL_HINT);
    let saran = '';
    if (t.hint < jumlahHint) saran = 'Tekan Hint untuk petunjuk.';
    else if (t.salah >= 3 && tahap[i].pembahasan) saran = 'Kamu boleh membuka pembahasan.';
    const pesan = hasil.pesanKhusus ? teksBarisHTML(hasil.pesanKhusus) : 'Belum tepat. Coba periksa lagi.';
    tampilkanUmpan(`<p class="umpan-salah"><span aria-hidden="true">✗</span> ${pesan}</p>${saran ? `<p class="umpan-info">${saran}</p>` : ''}`);
    perbaruiPembahasan();
    el.input.select();
  }

  function bukaHint() {
    const t = st[i];
    const jumlah = Math.min(tahap[i].hint?.length ?? 0, LEVEL_HINT);
    if (t.hint >= jumlah) return;
    t.hint += 1;
    catat(l.id, (c) => { c.hintDipakai += 1; });
    el.hints.innerHTML = daftarHintHTML(tahap[i].hint, t.hint);
    perbaruiTombolHint();
    perbaruiPembahasan();
  }

  function bukaPembahasan() {
    const t = st[i];
    t.pembahasan = true;
    t.selesai = true;
    catat(l.id, (c) => { c.pembahasanDibuka = true; });
    el.pembahasan.innerHTML = `<p class="pembahasan-judul">Pembahasan</p>${teksHTML(tahap[i].pembahasan)}`;
    el.pembahasan.hidden = false;
    el.tombolPembahasan.hidden = true;
    tampilkanUmpan('');
    tahapSelesai();
    el.pembahasan.focus();
  }

  function jawabCekUlang(pilihan) {
    const tepat = pilihan === cekUlang.benar;
    el.cekUlangUmpan.innerHTML = tepat
      ? `<p class="umpan-benar"><span aria-hidden="true">✓</span> Tepat.</p>${teksHTML(cekUlang.penjelasan)}`
      : `<p class="umpan-salah">Coba lihat lagi.</p>${teksHTML(cekUlang.penjelasan)}`;
    cekUlangDijawab = true;
    selesaikanLatihan();
    perbaruiNav();
  }

  return {
    label: 'Latihan',
    judul: l.judul ?? 'Latihan',
    html: `
      <details class="kotak-soal" open>
        <summary>Soal</summary>
        <div class="kotak-soal-isi">${visualHTML(l.visual)}${teksHTML(l.soal)}</div>
      </details>
      ${pernahSelesai ? '<p class="umpan-info">Kamu sudah pernah menyelesaikan latihan ini. Boleh dikerjakan lagi, atau tekan Lanjut.</p>' : ''}
      <p class="tahap-info" data-info></p>
      <form class="latihan-form" data-form novalidate>
        <label for="jawaban-latihan" class="latihan-pertanyaan" data-pertanyaan></label>
        <input id="jawaban-latihan" class="latihan-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="umpan-latihan">
        <div class="latihan-aksi">
          <button type="button" class="btn btn-secondary" data-hint>Hint</button>
          <button type="submit" class="btn btn-primary" data-cek>Cek</button>
        </div>
      </form>
      <div class="umpan" id="umpan-latihan" data-umpan aria-live="polite"></div>
      <ol class="hint-list" data-hints aria-live="polite"></ol>
      <button type="button" class="btn btn-secondary btn-block" data-pembahasan-buka hidden>Lihat pembahasan</button>
      <div class="pembahasan" data-pembahasan tabindex="-1" hidden></div>
      ${cekUlang ? `
      <section class="cek-ulang" data-cekulang hidden aria-labelledby="cekulang-judul">
        <p id="cekulang-judul" class="cek-ulang-judul">Cek ulang</p>
        ${teksHTML(cekUlang.pertanyaan)}
        <div class="cek-ulang-aksi">
          <button type="button" class="btn btn-secondary" data-pilih="Ya">Ya</button>
          <button type="button" class="btn btn-secondary" data-pilih="Tidak">Tidak</button>
        </div>
        <div data-cekulang-umpan aria-live="polite"></div>
      </section>` : '<div data-cekulang hidden></div>'}
      ${chatPanelHTML()}`,

    pasang(root) {
      el = {
        info: root.querySelector('[data-info]'),
        pertanyaan: root.querySelector('[data-pertanyaan]'),
        form: root.querySelector('[data-form]'),
        input: root.querySelector('#jawaban-latihan'),
        cek: root.querySelector('[data-cek]'),
        hint: root.querySelector('[data-hint]'),
        umpan: root.querySelector('[data-umpan]'),
        hints: root.querySelector('[data-hints]'),
        tombolPembahasan: root.querySelector('[data-pembahasan-buka]'),
        pembahasan: root.querySelector('[data-pembahasan]'),
        cekUlang: root.querySelector('[data-cekulang]'),
        cekUlangUmpan: root.querySelector('[data-cekulang-umpan]'),
      };
      el.form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!el.cek.disabled) cek();
      });
      el.hint.addEventListener('click', bukaHint);
      el.tombolPembahasan.addEventListener('click', bukaPembahasan);
      root.querySelectorAll('[data-pilih]').forEach((b) => b.addEventListener('click', () => jawabCekUlang(b.dataset.pilih)));
      tampilkanTahap();
      pasangChatPanel(root, () => ({
        soal: String(l.soal ?? ''),
        pertanyaan: String(tahap[i]?.pertanyaan ?? ''),
      }));
    },

    // Lanjut hanya boleh jika tahap ini selesai (dan cek ulang dijawab di tahap terakhir).
    bolehLanjut: () => st[i]?.selesai && (i < total - 1 || cekUlangDijawab),
    lanjut() {
      if (i >= total - 1) return false;
      if (!st[i].selesai) return true;
      i += 1;
      tampilkanTahap();
      el.input.focus();
      return true;
    },
    kembali() {
      if (i <= 0) return false;
      i -= 1;
      tampilkanTahap();
      return true;
    },
    sisa: () => Math.max(total - 1 - i, 0),
  };
}
