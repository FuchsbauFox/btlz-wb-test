import knex from "#postgres/knex.js";
import { TariffBox } from "../types/tariff.types.js";

export class TariffsModel {
    private readonly tableName = "tariffs_box";

    async insertMany(data: TariffBox[]): Promise<void> {
        if (data.length === 0) return;

        const trx = await knex.transaction();

        try {
            for (const item of data) {
                await trx(this.tableName)
                    .insert(item)
                    .onConflict(["date", "warehouse_name"])
                    .merge({
                        ...item,
                        updated_at: knex.fn.now(),
                    });
            }

            await trx.commit();
        } catch (error) {
            await trx.rollback();
            throw error;
        }
    }

    async findByDate(date: string): Promise<TariffBox[]> {
        return knex(this.tableName).select("*").where("date", date).orderBy("warehouse_name");
    }

    async findLatestDate(): Promise<string | null> {
        const result = await knex(this.tableName).max("date as maxDate").first();

        return result?.maxDate || null;
    }
}

export default new TariffsModel();
