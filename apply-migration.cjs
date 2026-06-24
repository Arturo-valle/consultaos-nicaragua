const { Client } = require('pg');

const DATABASE_URL = "postgresql://neondb_owner:npg_tcdyW2mev9oj@ep-twilight-dew-ajqvtbsa.c-3.us-east-2.aws.neon.tech/neondb?sslmode=require";

async function main() {
  const client = new Client({
    connectionString: DATABASE_URL,
  });
  
  try {
    await client.connect();
    console.log("Conectado. Describiendo columnas de la tabla 'files'...");
    
    const res = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'files'
      ORDER BY ordinal_position;
    `);
    
    res.rows.forEach(col => {
      console.log(`${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
    });
    
  } catch (err) {
    console.error("Error:", err);
  } finally {
    await client.end();
  }
}

main();
