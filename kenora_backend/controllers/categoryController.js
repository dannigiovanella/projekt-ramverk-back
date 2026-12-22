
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




// SKAPA EN NY KATEGORI

// Funktion som skapar en ny kategori i databasen
// export för att kunna användas i route
export const createCategory = async (request, reply) => {

    // Hämtar kategorins namn från requestens body
    const { name } = request.body;

    // Kontrollerar om inte ett kategorinamn har angetts
    //trim används för att ta bort mellanslag
    // Har det inte angetts skickas statuskod 400 och felmeddelande
    if (!name || !name.trim()) {
        return reply.code(400).send({
            message: 'Kategorin måste ha ett namn.'
        });
    }

    // Sparar namnet i categoryName
    // Trim bort eventuella mellanslag i början och slutet av namnet
    const categoryName = name.trim();

    try {

        // Kontrollerar om kategorin redan finns i databasen med SQL-fråga
        // LOWER() gör jämförelse skiftlägesokänslig
        // Placeholder används som parameter och värde specificeras efter för att undivka SQL-injection
        const existingCategory = await pool.query(
            'SELECT id FROM categories WHERE LOWER(name) = LOWER($1)',
            [categoryName]
        );

        // Förhindrar att samma kategori läggs till flera gånger
        // Statuskod 409 skickas med felmeddelande om kategori redan finns
        if (existingCategory.rows.length > 0) {
            return reply.code(409).send({
                message: 'Kategorin finns redan.'
            });
        }

        // Lägger till den nya kategorin i databasen
        // Placeholder används som parameter och värde specificeras efter för att undivka SQL-injection
        const result = await pool.query(
            'INSERT INTO categories (name) VALUES ($1) RETURNING *',
            [categoryName]
        );

        // Hämtar den nya kategorin från resultatet
        const category = result.rows[0];

        // Skickar tillbaka den skapade produkten med statuskod 201, bekräftelse och information
        return reply.code(201).send({
            message: 'Kategorin har skapats.',
            category: category
        });

    } catch (error) {

        // Vid fel skrivs dett aut i konsol
        request.log.error(error);

        // Stauskod 500 med felmeddelande skickas
        return reply.code(500).send({
            message: 'Ett fel inträffade när kategorin skulle skapas.'
        });
    }
};



// UPPDATERA EN KATEGORI

// Funktion som uppdaterar en befintlig kategori i databasen
// export för att kunna användas i route
export const updateCategory = async (request, reply) => {

    // Hämtar kategorins id från url-parametern
    const categoryId = request.params.id;

    // Omvandlar id från url till nummer
    const id = Number(categoryId);

    // Number.isInteger(id) kontrollerar om värdet inte är ett heltal eller 0 
    // Om det är det så skickas statuskod 400 med felmeddelande
    if (!Number.isInteger(id) || id <= 0) {
        return reply.code(400).send({
            message: 'Ogiltigt kategori-ID'
        });
    }

    // Hämtar kategorins namn och beskrivning från requestens body
    const { name, description } = request.body;

    // Kontrollerar om inte ett kategorinamn har angetts
    //trim används för att ta bort mellanslag
    // Har det inte angetts skickas statuskod 400 och felmeddelande
    if (!name || !name.trim()) {
        return reply.code(400).send({
            message: 'Kategorin måste ha ett namn'
        });
    }

    // Sparar namnet i categoryName
    // Trim bort eventuella mellanslag i början och slutet av namnet
    const categoryName = name.trim();

    try {

        // Kontrollerar att kategorin som ska uppdateras finns via dess id
        // Hämtar värde med SQL-fråga
        // Placeholder används som parameter och värde specificeras efter för att undivka SQL-injection
        const existingCategory = await pool.query(
            'SELECT id FROM categories WHERE id = $1',
            [id]
        );

        // KOntrollerar om kategori finns
        // Finns den innte skickas statuskod 404 och felmeddelande
        if (existingCategory.rows.length === 0) {
            return reply.code(404).send({
                message: 'Kategorin kunde inte hittas.'
            });
        }

        // Kontrollerar att det nya namnet inte redan används av en annan kategori
        // LOWER() gör jämförelse skiftlägesokänslig
        // Placeholder används som parameter och värde specificeras efter för att undivka SQL-injection
        const duplicateCategory = await pool.query(
            'SELECT id FROM categories WHERE LOWER(name) = LOWER($1) AND id != $2',
            [categoryName, id]
        );

        // Förhindrar att samma kategori läggs till flera gånger
        // Statuskod 409 skickas med felmeddelande om kategori redan finns
        if (duplicateCategory.rows.length > 0) {
            return reply.code(409).send({
                message: 'En annan kategori har redan det namnet.'
            });
        }

        // Uppdaterar kategorins namn och beskrivning i databasen med SQL-fråga
        // UPDATE ändrar befintliga värden och RETURNING  returnerar den uppdaterade produktraden
        // Placeholder används som parametrar och värde specificeras efter för att undivka SQL-injection
        // Om beskrivningen saknas (null eller undefined) sparas null i databasen. Beskrivning är valfri
        const result = await pool.query(
            `UPDATE categories
             SET name = $1, description = $2
             WHERE id = $3
             RETURNING *`,
            [categoryName, description ?? null, id]
        );

        // Hämtar den uppdaterade kategorin från resultatet
        const category = result.rows[0];

        // Vid uppdatering skickas statuskod 200, bekräftelsemeddelande och info om den uppdaterade kategorin
        return reply.code(200).send({
            message: 'Kategorin har uppdaterats.',
            category: category
        });

    } catch (error) {

        // Vid fel skrivs detta ut i konsol
        request.log.error(error);

        // Skickar statuskod 500 och felmeddelnde
        return reply.code(500).send({
            message: 'Ett fel inträffade när kategorin skulle uppdateras.'
        });
    }
};



// TA BORT EN KATEGORI

// Funktion som uppdaterar en befintlig kategori i databasen
// export för att kunna användas i route
export const deleteCategory = async (request, reply) => {

    // Hämtar produktens id från url-parametern
    const categoryId = request.params.id;

    // Omvandlar id från url till nummer
    const id = Number(categoryId);

    // Number.isInteger(id) kontrollerar om värdet inte är ett heltal eller 0 
    // Om det är det så skickas statuskod 400 med felmeddelande
    if (!Number.isInteger(id) || id <= 0) {
        return reply.code(400).send({
            message: 'Ogiltigt kategori-ID'
        });
    }

    try {

        // Söker efter katagori med det angivet id med SQL-fråga
        // Placeholder som parameter och värdet specificeras efter frågan för att undvika SQL-injections
        // Resultat sparas i existingCategory
        const existingCategory = await pool.query(
            'SELECT id FROM categories WHERE id = $1',
            [id]
        );

        // Kontrollerar om produkten saknas i databasen
        // rows.length === 0 betyder att sökningen inte gav någon träff
        // Om den saknas skickas statuskod 404 och felmeddelande
        if (existingCategory.rows.length === 0) {
            return reply.code(404).send({
                message: 'Kategorin kunde inte hittas'
            });
        }

        // Tar bort kategorin från databasen med SQL-kommandot DELETE
        // PLaceholder används som parameter och värde specificeras efter fr att undivka SQL-injection
        await pool.query(
            'DELETE FROM categories WHERE id = $1',
            [id]
        );

        // Skickar statuskod 200 en bekräftelse när kategori tagits bort
        return reply.code(200).send({
            message: 'Kategorin har tagits bort.'
        });

    } catch (error) {

        // Kontrollerar om borttagningen stoppades av en Foreign Key.
        // PostgreSQL använder felkoden 23503 när en post fortfarande används av en annan tabell
        // Finns produkter i kategorin stoppas borttagning med statuskod 409 och felmeddelande
        if (error.code === '23503') {
            return reply.code(409).send({
                message: 'Kategorin kan inte tas bort eftersom den används av en eller flera produkter.'
            });
        }


        // Vid fel skriv detta ut i konsol
        request.log.error(error);

        // Skickar statuskod 500 och felmeddelande
        return reply.code(500).send({
            message: 'Ett fel inträffade när kategorin skulle tas bort.'
        });
    }
};
