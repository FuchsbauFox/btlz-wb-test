import knex from "#postgres/knex.js";
import { Spreadsheet } from "../types/google-sheets.types.js";

export class SpreadsheetModel {
    private readonly tableName = "spreadsheets";

    async addMany(sheets: Spreadsheet[]): Promise<void> {
        for (const sheet of sheets) {
            await knex(this.tableName)
                .insert({
                    ...sheet,
                    created_at: knex.fn.now(),
                    updated_at: knex.fn.now(),
                })
                .onConflict("spreadsheet_id")
                .ignore();
        }
    }

    async getActive(): Promise<Spreadsheet[]> {
        return knex(this.tableName).select("*").where("is_active", true).orderBy("created_at", "asc");
    }

    async hasAny(): Promise<boolean> {
        const result = await knex(this.tableName).count("id as count").first();
        return Number(result?.count) > 0;
    }
}

export default new SpreadsheetModel();
