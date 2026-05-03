function isAuthorized(req) {
  const required = process.env.ADMIN_KEY;
  if (!required) return true; // optional protection
  const got = (req.headers["x-admin-key"] || "").toString();
  return got && got === required;
}

export default function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, message: "Method not allowed" });
  }

  if (!isAuthorized(req)) {
    return res.status(401).json({ ok: false, message: "Unauthorized" });
  }

  const hasAccessToken = Boolean(process.env.VK_ACCESS_TOKEN);
  const hasClientId = Boolean(process.env.VK_CLIENT_ID);
  const hasClientSecret = Boolean(process.env.VK_CLIENT_SECRET);

  res.setHeader("cache-control", "no-store");
  return res.status(200).json({
    ok: true,
    hasAccessToken,
    hasClientId,
    hasClientSecret
  });
}

