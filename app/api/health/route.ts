// app/api/health/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";

export const dynamic = "force-dynamic";

export async function GET() {
  const start = Date.now();

  const checks = await Promise.allSettled([
    db.$queryRaw`SELECT 1`.then(() => "ok"),
  ]);

  const dbStatus   = checks[0].status === "fulfilled" ? "ok" : "error";
  const latency    = Date.now() - start;
  const allHealthy = dbStatus === "ok";

  return NextResponse.json(
    {
      status:    allHealthy ? "healthy" : "degraded",
      timestamp: new Date().toISOString(),
      latency:   `${latency}ms`,
      checks: {
        database: dbStatus,
      },
      version: process.env.npm_package_version ?? "unknown",
    },
    { status: allHealthy ? 200 : 503 }
  );
}
