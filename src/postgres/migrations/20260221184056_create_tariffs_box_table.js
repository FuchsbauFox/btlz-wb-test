/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function up(knex) {
    const exists = await knex.schema.hasTable("tariffs_box");

    if (!exists) {
        await knex.schema.createTable("tariffs_box", (table) => {
            table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
            table.date("date").notNullable().index();

            table.string("warehouse_name").notNullable();
            table.string("geo_name").nullable();

            table.string("box_delivery_base").nullable();
            table.string("box_delivery_coef_expr").nullable();
            table.string("box_delivery_liter").nullable();

            table.string("box_delivery_marketplace_base").nullable();
            table.string("box_delivery_marketplace_coef_expr").nullable();
            table.string("box_delivery_marketplace_liter").nullable();

            table.string("box_storage_base").nullable();
            table.string("box_storage_coef_expr").nullable();
            table.string("box_storage_liter").nullable();

            table.timestamp("created_at").defaultTo(knex.fn.now());
            table.timestamp("updated_at").defaultTo(knex.fn.now());

            table.unique(["date", "warehouse_name"]);
        });
    }

    return knex.schema;
}

/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function down(knex) {
    return await knex.schema.dropTableIfExists("tariffs_box");
}
