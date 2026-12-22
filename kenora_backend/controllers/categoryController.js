
// CONTROLLER – KATEGORIER
// Innehåller funktioner som hanterar kategorier i databasen

// Importerar anslutningen till databas
// Pool används för att skicka SQL-frågor till databasen
import pool from '../config/db.js';


// HÄMTA ALLA KATEGORIER

// Funktion som hämtar samtliga kategorier från databasen och sparar i getAllCategories
// export för att kunna användas i route
export const getAllCategories = async (request, reply) => {

    try {

        // Hämtar alla kategorier från tabellen categories med SQL-fråga
        // Resultatet sparas i result.
        const result = await pool.query(
            'SELECT * FROM categories'
        );

        // Skickar tillbaka kategorierna med statuskod 200 och i jsonformat
        return reply.code(200).send({
            categories: result.rows
        });

    } catch (error) {

        // Om fel så loggas felet och skrivs ut i konsol
        request.log.error(error);

        // Skickar statuskod 500 med felmeddelande
        return reply.code(500).send({
            message: 'Ett fel inträffade när kategorierna skulle hämtas.'
        });
    }
};
