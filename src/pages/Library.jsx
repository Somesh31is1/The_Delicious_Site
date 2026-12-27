import { useMemo, useState } from "react";
import { ArrowRight, ChefHat, Heart, SlidersHorizontal } from "lucide-react";
import { search } from "../shared";
import { useKitchen } from "../context/KitchenContext";
import SearchBox from "../components/SearchBox";
import RecipeCard from "../components/RecipeCard";
import Account from "../Account";

export default function Library({ page, initial = "", initialType = "" }) {
  const { videos, saved, user, setUser, saving } = useKitchen();
  const film = page === "videos";
  const favourites = page === "saved";

  const [q, setQ] = useState(initial);
  const [filter, setFilter] = useState(initialType || "All");
  const [order, setOrder] = useState("Featured");

  const base = useMemo(
    () => (favourites ? videos.filter((v) => saved.includes(v.id)) : videos),
    [favourites, videos, saved],
  );

  const categories = useMemo(
    () => ["All", ...new Set(base.map((v) => v.type).filter(Boolean))],
    [base],
  );

  const list = useMemo(() => {
    const filtered = search(base, q).filter(
      (v) => filter === "All" || v.type === filter,
    );
    const sorters = {
      Quickest: (a, b) => a.time - b.time,
      Newest: (a, b) => a.position - b.position,
    };
    if (sorters[order]) filtered.sort(sorters[order]);
    return filtered;
  }, [base, q, filter, order]);

  const title = film
    ? "Cooking Videos"
    : favourites
      ? "Saved Recipe Box"
      : "All Recipes";
  const subtitle = film
    ? "Every long-form Hindi & Marathi video lesson, searchable by dish or YouTube URL."
    : favourites
      ? user.name
        ? `Synced across devices for ${user.name}.`
        : "Your saved favourites on this device — sign in to sync everywhere."
      : "Curated adaptations inspired by every upload, with scalable ingredients and timers.";

  return (
    <section className="wrap library">
      <div className="library-hero">
        <span className="eyebrow">
          {film ? "Video Archive" : favourites ? "Personal Box" : "Kitchen Index"}
        </span>
        <h1>{title}</h1>
        <p>{subtitle}</p>
        <div className="library-counter">
          <strong>{list.length}</strong>{" "}
          <span>
            {list.length === 1 ? (film ? "video" : "recipe") : film ? "videos" : "recipes"}
            {filter !== "All" ? ` in ${filter}` : ""}
          </span>
        </div>
      </div>

      {favourites && (
        <Account name={user.name} onChange={setUser} disabled={saving} />
      )}

      {favourites && !base.length ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Heart size={28} />
          </div>
          <h3>Your recipe box is empty</h3>
          <p>
            {user.name
              ? "Tap the heart on any dish to save it to your account."
              : "Tap the heart on any dish to keep it saved on this device."}
          </p>
          <a className="btn btn-primary" href="#/recipes">
            Explore recipes <ArrowRight size={16} />
          </a>
        </div>
      ) : (
        <>
          <div className="library-toolbar">
            <SearchBox
              compact
              value={q}
              onChange={(s) => {
                setQ(s);
                setFilter("All");
              }}
              all={film}
            />
            <label className="sort-control">
              <SlidersHorizontal size={15} aria-hidden="true" />
              <select
                aria-label="Sort results"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
              >
                {(film
                  ? ["Featured", "Newest"]
                  : ["Featured", "Quickest", "Newest"]
                ).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="filter-pills" role="group" aria-label="Filter by category">
            {categories.map((cat) => {
              const count =
                cat === "All"
                  ? base.length
                  : base.filter((v) => v.type === cat).length;
              return (
                <button
                  type="button"
                  key={cat}
                  aria-pressed={filter === cat}
                  className="filter-pill"
                  onClick={() => setFilter(cat)}
                >
                  <span>{cat}</span>
                  <small>{count}</small>
                </button>
              );
            })}
          </div>

          {list.length ? (
            <div className="recipe-grid" key={`${page}-${filter}-${order}`}>
              {list.map((v, i) => (
                <RecipeCard key={v.id} v={v} film={film} index={i} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <ChefHat size={28} />
              </div>
              <h3>No matching {film ? "videos" : "recipes"} found</h3>
              <p>Try a broader keyword, a Marathi/Hindi name, or clear filters.</p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setQ("");
                  setFilter("All");
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
