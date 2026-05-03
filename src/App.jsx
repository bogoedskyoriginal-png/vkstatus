import { useEffect, useMemo, useRef, useState } from "react";
import AdminPage from "./admin/AdminPage.jsx";

function buildYandexUrl(query) {
  return `https://yandex.ru/search/?text=${encodeURIComponent(query)}`;
}

function normalizeQuery(input) {
  return String(input ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function App() {
  const isAdmin = typeof window !== "undefined" && window.location.pathname === "/admin";
  if (isAdmin) return <AdminPage />;

  const [value, setValue] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const inputRef = useRef(null);

  const normalized = useMemo(() => normalizeQuery(value), [value]);

  useEffect(() => {
    inputRef.current?.focus?.();
  }, []);

  async function onSubmit(event) {
    event.preventDefault();
    if (isBusy) return;

    const query = normalized;
    if (!query) return;

    setIsBusy(true);

    const redirect = () => {
      window.location.href = buildYandexUrl(query);
    };

    const fallbackTimer = window.setTimeout(redirect, 1800);

    try {
      const controller = new AbortController();
      const requestTimer = window.setTimeout(() => controller.abort(), 1600);

      const response = await fetch("/api/reveal", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query }),
        signal: controller.signal
      });

      window.clearTimeout(requestTimer);

      if (!response.ok) {
        if (import.meta.env.DEV) console.error("Reveal failed:", response.status);
      } else {
        const data = await response.json().catch(() => null);
        if (!data?.ok && import.meta.env.DEV) console.error("Reveal response not ok:", data);
      }
    } catch (error) {
      if (import.meta.env.DEV) console.error("Reveal error:", error);
    } finally {
      window.clearTimeout(fallbackTimer);
      redirect();
    }
  }

  return (
    <div className="page">
      <main className="card" role="main">
        <h1 className="title">Поиск</h1>
        <form className="form" onSubmit={onSubmit}>
          <label className="label" htmlFor="q">
            Введите поисковый запрос
          </label>
          <input
            ref={inputRef}
            id="q"
            name="q"
            className="input"
            type="text"
            inputMode="search"
            autoComplete="off"
            autoCapitalize="sentences"
            autoCorrect="on"
            spellCheck={false}
            placeholder="Введите поисковый запрос"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            disabled={isBusy}
            maxLength={120}
            aria-label="Поисковый запрос"
          />
          <button className="button" type="submit" disabled={isBusy || !normalized}>
            {isBusy ? "Ищем…" : "Найти"}
          </button>
        </form>
      </main>
    </div>
  );
}
