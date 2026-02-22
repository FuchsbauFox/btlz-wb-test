import cron from "node-cron";
import { WbApiService } from "../services/wb-api.service.js";
import tariffService from "../services/tariffs.service.js";

export class SyncTariffsJob {
    private isRunning = false;

    constructor(
        private readonly wbApi: WbApiService,
        private readonly logger: Console = console,
    ) {}

    start() {
        this.logger.log("Starting tariffs box sync scheduler...");

        this.execute();
        cron.schedule("0 * * * *", () => {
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
            const { dtTillMax, warehouses } = await this.wbApi.getTodayTariffs();
            const saveDate = await tariffService.saveFromApi(dtTillMax, warehouses);
            const duration = ((Date.now() - startTime) / 1000).toFixed(2);
            this.logger.log(`[${new Date().toISOString()}] Synced tariffs box for ${saveDate} in ${duration}s`);
        } catch (error) {
            this.logger.error(`[${new Date().toISOString()}] Sync failed: `, error);
        } finally {
            this.isRunning = false;
        }
    }
}
