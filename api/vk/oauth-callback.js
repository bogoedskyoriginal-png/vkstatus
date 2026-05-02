function getOrigin(req) {
  const proto = (req.headers["x-forwarded-proto"] || "https").toString();
  const host = (req.headers["x-forwarded-host"] || req.headers.host || "").toString();
  if (!host) return null;
  return `${proto}://${host}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export default async function handler(req, res) {
  const clientId = process.env.VK_CLIENT_ID;
  const clientSecret = process.env.VK_CLIENT_SECRET;
  const apiVersion = process.env.VK_API_VERSION || "5.199";

  if (!clientId) return res.status(500).send("VK_CLIENT_ID is not configured");
  if (!clientSecret) return res.status(500).send("VK_CLIENT_SECRET is not configured");

  const code = req.query?.code ? String(req.query.code) : "";
  if (!code) return res.status(400).send("Missing OAuth code");

  const origin = getOrigin(req);
  if (!origin) return res.status(500).send("Cannot determine request origin");

  const redirectUri = `${origin}/api/vk/oauth-callback`;

  try {
    const tokenUrl = new URL("https://oauth.vk.com/access_token");
    tokenUrl.searchParams.set("client_id", clientId);
    tokenUrl.searchParams.set("client_secret", clientSecret);
    tokenUrl.searchParams.set("redirect_uri", redirectUri);
    tokenUrl.searchParams.set("code", code);
    tokenUrl.searchParams.set("v", apiVersion);

    const vkResponse = await fetch(tokenUrl.toString(), { method: "GET" });
    const vkJson = await vkResponse.json().catch(() => null);

    if (!vkResponse.ok || !vkJson || vkJson.error || !vkJson.access_token) {
      if (process.env.NODE_ENV !== "production") {
        console.error("VK token exchange failed", {
          httpStatus: vkResponse.status,
          hasError: Boolean(vkJson?.error)
        });
      }
      res.setHeader("cache-control", "no-store");
      return res.status(500).send("VK token exchange failed");
    }

    const token = String(vkJson.access_token);
    const userId = vkJson.user_id != null ? String(vkJson.user_id) : "";

    res.setHeader("content-type", "text/html; charset=utf-8");
    res.setHeader("cache-control", "no-store");
    return res.status(200).send(`<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>VK Token</title>
    <style>
      body{font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;margin:0;padding:24px;line-height:1.35}
      .box{max-width:760px;margin:0 auto}
      pre{white-space:pre-wrap;word-break:break-all;background:#f6f7f9;border:1px solid #e3e6eb;border-radius:12px;padding:14px}
      .muted{color:#667085;font-size:14px}
      button{height:42px;border:0;border-radius:10px;background:#1a73e8;color:#fff;font-weight:650;padding:0 14px;cursor:pointer}
    </style>
  </head>
  <body>
    <div class="box">
      <h1>Токен получен</h1>
      <p class="muted">Скопируй токен ниже и добавь его в Vercel как переменную <code>VK_ACCESS_TOKEN</code>, затем сделай Redeploy.</p>
      <p class="muted">User ID: ${escapeHtml(userId || "—")}</p>
      <pre id="t">${escapeHtml(token)}</pre>
      <p><button id="copy">Скопировать</button></p>
      <p class="muted">Не отправляй токен зрителям и не коммить его в репозиторий.</p>
    </div>
    <script>
      document.getElementById('copy').addEventListener('click', async () => {
        const text = document.getElementById('t').innerText;
        try { await navigator.clipboard.writeText(text); } catch {}
      });
    </script>
  </body>
</html>`);
  } catch (error) {
    if (process.env.NODE_ENV !== "production") console.error("OAuth callback error", String(error));
    res.setHeader("cache-control", "no-store");
    return res.status(500).send("OAuth callback error");
  }
}

