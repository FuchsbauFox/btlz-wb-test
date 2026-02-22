/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function up(knex) {
    const exists = await knex.schema.hasTable("spreadsheets");

    if (!exists) {
        await knex.schema.createTable("spreadsheets", (table) => {
            table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
            table.string("spreadsheet_id").notNullable().unique();
            table.string("template_name").notNullable();
            table.string("display_name").notNullable();
            table.boolean("is_active").notNullable().defaultTo(true);
            table.timestamp("created_at").defaultTo(knex.fn.now());
            table.timestamp("updated_at").defaultTo(knex.fn.now());
        });
    }

    return knex.schema;
}

/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function down(knex) {
    return await knex.schema.dropTableIfExists("spreadsheets");
}
