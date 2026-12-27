import { useState } from "react";
import { ArrowRight, ChevronRight, Clock3, Search, X } from "lucide-react";
import { img, search } from "../shared";
import { useKitchen } from "../context/KitchenContext";
import { fallbackImage, lookup, url } from "../utils/recipeTools";

export default function SearchBox({ value, onChange, all = false, compact = false }) {
  const [text, setText] = useState("");
  const [active, setActive] = useState(false);
  const { videos } = useKitchen();
  const q = value ?? text;
  const matches = q.trim() ? search(videos, q) : [];
  const update = onChange ?? setText;

  function submit(e) {
    e.preventDefault();
    if (matches.length === 1) {
      location.hash = url(matches[0]);
    } else if (value === undefined && q.trim()) {
      location.hash = lookup(q);
    } else if (value !== undefined) {
      document
        .querySelector(".library .recipe-grid, .library .empty-state")
        ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    setActive(false);
  }

  return (
    <form
      className={`search-shell${compact ? " is-compact" : ""}${active ? " is-focused" : ""}`}
      role="search"
      onSubmit={submit}
      onFocus={() => setActive(true)}
      onBlur={(e) =>
        !e.currentTarget.contains(e.relatedTarget) && setActive(false)
      }
      onKeyDown={(e) => e.key === "Escape" && setActive(false)}
    >
      <Search className="search-icon" size={19} aria-hidden="true" />
      <input
        aria-label={all ? "Search videos" : "Search recipes"}
        value={q}
        placeholder={
          all
            ? "Search videos or paste a YouTube link…"
            : "Search dish, ingredient, Hindi/Marathi name…"
        }
        onChange={(e) => {
          update(e.target.value);
          setActive(true);
        }}
      />
      {q && (
        <button
          type="button"
          className="search-clear"
          aria-label="Clear search"
          onClick={() => update("")}
        >
          <X size={16} />
        </button>
      )}
      <button className="search-go" type="submit" aria-label="Search">
        <ArrowRight size={18} />
      </button>

      {active && value === undefined && q.trim() && (
        <div className="search-suggest" role="listbox">
          {matches.slice(0, 5).map((v) => (
            <a href={url(v)} key={v.id} className="suggest-item">
              <img
                loading="lazy"
                alt=""
                src={img(v)}
                onError={fallbackImage}
              />
              <span className="suggest-copy">
                <strong>{v.name || v.title}</strong>
                <small>
                  {v.type}
                  {v.time ? (
                    <>
                      {" · "}
                      <Clock3 size={11} /> {v.time}m
                    </>
                  ) : null}
                </small>
              </span>
              <ChevronRight size={16} className="suggest-arrow" />
            </a>
          ))}
          {!matches.length && (
            <div className="suggest-empty">
              No exact matches for &ldquo;{q.trim()}&rdquo;
            </div>
          )}
          <a href={lookup(q)} className="suggest-all">
            <span>
              {matches.length
                ? `View all ${matches.length} results`
                : "Browse full library"}
            </span>
            <ArrowRight size={16} />
          </a>
        </div>
      )}
    </form>
  );
}
