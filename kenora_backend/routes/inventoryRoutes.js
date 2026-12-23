
// ROUTES – LAGERHANTERING
// Innehåller routes som hanterar lagerändringar

// Importerar controller-funktionener
import { createStockMovement, getInventory } from '../controllers/inventoryController.js';


// Funktion som tar emot Fastify-instansen från server.js när route registreras
// Detta gör att Fastifys metoder som get(), post() och put(), kan användas
async function inventoryRoutes(fastify) {

    // POST /api/inventory
    // Använder funktion för att verifiera token när anrop kommer in
    // Använder funktion från controller för att egistrera en inleverans eller ett uttag av produkter
    fastify.post('/', {
        onRequest: [fastify.verifyToken]

    }, createStockMovement);


    // GET /api/inventory
    // Använder funktion för att verifiera token när anrop kommer in
    // Använder funktion från controller för att hämta lagersaldo för alla aktiva produkter
    fastify.get('/', {
        onRequest: [fastify.verifyToken]
    }, getInventory);

}


// Gör routes tillgängliga för server
export default inventoryRoutes;
