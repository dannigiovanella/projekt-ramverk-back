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


// HÄMTAR EN SPECIFIK PRODUKT
// Hämtar en produkt via dess id
// export för att kunna användas i route
export const getProductById = async (request, reply) => {

    // Hämtar produktens id från url-parameter
    // request.params innehåller parametrar url
    // Routen använder /:id så värdet nås med .id
    const productId = request.params.id;


    // Omvandlar id från url till ett nummer
    const id = Number(productId);

    // Number.isInteger(id) kontrollerar om värdet inte är ett heltal eller 0  
    if (!Number.isInteger(id) || id <= 0) {

        // Vid fel skickas statuskod 400 med ett felmeddelande
        return reply.code(400).send({
            message: 'Ogiltigt produkt-ID.'
        });
    }

    // Hämtar produkt
    try {
        // Söker efter en produkt med angivet id med SQL-fråga
        // Placeholder används som parameter. Värdet specificeras efter för att undivka SQL-injections
        const result = await pool.query(
            'SELECT * FROM products WHERE id = $1',
            [id]
        );

        // Kontrollerar om databasen hittade någon produkt med id't
        // result.rows innehåller alla rader som databasen returnerar
        // [0] hämtar första raden
        // Resultat sparas i products
        const product = result.rows[0];

        // Om inte produkt hittats skicaks stauskod 404 med felmeddelande
        if (!product) {
            return reply.code(404).send({
                message: 'Produkten kunde inte hittas.'
            });
        }

        // Om produkt hittas skickas denna tillbaka som JSON
        // Skickas med statuskod 200 och produktinformation
        return reply.code(200).send({
            product: product
        });

    } catch (error) {
        // Vid eventuella fel loggas dessa och skrivs ut i konsol
        request.log.error(error);

        // Stauskod 500 skickas med felmeddelande
        return reply.code(500).send({
            message: 'Ett fel inträffade när produkten skulle hämtas.'
        });
    }

};