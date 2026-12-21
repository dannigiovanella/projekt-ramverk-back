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

// SKAPAR EN NY PRODUKT
// export för att kunna användas i route
export const createProduct = async (request, reply) => {

    // Hämtar produktuppgifterna som skickats i anropets body
    const {
        article_number,
        name,
        price,
        description,
        category_id
    } = request.body;

    try {

        // Kontroll av uppgifter
        // Kontrollerar att alla uppgifter har skickats med
        // Om inte så skickas statuskod 400 med felmeddelande
        if (!article_number || !name || price === undefined || !description || !category_id) {
            return reply.code(400).send({
                message: 'Alla obligatoriska produktuppgifter måste anges.'
            });
        }

        // Kontroll av pris
        // Kontrollerar att priset är ett giltigt nummer och inte ett negativ nummer
        if (isNaN(Number(price)) || Number(price) < 0) {
            return reply.code(400).send({
                message: 'Priset måste vara ett giltigt nummer som är 0 eller högre.'
            });
        }

        // Kontroll av kategori
        // Kontrollerar att kategorin finns i databasen med SQL-fråga
        // Hittar kategori via dess id
        // Placeholder används som parameter och värde specificeras efter för att undvika injection
        const categoryResult = await pool.query(
            'SELECT id FROM categories WHERE id = $1',
            [category_id]
        );

        // Om kategorin inte finns skickas statukod 400 och felmeddelande
        // rows.length === 0 betyder att sökningen inte gav någon träff
        if (categoryResult.rows.length === 0) {
            return reply.code(400).send({
                message: 'Den angivna kategorin finns inte.'
            });
        }

        // Lägger till produkt
        // Sparar den  produkten i databasen med SQL-INSERT
        // Placeholders används som parametrar och värden specificeras efter för att unvika SQL-injection
        const result = await pool.query(
            `INSERT INTO products (article_number, name, price, description, category_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
            [article_number, name, price, description, category_id]
        );

        // Hämtar ny produkt från resultatet
        const newProduct = result.rows[0];

        // Skickar tillbaka den skpaad produkt med statuskod 201, bekräftelse och information
        return reply.code(201).send({
            message: 'Produkten har skapats.',
            product: newProduct
        });

    } catch (error) {

        // Vid fel skrivs dett aut i konsol
        request.log.error(error);

        // Stauskod 500 med felmeddelande skickas
        return reply.code(500).send({
            message: 'Ett fel inträffade när produkten skulle skapas.'
        });
    }
};

