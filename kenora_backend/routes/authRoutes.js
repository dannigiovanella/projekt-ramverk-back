// ROUTES – AUtenstisering
// Innehåller routes som hanterar autentisering

// Importerar funktion som hanterar användarinloggning från controller (funktion skapas snart)
import { loginUser, getCurrentUser } from '../controllers/authController.js';

// Exporterar asynkron funktion som Fastify använder när autentiseringsroutes registreras i server
async function authRoutes(fastify) {

    // POST /api/auth/login
    // Används då användaren skickar in uppgifter (namn och mejl)
    fastify.post('/login', loginUser);



    // GET /api/auth/current-user
    // Används för att hämta information om den användare som är inloggad
    fastify.get('/current-user', {

        // Fastify hooken onRequest körs direkt när API-anrop kommer in och kontrollerar JWT-token
        // KOntroll med funktion från plugin innan routen fortsätter
        onRequest: [fastify.verifyToken]

    }, getCurrentUser);

}

// Gör route funktionen tillgänglig för server
export default authRoutes;