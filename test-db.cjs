const { Client } = require('pg');

const DATABASE_URL = "postgresql://neondb_owner:npg_tcdyW2mev9oj@ep-twilight-dew-ajqvtbsa.c-3.us-east-2.aws.neon.tech/neondb?sslmode=require";

async function main() {
  const client = new Client({
    connectionString: DATABASE_URL,
  });

  try {
    await client.connect();
    console.log("Conectado con éxito a Neon Database.\n");
    
    const inspectTable = async (table) => {
      const res = await client.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = '${table}'
      `);
      console.log(`=== Columnas de '${table}' ===`);
      res.rows.forEach(row => {
        console.log(`- ${row.column_name} (${row.data_type})`);
      });
      console.log("");
    };

    await inspectTable('doctor_profiles');
    await inspectTable('patient_profiles');
    await inspectTable('content_posts');
    await inspectTable('doctor_specialties');
    await inspectTable('doctor_locations');
    
  } catch (err) {
    console.error("Error:");
    console.error(err);
  } finally {
    await client.end();
  }
}

main();
