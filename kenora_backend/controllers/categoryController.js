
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
        // Resultatet sparas i result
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





// HÄMTA EN SPECIFIK KATEGORI

// Funktion som hämtar specifik kategorier från databasen och sparar i getCategoryById
// export för att kunna användas i route
export const getCategoryById = async (request, reply) => {

    // Hämtar produktens id från url-parameter
    // request.params innehåller parametrar url
    // Routen använder /:id så värdet nås med .id
    const categoryId = request.params.id;

    // Omvandlar id från url till ett nummer
    const id = Number(categoryId);

    // Number.isInteger(id) kontrollerar om värdet inte är ett heltal eller 0
    // Vid fel skickas statuskod 400 med ett felmeddelande  
    if (!Number.isInteger(id) || id <= 0) {
        return reply.code(400).send({
            message: 'Ogiltigt kategori-ID'
        });
    }

    try {

        // Söker efter en kateggori med angivet id med SQL-fråga
        // Placeholder används som parameter. Värdet specificeras efter för att undivka SQL-injections
        const result = await pool.query(
            'SELECT * FROM categories WHERE id = $1',
            [id]
        );

        // Hämtar den första kategorin från sökresultatet
        // result.rows innehåller alla rader som databasen returnerar
        // [0] hämtar första raden
        // Resultat sparas i category
        const category = result.rows[0];

        // Om inte produkt hittats skicaks stauskod 404 med felmeddelande
        if (!category) {
            return reply.code(404).send({
                message: 'Kategorin kunde inte hittas.'
            });
        }

        // Om produkt hittas skickas denna tillbaka som JSON
        // Skickas med statuskod 200 och kategoriinformation
        return reply.code(200).send({
            category: category
        });

    } catch (error) {

        // Vid eventuella fel loggas dessa och skrivs ut i konsol
        request.log.error(error);

        // Stauskod 500 skickas med felmeddelande
        return reply.code(500).send({
            message: 'Ett fel inträffade när kategorin skulle hämtas.'
        });
    }
};
