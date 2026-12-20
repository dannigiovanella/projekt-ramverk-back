// ROUTES – AUtenstisering
// Innehåller routes som hanterar autentisering

// Importerar funktion som hanterar användarinloggning från controller (funktion skapas snart)
import { loginUser } from '../controllers/authController.js';

// Exporterar asynkron funktion som Fastify använder när autentiseringsroutes registreras i server
async function authRoutes(fastify) {

    // POST används då användaren skickar in uppgifter (namn och mejl)
    fastify.post('/login', loginUser);

}

// Gör route funktionen tillgänglig för server
export default authRoutes;