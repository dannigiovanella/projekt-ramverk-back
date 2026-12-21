// PLUGIN – AUTENTISERING
// Innehåller funktioner för att kontrollera användarens JWT-token innan användaren får tillgång till skyddade API-routes

// Importerar fastify-plugin för att göra funktionen tillgänglig även utanför pluginets avgränsning
import fastifyPlugin from 'fastify-plugin';

// Skapar funktion som kontrollerar användarens token
async function authPlugin(fastify) {

    // Registrerar egen funktion, authenticate som en funktion på fastify-instansen
     // decorate() är en inbyggd funktion i Fastify som används för att lägga till egna egenskaper eller funktioner på instansen
    fastify.decorate('authenticate', async (request, reply) => {

        try {
            // Kontrollerar att JWT-tokenen är giltig
            // jwtVerify() kommer från paketet fastify/jwt, som registrerats i servern som kontrollerar bland annat tokenens signatur och giltighetstid
            await request.jwtVerify();

        } catch (error) {
            // Skriver ut det felet terminalen för felsökning
            request.log.error(error);

            // Om tokenen saknas eller är ogiltig stoppas anropet med statuskod 401 och felmeddelande
            return reply.code(401).send({
                message: 'Du måste vara inloggad för att få åtkomst.'
            });
        }
    });
}

// Exporterar pluginet med fastify-plugin för att göra det tillgängligt.
export default fastifyPlugin(authPlugin);