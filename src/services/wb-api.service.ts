import axios, { AxiosInstance } from "axios";
import { WbTariffsResponse, WbWarehouseDto } from "../types/wb-api.types.js";

export class WbApiService {
    private readonly client: AxiosInstance;

    constructor(token: string) {
        if (!token) {
            throw new Error("WB API token is required");
        }

        this.client = axios.create({
            baseURL: "https://common-api.wildberries.ru",
            headers: { "Authorization": `Bearer ${token}` },
            timeout: 10000,
        });
    }

    async getTariffs(date: string): Promise<{
        dtNextBox: string;
        dtTillMax: string;
        warehouses: WbWarehouseDto[];
    }> {
        try {
            const response = await this.client.get<WbTariffsResponse>("/api/v1/tariffs/box", {
                params: { date },
            });

            if (!response.data?.response?.data) {
                throw new Error("Invalid API response structure");
            }

            const data = response.data.response.data;

            return {
                dtNextBox: data.dtNextBox,
                dtTillMax: data.dtTillMax,
                warehouses: data.warehouseList,
            };
        } catch (error) {
            if (axios.isAxiosError(error)) {
                const status = error.response?.status;
                const message = error.message;
                throw new Error(`WB API request failed ${status}: ${message}`);
            }
            throw error;
        }
    }

    async getTodayTariffs() {
        const today = new Date().toISOString().split("T")[0];
        return this.getTariffs(today);
    }
}
