import knex from "#postgres/knex.js";
import env, { loadGoogleCredentials } from "#config/env/env.js";
import { migrate, seed  } from "#postgres/knex.js";
import { WbApiService } from "./services/wb-api.service.js";
import { GoogleSheetsService } from "./services/google-sheets.service.js";
import spreadsheetModel from "./models/spreadsheet.model.js";
import { SyncTariffsJob } from "#job/sync-tariffs.job.js";
import { UpdateSheetsJob } from "#job/update-sheets.job.js";

async function bootstrap() {
    try {
        await knex.raw("SELECT 1");
        console.log("Database connected");

        await migrate.latest();
        console.log("Migrations applied");

        const hasSheets = await spreadsheetModel.hasAny();
        if (!hasSheets && env.GOOGLE_CREDENTIALS_PATH) {
            console.log("No sheets configured, running seeds...");
            await seed.run();
            console.log("Seeds applied");
        }

        const wbApi = new WbApiService(env.WB_API_TOKEN);
        const syncJob = new SyncTariffsJob(wbApi);
        syncJob.start();
        console.log("WB API sync enabled");

        if (env.GOOGLE_CREDENTIALS_PATH) {
            try {
                const credentials = loadGoogleCredentials();
                if (!credentials) {
                    console.log("Google credentials not loaded");
                    return;
                }

                const sheetsService = GoogleSheetsService.fromCredentials(JSON.stringify(credentials));
                const spreadsheets = await spreadsheetModel.getActive();
                if (spreadsheets.length > 0) {
                    const sheetsJob = new UpdateSheetsJob(sheetsService);
                    sheetsJob.start();
                    console.log(`Google Sheets enabled (${spreadsheets.length} sheets)`);
                    spreadsheets.slice(0, 3).forEach((s) => {
                        console.log(` - ${s.display_name}`);
                    });
                    if (spreadsheets.length > 3) {
                        console.log(` ... and ${spreadsheets.length - 3} more`);
                    }
                } else {
                    console.log("No sheets configured");
                }
            } catch (error) {
                console.warn("Google Sheets integration failed: ", error);
            }
        } else {
            console.log("Google Sheets disabled (no credentials)");
        }

        console.log(`\nApplication started in ${env.NODE_ENV || "development"} mode`);
    } catch (error) {
        console.error("Failed to start: ", error);
        process.exit(1);
    }
}

bootstrap();
