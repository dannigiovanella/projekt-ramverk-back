// ROUTES – DASHBOARD
// Innehåller API-routen för dashboarden

// IMPORTER

// Importerar controller funktione som hämtar information till dashboard
import { getDashboard } from '../controllers/dashboardController.js';


// Funktion som tar emot Fastify-instansen från server.js när route registreras
// Detta gör att Fastifys metoder som get(), post() och put(), kan användas
async function dashboardRoutes(fastify) {

    // GET-route som hämtar sammanfattande information till dashboarden
    // Använder funktion för att verifiera token när anrop kommer in
    // Använder funktion från controller för att hämta information till dashboard
    fastify.get('/',
        { onRequest: [fastify.verifyToken] },
        getDashboard);
}

// Exporterar routes så den blir tillgänglig i server
export default dashboardRoutes;