// ROUTES – PRODUKTER
// Innehåller API-routes som hanterar produkter

// Importerar funktion för att hämta alla produkter
// Funktion för att hämta en produkt
import { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct } from '../controllers/productController.js';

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



    // GET /api/products/id
    // Skyddad route
    // Hämtar produkt via dess id
    // Använder funktion för att verifiera token när anrop kommer in
    fastify.get('/:id', {
        onRequest: [fastify.verifyToken]
    }, getProductById);


    // POST /api/products
    // Skapar en ny produkt i databasen
    // Använder funktion för att verifiera token när anrop kommer in
    fastify.post('/', {
        onRequest: [fastify.verifyToken]
    }, createProduct);


    // PUT /api/products/id
    // Uppdaterar en befintlig produkt utifrån dess id
    // Använder funktion för att verifiera token när anrop kommer in
    fastify.put('/:id', {
        onRequest: [fastify.verifyToken]
    }, updateProduct);


    // DELETE /api/products/id
    // inaktiverar en produkt utifrån dess id
    // Använder funktion för att verifiera token när anrop kommer in
    fastify.delete('/:id', {
        onRequest: [fastify.verifyToken]
    }, deleteProduct);

}

export default productRoutes;