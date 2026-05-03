import { useMemo, useState } from "react";

function origin() {
  return typeof window !== "undefined" ? window.location.origin : "";
}

function Mask({ ok }) {
  return <span className={ok ? "pill ok" : "pill bad"}>{ok ? "OK" : "НЕТ"}</span>;
}

export default function AdminPage() {
  const [adminKey, setAdminKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const oauthStartUrl = useMemo(() => `${origin()}/api/vk/oauth-start`, []);

  async function check() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/status", {
        headers: adminKey ? { "x-admin-key": adminKey } : {}
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
      setStatus(data);
    } catch (e) {
      console.error("Admin status error:", e);
      setStatus({ ok: false, message: "Не удалось получить статус (см. console)" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <main className="card" role="main">
        <h1 className="title">Админка</h1>

        <p className="muted">
          Секреты (токены/ключи) нельзя хранить во фронтенде. Эта страница помогает проверить, что env vars
          настроены на сервере, и получить токен через OAuth.
        </p>

        <div className="panel">
          <div className="row">
            <label className="label" htmlFor="adminkey">
              ADMIN_KEY (если включён)
            </label>
            <input
              id="adminkey"
              className="input"
              type="password"
              placeholder="Введите admin key"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              autoComplete="off"
            />
          </div>
          <button className="button" onClick={check} disabled={loading}>
            {loading ? "Проверяем…" : "Проверить настройки"}
          </button>
        </div>

        {status && (
          <div className="panel">
            <div className="kv">
              <div>VK_ACCESS_TOKEN</div>
              <div>
                <Mask ok={Boolean(status.hasAccessToken)} />
              </div>
              <div>VK_CLIENT_ID</div>
              <div>
                <Mask ok={Boolean(status.hasClientId)} />
              </div>
              <div>VK_CLIENT_SECRET</div>
              <div>
                <Mask ok={Boolean(status.hasClientSecret)} />
              </div>
            </div>
            {!status.ok && status.message ? <p className="muted">{status.message}</p> : null}
          </div>
        )}

        <div className="panel">
          <h2 className="subtitle">Получить токен (Web app / code flow)</h2>
          <ol className="muted">
            <li>На Vercel добавь env vars: VK_CLIENT_ID и VK_CLIENT_SECRET, затем Redeploy.</li>
            <li>Нажми кнопку ниже и пройди авторизацию ВК.</li>
            <li>Страница покажет токен — добавь его в Vercel как VK_ACCESS_TOKEN и снова Redeploy.</li>
          </ol>
          <a className="linkButton" href={oauthStartUrl}>
            Открыть OAuth
          </a>
        </div>
      </main>
    </div>
  );
}

