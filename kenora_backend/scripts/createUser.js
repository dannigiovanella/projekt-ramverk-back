// SKAPAR ANVÄNDARE

// Importerar bcryptjs för att hasha användarens lösenord
import bcrypt from 'bcryptjs';

// Importerar anslutningen till PostgreSQL
import pool from '../config/db.js';

// Importerar readline från Node.js som används för att läsa in information som användaren skriver i terminalen
import readline from 'node:readline/promises';

// Importerar process för att kunna använda terminalens in och utmatning
import { stdin, stdout } from 'node:process';

// TERMINALGRÄNSSNITT FÖR ATT LÄGGA TILL ANVÄNDARE
// Skapar gränssnitt för att kunna ställa frågor och läsa svar i terminalen (för att skapa användare)
const readLineInterface = readline.createInterface({
    input: stdin,
    output: stdout
});



// Hämtar uppgifterna som skickas med när skriptet körs i terminalen
// process.argv innehåller en lista med alla argument som skickats med
// slice(2) hoppar över de två första värdena som skrivs i terminalen (sökvägarna till Node.js och skriptet)
// VAd som ska skrivas in för att skapa användare (med egna uppgifter): node scripts/createUser.js <förnamn> <efternamn> <e-post> <roll> 
const [firstName, lastName, email, role] = process.argv.slice(2);


// Kontrollerar att alla uppgifter har angetts
// Avslutar skriptet om någon obligatorisk uppgift saknasn
// Om något värde saknas avbryts det med ett felmeddelande
// exit(1) markerar att nåt gått fel
if (!firstName || !lastName || !email || !role) {
    console.log('Alla uppgifter måste anges.');
    readLineInterface.close();
    process.exit(1);
}

// Kontrollerar att rollen är giltig
// Användare kan bara ha rollen som admin eller staff, så dessa kontrolleras
// Avslutar skriptet om en ogiltig roll har angetts
// Om dessa inte stämmer skickas felmeddelande
// exit(1) markerar att nåt gått fel
if (role !== 'admin' && role !== 'staff') {
    console.log('Rollen måste vara admin eller staff.');
    readLineInterface.close();
    process.exit(1);
}

// Frågar efter lösenordet och väntar på att användaren skriver det
const password = await readLineInterface.question('Ange lösenord: ');

// Stänger terminalgränssnittet när lösenordet har lästs in
readLineInterface.close();

// Kontrollerar att lösenordet har angetts
// Om inte så skickas felmeddelande
// exit(1) markerar att nåt gått fel
if (!password) {
    console.log('Lösenord måste anges.');
    process.exit(1);
}


// LÖSENORDSSÄKERHET
// Hashar lösenordet innan det sparas i databasen
// Bcrypt använder salt rounds för att bestämma hur mycket beräkningsarbete som ska utföras när lösenordet hashats
// Vid hashning används ett slumpmässigt salt som gör att samma lösenord kan få olika hashvärden vid olika tillfällen
// 10 anger bcrypts arbetsfaktor (cost factor), det värdet styr hur mycket beräkningsarbete som krävs vid hashning
try {
    const saltRounds = 10;

    // Hashar och sparar resultatet i passwordHash
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // SPARA ANVÄNDARE
    // Sparar användaren i users-tabellen
    // Parametrar med placeholders $1–$5 används för att skicka värdena separat från SQL-frågan för att undvika SQL-injection
    // RETURNING ger tillbaka information om rad som skapats
    const result = await pool.query(
        `INSERT INTO users (first_name, last_name, email, password_hash, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, first_name, last_name, email, role`,
        [firstName, lastName, email, passwordHash, role]
    );


    // Hämtar användare som databasen skapade och sparar i newUser
    const newUser = result.rows[0];

    // Skriver ut ett bekräftelsemeddelande i terminalen
    console.log('Användaren har skapats!');
    console.log(`Namn: ${newUser.first_name} ${newUser.last_name}`);
    console.log(`E-post: ${newUser.email}`);
    console.log(`Roll: ${newUser.role}`);
}
catch (error) {
    // Fångar upp och skriver ut eventuella fel
    console.error('Ett fel inträffade när användaren skulle skapas:', error.message);

    // Markerar att programmet ska avslutas med en statuskod 1 (Node.js)
    process.exitCode = 1;
}
finally {
    // Stänger anslutningen till databasen oavsett om användaren skapades eller om ett fel uppstod
    await pool.end();
}
