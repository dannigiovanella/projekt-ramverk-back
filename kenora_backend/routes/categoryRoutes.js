
// ROUTES – KATEGORIER
// Innehåller routes som hanterar kategorier

// Importerar controller funktionen som hämtar alla kategorier.
import { getAllCategories } from '../controllers/categoryController.js';

// Funktion som tar emot Fastify-instansen från server.js när route registreras
// Detta gör att Fastifys metoder som get(), post() och put(), kan användas
async function categoryRoutes(fastify) {

    // GET /api/categories
    // Hämtar alla kategorier från databasen
    // Använder funktion för att verifiera token när anrop kommer in
    // Använder funktion från controller för att hämta alla produkter
    fastify.get('/', {
        onRequest: [fastify.verifyToken]
    }, getAllCategories);

}

// Gör route funktionener tillgängliga för server
export default categoryRoutes;
