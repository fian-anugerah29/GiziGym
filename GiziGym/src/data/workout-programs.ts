export type Tujuan = 'cutting' | 'bulking';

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
}

export interface ProgramLatihan {
  tujuan: Tujuan;
  judul: string;
  ringkasan: string;
  frekuensi: string;
  progresi: string;
  kardio: string | null;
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

const JADWAL_DASAR: { hari: string; judul: string; latihanBeban: string[] }[] = [
  {
    hari: 'Senin',
    judul: 'Full Body A',
    latihanBeban: [
      'Squat (barbel atau goblet dumbbell)',
      'Bench press (barbel atau dumbbell)',
      'Lat pulldown',
      'Biceps curl (dumbbell)',
    ],
  },
  {
    hari: 'Rabu',
    judul: 'Full Body B',
    latihanBeban: [
      'Romanian deadlift (dumbbell atau barbel)',
      'Overhead press (dumbbell)',
      'Seated cable row',
      'Triceps pushdown (kabel)',
    ],
  },
  {
    hari: 'Jumat',
    judul: 'Full Body C',
    latihanBeban: [
      'Leg press',
      'Push-up (atau incline dumbbell press)',
      'One-arm dumbbell row',
      'Lateral raise (dumbbell)',
    ],
  },
];

function buatDaftarHari(konfig: KonfigurasiLatihan): HariLatihan[] {
  return JADWAL_DASAR.map((sesi) => ({
    hari: sesi.hari,
    judul: sesi.judul,
    latihan: [
      ...sesi.latihanBeban.map((nama) => ({
        nama,
        set: konfig.setBeban,
        repetisi: konfig.repetisiBeban,
        istirahat: konfig.istirahatBeban,
      })),
      {
        nama: 'Plank',
        set: konfig.setPlank,
        repetisi: konfig.repetisiPlank,
        istirahat: konfig.istirahatPlank,
      },
    ],
  }));
}

export const PROGRAM_LATIHAN: Record<Tujuan, ProgramLatihan> = {
  bulking: {
    tujuan: 'bulking',
    judul: 'Program Bulking (Naik Otot)',
    ringkasan:
      'Fokus menambah kekuatan dan massa otot dengan beban yang naik bertahap. Pastikan asupan kalori mencapai target harian.',
    frekuensi:
      '3 hari per minggu (Senin, Rabu, Jumat), dengan hari istirahat di antaranya.',
    progresi:
      'Jika kamu bisa melakukan 1-2 repetisi lebih banyak dari target, naikkan beban sekitar 2-10% pada sesi berikutnya.',
    kardio: null,
    hari: buatDaftarHari({
      setBeban: '3',
      repetisiBeban: '8-12',
      istirahatBeban: '90-120 detik',
      setPlank: '3',
      repetisiPlank: '30-45 detik',
      istirahatPlank: '60 detik',
    }),
  },
  cutting: {
    tujuan: 'cutting',
    judul: 'Program Cutting (Turun Lemak)',
    ringkasan:
      'Pertahankan massa otot selama defisit kalori dengan tetap berlatih beban, ditambah kardio ringan sampai sedang.',
    frekuensi: '3 hari latihan beban per minggu (Senin, Rabu, Jumat).',
    progresi:
      'Pertahankan beban latihan. Jika kamu bisa melakukan 1-2 repetisi lebih banyak dari target, naikkan beban sekitar 2-10% pada sesi berikutnya.',
    kardio:
      'Kardio ringan-sedang 20-30 menit pada 2-3 hari di luar hari beban (Selasa, Kamis, Sabtu), misalnya jalan cepat atau bersepeda santai.',
    hari: buatDaftarHari({
      setBeban: '2-3',
      repetisiBeban: '8-12',
      istirahatBeban: '60-90 detik',
      setPlank: '2-3',
      repetisiPlank: '30-45 detik',
      istirahatPlank: '60 detik',
    }),
  },
};
