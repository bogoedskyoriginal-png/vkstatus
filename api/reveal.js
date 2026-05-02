function normalizeQuery(input) {
  return String(input ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildStatusText(query) {
  const template = process.env.VK_STATUS_TEMPLATE;
  if (template && String(template).includes("{{query}}")) {
    return String(template).replaceAll("{{query}}", query);
  }
  return `Я так и думал: ${query}`;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, message: "Method not allowed" });
  }

  const accessToken = process.env.VK_ACCESS_TOKEN;
  if (!accessToken) {
    return res.status(500).json({ ok: false, message: "VK access token is not configured" });
  }

  const rawQuery = req.body?.query;
  const query = normalizeQuery(rawQuery);

  if (!query) return res.status(400).json({ ok: false, message: "Query is required" });

  const limitedQuery = query.slice(0, 80);
  const statusText = buildStatusText(limitedQuery);
  const apiVersion = process.env.VK_API_VERSION || "5.199";

  try {
    const body = new URLSearchParams({
      text: statusText,
      access_token: accessToken,
      v: apiVersion
    });

    const vkResponse = await fetch("https://api.vk.com/method/status.set", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body
    });

    const vkJson = await vkResponse.json().catch(() => null);

    if (!vkResponse.ok || !vkJson || vkJson.error) {
      if (process.env.NODE_ENV !== "production") {
        console.error("VK API error", {
          httpStatus: vkResponse.status,
          hasError: Boolean(vkJson?.error),
          query: limitedQuery
        });
      }
      return res.status(500).json({ ok: false, message: "VK API error" });
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.error("VK request failed", { query: limitedQuery, error: String(error) });
    }
    return res.status(500).json({ ok: false, message: "VK API error" });
  }
}

