
// ROUTES – LAGERHANTERING
// Innehåller routes som hanterar lagerändringar

// Importerar controller-funktionener
import { createStockMovement, getInventory, getInventoryByProductId, getStockHistory, getStockHistoryByProductId } from '../controllers/inventoryController.js';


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


    // GET /api/inventory/:productId
    // Använder funktion för att verifiera token när anrop kommer in
    // Använder funktion från controller för att hämta lagersaldo för specifil produkt
    fastify.get('/:productId', {
        onRequest: [fastify.verifyToken]
    }, getInventoryByProductId);


    // GET /api/inventory/stock-history
    // Använder funktion som hämtar alla registrerade lagerändringar
    // Använder funktion för att verifiera token när anrop kommer in
    fastify.get('/stock-history', {
        onRequest: [fastify.verifyToken]
    }, getStockHistory);


    // GET /api/inventory/stock-history/:productId
    // Använder funktion som hämtar lagerhistoriken för en specifik produkt
    // Använder funktion för att verifiera token när anrop kommer in
    fastify.get('/stock-history/:productId', {
        onRequest: [fastify.verifyToken]
    }, getStockHistoryByProductId);

}


// Gör routes tillgängliga för server
export default inventoryRoutes;
