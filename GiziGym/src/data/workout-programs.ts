import { TingkatAktivitas, Tujuan } from '../types';

export type Aktivitas = TingkatAktivitas;

export interface Latihan {
  nama: string;
  set: string;
  repetisi: string;
  istirahat: string;
}

export interface HariLatihan {
  hari: string;
  judul: string;
  latihan: Latihan[];
  keterangan?: string;
}

export interface ProgramLatihan {
  tujuan: Tujuan;
  aktivitas: Aktivitas;
  judul: string;
  ringkasan: string;
  frekuensi: string;
  progresi: string;
  kardio: string | null;
  catatan: string | null;
  hari: HariLatihan[];
}

export const DISCLAIMER_LATIHAN =
  'Program ini contoh umum untuk orang dewasa sehat, bukan pengganti pelatih atau dokter. Lakukan pemanasan 5-10 menit, utamakan teknik yang benar, mulai dengan beban ringan, dan hentikan latihan bila terasa nyeri. Konsultasikan ke dokter bila punya cedera atau kondisi kesehatan tertentu.';

interface KonfigurasiLatihan {
  setBeban: string;
  repetisiBeban: string;
  istirahatBeban: string;
  setPlank: string;
  repetisiPlank: string;
  istirahatPlank: string;
}

const KONFIG_LATIHAN: Record<Tujuan, KonfigurasiLatihan> = {
  bulking: {
    setBeban: '3',
    repetisiBeban: '8-12',
    istirahatBeban: '90-120 detik',
    setPlank: '3',
    repetisiPlank: '30-45 detik',
    istirahatPlank: '60 detik',
  },
  cutting: {
    setBeban: '2-3',
    repetisiBeban: '8-12',
    istirahatBeban: '60-90 detik',
    setPlank: '2-3',
    repetisiPlank: '30-45 detik',
    istirahatPlank: '60 detik',
  },
};

const FULL_BODY_A = [
  'Squat (barbel atau goblet dumbbell)',
  'Bench press (barbel atau dumbbell)',
  'Lat pulldown',
  'Biceps curl (dumbbell)',
  'Plank',
];

const FULL_BODY_B = [
  'Romanian deadlift (dumbbell atau barbel)',
  'Overhead press (dumbbell)',
  'Seated cable row',
  'Triceps pushdown (kabel)',
  'Plank',
];

const FULL_BODY_C = [
  'Leg press',
  'Push-up (atau incline dumbbell press)',
  'One-arm dumbbell row',
  'Lateral raise (dumbbell)',
  'Plank',
];

const PUSH = [
  'Bench press (barbel atau dumbbell)',
  'Overhead press (dumbbell)',
  'Incline dumbbell press',
  'Lateral raise (dumbbell)',
  'Triceps pushdown (kabel)',
];

const PULL = [
  'Lat pulldown',
  'Seated cable row',
  'One-arm dumbbell row',
  'Face pull (kabel)',
  'Biceps curl (dumbbell)',
];

const LEGS = [
  'Squat (barbel atau goblet dumbbell)',
  'Romanian deadlift (dumbbell atau barbel)',
  'Leg press',
  'Leg curl (mesin)',
  'Calf raise',
];

const UPPER_BODY = [
  'Push-up (atau incline dumbbell press)',
  'One-arm dumbbell row',
  'Overhead press (dumbbell)',
  'Lat pulldown',
  'Plank',
];

const LOWER_BODY = [
  'Leg press',
  'Romanian deadlift (dumbbell atau barbel)',
  'Walking lunge (dumbbell)',
  'Leg curl (mesin)',
  'Calf raise',
];

interface TemplateHari {
  hari: string;
  judul: string;
  daftarLatihan: string[];
  keterangan?: Record<Tujuan, string>;
}

const JADWAL_PER_AKTIVITAS: Record<Aktivitas, TemplateHari[]> = {
  ringan: [
    { hari: 'Senin', judul: 'Full Body A', daftarLatihan: FULL_BODY_A },
    { hari: 'Kamis', judul: 'Full Body B', daftarLatihan: FULL_BODY_B },
  ],
  sedang: [
    { hari: 'Senin', judul: 'Full Body A', daftarLatihan: FULL_BODY_A },
    { hari: 'Rabu', judul: 'Full Body B', daftarLatihan: FULL_BODY_B },
    { hari: 'Jumat', judul: 'Full Body C', daftarLatihan: FULL_BODY_C },
  ],
  berat: [
    { hari: 'Senin', judul: 'Push', daftarLatihan: PUSH },
    { hari: 'Selasa', judul: 'Pull', daftarLatihan: PULL },
    { hari: 'Rabu', judul: 'Legs', daftarLatihan: LEGS },
    {
      hari: 'Kamis',
      judul: 'Kardio / Aktif Ringan',
      daftarLatihan: [],
      keterangan: {
        cutting:
          'Kardio ringan-sedang 20-30 menit (jalan cepat atau bersepeda santai).',
        bulking:
          'Jalan santai 20-30 menit atau istirahat total. Pilih sesuai tingkat kelelahanmu.',
      },
    },
    { hari: 'Jumat', judul: 'Upper Body', daftarLatihan: UPPER_BODY },
    { hari: 'Sabtu', judul: 'Lower Body', daftarLatihan: LOWER_BODY },
    {
      hari: 'Minggu',
      judul: 'Istirahat',
      daftarLatihan: [],
      keterangan: {
        cutting:
          'Istirahat penuh. Tidur cukup, makan sesuai target, dan perbanyak minum air.',
        bulking:
          'Istirahat penuh. Tidur cukup, makan sesuai target, dan perbanyak minum air.',
      },
    },
  ],
};

const JUMLAH_HARI_BEBAN: Record<Aktivitas, number> = {
  ringan: 2,
  sedang: 3,
  berat: 5,
};

const JUDUL_DASAR: Record<Tujuan, string> = {
  bulking: 'Program Bulking (Naik Otot)',
  cutting: 'Program Cutting (Turun Lemak)',
};

const RINGKASAN: Record<Tujuan, string> = {
  bulking:
    'Fokus menambah kekuatan dan massa otot dengan beban yang naik bertahap. Pastikan asupan kalori mencapai target harian.',
  cutting:
    'Pertahankan massa otot selama defisit kalori dengan tetap berlatih beban, ditambah kardio ringan sampai sedang.',
};

const PROGRESI: Record<Tujuan, string> = {
  bulking:
    'Jika kamu bisa melakukan 1-2 repetisi lebih banyak dari target, naikkan beban sekitar 2-10% pada sesi berikutnya.',
  cutting:
    'Pertahankan beban latihan. Jika kamu bisa melakukan 1-2 repetisi lebih banyak dari target, naikkan beban sekitar 2-10% pada sesi berikutnya.',
};

const CATATAN_AKTIVITAS: Record<Aktivitas, string | null> = {
  ringan:
    'Mulai dari 2 hari per minggu agar tubuh beradaptasi. Tambahkan hari latihan secara bertahap bila sudah nyaman.',
  sedang: null,
  berat:
    'Program 5 hari ini lebih cocok bagi yang sudah terbiasa berlatih beban. Jika baru mulai atau merasa terlalu lelah, ubah tingkat aktivitas menjadi Sedang di Profil untuk program 3 hari. Pastikan tidur cukup dan ada hari istirahat penuh.',
};

const KARDIO_CUTTING: Record<Aktivitas, string> = {
  ringan:
    'Kardio ringan-sedang 20-30 menit pada 2-3 hari di luar hari beban (Selasa, Jumat, Sabtu), misalnya jalan cepat atau bersepeda santai.',
  sedang:
    'Kardio ringan-sedang 20-30 menit pada 2-3 hari di luar hari beban (Selasa, Kamis, Sabtu), misalnya jalan cepat atau bersepeda santai.',
  berat:
    'Kardio ringan-sedang 20-30 menit pada hari Kamis, misalnya jalan cepat atau bersepeda santai. Hari lain cukup latihan beban agar pemulihan tetap terjaga.',
};

function getFrekuensi(tujuan: Tujuan, aktivitas: Aktivitas): string {
  if (aktivitas === 'ringan') {
    return '2 hari latihan beban per minggu (Senin, Kamis), dengan hari istirahat di antaranya.';
  }
  if (aktivitas === 'berat') {
    return '5 hari latihan beban per minggu (Senin, Selasa, Rabu, Jumat, Sabtu), 1 hari kardio atau aktif ringan (Kamis), dan 1 hari istirahat penuh (Minggu).';
  }
  return tujuan === 'bulking'
    ? '3 hari per minggu (Senin, Rabu, Jumat), dengan hari istirahat di antaranya.'
    : '3 hari latihan beban per minggu (Senin, Rabu, Jumat).';
}

function buatLatihan(nama: string, konfig: KonfigurasiLatihan): Latihan {
  if (nama === 'Plank') {
    return {
      nama,
      set: konfig.setPlank,
      repetisi: konfig.repetisiPlank,
      istirahat: konfig.istirahatPlank,
    };
  }
  return {
    nama,
    set: konfig.setBeban,
    repetisi: konfig.repetisiBeban,
    istirahat: konfig.istirahatBeban,
  };
}

function buatDaftarHari(tujuan: Tujuan, aktivitas: Aktivitas): HariLatihan[] {
  const konfig = KONFIG_LATIHAN[tujuan];
  return JADWAL_PER_AKTIVITAS[aktivitas].map((sesi) => ({
    hari: sesi.hari,
    judul: sesi.judul,
    latihan: sesi.daftarLatihan.map((nama) => buatLatihan(nama, konfig)),
    ...(sesi.keterangan ? { keterangan: sesi.keterangan[tujuan] } : {}),
  }));
}

export function getProgram(tujuan: Tujuan, aktivitas: Aktivitas): ProgramLatihan {
  const aktivitasValid: Aktivitas =
    aktivitas === 'ringan' || aktivitas === 'sedang' || aktivitas === 'berat'
      ? aktivitas
      : 'sedang';

  return {
    tujuan,
    aktivitas: aktivitasValid,
    judul: `${JUDUL_DASAR[tujuan]} - ${JUMLAH_HARI_BEBAN[aktivitasValid]} Hari`,
    ringkasan: RINGKASAN[tujuan],
    frekuensi: getFrekuensi(tujuan, aktivitasValid),
    progresi: PROGRESI[tujuan],
    kardio: tujuan === 'cutting' ? KARDIO_CUTTING[aktivitasValid] : null,
    catatan: CATATAN_AKTIVITAS[aktivitasValid],
    hari: buatDaftarHari(tujuan, aktivitasValid),
  };
}
