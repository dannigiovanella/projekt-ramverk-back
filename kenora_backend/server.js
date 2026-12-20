// SERVER
//Startar Fastify-servern, ansluter till databasen och registrerar API routes.


//Importer

//Hämtar Fastify
import Fastify from 'fastify';

//Hämtar anslutningen till databasen (pool hanterar databasanslutningarna)
import pool from './config/db.js';

//Hämtar CORS-plugin till Fastify för att tillåta anrop från andra origins
import cors from '@fastify/cors';

// Skapar en instans av Fastify
// logger: true ger information om serverns aktivitet och inkommande anrop i terminalen. aktiverar Fastifys inbyggda loggning
const fastify = Fastify({
    logger: true
});



// TESTAR ANSLUTNINGEN TILL DATABASEN

// Skickar SQL-fråga till postegresql
// SELECT NOW() används för att hämta hämtar aktuell tid från databasservern
try {
    const result = await pool.query('SELECT NOW()');

    // Skriver ut resultatet i terminalen för att visa om anslutning fungerar
    fastify.log.info(`Databasanslutning fungerar. Här är tiden: ${result.rows[0].now}`);
} catch (error) {
    // Skriver ut om anslutning mysslyckas
    fastify.log.error('Databasanslutning misslyckad:', error);
}



// Test-route som kontrollerar att servern fungerar
fastify.get('/', async (request, reply) => {
    return {
        message: 'Välkommen till KENORA API!'
    };
});

// Startar servern och den lyssnar på inkommande anrop
const startServer = async () => {
    try {
        await fastify.listen({
            port: 3000,
            host: '0.0.0.0'
        });
    } catch (error) {
        fastify.log.error(error);
        process.exit(1);
    }
};

// Anropar funktionen som startar servern
startServer();
