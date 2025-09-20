import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Small safeguard: wrap window.fetch to avoid noisy third-party runtime errors in development only
// Use import.meta.env.MODE to detect build mode (Vite)
if (typeof window !== 'undefined' && typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.MODE !== 'production' && window.fetch) {
  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    try {
      return await originalFetch(input as any, init as any);
    } catch (err) {
      // Suppress noisy remote fetch errors in development environment; rethrow a clean Error for callers
      const e = err instanceof Error ? err : new Error(String(err));
      if ((e as any).message && /Failed to fetch|NetworkError|network/i.test((e as any).message)) {
        console.warn('[suppress-fetch-error]', (e as any).message);
        return Promise.reject(new Error('Network request failed'));
      }
      throw e;
    }
  };
}

createRoot(document.getElementById("root")!).render(<App />);
