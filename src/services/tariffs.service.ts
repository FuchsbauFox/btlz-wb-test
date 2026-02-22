import tariffsModel from "../models/tariffs.model.js";
import { fromApi } from "../types/tariff.types.js";
import { WbWarehouseDto } from "../types/wb-api.types.js";

export class TariffsService {
    async saveFromApi(date: string, warehouses: WbWarehouseDto[]): Promise<string> {
        const tariffsBox = warehouses.map((w) => fromApi(date, w));
        await tariffsModel.insertMany(tariffsBox);
        return date;
    }

    async getByDate(date: string) {
        return tariffsModel.findByDate(date);
    }

    async getLatestDate(): Promise<string | null> {
        return tariffsModel.findLatestDate();
    }
}

export default new TariffsService();
