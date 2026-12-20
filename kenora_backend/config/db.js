
//DATABASANSLUTNING TILL POSTGREAQL-DATABAS

import dotenv from 'dotenv';

// Importerar värden från .env så dom blir tillgängliga via process.env
import 'dotenv/config';
// Importerar pg för att kkommunicera med PostgreSQL
import pg from 'pg';

// Läser in variablerna från .env och gör dem tillgängliga me process.env
dotenv.config();

// Hämtar Pool från pg paketet
const { Pool } = pg;

// Skapar en anslutningspool med databasuppgifterna från .env med process.env
const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});

// Exporterar pool så att den blir tillgänglig för andra filer
export default pool;
