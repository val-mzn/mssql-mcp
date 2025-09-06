import sql from "mssql";
import dotenv from "dotenv";

dotenv.config();

// Database configuration from environment variables
const dbConfig: sql.config = {
  user: process.env.DB_USER || "",
  password: process.env.DB_PASSWORD || "",
  server: process.env.DB_SERVER || "",
  database: process.env.DB_DATABASE || "",
  options: {
    encrypt: true, // Use SSL/TLS
    trustServerCertificate: true, // For development environments
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

// Check for required environment variables
const requiredEnvVars = ["DB_USER", "DB_PASSWORD", "DB_SERVER", "DB_DATABASE"];
const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error(`❌ Missing required environment variables: ${missingEnvVars.join(", ")}`);
  console.error("Please create a .env file with the required database configuration.");
  console.error("See .env.example for reference.");
  process.exit(1);
}

// Global connection pool
let pool: sql.ConnectionPool | null = null;

// Function to initialize the connection
export async function initializeDatabase(): Promise<void> {
  try {
    console.error("🔌 Connecting to SQL Server database...");
    pool = new sql.ConnectionPool(dbConfig);
    await pool.connect();
    console.error("✅ Successfully connected to SQL Server database");
  } catch (error) {
    console.error("❌ Error connecting to the database:", error);
    console.error("Please check your database configuration and ensure the server is accessible.");
    process.exit(1);
  }
}

// Function to get the connection
export function getDbConnection(): sql.ConnectionPool {
  if (!pool) {
    throw new Error("Database connection is not initialized");
  }
  return pool;
}

// Function to close the connection
export async function closeDatabase(): Promise<void> {
  if (pool) {
    try {
      await pool.close();
      console.error("🔌 Database connection closed");
    } catch (error) {
      console.error("❌ Error closing database connection:", error);
    }
  }
}
