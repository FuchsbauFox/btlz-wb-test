export interface WbWarehouseDto {
    warehouseName: string;
    geoName?: string;

    boxDeliveryBase?: string;
    boxDeliveryCoefExpr?: string;
    boxDeliveryLiter?: string;

    boxDeliveryMarketplaceBase?: string;
    boxDeliveryMarketplaceCoefExpr?: string;
    boxDeliveryMarketplaceLiter?: string;

    boxStorageBase?: string;
    boxStorageCoefExpr?: string;
    boxStorageLiter?: string;
}

export interface WbTariffsResponse {
    response: {
        data: {
            dtNextBox: string;
            dtTillMax: string;
            warehouseList: WbWarehouseDto[];
        };
    };
}
