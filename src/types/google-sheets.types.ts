import { TariffBox } from "./tariff.types.js";

export interface Spreadsheet {
    id?: string;
    spreadsheet_id: string;
    template_name: string;
    display_name: string;
    is_active?: boolean;
    created_at?: Date;
    updated_at?: Date;
}

export interface GoogleSheetsCredentials {
    clientEmail: string;
    privateKey: string;
}

export interface SheetColumn {
    header: string;
    field: keyof TariffBox;
    width?: number;
}

export interface SheetDefinition {
    name: string;
    sheetName: string;
    columns: SheetColumn[];
    sortBy: keyof TariffBox;
}

export interface UpdateResult {
    spreadsheetId: string;
    templateName: string;
    rowsUpdated: number;
    success: boolean;
    error?: string;
}
