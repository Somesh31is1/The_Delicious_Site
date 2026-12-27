import { useState } from "react";
import { ArrowRight, Clock3, Eye, Heart, Play, Users } from "lucide-react";
import { format, img } from "../shared";
import { useKitchen } from "../context/KitchenContext";
import { useTilt } from "../hooks/useMotion";
import { durationLabel, fallbackImage, formatTime, url } from "../utils/recipeTools";

export function SaveButton({ v, large = false }) {
  const { saved, toggle, saving } = useKitchen();
  const [burst, setBurst] = useState(false);
  const active = saved.includes(v.id);

  function handleClick(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!active) {
      setBurst(true);
      setTimeout(() => setBurst(false), 620);
    }
    toggle(v.id);
  }

  return (
    <button
      type="button"
      className={`${large ? "btn btn-outline save-large" : "card-save"}${active ? " is-saved" : ""}${burst ? " is-bursting" : ""}`}
      aria-label={(active ? "Unsave " : "Save ") + (v.name || v.title)}
      aria-pressed={active}
      disabled={saving}
      onClick={handleClick}
    >
      <Heart size={large ? 18 : 17} fill={active ? "currentColor" : "none"} />
      {large && <span>{active ? "Saved in box" : "Save recipe"}</span>}
    </button>
  );
}

export function Thumb({ v, className = "", eager = false }) {
  return (
    <img
      loading={eager ? "eager" : "lazy"}
      className={className}
      alt={v.name ? `${v.name} dish photo` : v.title}
      src={img(v)}
      onError={fallbackImage}
    />
  );
}

export default function RecipeCard({ v, film = false, index = 0 }) {
  const { play } = useKitchen();
  const tilt = useTilt(4.5);

  return (
    <article
      className="recipe-card"
      style={{ "--stagger": `${Math.min(index, 11) * 45}ms` }}
      {...tilt}
    >
      <div className="card-media">
        {film ? (
          <button
            type="button"
            className="card-media-trigger"
            aria-label={`Play ${v.name || v.title}`}
            onClick={() => play(v)}
          >
            <Thumb v={v} />
            <span className="card-play" aria-hidden="true">
              <Play size={16} fill="currentColor" />
            </span>
          </button>
        ) : (
          <a href={url(v)} className="card-media-trigger" tabIndex={-1} aria-hidden="true">
            <Thumb v={v} />
          </a>
        )}
        <span className="card-sheen" aria-hidden="true" />
        <span className="card-scrim" aria-hidden="true" />
        {v.type && <span className="card-chip">{v.type}</span>}
        {v.name && <SaveButton v={v} />}
        {film && (
          <span className="card-duration">
            {v.views ? (
              <>
                <Eye size={12} /> {format(v.views)} ·{" "}
              </>
            ) : null}
            {durationLabel(v.seconds)}
          </span>
        )}
      </div>

      <div className="card-body">
        <h3>
          <a href={url(v)}>{v.name || v.title}</a>
        </h3>
        <div className="card-meta">
          <span className="meta-pill">
            <Clock3 size={14} />
            {formatTime(v.time)}
          </span>
          {v.serves ? (
            <span className="meta-pill">
              <Users size={14} />
              {v.serves}
            </span>
          ) : null}
          <a href={url(v)} className="card-cta">
            {v.name ? "Cook" : "Watch"}
            <ArrowRight size={14} />
          </a>
        </div>
      </div>
    </article>
  );
}
