
// CONTROLLER – LAGERHANTERING
// Innehåller funktioner som hanterar lagerändringar och lagerhistorik


// IMPORTER

// Hämtar anslutningen till databasen
import pool from '../config/db.js';


// REGISTRERA EN LAGERÄNDRING

// Funktion som registrerar en inleverans eller ett uttag av produkter
// Funktionen uppdaterar produktens lagersaldo
// Sparar information om lagerändringen i tabellen stock_movements
// export för att kunna användas i route
export const createStockMovement = async (request, reply) => {

    // Hämtar uppgifterna som skickats med i requestens body
    const { product_id, movement_type, quantity, note } = request.body;

    // Hämtar id för den användare som är inloggad
    // id finns i request.user 
    const user_id = request.user.id;


    // KONTROLLERA INDATA

    // Kontrollerar att alla obligatoriska uppgifter har angetts
    // quantity kontrolleras mot undefined, ska skilja på saknat värde och värdet 0
    if (!product_id || !movement_type || quantity === undefined) {
        return reply.code(400).send({
            message: 'Produkt, typ av lagerändring och antal måste anges'
        });
    }


    // Number.isInteger(id) kontrollerar om värdet inte är ett heltal eller 0 
    // Om det är det så skickas statuskod 400 med felmeddelande
    if (!Number.isInteger(Number(product_id)) || Number(product_id) <= 0) {
        return reply.code(400).send({
            message: 'Ogiltigt produkt-ID'
        });
    }

    // Kontrollerar om typen av lagerändring inte är in eller out
    // includes() kontrollerar om det angivet  värde finns i arrayen. Hindrar från att använda andra värden
    // Om ingen av dessa används skickas statuskod 400 med felmeddelande
    if (!['in', 'out'].includes(movement_type)) {
        return reply.code(400).send({
            message: 'Typ av lagerändring måste vara in eller out'
        });
    }

    // Number.isInteger(id) kontrollerar om antal inte är ett positivt heltal
    // Om det är det så skickas statuskod 400 med felmeddelande
    if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
        return reply.code(400).send({
            message: 'Antalet måste vara ett positivt heltal'
        });
    }


    // OMVANDLA VÄRDEN TILL NUMMER

    // Omvandlar produkt-id och antal till nummer
    // Detta om värdena kan ha skickats som text
    // Nummerformen behövs för beräkningar
    const productId = Number(product_id);
    const movementQuantity = Number(quantity);


    // SKAPA DATABASANSLUTNING

    // Hämtar en separat anslutning från anslutningspoolen
    // pool.connect() används eftersom flera SQL-frågor ska användas för samma transaktion
    const dbClient = await pool.connect();

    try {

        // STARTA TRANSAKTIONEN

        // BEGIN startar en ny databas transaktion.
        // Transaktionen gör att flera databasändringar kan behandlas som en gemensam enhet
        await dbClient.query('BEGIN');


        // HÄMTA PRODUKT OCH AKTUELLT LAGERSALDO

        // Hämtar produktens Id och aktuella lagersaldo från products-tabellen
        // Placeholder används som parameter och värdet specificeras efter för att undvika SQL-injections
        // FOR UPDATE låser produktraden under transaktionen
        // Produkt kan inte ändras av nån annan medan denna transaktion görs
        const productResult = await dbClient.query(
            'SELECT id, stock_quantity FROM products WHERE id = $1 FOR UPDATE',
            [productId]
        );

        // Hämtar den första produkten från sökresultatet
        // Om produkten inte finns blir värdet undefined
        const product = productResult.rows[0];

        // Kontrollerar om produkten inte finns i databasen
        if (!product) {

            // ROLLBACK avbryter transaktionen och återställer eventuella ändringar
            await dbClient.query('ROLLBACK');

            // Skickar statuskod 404 med felmeddelande
            return reply.code(404).send({
                message: 'Produkten kunde inte hittas'
            });
        }


        // BERÄKNA DET NYA LAGERSALDOT

        // Hämtar produktens nuvarande lagersaldo från databasen
        // stock_quantity är INTEGER och värdet returneras som ett nummer
        const currentStock = product.stock_quantity;

        // Skapar en variabel för det nya lagersaldot
        let newStock;

        // Kontrollerar om det är en inleverans
        if (movement_type === 'in') {

            // Vid en inleverans ökar lagersaldot
            newStock = currentStock + movementQuantity;

        } else {

            // Om det inte är en inleverans är det ett uttag out, minskar lagersaldot
            newStock = currentStock - movementQuantity;

        }


        // KONTROLLERA ATT LAGERSALDOT INTE BLIR NEGATIVT

        // Kontrollerar om det beräknade lagersaldot är mindre än 0
        // Det ska inte gå att göra fler uttag än vad som finns i lager
        if (newStock < 0) {

            // Avbryter transaktionen med ROLLBACK eftersom lagerändringen inte är tillåten
            await dbClient.query('ROLLBACK');

            // Skickar statuskod 400 och felmeddelande
            return reply.code(400).send({
                message: 'Det finns inte tillräckligt många produkter i lager'
            });
        }


        // UPPDATERA PRODUKTENS LAGERSALDO

        // Uppdaterar stock_quantity i products-tabellen med det nya lagersaldot
        // Placeholders används som parametrar och värdet specificeras efter för att undvika SQL-injections
        // UPDATE används eftersom information ska ändras
        await dbClient.query(
            'UPDATE products SET stock_quantity = $1 WHERE id = $2',
            [newStock, productId]
        );


        // SPARA LAGERÄNDRINGEN I HISTORIKEN

        // Skapar en ny rad i stock_movements-tabellen
        // Här sparas information om lagerändringen:
        // Vilken produkt som ändrades
        // Vilken användare som gjorde ändringen
        // Om det var en inleverans eller ett uttag
        // Hur många produkter som ändrades
        // En eventuell anteckning. Null används för note eftersom det är ett valfritt fält
        //
        // Placeholder används som parameter och värdet specificeras efter för att undvika SQL-injections
        // RETURNING gör att databasen skickar tillbaka den nya raden
        const movementResult = await dbClient.query(
            `INSERT INTO stock_movements
            (product_id, user_id, movement_type, quantity, note)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [productId, user_id, movement_type, movementQuantity, note ?? null]
        );

        // Hämtar den nya lagerhändelsen från resultatet
        const movement = movementResult.rows[0];


        // BEKRÄFTA TRANSAKTIONEN

        // COMMIT bekräftar transaktionen och sparar alla ändringar som gjorts
        await dbClient.query('COMMIT');


        // Vid ändring skickas statuskod 201
        // Svaret innehåller ett bekräftelsemeddelande, information om händelsen och produktens nya lagersaldo
        return reply.code(201).send({
            message: 'Lagerändringen har registrerats',
            movement: movement,
            stock_quantity: newStock
        });

    } catch (error) {


        // Vid fel så avbryts transaktionen
        // ROLLBACK återställer databasändringarna 
        await dbClient.query('ROLLBACK');

        // Vid fel skrivs detta ut i konsol
        request.log.error(error);

        // Skickar statuskod 500 och felmeddelnde
        return reply.code(500).send({
            message: 'Ett fel inträffade när lagerändringen skulle registreras'
        });

    } finally {

        // Oavsett om transaktionen lyckades eller om ett fel uppstod används client.release()
        // Lämnar tillbaka anslutningen till anslutningspoolen
        dbClient.release();

    }
};




// HÄMTA AKTUELLA LAGERSALDON

// Funktion som hämtar aktuella lagersaldon för alla aktiva produkter
// export för att kunna användas i route
export const getInventory = async (request, reply) => {

    try {

        // Hämtar produktinformation och aktuellt lagersaldo från products-tabellen
        // WHERE is_active = TRUE gör att bara dom aktiva produkterna visas
        // ORDER BY name sorterar produkterna alfabetiskt efter namn
        const result = await pool.query(
            `SELECT id, article_number, name, category_id, stock_quantity
             FROM products
             WHERE is_active = TRUE
             ORDER BY name ASC`
        );

        // Skickar statuskod 200 med info om produkterna och lagersaldon 
        return reply.code(200).send({
            inventory: result.rows
        });

    } catch (error) {

        // Vid fel skriv detta ut i konsol
        request.log.error(error);

        // Skickar statuskod 500 och felmeddelande
        return reply.code(500).send({
            message: 'Ett fel inträffade när lagersaldona skulle hämtas'
        });
    }
};



// HÄMTA LAGERSALDO FÖR EN SPECIFIK PRODUKT

// Hämtar en produkts lagersaldo via dess id
// export för att kunna användas i route
export const getInventoryByProductId = async (request, reply) => {

    // Hämtar produktens id från url-parameter
    // request.params innehåller parametrar url
    // Routen använder /:id så värdet nås med .id
    const { productId } = request.params;

    // Kontrollerar att produkt-id är positivt heltal.
    // Number.isInteger säkerställer att värdet är ett heltal
    // Number(productId) omvandlar textvärdet från url till ett nummer
    // Om det inte är det skickas statuskod 400 och felmeddelande
    if (!Number.isInteger(Number(productId)) || Number(productId) <= 0) {
        return reply.code(400).send({
            message: 'Ogiltigt produkt-ID'
        });
    }

    try {

        // Hämtar produktens id, artikelnummer, namn och aktuella lagersaldo
        // WHERE id = $1 gör att endast produkten med det angivet id hämtas
        // Placeholder används som parameter och värde specificeras efter för att undvika injection
        const result = await pool.query(
            `SELECT id AS product_id, article_number, name, stock_quantity
             FROM products
             WHERE id = $1`,
            [Number(productId)]
        );

        // Kontrollerar om någon produkt hittades
        // Om produkt inte finns skickas statukod 400 och felmeddelande
        // rows.length === 0 betyder att sökningen inte gav någon träff
        if (result.rows.length === 0) {
            return reply.code(404).send({
                message: 'Produkten kunde inte hittas'
            });
        }

        // Hittas den skickas statuskod 200 med produktens lagerinformation
        return reply.code(200).send({
            inventory: result.rows[0]
        });

    } catch (error) {

        // Vid fel skrivs detta ut i konsol
        request.log.error(error);

        // Stauskod 500 med felmeddelande skickas
        return reply.code(500).send({
            message: 'Ett fel inträffade när lagersaldot skulle hämtas'
        });
    }
};




// HÄMTA ALL LAGERHISTORIK

// Funktion som hämtar alla registrerade lagerändringar
// export för att kunna användas i route
export const getStockHistory = async (request, reply) => {

    try {

        // Hämtar lagerhistorik och kompletterande information från databasen
        // JOIN kopplar ihop stock_movements med tabellerna products och users
        // Detta för att kunna visa användar och produktinformation
        // ORDER BY sorterar på nyast först
        const result = await pool.query(
            `SELECT
                stock_movements.id,
                stock_movements.product_id,
                products.article_number,
                products.name AS product_name,
                stock_movements.user_id,
                users.first_name,
                users.last_name,
                stock_movements.movement_type,
                stock_movements.quantity,
                stock_movements.created_at,
                stock_movements.note
             FROM stock_movements
             JOIN products ON stock_movements.product_id = products.id
             JOIN users ON stock_movements.user_id = users.id
             ORDER BY stock_movements.created_at DESC`
        );

        // Skickar statuskod 200 med lagerhistoriken
        // Använder stockHistory som namn på egenskapen i json-svaret
        // result.rows innehåller alla lagerhändelser som hämtades från databasen
        return reply.code(200).send({
            stockHistory: result.rows
        });

    } catch (error) {

        // Vid fel skrivs detta ut i konsol
        request.log.error(error);

        // Stauskod 500 med felmeddelande skickas
        return reply.code(500).send({
            message: 'Ett fel inträffade när lagerhistoriken skulle hämtas'
        });
    }
};


// HÄMTA LAGERHISTORIK FÖR SPECIFIK PRODUKT

// Funktion som hämtar lagerändringar för specifik produkt
// export för att kunna användas i route
export const getStockHistoryByProductId = async (request, reply) => {

    // Hämtar produktens id från url-parametern :productId
    const { productId } = request.params;


    // Number.isInteger(id) kontrollerar om värdet inte är ett heltal eller 0 
    // Om det är det så skickas statuskod 400 med felmeddelande
    if (!Number.isInteger(Number(productId)) || Number(productId) <= 0) {
        return reply.code(400).send({
            message: 'Ogiltigt produkt-id'
        });
    }

    try {

        // Hämtar lagerhistorik och annan information från databasen
        // JOIN kopplar ihop stock_movements med tabellerna products och users
        // Detta för att kunna visa användar och produktinformation
        // WHERE filtrerar resultatet så att endast lagerändringar vald produkt hämtas
        // Placeholder används som parameter ($1) med specificerat värde efter [Number(productId)] för att undiva SQL-injection
        // ORDER BY sorterar på nyast först
        // Skickar produktens id som en parameter till SQL-frågan.
        // Number() omvandlar id från text till ett nummer
        const result = await pool.query(
            `SELECT
                stock_movements.id,
                stock_movements.product_id,
                products.article_number,
                products.name AS product_name,
                stock_movements.user_id,
                users.first_name,
                users.last_name,
                stock_movements.movement_type,
                stock_movements.quantity,
                stock_movements.created_at,
                stock_movements.note
             FROM stock_movements
             JOIN products ON stock_movements.product_id = products.id
             JOIN users ON stock_movements.user_id = users.id
             WHERE stock_movements.product_id = $1
             ORDER BY stock_movements.created_at DESC`,
            [Number(productId)]
        );

        // Skickar statuskod 200 med lagerhistoriken
        // Använder stockHistory som namn på egenskapen i json-svaret
        // result.rows innehåller alla lagerhändelser som matchade produktens id
        return reply.code(200).send({
            stockHistory: result.rows
        });

    } catch (error) {

        // Vid fel skrivs detta ut i konsol
        request.log.error(error);

        // Stauskod 500 med felmeddelande skickas
        return reply.code(500).send({
            message: 'Ett fel inträffade när lagerhistoriken skulle hämtas'
        });
    }
};