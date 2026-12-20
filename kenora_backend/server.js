// SERVER
// Startar server
// Lyssnar eftet HTTP-anrop
// Taalr om vilken post projketet körs på


// importerar Fastify
import Fastify from 'fastify';

// Skapar en instans av Fastify
// logger: true ger information om serverns aktivitet och inkommande anrop i terminalen. aktiverar Fastifys inbyggda loggning
const fastify = Fastify({
    logger: true
});

// test-route som kontrollerar att servern fungerar
fastify.get('/', async (request, reply) => {
    return {
        message: 'Välkommen till KENORA API!'
    };
});

// Startar servern och den lyssnar på inkommande anrop
const start = async () => {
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
start();
