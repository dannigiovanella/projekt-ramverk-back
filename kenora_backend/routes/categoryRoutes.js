
// ROUTES – KATEGORIER
// Innehåller routes som hanterar kategorier

// Importerar controller funktioner för kategorihantering
import { getAllCategories, getCategoryById, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js';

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


    // GET /api/categories/:id
    // Hämtar en specifik kategori utifrån dess id
    // Använder funktion för att verifiera token när anrop kommer in
    // Använder funktion från controller för att hämta alla produkter
    fastify.get('/:id', {
        onRequest: [fastify.verifyToken]
    }, getCategoryById);


    // POST /api/categories
    // Skapar en ny kategori i databasen
    // Använder funktion för att verifiera token när anrop kommer in
    // Använder funktion från controller för att hämta alla produkter
    fastify.post('/', {
        onRequest: [fastify.verifyToken]
    }, createCategory);


    // PUT /api/categories/:id
    // Uppdaterar en befintlig kategori med dess id
    // Använder funktion för att verifiera token när anrop kommer in
    // Använder funktion från controller för att hämta alla produkter
    fastify.put('/:id', {
        onRequest: [fastify.verifyToken]
    }, updateCategory);


    // DELETE /api/categories/:id
    // Tar bort en befintlig kategori med dess id
    // Använder funktion för att verifiera token när anrop kommer in
    // Använder funktion från controller för att hämta alla produkter
    fastify.delete('/:id', {
        onRequest: [fastify.verifyToken]
    }, deleteCategory);

}

// Gör route funktionener tillgängliga för server
export default categoryRoutes;

