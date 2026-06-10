import fs from "fs";
import path from "path";
import { pool } from "../config/db";

const resolveSchemaPath = (): string => {
  const candidates = [
    path.join(__dirname, "schema.sql"),
    path.join(process.cwd(), "src/db/schema.sql"),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  throw new Error("schema.sql not found");
};

export const runMigrations = async (): Promise<void> => {
  const schema = fs.readFileSync(resolveSchemaPath(), "utf-8");

  await pool.query(schema);
  console.log("Database schema applied");
};
