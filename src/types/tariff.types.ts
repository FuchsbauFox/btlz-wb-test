import { WbWarehouseDto } from "./wb-api.types.js";

export interface TariffBox {
    id?: string;
    date: string;

    warehouse_name: string;
    geo_name: string | null;

    box_delivery_base: string | null;
    box_delivery_coef_expr: string | null;
    box_delivery_liter: string | null;

    box_delivery_marketplace_base: string | null;
    box_delivery_marketplace_coef_expr: string | null;
    box_delivery_marketplace_liter: string | null;

    box_storage_base: string | null;
    box_storage_coef_expr: string | null;
    box_storage_liter: string | null;

    created_at?: Date;
    updated_at?: Date;
}

export function fromApi(date: string, warehouse: WbWarehouseDto): TariffBox {
    return {
        date,

        warehouse_name: warehouse.warehouseName,
        geo_name: warehouse.geoName || null,

        box_delivery_base: warehouse.boxDeliveryBase || null,
        box_delivery_coef_expr: warehouse.boxDeliveryCoefExpr || null,
        box_delivery_liter: warehouse.boxDeliveryLiter || null,

        box_delivery_marketplace_base: warehouse.boxDeliveryMarketplaceBase || null,
        box_delivery_marketplace_coef_expr: warehouse.boxDeliveryMarketplaceCoefExpr || null,
        box_delivery_marketplace_liter: warehouse.boxDeliveryMarketplaceLiter || null,

        box_storage_base: warehouse.boxStorageBase || null,
        box_storage_coef_expr: warehouse.boxStorageCoefExpr || null,
        box_storage_liter: warehouse.boxStorageLiter || null,
    };
}
