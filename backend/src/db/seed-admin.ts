import dotenv from "dotenv";
import { pool } from "../config/db";
import { ADMIN_CREDENTIALS } from "../utils/admin";
import { hashPassword } from "../utils/password";

dotenv.config();

const seedAdmin = async (): Promise<void> => {
  const passwordHash = await hashPassword(ADMIN_CREDENTIALS.password);

  const result = await pool.query(
    `INSERT INTO users (email, password_hash, role)
     VALUES ($1, $2, 'admin')
     ON CONFLICT (email) DO UPDATE
       SET password_hash = EXCLUDED.password_hash,
           role = 'admin',
           updated_at = NOW()
     RETURNING id, email, role`,
    [ADMIN_CREDENTIALS.email.toLowerCase(), passwordHash],
  );

  const admin = result.rows[0];

  console.log("Admin user ready:");
  console.log(`  Email:    ${admin.email}`);
  console.log(`  Password: ${ADMIN_CREDENTIALS.password}`);
  console.log(`  Role:     ${admin.role}`);
  console.log(`  ID:       ${admin.id}`);
};

seedAdmin()
  .catch((error) => {
    console.error("Failed to seed admin user:", error);
    process.exit(1);
  })
  .finally(async () => {
    await pool.end();
  });
