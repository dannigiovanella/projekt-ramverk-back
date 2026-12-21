// CONTROLLER – AUTENTISERING
// Innehåller logiken för autentisering av användare

// Importerar bcryptjs för att jämföra lösenord med hashat lösenord
import bcrypt from 'bcryptjs';

// Importerar anslutningen till PostgreSQL
// Pool används för att skicka SQLfrågor till databasen
import pool from '../config/db.js';


// LOGGA IN

// Skapar funktion som hanterar användarinloggning. Export för att göra den tillgänglig 
// request innehåller info som front skickar till API
// request.body innehåller datan i POST-anropet
// email och password är värdena som ska behandlas
// reply används för att skicak svar till front
export const loginUser = async (request, reply) => {

    try {

        // Hämtar e-postadress och lösenord från det som frontend skickar.
        const { email, password } = request.body;


        // Kontrollerar om inte email och lösenord har skickats med
        // Om något saknas avbryts inloggningen med statuskod 400 och felmeddelande
        if (!email || !password) {
            return reply.code(400).send({
                message: 'E-mail och lösenord måste anges.'
            });
        }

        // Söker efter användaren i databasen med hjälp av e-mailadressen
        // $1 är parameter som ersätts med värdet i arrayen [email]
        // Då skickas värdet separat från SQL-frågan och skyddar mot SQL-injektion
        const result = await pool.query(
            'SELECT id, first_name, last_name, email, password_hash, role FROM users WHERE email = $1',
            [email]
        );

        // Hämtar den första användaren från resultatet
        // Om ingen användare hittas blir user undefined
        const user = result.rows[0];

        // Kontrollerar om någon användare hittats i databasen
        // Om user är undefined finns det ingen användare med den e-mailadressen
        // Statuskod 401 med felmeddelande skickas
        if (!user) {
            return reply.code(401).send({
                message: 'Felaktig e-postadress eller lösenord.'
            });
        }

        // LÖSENORDSSÄKERHET
        // Jämför lösenordet som användaren skickat med det hashade lösenordet i databasen
        // bcrypt.compare hanterar jämförelsen och kontrollerar om lösenorden matchar
        const passwordMatches = await bcrypt.compare(password, user.password_hash);

        // Om lösenorden inte stämmer bryts inloggning med statuskod 401 och felmeddelande
        if (!passwordMatches) {
            return reply.code(401).send({
                message: 'Felaktigt e-postadress eller lösenord.'
            });
        }

        //JWT-token
        // Skapar en JWT-token som används för att identifiera den inloggade användaren
        // Skickar med användarens id och roll i payload.
        // Tokenen signas med hemlig nyckel som konfigureras i JWT-pluginet
        const token = await reply.jwtSign({
            id: user.id,
            role: user.role
        });

        // Skickar svar till frontend när inloggningen lyckats med statuskod 200 och meddelande och token
        return reply.code(200).send({
            message: 'Inloggningen lyckades.',
            token: token,

            // Skickar tillbaka användaruppgifter (ej lösenord eller hashat lösenord)
            user: {
                id: user.id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        // Hanterar fel vid inloggningen
        request.log.error(error);

        // Svarar med statuskod 500 och felmeddelande
        return reply.code(500).send({
            message: 'Ett fel inträffade vid inloggningen.'
        });
    }

};





// HÄMTAR INLOGGAD ANVÄNDARE

// Funktion som hämtar information om den användare som är inloggad
// Används tillsammans med authenticate-funktionen som kontrollerar JWT-tokenen
export const getCurrentUser = async (request, reply) => {

    try {
        // Hämtar användarens id från request.user.
        // request.user skapas automatiskt när request.jwtVerify() har verifierat token
        const userId = request.user.id;

        // Hämtar användarens uppgifter från databasen med  id
        // Placeholders i parameter för SQL-fråga används för att undvika SQL-injections
        const result = await pool.query(
            'SELECT id, first_name, last_name, email, role FROM users WHERE id = $1',
            [userId]
        );

        // Hämtar den första användaren från resultatet. Spar i user
        const user = result.rows[0];

        // Kontrollerar att användaren finns i databasen
        // Om inte skickas statuskod 404 med felmeddelande
        if (!user) {
            return reply.code(404).send({
                message: 'Användaren kunde inte hittas.'
            });
        }

        // Skickar tillbaka användarens uppgifter med statuskod 200
        // Lösenord och lösenordshash inkluderas inte i det svaret
        return reply.code(200).send({
            user: user
        });

    } catch (error) {
        // Vid fel skickas felmeddelande
        request.log.error(error);

        // Skickar statuskod 500 med felmeddelande
        return reply.code(500).send({
            message: 'Ett fel inträffade när användaruppgifterna skulle hämtas.'
        });
    }
};



// REGISTRERA ANVÄNDARE

// Funktion som hanterar registrering av nya användare
// Bara admin kan lägga till ny användare
export const registerUser = async (request, reply) => {

    try {

        // Hämtar användaruppgifterna från request.body
        const { first_name, last_name, email, password } = request.body;

        // Kontrollerar att alla uppgifter har skickats med
        // Om inte så skickas statuskod 400 med felmeddelande
        if (!first_name || !last_name || !email || !password) {
            return reply.code(400).send({
                message: 'Alla uppgifter måste anges.'
            });
        }

        // Tar bort eventuella mellanslag i början och slutet av e-postadressen med trim och omvandlar den till små bokstäver för en konsekvent lagring.
        const normalizedEmail = email.trim().toLowerCase();

        // Söker efter om e-postadressen redan används av en annan användare
        // Placeholder används som parameter och värde specificeras efter för att undvika SQL-injection
        const existingUser = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [normalizedEmail]
        );

        // Om en användare redan finns med email avbryts registreringen med statussskod 409 och felmeddelande
        if (existingUser.rows.length > 0) {
            return reply.code(409).send({
                message: 'E-postadressen används redan.'
            });
        }

        // Hashar lösenordet innan det sparas i databasen
        // Salt rounds anger hur många beräkningsomgångar bcrypt använder
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Skapar den nya användaren i databasen.
        // Rollen sätts automatiskt till staff så att användaren
        // inte själv kan välja att få administratörsbehörighet.
        const result = await pool.query(
            `INSERT INTO users (first_name, last_name, email, password_hash, role)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, first_name, last_name, email, role`,
            [first_name.trim(), last_name.trim(), normalizedEmail, passwordHash, 'staff']
        );

        // Hämtar den skapade användaren från resultatet
        const newUser = result.rows[0];

        // Skickar tillbaka bekräftelse och användaruppgifter med statuskod 201
        // Lösenordet och lösenordshashen skickas inte tillbaka
        return reply.code(201).send({
            message: 'Användaren har registrerats.',
            user: newUser
        });

    } catch (error) {

        // Vid fel skriv detta ut i konsol
        request.log.error(error);

        // Skickar statuskod 500 och felmeddelande
        return reply.code(500).send({
            message: 'Ett fel inträffade vid registreringen.'
        });
    }
};
