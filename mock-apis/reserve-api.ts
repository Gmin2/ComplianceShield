import express from "express";

const app = express();
const PORT = 3002;

/**
 * GET /api/reserves/status
 * Returns reserve data for the protocol.
 * Use ?scenario=undercollateralized to simulate low reserves.
 * Requires X-Api-Key header for authentication.
 */
app.get("/api/reserves/status", (req, res) => {
  // validate API key
  const apiKey = req.headers["x-api-key"];
  if (!apiKey) {
    return res.status(401).json({ error: "Missing API key" });
  }

  const scenario = req.query.scenario as string;

  // default: healthy reserves ($1T in base units)
  let totalReserves = "1000000000000";
  if (scenario === "undercollateralized") {
    // 50% of liabilities — triggers pause
    totalReserves = "500000000000";
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const isHealthy = totalReserves === "1000000000000";

  console.log(`[reserve-api] reserves=${totalReserves} scenario=${scenario || "healthy"}`);

  res.json({
    totalReserves,
    currency: "USD",
    verified: true,
    ocp: {
      type: "OCP_RESERVE_HEALTH",
      result: isHealthy ? "APPROVED" : "FLAGGED",
      confidence: 1.0,
      source: "ComplianceShield/MockReserveOracle",
      healthRatioBps: isHealthy ? 10000 : 5000,
      attestedAt: timestamp,
    },
  });
});

/** Start the server */
app.listen(PORT, () => {
  console.log(`Reserve API running on http://localhost:${PORT}`);
  console.log(`Test: curl "http://localhost:${PORT}/api/reserves/status" -H "X-Api-Key: test"`);
  console.log(`Undercollateralized: curl "http://localhost:${PORT}/api/reserves/status?scenario=undercollateralized" -H "X-Api-Key: test"`);
});
