/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function seed(knex) {
    const spreadsheets = [
        {
            spreadsheet_id: "", // добавить id
            template_name: "Тарифы - Доставка со склада",
            display_name: "WB Тарифы - Доставка",
            is_active: true,
        },
        {
            spreadsheet_id: "", // добавить id
            template_name: "Тарифы - Доставка (возврат)",
            display_name: "WB Тарифы - Возврат",
            is_active: true,
        },
        {
            spreadsheet_id: "", // добавить id
            template_name: "Тарифы - Хранение",
            display_name: "WB Тарифы - Хранение",
            is_active: true,
        },
        {
            spreadsheet_id: "", // добавить id
            template_name: "Тарифы - Общие",
            display_name: "WB Тарифы - Общие",
            is_active: true,
        },
    ];

    for (const sheet of spreadsheets) {
        await knex("spreadsheets").insert(sheet).onConflict("spreadsheet_id").ignore();
    }
}
