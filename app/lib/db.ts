import sql from 'mssql';

const config: sql.config = {
  user: "reynos",
  password: "111", 
  server: "127.0.0.1", 
  database: "GA_SYSTEM", 
  options: {
    encrypt: true,
    trustServerCertificate: true, 
  },
  port: 1433,
};

const globalForSql = globalThis as unknown as { poolPromise?: Promise<sql.ConnectionPool> };

export const poolPromise =
  globalForSql.poolPromise ||
  new sql.ConnectionPool(config)
    .connect()
    .then((pool) => {
      console.log("Koneksi mssql Berhasil Tembus!");
      return pool;
    })
    .catch((err) => {
      console.error("Koneksi gagal total: ", err);
      throw err;
    });

if (process.env.NODE_ENV !== 'production') globalForSql.poolPromise = poolPromise;

// 🔥 WAJIB TAMBAHKAN INI BIAR INSTANCE SQL SEJAJAR SAMA POOL-NYA
export { sql };