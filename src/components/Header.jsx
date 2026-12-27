import { useEffect, useState } from "react";
import { Heart, Menu, Moon, Sun, X } from "lucide-react";
import { channel } from "../shared";
import { useKitchen } from "../context/KitchenContext";
import { useScrollProgress } from "../hooks/useMotion";
import { BrandLogo, YouTubeIcon } from "./Icons";

const NAV_ITEMS = [
  { label: "Home", path: "" },
  { label: "Recipes", path: "recipes" },
  { label: "Videos", path: "videos" },
  { label: "About", path: "about" },
];

export default function Header({ page }) {
  const { saved, theme, toggleTheme } = useKitchen();
  const { progress, scrolled } = useScrollProgress();
  const [open, setOpen] = useState(false);

  // Close mobile nav whenever page changes (without remounting Header)
  useEffect(() => {
    setOpen(false);
  }, [page]);

  return (
    <header
      className={scrolled ? "site-header is-scrolled" : "site-header"}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <div
        className="scroll-ribbon"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden="true"
      />
      <div
        className="wrap bar"
        onClick={(e) => e.target.closest("a") && setOpen(false)}
      >
        <BrandLogo />
        <nav className={open ? "site-nav open" : "site-nav"} aria-label="Primary">
          {NAV_ITEMS.map(({ label, path }) => {
            const active =
              path === page ||
              (path === "recipes" && page === "recipe") ||
              (path === "videos" && page === "video");
            return (
              <a
                key={label}
                href={"#/" + path}
                aria-current={active ? "page" : undefined}
              >
                {label}
              </a>
            );
          })}
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="icon-btn theme-btn"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            onClick={toggleTheme}
          >
            <span className="theme-icon-wrap" key={theme}>
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </span>
          </button>
          <a
            href="#/saved"
            aria-label={`Saved recipes, ${saved.length}`}
            title="Saved recipes"
            className={`icon-btn saved-btn${saved.length ? " has-items" : ""}`}
          >
            <Heart size={18} fill={saved.length ? "currentColor" : "none"} />
            {saved.length > 0 && (
              <span className="badge-count" key={saved.length}>
                {saved.length}
              </span>
            )}
          </a>
          <a
            className="btn btn-primary subscribe-btn"
            href={channel + "?sub_confirmation=1"}
            target="_blank"
            rel="noreferrer"
          >
            <YouTubeIcon size={17} />
            <span>Subscribe</span>
          </a>
          <button
            type="button"
            className="icon-btn menu-btn"
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
