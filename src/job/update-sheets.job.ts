import cron from "node-cron";
import { GoogleSheetsService } from "../services/google-sheets.service.js";
import spreadsheetModel from "../models/spreadsheet.model.js";
import tariffService from "../services/tariffs.service.js";

export class UpdateSheetsJob {
    private isRunning = false;

    constructor(
        private readonly sheetsService: GoogleSheetsService,
        private readonly logger: Console = console,
    ) {}

    start() {
        this.logger.log("Starting Google Sheets update scheduler...");

        this.execute();
        cron.schedule("5 * * * *", () => {
            this.execute();
        });
    }

    private async execute() {
        if (this.isRunning) {
            return;
        }

        this.isRunning = true;
        const startTime = Date.now();

        try {
            const latestDate = await tariffService.getLatestDate();
            if (!latestDate) {
                this.logger.log(`[${new Date().toISOString()}] No data in database`);
                return;
            }

            const spreadsheets = await spreadsheetModel.getActive();
            if (spreadsheets.length === 0) {
                this.logger.log(`[${new Date().toISOString()}] No active spreadsheets configured`);
                return;
            }

            const sheets = spreadsheets.map((s) => ({
                spreadsheetId: s.spreadsheet_id,
                templateName: s.template_name,
            }));

            const results = await this.sheetsService.updateSheets(sheets, latestDate);

            const successful = results.filter((r) => r.success).length;
            const failed = results.filter((r) => !r.success).length;

            const duration = ((Date.now() - startTime) / 1000).toFixed(2);
            this.logger.log(`[${new Date().toISOString()}] Sheets updated: ${successful} OK, ${failed} failed in ${duration}s`);
        } catch (error) {
            this.logger.error(`[${new Date().toISOString()}] Sheets update failed:`, error);
        } finally {
            this.isRunning = false;
        }
    }
}