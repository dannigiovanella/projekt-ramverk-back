// CONTROLLER FÖR PRODUKTHANTERING
// Innehåller funktioner för att hantera produkter

// Importerar anslutningen till databas
// Pool används för att kunna skicka SQL-frågor till databasen
import pool from '../config/db.js';


// HÄMTAR ALLA PRODUKTER
// Hämtar alla produkter och sparar resutltatet i getAllProducts
// export för att kunna användas i route
export const getAllProducts = async (request, reply) => {

    try {
        // Hämtar alla produkter från databasen med sql-fråga
        const result = await pool.query(
            'SELECT * FROM products'
        );

        // Skickar tillbaka produkterna i json format
        return reply.code(200).send({
            products: result.rows
        });

    } catch (error) {
        // Om fel så loggas felet och skrivs ut i konsol
        request.log.error(error);

        // Skickar statuskod 500 med felmeddelande
        return reply.code(500).send({
            message: 'Ett fel inträffade när produkterna skulle hämtas.'
        });
    }
};