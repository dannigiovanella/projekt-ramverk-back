// SERVER
//Startar Fastify-servern, ansluter till databasen och registrerar API routes.


//Importer

//Hämtar Fastify
import Fastify from 'fastify';

//Hämtar anslutningen till databasen (pool hanterar databasanslutningarna)
import pool from './config/db.js';

// Hämtar JWT till Fastify
import jwt from '@fastify/jwt';

//Hämtar CORS till Fastify för att tillåta anrop från andra origins
import cors from '@fastify/cors';

// Hämtar routes för autentisering. Gör authenticate-funktionen tillgänglig API-routes
import authRoutes from './routes/authRoutes.js';

// Hämtar autentiseringspluginet
import authPlugin from './plugins/auth.js';

// Hämtar routes för produkthantering
import productRoutes from './routes/productRoutes.js';

// Hämtar routes för kategorihantering
import categoryRoutes from './routes/categoryRoutes.js';

// Hämtar routes för lagerhantering
import inventoryRoutes from './routes/inventoryRoutes.js';

// Hämtar route för dashboarden
import dashboardRoutes from './routes/dashboardRoutes.js';



// FASTIFY
// Skapar en instans av Fastify
// logger: true ger information om serverns aktivitet och inkommande anrop i terminalen. aktiverar Fastifys inbyggda loggning
const fastify = Fastify({
    logger: true
});

// REGISTERING - ROUTES OCH PLUGINS

// AUTENTISERING
// Registrerar JWT
// Hemlig nyckeln hämtas från .env med process.env
// Nyckeln används för att verifiera token
// Token har en giltighetstid på en timme
await fastify.register(jwt, {
    secret: process.env.JWT_SECRET,
    sign: {
        expiresIn: '1h'
    }
});

// Registrerar autentiseringspluginet
// Gör verifyToken-funktionen tillgänglig för APIroutes. (verifiering av token för skyddade routes)
fastify.register(authPlugin);


// Registrerar CORS som gör det möjligt för frontend att kommunicera med back även med när de har olika origins
fastify.register(cors, {
    origin: 'http://localhost:5173'
});

// Registrerar routes för autentisering i Fastify. /api/auth läggs automatiskt framför
fastify.register(authRoutes, {
    prefix: '/api/auth'
});

// Registrerar routes för produkthantering i Fastify. /api/products läggs automatiskt framför
fastify.register(productRoutes, {
    prefix: '/api/products'
});

// Registrerar routes för kategorihantering i Fastify. /api/products läggs automatiskt framför
fastify.register(categoryRoutes, { prefix: '/api/categories' });

// Registrerar routes för lagerhantering. /api/inventory läggs automatiskt framför
fastify.register(inventoryRoutes, { prefix: '/api/inventory' });

// Registrerar dashboardens route. /api/dashboard läggs automatiskt framför
fastify.register(dashboardRoutes, { prefix: '/api/dashboard' });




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
