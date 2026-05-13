import type { Page } from "../App";

interface HeaderProps {
  page: Page;
  onNavigate: (p: Page) => void;
}

export default function Header({ page, onNavigate }: HeaderProps) {
  return (
    <header className="header">
      <div className="header-logo">
        <span className="header-logo-icon">₿</span>
        <span className="header-logo-name">SatSwap</span>
        <span className="header-logo-badge">demo</span>
      </div>

      <nav className="header-nav">
        <button
          className={`nav-btn${page === "exchange" ? " active" : ""}`}
          onClick={() => onNavigate("exchange")}
        >
          Exchange
        </button>
        <button
          className={`nav-btn${page === "decoder" ? " active" : ""}`}
          onClick={() => onNavigate("decoder")}
        >
          Invoice Decoder
        </button>
      </nav>
    </header>
  );
}
