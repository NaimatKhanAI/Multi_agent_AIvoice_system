import mysql from "mysql2/promise";
import type { MemoryRecord, OutageReport, Role } from "../types";
import { config } from "./config";

let pool: mysql.Pool | null = null;
let schemaReady: Promise<void> | null = null;

export async function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: config.mysqlHost,
      port: config.mysqlPort,
      user: config.mysqlUser,
      password: config.mysqlPassword,
      database: config.mysqlDatabase,
      waitForConnections: true,
      connectionLimit: 8,
      connectTimeout: 1500,
      namedPlaceholders: true
    });
  }

  await ensureSchema();
  return pool;
}

export async function ensureDatabase() {
  const connection = await mysql.createConnection({
    host: config.mysqlHost,
    port: config.mysqlPort,
    user: config.mysqlUser,
    password: config.mysqlPassword,
    connectTimeout: 1500
  });
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${config.mysqlDatabase}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await connection.end();
}

export async function ensureSchema() {
  if (!schemaReady) {
    schemaReady = (async () => {
      await ensureDatabase();
      const directPool =
        pool ??
        mysql.createPool({
          host: config.mysqlHost,
          port: config.mysqlPort,
          user: config.mysqlUser,
          password: config.mysqlPassword,
          database: config.mysqlDatabase,
          waitForConnections: true,
          connectionLimit: 8,
          connectTimeout: 1500,
          namedPlaceholders: true
        });

      await directPool.query(`
        CREATE TABLE IF NOT EXISTS memories (
          id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
          user_id VARCHAR(191) NOT NULL,
          role ENUM('user','assistant','system') NOT NULL,
          content TEXT NOT NULL,
          topic VARCHAR(191) NULL,
          created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_memories_user_created (user_id, created_at),
          FULLTEXT INDEX ft_memories_content (content)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await directPool.query(`
        CREATE TABLE IF NOT EXISTS outages (
          id VARCHAR(191) NOT NULL PRIMARY KEY,
          district VARCHAR(191) NOT NULL,
          feeder VARCHAR(191) NOT NULL,
          affected_customers INT NOT NULL,
          started_at DATETIME NOT NULL,
          estimated_restore_minutes INT NOT NULL,
          severity ENUM('low','medium','high','critical') NOT NULL,
          cause TEXT NOT NULL,
          status ENUM('simulated','reported','investigating','restoring','resolved') NOT NULL,
          notes TEXT NOT NULL,
          lat DOUBLE NOT NULL,
          lng DOUBLE NOT NULL,
          INDEX idx_outages_started (started_at),
          INDEX idx_outages_severity (severity)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      if (!pool) {
        await directPool.end();
      }
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }

  return schemaReady;
}

export async function insertMemory(record: MemoryRecord) {
  const db = await getPool();
  const [result] = await db.execute<mysql.ResultSetHeader>(
    `INSERT INTO memories (user_id, role, content, topic, created_at)
     VALUES (:userId, :role, :content, :topic, :createdAt)`,
    {
      userId: record.userId,
      role: record.role,
      content: record.content,
      topic: record.topic ?? null,
      createdAt: toMySqlDate(record.createdAt)
    }
  );
  return String(result.insertId);
}

export async function searchMemories(userId: string, query: string, limit = 5) {
  const db = await getPool();
  const terms = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((term) => term.length > 2)
    .slice(0, 6);
  const termClause =
    terms.length > 0
      ? `AND (${terms
          .map((_, index) => `LOWER(content) LIKE :term${index}`)
          .join(" OR ")})`
      : "";

  const [rows] = await db.execute<mysql.RowDataPacket[]>(
    `SELECT role, content, topic, created_at
     FROM memories
     WHERE user_id = :userId
       ${termClause}
     ORDER BY created_at DESC
     LIMIT ${Math.max(1, Math.min(limit, 20))}`,
    {
      userId,
      ...Object.fromEntries(terms.map((term, index) => [`term${index}`, `%${term}%`]))
    }
  );

  return rows.map((row) => ({
    role: row.role as Role,
    content: String(row.content),
    topic: row.topic ? String(row.topic) : undefined,
    createdAt: new Date(row.created_at)
  }));
}

export async function listOutageReports(limit = 12) {
  const db = await getPool();
  const [rows] = await db.execute<mysql.RowDataPacket[]>(
    `SELECT * FROM outages ORDER BY started_at DESC LIMIT ${Math.max(1, Math.min(limit, 50))}`
  );
  return rows.map(rowToOutage);
}

export async function insertOutageReports(reports: OutageReport[]) {
  if (reports.length === 0) {
    return;
  }

  const db = await getPool();
  await db.query(
    `INSERT INTO outages
      (id, district, feeder, affected_customers, started_at, estimated_restore_minutes, severity, cause, status, notes, lat, lng)
     VALUES ?
     ON DUPLICATE KEY UPDATE
      district = VALUES(district),
      feeder = VALUES(feeder),
      affected_customers = VALUES(affected_customers),
      started_at = VALUES(started_at),
      estimated_restore_minutes = VALUES(estimated_restore_minutes),
      severity = VALUES(severity),
      cause = VALUES(cause),
      status = VALUES(status),
      notes = VALUES(notes),
      lat = VALUES(lat),
      lng = VALUES(lng)`,
    [
      reports.map((report) => [
        report.id,
        report.district,
        report.feeder,
        report.affectedCustomers,
        toMySqlDate(new Date(report.startedAt)),
        report.estimatedRestoreMinutes,
        report.severity,
        report.cause,
        report.status,
        report.notes,
        report.coordinates.lat,
        report.coordinates.lng
      ])
    ]
  );
}

export async function clearDemoData(userId = "hackathon-demo-user") {
  const db = await getPool();
  await db.execute("DELETE FROM outages");
  await db.execute("DELETE FROM memories WHERE user_id = :userId", { userId });
}

export async function closeMySqlPool() {
  if (pool) {
    await pool.end();
    pool = null;
    schemaReady = null;
  }
}

export async function pingMySql() {
  const db = await getPool();
  await db.query("SELECT 1");
  return true;
}

function rowToOutage(row: mysql.RowDataPacket): OutageReport {
  return {
    id: String(row.id),
    district: String(row.district),
    feeder: String(row.feeder),
    affectedCustomers: Number(row.affected_customers),
    startedAt: new Date(row.started_at).toISOString(),
    estimatedRestoreMinutes: Number(row.estimated_restore_minutes),
    severity: row.severity,
    cause: String(row.cause),
    status: row.status,
    notes: String(row.notes),
    coordinates: {
      lat: Number(row.lat),
      lng: Number(row.lng)
    }
  };
}

function toMySqlDate(date: Date) {
  return date.toISOString().slice(0, 19).replace("T", " ");
}
