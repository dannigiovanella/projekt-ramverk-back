
-- KENORA DATABASE SCHEMA - Beskrvning av hur databas ska byggas upp

-- Fil innnehåller SQL-kommandon för att skapa tabellerna i Kenoras databas med PostgreSQL
-- Tabellerna skapas ordning som behövs för att deras relationer ska fungera


-- TABELL - categories
-- Skapar tabellen categories som ska innehålla olika produktkategorier

CREATE TABLE categories (
    -- Unikt id för varje kategori.
    -- id genereras automatiskt när en ny kategori skapas
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

-- Nman på kategori
    name VARCHAR(50) NOT NULL UNIQUE,

     -- Beskrivning av kategori. Fältet är valfritt och kan därför lämnas tomt (NULL)
    description TEXT
);



-- TABELL - users

-- Skapar tabellen users som innehåller information om användarna som har tillgång till sidan
CREATE TABLE users (
    -- Unikt id för varje användare
    -- Databasen genererar automatiskt ett nytt id
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

-- Förnamn
    first_name VARCHAR(50) NOT NULL,

-- Efternamn
    last_name VARCHAR(50) NOT NULL,

-- E-mail
    email VARCHAR(255) NOT NULL UNIQUE,

     -- Användarens hashade lösenord
    password_hash VARCHAR(255) NOT NULL,

    -- Anger vilken behörighetsroll användaren har
    -- CHECK begränsar värdet till admin eller staff
    -- Om ingen roll anges får användaren defaultvärdet staff
    role VARCHAR(20) NOT NULL DEFAULT 'staff'
        CHECK (role IN ('admin', 'staff')),

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP

);



-- TABELL -  products


-- Skapar tabellen products som innehåller information om produkterna
CREATE TABLE products (

    -- Unikt id för varje produkt
    -- Databasen genererar automatiskt ett nytt id
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

 -- Produkts artikelnummer
    article_number VARCHAR(30) NOT NULL UNIQUE,

 -- Produktens namn
    name VARCHAR(100) NOT NULL,

    -- NUMERIC(10,2) tillåter upp till 10 siffror me 2 deciamler
    -- CHECK säkerställer att priset inte kan va negativt
    price NUMERIC(10,2) NOT NULL
        CHECK (price >= 0),

-- Beskrivning av produkt
    description TEXT NOT NULL,

    -- Koppling till produktens kategori
    category_id INTEGER NOT NULL,

    -- Produktens aktuella lagersaldo
    -- Nya produkter får automatiskt lagersaldo 0
    -- CHECK förhindrar negativa saldon
    stock_quantity INTEGER NOT NULL DEFAULT 0
        CHECK (stock_quantity >= 0),

    -- Anger om produkten är aktiv
    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Kopplar category_id till id i categories-tabellen
    FOREIGN KEY (category_id) REFERENCES categories(id)

);


-- TABELL -  stock_movements

-- Skapar tabellen stock_movements som sparar historiken över alla lagerändringar
CREATE TABLE stock_movements (

    -- Unikt id för varje lagerhändelse
    -- Databasen genererar automatiskt ett nytt id
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    -- Anger vilken produkt lagerförändringen gäller
    -- Kopplas till id i tabellen products
    product_id INTEGER NOT NULL,

    -- Anger vilken användare som registrerade händelsen
    -- Kopplas till id i tabellen users
    user_id INTEGER NOT NULL,

    -- Anger vilken typ av lagerändring
    -- in betyder att produkter har lagts till i lagret
    -- out betyder att produkter har tagits bort ur lagret
    -- CHECK begränsar värdet till dom två alternativen
    movement_type VARCHAR(10) NOT NULL
        CHECK (movement_type IN ('in', 'out')),

    -- Antalet produkter som lagerändringen gäller
    -- CHECK gör att antalet alltid är större än 0
    quantity INTEGER NOT NULL
        CHECK (quantity > 0),


    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Valfri anteckning om lagerändringen.
    note TEXT,

    -- Kopplar lagerhändelsen till en produkt
    FOREIGN KEY (product_id) REFERENCES products(id),

    -- Kopplar lagerhändelsen till en användare
    FOREIGN KEY (user_id) REFERENCES users(id)

);



-- LÄGGA TILL KATEGORIER
INSERT INTO categories (name, description)
VALUES
    ('Ansikte', 'Hudvårdsprodukter för ansiktet.'),
    ('Kropp', 'Hudvårdsprodukter för kroppen.'),
    ('Händer', 'Hudvårdsprodukter för händerna.');