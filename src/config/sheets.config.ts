import { SheetDefinition } from "../types/google-sheets.types.js";

export const SHEET_TEMPLATES: SheetDefinition[] = [
    {
        name: "Тарифы - Доставка со склада",
        sheetName: "stocks_coefs",
        sortBy: "box_delivery_coef_expr",
        columns: [
            { header: "Склад", field: "warehouse_name", width: 250 },
            { header: "Регион", field: "geo_name", width: 200 },
            { header: "Базовая ставка", field: "box_delivery_base", width: 120 },
            { header: "Коэффициент", field: "box_delivery_coef_expr", width: 100 },
            { header: "Ставка за литр", field: "box_delivery_liter", width: 120 },
        ],
    },
    {
        name: "Тарифы - Доставка (возврат)",
        sheetName: "stocks_coefs",
        sortBy: "box_delivery_marketplace_coef_expr",
        columns: [
            { header: "Склад", field: "warehouse_name", width: 250 },
            { header: "Регион", field: "geo_name", width: 200 },
            { header: "Базовая ставка", field: "box_delivery_marketplace_base", width: 120 },
            { header: "Коэффициент", field: "box_delivery_marketplace_coef_expr", width: 100 },
            { header: "Ставка за литр", field: "box_delivery_marketplace_liter", width: 120 },
        ],
    },
    {
        name: "Тарифы - Хранение",
        sheetName: "stocks_coefs",
        sortBy: "box_storage_coef_expr",
        columns: [
            { header: "Склад", field: "warehouse_name", width: 250 },
            { header: "Регион", field: "geo_name", width: 200 },
            { header: "Базовая ставка", field: "box_storage_base", width: 120 },
            { header: "Коэффициент", field: "box_storage_coef_expr", width: 100 },
            { header: "Ставка за литр", field: "box_storage_liter", width: 120 },
        ],
    },
    {
        name: "Тарифы - Общие",
        sheetName: "stocks_coefs",
        sortBy: "box_delivery_coef_expr",
        columns: [
            { header: "Склад", field: "warehouse_name", width: 200 },
            { header: "Регион", field: "geo_name", width: 150 },
            { header: "Доставка (база)", field: "box_delivery_base", width: 100 },
            { header: "Доставка (коэф)", field: "box_delivery_coef_expr", width: 80 },
            { header: "Доставка (литр)", field: "box_delivery_liter", width: 80 },
            { header: "Возврат (база)", field: "box_delivery_marketplace_base", width: 100 },
            { header: "Возврат (коэф)", field: "box_delivery_marketplace_coef_expr", width: 80 },
            { header: "Возврат (литр)", field: "box_delivery_marketplace_liter", width: 80 },
            { header: "Хранение (база)", field: "box_storage_base", width: 100 },
            { header: "Хранение (коэф)", field: "box_storage_coef_expr", width: 80 },
            { header: "Хранение (литр)", field: "box_storage_liter", width: 80 },
        ],
    },
];

export function getTemplateByName(name: string): SheetDefinition | undefined {
    return SHEET_TEMPLATES.find((t) => t.name === name);
}
