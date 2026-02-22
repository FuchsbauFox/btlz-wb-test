import { google } from "googleapis";
import { JWT } from "google-auth-library";
import { GoogleSheetsCredentials, SheetDefinition, UpdateResult } from "../types/google-sheets.types.js";
import { getTemplateByName } from "../config/sheets.config.js";
import tariffsService from "./tariffs.service.js";
import { TariffBox } from "#types/tariff.types.js";

export class GoogleSheetsService {
    private sheets;

    constructor(credentials: GoogleSheetsCredentials) {
        const auth = new JWT({
            email: credentials.clientEmail,
            key: credentials.privateKey,
            scopes: ["https://www.googleapis.com/auth/spreadsheets"],
        });

        this.sheets = google.sheets({ version: "v4", auth });
    }

    static fromCredentials(credentialsJson: string): GoogleSheetsService {
        try {
            const parsed = JSON.parse(credentialsJson);
            return new GoogleSheetsService({
                clientEmail: parsed.client_email,
                privateKey: parsed.private_key,
            });
        } catch (error) {
            throw new Error(`Failed to parse Google credentials: ${error}`);
        }
    }

    async updateSheet(spreadsheetId: string, templateName: string, date: string): Promise<UpdateResult> {
        const template = getTemplateByName(templateName);

        if (!template) {
            return {
                spreadsheetId,
                templateName,
                rowsUpdated: 0,
                success: false,
                error: `Template not found: ${templateName}`,
            };
        }

        try {
            const warehouses = await tariffsService.getByDate(date);

            if (warehouses.length === 0) {
                return {
                    spreadsheetId,
                    templateName,
                    rowsUpdated: 0,
                    success: true,
                    error: "No data for this date",
                };
            }

            const rows = this.formatRows(warehouses, template);
            await this.updateSheetSimple(spreadsheetId, template, rows);

            return {
                spreadsheetId,
                templateName,
                rowsUpdated: rows.length,
                success: true,
            };
        } catch (error: any) {
            return {
                spreadsheetId,
                templateName,
                rowsUpdated: 0,
                success: false,
                error: error.message,
            };
        }
    }

    async updateSheets(sheets: Array<{ spreadsheetId: string; templateName: string }>, date: string): Promise<UpdateResult[]> {
        const results: UpdateResult[] = [];

        for (const sheet of sheets) {
            const result = await this.updateSheet(sheet.spreadsheetId, sheet.templateName, date);
            results.push(result);
        }

        return results;
    }

    private async updateSheetSimple(spreadsheetId: string, template: SheetDefinition, rows: any[][]): Promise<void> {
        const allRows: any[][] = [];

        const updateTime = new Date().toLocaleString("ru-RU", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        });

        allRows.push([`Обновлено: ${updateTime}`]);
        allRows.push([]);
        allRows.push(template.columns.map((col) => col.header));
        allRows.push(...rows);

        await this.sheets.spreadsheets.values.clear({
            spreadsheetId,
            range: `${template.sheetName}!A1:Z`,
        });

        await this.sheets.spreadsheets.values.update({
            spreadsheetId,
            range: `${template.sheetName}!A1`,
            valueInputOption: "RAW",
            requestBody: { values: allRows },
        });

        const spreadsheet = await this.sheets.spreadsheets.get({
            spreadsheetId,
            fields: "sheets.properties",
        });

        const sheetId = spreadsheet.data.sheets?.[0]?.properties?.sheetId;
        if (sheetId) {
            await this.sheets.spreadsheets.batchUpdate({
                spreadsheetId,
                requestBody: {
                    requests: [
                        {
                            autoResizeDimensions: {
                                dimensions: {
                                    sheetId,
                                    dimension: "COLUMNS",
                                    startIndex: 0,
                                    endIndex: template.columns.length,
                                },
                            },
                        },
                    ],
                },
            });
        }
    }

    private formatRows(warehouses: TariffBox[], template: SheetDefinition): any[][] {
        const sorted = [...warehouses].sort((a, b) => {
            const field = template.sortBy;
            const aVal = parseFloat((a[field] as string)?.replace(",", ".") || "0");
            const bVal = parseFloat((b[field] as string)?.replace(",", ".") || "0");
            return aVal - bVal;
        });

        return sorted.map((item) => template.columns.map((col) => item[col.field] || ""));
    }
}
