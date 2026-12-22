// ROUTES – AUtenstisering
// Innehåller routes som hanterar autentisering

// Importerar funktion som hanterar användarinloggning från controller (funktion skapas snart)
import { loginUser, getCurrentUser, registerUser } from '../controllers/authController.js';

// Exporterar asynkron funktion som Fastify använder när autentiseringsroutes registreras i server
async function authRoutes(fastify) {

    // POST /api/auth/login
    // Används då användaren skickar in uppgifter (namn och mejl)
    // Använder funktion från controller för att logga in
    fastify.post('/login', loginUser);


    // POST /api/auth/register
    // Används av administratör för att registrera nya användare.
    fastify.post('/register', {

        // Fastify hooken onRequest körs direkt när API-anrop kommer in och kontrollerar JWT-token
        // Kontroll av token med funktion från plugin innan routen fortsätter
        onRequest: [fastify.verifyToken],

        // preHandelr kontrollerar sedan att den inloggade användaren har rollen admin
        // Bara admin kan lägga till ny användare
        // Om användare inte är admin så skickas statuskod 403 och felmeddelande
        // Använder funktion från controller för att registrera
        preHandler: async (request, reply) => {
            if (request.user.role !== 'admin') {
                return reply.code(403).send({
                    message: 'Du saknar behörighet att registrera användare.'
                });
            }
        }
    }, registerUser);



    // GET /api/auth/current-user
    // Används för att hämta information om den användare som är inloggad
    // Använder funktion från controller för att hämta användare
    fastify.get('/current-user', {

        // Fastify hooken onRequest körs direkt när API-anrop kommer in och kontrollerar JWT-token
        // KOntroll av token med funktion från plugin innan routen fortsätter
        onRequest: [fastify.verifyToken]

    }, getCurrentUser);

}

// Gör routes funktionen tillgänglig för server
export default authRoutes;