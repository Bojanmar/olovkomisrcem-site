import { randomUUID } from "node:crypto";

import { ensurePostgresSchema, hasPostgresStorage } from "@/lib/storage/db";
import { withDatabase } from "@/lib/storage/store";

function getBudapestDateKey(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Budapest",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export async function recordSiteVisit() {
  const dateKey = getBudapestDateKey();
  const now = new Date().toISOString();

  if (hasPostgresStorage()) {
    const database = await ensurePostgresSchema();

    if (database) {
      await database.sql`
        INSERT INTO site_visit_counts (id, date, count, updated_at)
        VALUES (${randomUUID()}, ${dateKey}, 1, ${now})
        ON CONFLICT (date)
        DO UPDATE SET
          count = site_visit_counts.count + 1,
          updated_at = ${now}
      `;

      return { ok: true, date: dateKey };
    }
  }

  return withDatabase((database) => {
    const existing = database.visitCounts.find((visit) => visit.date === dateKey);

    if (existing) {
      existing.count += 1;
      existing.updatedAt = now;
      return { ok: true, date: dateKey };
    }

    database.visitCounts.push({
      id: randomUUID(),
      date: dateKey,
      count: 1,
      updatedAt: now,
    });

    return { ok: true, date: dateKey };
  });
}

export async function listSiteVisitCounts() {
  if (hasPostgresStorage()) {
    const database = await ensurePostgresSchema();

    if (database) {
      const rows = await database.sql`
        SELECT *
        FROM site_visit_counts
        ORDER BY date DESC
      `;

      return rows.map((row) => database.mapSiteVisitDailyRow(row));
    }
  }

  return withDatabase((database) =>
    database.visitCounts
      .slice()
      .sort((firstVisit, secondVisit) => secondVisit.date.localeCompare(firstVisit.date)),
  );
}
