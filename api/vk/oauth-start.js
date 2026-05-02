function getOrigin(req) {
  const proto = (req.headers["x-forwarded-proto"] || "https").toString();
  const host = (req.headers["x-forwarded-host"] || req.headers.host || "").toString();
  if (!host) return null;
  return `${proto}://${host}`;
}

export default async function handler(req, res) {
  const clientId = process.env.VK_CLIENT_ID;
  if (!clientId) return res.status(500).send("VK_CLIENT_ID is not configured");

  const origin = getOrigin(req);
  if (!origin) return res.status(500).send("Cannot determine request origin");

  const redirectUri = `${origin}/api/vk/oauth-callback`;
  const apiVersion = process.env.VK_API_VERSION || "5.199";

  const authorizeUrl = new URL("https://oauth.vk.com/authorize");
  authorizeUrl.searchParams.set("client_id", clientId);
  authorizeUrl.searchParams.set("display", "page");
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);
  authorizeUrl.searchParams.set("response_type", "code");
  authorizeUrl.searchParams.set("scope", "status,offline");
  authorizeUrl.searchParams.set("v", apiVersion);

  res.setHeader("cache-control", "no-store");
  return res.redirect(302, authorizeUrl.toString());
}

