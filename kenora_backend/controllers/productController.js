// CONTROLLER FÖR PRODUKTHANTERING
// Innehåller funktioner för att hantera produkter

// Importerar anslutningen till databas
// Pool används för att kunna skicka SQL-frågor till databasen
import pool from '../config/db.js';


// HÄMTAR ALLA PRODUKTER
// Hämtar alla produkter och sparar resutltatet i getAllProducts
// export för att kunna användas i route
export const getAllProducts = async (request, reply) => {

    try{

    // Hämtar eventuella sök och filtervärden från url's query-parametrar
    const { search, category_id } = request.query;

    // Hämtar endast aktiva produkter med sql-fråga
    let productQuery = 'SELECT * FROM products WHERE is_active = TRUE';

    // Array som kommer innehålla värden till SQL-frågans placeholders
    const values = [];

    // Kontrollerar om användaren har angett en sökterm via query-parametern "search"
    if (search) {

        // Lägger till söktermen i values-arrayen
        // Procenttecknen gör att texten kan hittas vart det än förekommer i ett produktnamn eller artikelnummer
        values.push(`%${search}%`);

        // Lägger till ett sökvillkor till den befintliga SQL-frågan
        // ILIKE används för att söka utan att skilja på stora och små bokstäver
        // Sökningen görs på både produktnamn och artikelnummer
        // OR innebär att det räcker att söktermen matchar en av kolumnerna
        // values.length skapar en placeholder som kopplas till värdet i values-arrayen (för att skydda mot injection)
        productQuery += ` AND (
        name ILIKE $${values.length}
        OR article_number ILIKE $${values.length}
    )`;
    }

    // Kontrollerar om användaren har angett ett kategori-id i query-parametern "category_id"
    if (category_id) {

        // Kontrollerar att kategori-idär ett positivt heltal
        // Number omvandlar värdet från en sträng till ett tal
        // Number.isInteger kontrollerar att värdet är ett heltal
        // Om värdet inte är heltal skickas statuskod 400 med ett felmeddelande
        if (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0) {
            return reply.code(400).send({
                message: 'Ogiltigt kategori-ID'
            });
        }

        // Lägger till kategori-id i values-arrayen
        values.push(Number(category_id));

        // Lägger till ett kategorivillkor till sql-frågan.
        // Bara produkter som tillhör den angiven kategori kommer att hämtas
        productQuery += ` AND category_id = $${values.length}`;
    }

        // Kör sql-frågan mot databasen
        // productQuery innehåller sql-frågan och values innehåller värdena som kopplas till frågans placeholders
        const result = await pool.query(productQuery, values);

        // Skickar tillbaka produkterna med statuskod 200 och i json format 
        return reply.code(200).send({
            products: result.rows
        });


    } catch (error) {
        // Om fel så loggas felet och skrivs ut i konsol
        request.log.error(error);

        // Skickar statuskod 500 med felmeddelande
        return reply.code(500).send({
            message: 'Ett fel inträffade när produkterna skulle hämtas'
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
            message: 'Ogiltigt produkt-id'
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
                message: 'Produkten kunde inte hittas'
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
            message: 'Ett fel inträffade när produkten skulle hämtas'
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
        // För price kontrolleras specifikt om värdet är undefined eftersom 0 annars skulle tolkas som att priset saknas
        // Om inte så skickas statuskod 400 med felmeddelande
        if (!article_number || !name || price === undefined || !description || !category_id) {
            return reply.code(400).send({
                message: 'Alla obligatoriska produktuppgifter måste anges'
            });
        }

        // Kontroll av pris
        // Kontrollerar att priset är ett giltigt nummer och inte ett negativ nummer
        if (isNaN(Number(price)) || Number(price) < 0) {
            return reply.code(400).send({
                message: 'Priset måste vara ett giltigt nummer som är 0 eller högre'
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
                message: 'Den angivna kategorin finns inte'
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
            message: 'Produkten har skapats',
            product: newProduct
        });

    } catch (error) {

        // Vid fel skrivs detta ut i konsol
        request.log.error(error);

        // Stauskod 500 med felmeddelande skickas
        return reply.code(500).send({
            message: 'Ett fel inträffade när produkten skulle skapas'
        });
    }
};


// UPPDATERAR EN PRODUKT
// export för att kunna användas i route
export const updateProduct = async (request, reply) => {

    // Hämtar produktens id från url-parametern
    const productId = request.params.id;

    // Omvandlar id från url till nummer
    const id = Number(productId);

    // Number.isInteger(id) kontrollerar om värdet inte är ett heltal eller 0 
    // Om det är det så skickas statuskod 400 med felmeddelande
    if (!Number.isInteger(id) || id <= 0) {
        return reply.code(400).send({
            message: 'Ogiltigt produkt-id'
        });
    }


    try {

        // Söker efter produkt med det angivet id med SQL-fråga
        // Placeholder som parameter och värdet specificeras efter frågan för att undvika SQL-injections
        // Resultat sparas i existingProduct
        const existingProduct = await pool.query(
            'SELECT id FROM products WHERE id = $1',
            [id]
        );

        // Kontrollerar om produkten saknas i databasen
        // rows.length === 0 betyder att sökningen inte gav någon träff
        // Om den saknas skickas statuskod 404 och felmeddelande
        if (existingProduct.rows.length === 0) {
            return reply.code(404).send({
                message: 'Produkten kunde inte hittas'
            });
        }


        // Hämtar produktuppgifterna från requestens body
        // Vid PUT skickas alla uppgifter som ska finnas på produkten med
        const { article_number, name, price, description, category_id } = request.body;

        // Kontrollerar att alla obligatoriska uppgifter har skickats med
        // För price kontrolleras specifikt om värdet är undefined eftersom 0 annars skulle tolkas som att priset saknas
        // Om inte så skickas statuskod 400 och felmeddelande
        if (!article_number || !name || price === undefined || !description || !category_id) {
            return reply.code(400).send({
                message: 'Alla obligatoriska uppgifter måste anges'
            });
        }


        // Kontroll av pris
        // Kontrollerar att priset är ett giltigt nummer och inte ett negativ nummer
        if (isNaN(Number(price)) || Number(price) < 0) {
            return reply.code(400).send({
                message: 'Priset måste vara ett giltigt nummer som är 0 eller högre'
            });
        }

        // Kontroll av kategori

        // Kontrollerar att category_id är ett positivt heltal
        // Number.isInteger() säkerställer att värdet är ett heltal utan decimaler
        if (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0) {
            return reply.code(400).send({
                message: 'Ogiltigt kategori-id.'
            });
        }

        // Söker efter kategorin i databasen med angivet id med SQL-fråga
        // Placeholder används som parameter och värdet specificerat efter frågan för att undivka SQL-injection
        const categoryResult = await pool.query(
            'SELECT id FROM categories WHERE id = $1',
            [category_id]
        );

        // Kontrollerar om kategorin saknas i databasen
        // category.rows innehåller de rader som databasen hittade
        // length === 0 betyder att ingen kategori hittades
        // Om den saknas skickas statuskod 400 med felmeddelande
        if (categoryResult.rows.length === 0) {
            return reply.code(400).send({
                message: 'Den angivna kategorin finns inte'
            });
        }




        //UPPDATERAR
        // Uppdaterar produktens uppgifter i databasen
        // UPDATE ändrar befintliga värden och RETURNING  returnerar den uppdaterade produktraden
        // Placeholders anvnds som parametrar och värdet som ändras specificeras efter frågan för att undvika SQL-injection
        const result = await pool.query(
            `UPDATE products
        SET article_number = $1,
         name = $2,
         price = $3,
         description = $4,
         category_id = $5
        WHERE id = $6
        RETURNING *`,
            [article_number, name, price, description, category_id, id]
        );

        // Hämtar den uppdaterade produkten från resultatet
        const updatedProduct = result.rows[0];

        // Vid uppdatering skickas statuskod 200, bekräftelsemeddelande och info om den uppdaterade produkten
        return reply.code(200).send({
            message: 'Produkten har uppdaterats',
            product: updatedProduct
        });
    } catch (error) {
        // Vid fel skrivs detta ut i konsol
        request.log.error(error);

        // Skickar statuskod 500 och felmeddelnde
        return reply.code(500).send({
            message: 'Ett fel inträffade när produkten skulle uppdateras'
        });
    }
};


// TAR BORT EN PRODUKT
// export för att kunna användas i route
export const deleteProduct = async (request, reply) => {

    // Hämtar produktens id från url-parametern
    const productId = request.params.id;

    // Omvandlar id från url till nummer
    const id = Number(productId);

    // Number.isInteger(id) kontrollerar om värdet inte är ett heltal eller 0 
    // Om det är det så skickas statuskod 400 med felmeddelande
    if (!Number.isInteger(id) || id <= 0) {
        return reply.code(400).send({
            message: 'Ogiltigt produkt-id'
        });
    }


    try {

        // Söker efter produkt med det angivet id med SQL-fråga
        // Hämtar även produktens aktiva status (is_active) för att kunna kontrollera om den redan är inaktiv
        // Placeholder som parameter och värdet specificeras efter frågan för att undvika SQL-injections
        // Resultat sparas i existingProduct
        const existingProduct = await pool.query(
            'SELECT id, is_active FROM products WHERE id = $1',
            [id]
        );

        // Kontrollerar om produkten saknas i databasen
        // rows.length === 0 betyder att sökningen inte gav någon träff
        // Om den saknas skickas statuskod 404 och felmeddelande
        if (existingProduct.rows.length === 0) {
            return reply.code(404).send({
                message: 'Produkten kunde inte hittas'
            });
        }

        // Hämtar den befintliga produkten från sökresultatet.
        const product = existingProduct.rows[0];

        // Kontrollerar om produkten inte är aktiv (Kommer va boolean-värde)
        // Om den är inaktiv skickas statuskod 400 med meddelande
        if (!product.is_active) {
            return reply.code(400).send({
                message: 'Produkten är redan inaktiv'
            });
        }

        // TAR BORT (inaktivera)
        // Använder SQL kommandot UPDATE för att ändra produktens status till inaktiv
        // PLaceholder används som parameter och värde specificeras efter fr att undivka SQL-injection
        // Produkten finns kvar men markeras som borttagen genom att is_active blir false
        await pool.query(
            'UPDATE products SET is_active = false WHERE id = $1',
            [id]
        );

        // Skickar statuskod 200 en bekräftelse när produkt har markerats som inaktiv
        return reply.code(200).send({
            message: 'Produkten har tagits bort.'
        });

    } catch (error) {
        // Vid fel skriv detta ut i konsol
        request.log.error(error);

        // Skickar statuskod 500 och felmeddelande
        return reply.code(500).send({
            message: 'Ett fel inträffade när produkten skulle tas bort'
        });
    }

}





