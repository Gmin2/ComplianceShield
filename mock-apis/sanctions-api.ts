import express from "express";

const app = express();
const PORT = 3001;

/** Hardcoded sanctioned addresses for demo purposes */
const SANCTIONED_ADDRESSES = new Set([
  "0xdead000000000000000000000000000000000001",
  "0xdead000000000000000000000000000000000002",
]);

/**
 * GET /api/sanctions/check?address=0x...
 * Checks if an address is on the sanctions list.
 * Requires X-Api-Key header for authentication.
 */
app.get("/api/sanctions/check", (req, res) => {
  // validate API key
  const apiKey = req.headers["x-api-key"];
  if (!apiKey) {
    return res.status(401).json({ error: "Missing API key" });
  }

  // validate address param
  const address = (req.query.address as string || "").toLowerCase();
  if (!address) {
    return res.status(400).json({ error: "Missing address parameter" });
  }

  // check sanctions list
  const sanctioned = SANCTIONED_ADDRESSES.has(address);
  const lists = sanctioned ? ["OFAC-SDN", "EU-Sanctions"] : [];
  const timestamp = Math.floor(Date.now() / 1000);

  console.log(`[sanctions-api] ${address} sanctioned=${sanctioned}`);

  // OCP-aligned attestation response
  res.json({
    address,
    sanctioned,
    lists,
    timestamp,
    ocp: {
      type: "OCP_SANCTIONS_CHECK",
      subject: address,
      result: sanctioned ? "DENIED" : "APPROVED",
      confidence: 1.0,
      source: "ComplianceShield/MockSanctionsOracle",
      policyRef: "OFAC-SDN/EU-Sanctions",
      attestedAt: timestamp,
    },
  });
});

/** Start the server */
app.listen(PORT, () => {
  console.log(`Sanctions API running on http://localhost:${PORT}`);
  console.log(`Test: curl "http://localhost:${PORT}/api/sanctions/check?address=0x1234" -H "X-Api-Key: test"`);
});
