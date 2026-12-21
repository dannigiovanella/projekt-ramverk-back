// ROUTES – PRODUKTER
// Innehåller API-routes som hanterar produkter

// Importerar funktion för att hämta alla produkter
import { getAllProducts } from '../controllers/productController.js';

// Funktion som tar emot Fastify-instansen från server.js när route registreras
// Detta gör att Fastifys metoder som get(), post() och put(), kan användas
async function productRoutes(fastify) {

    // GET /api/products
    // Skyddad route
    // Hämtar alla produkter från databasen
    // Använder funktion för att verifiera token när anrop kommer in
    fastify.get('/', {
        onRequest: [fastify.verifyToken]
    }, getAllProducts);

}

export default productRoutes;