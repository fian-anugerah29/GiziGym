import { type SQLiteDatabase } from 'expo-sqlite';
import { FOODS_SEED } from '../data/foods-seed';

export const DATABASE_NAME = 'gizigym.db';

export async function migrateDbIfNeeded(db: SQLiteDatabase): Promise<void> {
  const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let currentDbVersion = result?.user_version ?? 0;

  if (currentDbVersion < 1) {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;

      CREATE TABLE IF NOT EXISTS profile (
        id INTEGER PRIMARY KEY,
        jenis_kelamin TEXT NOT NULL,
        usia INTEGER NOT NULL,
        berat REAL NOT NULL,
        tinggi REAL NOT NULL,
        aktivitas TEXT NOT NULL,
        tujuan TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS foods (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nama TEXT NOT NULL,
        kalori_100g REAL NOT NULL,
        protein_100g REAL NOT NULL
      );

      CREATE TABLE IF NOT EXISTS food_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tanggal TEXT NOT NULL,
        food_id INTEGER NOT NULL,
        gram REAL NOT NULL,
        kalori REAL NOT NULL,
        protein REAL NOT NULL,
        FOREIGN KEY (food_id) REFERENCES foods (id)
      );

      CREATE INDEX IF NOT EXISTS idx_food_logs_tanggal ON food_logs(tanggal);
      CREATE INDEX IF NOT EXISTS idx_foods_nama ON foods(nama);
    `);

    // Isi tabel foods dari FOODS_SEED jika tabel masih kosong
    const countResult = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM foods'
    );
    if (!countResult || countResult.count === 0) {
      await db.withTransactionAsync(async () => {
        for (const item of FOODS_SEED) {
          await db.runAsync(
            'INSERT INTO foods (nama, kalori_100g, protein_100g) VALUES (?, ?, ?)',
            [item.nama, item.kalori_100g, item.protein_100g]
          );
        }
      });
    }

    await db.execAsync('PRAGMA user_version = 1');
    currentDbVersion = 1;
  }

  if (currentDbVersion < 2) {
    // Migrasi versi 2:
    // Pastikan tidak ada nama ganda terlebih dahulu secara aman sebelum membuat indeks UNIQUE
    await db.execAsync(`
      UPDATE food_logs
      SET food_id = (
        SELECT MIN(f2.id)
        FROM foods f2
        JOIN foods f1 ON f1.nama = f2.nama
        WHERE f1.id = food_logs.food_id
      )
      WHERE food_id IN (
        SELECT f.id FROM foods f WHERE f.id NOT IN (
          SELECT MIN(id) FROM foods GROUP BY nama
        )
      );

      DELETE FROM foods
      WHERE id NOT IN (
        SELECT MIN(id)
        FROM foods
        GROUP BY nama
      );

      DROP INDEX IF EXISTS idx_foods_nama;
      CREATE UNIQUE INDEX IF NOT EXISTS idx_foods_nama ON foods(nama);
    `);

    // Masukkan semua makanan dengan INSERT OR IGNORE dalam satu transaksi
    await db.withTransactionAsync(async () => {
      for (const item of FOODS_SEED) {
        await db.runAsync(
          'INSERT OR IGNORE INTO foods (nama, kalori_100g, protein_100g) VALUES (?, ?, ?)',
          [item.nama, item.kalori_100g, item.protein_100g]
        );
      }
    });

    await db.execAsync('PRAGMA user_version = 2');
    currentDbVersion = 2;
  }

  if (currentDbVersion < 3) {
    // Migrasi versi 3: tambahkan 2 makanan USDA tanpa mengubah data makanan maupun catatan yang sudah ada
    const usdaFoods = FOODS_SEED.filter((item) => item.nama.endsWith('(USDA)'));

    await db.withTransactionAsync(async () => {
      for (const item of usdaFoods) {
        await db.runAsync(
          'INSERT OR IGNORE INTO foods (nama, kalori_100g, protein_100g) VALUES (?, ?, ?)',
          [item.nama, item.kalori_100g, item.protein_100g]
        );
      }
    });

    const nextVersion = currentDbVersion + 1;
    await db.execAsync(`PRAGMA user_version = ${nextVersion}`);
    currentDbVersion = nextVersion;
  }

  if (currentDbVersion < 4) {
    // Migrasi versi 4: tabel settings untuk menyimpan preferensi aplikasi (seperti tema)
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    await db.execAsync('PRAGMA user_version = 4');
    currentDbVersion = 4;
  }
}
