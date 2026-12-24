// CONTROLLER – DASHBOARD
// Innehåller funktioner som hämtar sammanfattande informatio från databasen till dashboard

// IMPORTER

// Importerar anslutning till databas
import pool from '../config/db.js';

// HÄMTA INFORMATION TILL DASHBOARDEN

// Funktion som hämtar sammanfattande information från databasen och skickar den till dashboarden
// export för att kunna användas i route
export const getDashboard = async (request, reply) => {

    try {

        // HÄMTA ANTAL AKTIVA PRODUKTER

        // Räknar hur många produkter som är aktiva i produkttabellen
        // COUNT räknar antalet rader som uppfyller villkoret
        // Resultatet får namnet total_products
        const productsResult = await pool.query(
            `SELECT COUNT(*) AS total_products
            FROM products
            WHERE is_active = TRUE`
        );


        // HÄMTA TOTALT LAGERSALDO

        // Räknar det totala antalet exemplar i lager för alla aktiva produkter
        // Resultat sparas i stockResult
        // SUM summerar värdena i kolumnen stock_quantity
        // Resultatet får namnet total_stock
        const stockResult = await pool.query(
            `SELECT SUM(stock_quantity) AS total_stock
            FROM products
            WHERE is_active = TRUE`
        );


        // HÄMTA PRODUKTER MED LÅGT LAGERSALDO

        // Hämtar information om aktiva produkter som har 5 eller färre exemplar kvar i lager
        // Resultat sparas i lowStockResult
        // Produkterna sorteras med det lägsta lagersaldot först
        const lowStockResult = await pool.query(
            `SELECT id, article_number, name, stock_quantity
            FROM products
            WHERE is_active = TRUE
            AND stock_quantity <= 5
            ORDER BY stock_quantity ASC`
        );


        // HÄMTA DE FEM SENASTE LAGERÄNDRINGARNA

        // Hämtar de fem senast lagerändringarna
        // Resultat sparas i movementsResult
        // JOIN används för att också hämta produktens och användarens uppgifter
        // Resultatet sorteras så att den senaste lagerändringen visas först
        // LIMIT 5 begränsar det till de senaste 5 ändringarna
        const movementsResult = await pool.query(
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
        ORDER BY stock_movements.created_at DESC
        LIMIT 5`
        );


        // SKICKA INFORMATION TILL DASHBOARD
        // Skickar statuskod 200 med:
        // Samlat resultaten från de fyra SQL-frågorna i ett svar
        // rows[0] hämtar den första resultatraden från varje fråga
        // Number omvandlar databasens numeriska strängvärden till javascript-tal
        //  ?? 0 ser vi till att dashboarden får värdet 0 i stället för null om det inte finns några produkter
        return reply.code(200).send({
            total_products: Number(productsResult.rows[0].total_products),
            total_stock: Number(stockResult.rows[0].total_stock ?? 0),
            low_stock_products: lowStockResult.rows,
            recent_movements: movementsResult.rows
        });

    } catch (error) {

        // Vid fel skrivs detta ut i konsol
        request.log.error(error);

        // Stauskod 500 med felmeddelande skickas
        return reply.code(500).send({
            message: 'Ett fel inträffade när dashboardinformationen skulle hämtas'
        });
    }
};