import { useState, useEffect } from "react";
import Header from "./components/Header";
import ExchangePage from "./components/ExchangePage";
import DecoderPage from "./components/DecoderPage";
import "./styles.css";

export type Page = "exchange" | "decoder";

const getPageFromHash = (): Page => {
  const hash = window.location.hash.slice(1);
  return hash === "decoder" ? "decoder" : "exchange";
};

export default function App() {
  const [page, setPage] = useState<Page>(getPageFromHash);

  const handleNavigate = (p: Page) => {
    setPage(p);
    window.location.hash = p;
  };

  useEffect(() => {
    const onHashChange = () => setPage(getPageFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return (
    <div className="app">
      <Header page={page} onNavigate={handleNavigate} />

      {/* Both pages stay mounted to avoid re-fetching CoinGecko data on every page switch (rate limit) */}
      <div style={{ display: page === "exchange" ? "block" : "none" }}><ExchangePage /></div>
      <div style={{ display: page === "decoder" ? "block" : "none" }}><DecoderPage /></div>

      <footer className="footer">
        Demo project · React · Node.js · Recharts
      </footer>
    </div>
  );
}
