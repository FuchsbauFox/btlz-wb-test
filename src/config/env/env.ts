import dotenv from "dotenv";
import { z } from "zod";
import path from "path";
import fs from "fs";
dotenv.config();

const envSchema = z.object({
    NODE_ENV: z.union([z.undefined(), z.enum(["development", "production"])]),
    POSTGRES_HOST: z.union([z.undefined(), z.string()]),
    POSTGRES_PORT: z
        .string()
        .regex(/^[0-9]+$/)
        .transform((value) => parseInt(value)),
    POSTGRES_DB: z.string(),
    POSTGRES_USER: z.string(),
    POSTGRES_PASSWORD: z.string(),
    APP_PORT: z.union([
        z.undefined(),
        z
            .string()
            .regex(/^[0-9]+$/)
            .transform((value) => parseInt(value)),
    ]),

    WB_API_TOKEN: z.string().regex(/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/),
    GOOGLE_CREDENTIALS_PATH: z.string().optional(),
});

const env = envSchema.parse({
    POSTGRES_HOST: process.env.POSTGRES_HOST,
    POSTGRES_PORT: process.env.POSTGRES_PORT,
    POSTGRES_DB: process.env.POSTGRES_DB,
    POSTGRES_USER: process.env.POSTGRES_USER,
    POSTGRES_PASSWORD: process.env.POSTGRES_PASSWORD,
    NODE_ENV: process.env.NODE_ENV,
    APP_PORT: process.env.APP_PORT,

    WB_API_TOKEN: process.env.WB_API_TOKEN,
    GOOGLE_CREDENTIALS_PATH: process.env.GOOGLE_CREDENTIALS_PATH,
});

export function loadGoogleCredentials() {
    if (!env.GOOGLE_CREDENTIALS_PATH) {
        return null;
    }

    try {
        const fullPath = path.resolve(process.cwd(), env.GOOGLE_CREDENTIALS_PATH);
        const content = fs.readFileSync(fullPath, "utf-8");
        return JSON.parse(content);
    } catch (error) {
        console.error(`Failed to load Google credentials from ${env.GOOGLE_CREDENTIALS_PATH}: `, error);
        return null;
    }
}

export default env;
