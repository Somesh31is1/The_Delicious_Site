import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  Flame,
  Play,
  UtensilsCrossed,
} from "lucide-react";
import { format, img } from "../shared";
import { useKitchen } from "../context/KitchenContext";
import { prefersReducedMotion, useReveal } from "../hooks/useMotion";
import SearchBox from "../components/SearchBox";
import RecipeCard, { SaveButton, Thumb } from "../components/RecipeCard";
import { CulinaryMarquee } from "../components/MotionExtras";
import { durationLabel, formatTime, lookup, url } from "../utils/recipeTools";
import About from "./About";

const HERO_IDS = ["io7C2sqcHTY", "2o2JlFG4ngE", "frbLky7VNmU"];
const QUICK_TAGS = ["Bhaji", "Varan Batti", "Chakli", "Bharit", "Nashta"];
const CATEGORY_META = [
  { key: "Sabzi", note: "Everyday Maharashtrian & regional mains", query: "Sabzi" },
  { key: "Snacks", note: "Crispy Diwali & tea-time favourites", query: "Snacks" },
  { key: "Breakfast", note: "Quick morning nashta ideas", query: "Breakfast" },
  { key: "Sweets", note: "Homemade festive desserts", query: "Sweets" },
  { key: "Sides", note: "Chutneys, pickles & accompaniments", query: "Sides" },
];

function HeroStage({ features }) {
  const { play } = useKitchen();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const swipe = useRef(null);
  const v = features[index];

  useEffect(() => {
    if (paused || features.length < 2 || prefersReducedMotion()) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % features.length);
    }, 6200);
    return () => clearInterval(id);
  }, [paused, features.length]);

  const move = (delta) =>
    setIndex((i) => (i + delta + features.length) % features.length);

  if (!v) return null;

  return (
    <div
      className="hero-stage"
      aria-label="Featured dishes carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => (swipe.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (swipe.current == null) return;
        const delta = e.changedTouches[0].clientX - swipe.current;
        if (Math.abs(delta) > 55) move(delta < 0 ? 1 : -1);
        swipe.current = null;
      }}
    >
      <div className="stage-aura" aria-hidden="true" />
      <div className="stage-orbit" aria-hidden="true">
        <span />
      </div>

      {/* Parallax garnishes */}
      {[0, 1, 2, 3].map((n) => (
        <img
          key={n}
          className={`hero-garnish g-${n}`}
          src={`./images/garnish-${n}.webp`}
          alt=""
          aria-hidden="true"
        />
      ))}

      {/* Main Dish Platter */}
      <a href={url(v)} key={v.id} className="hero-platter">
        <img
          className={v.dish === 11 ? "platter-cutout" : "platter-photo"}
          src={v.dish === 11 ? "./images/thali.webp" : img(v)}
          alt={`${v.name} recipe`}
        />
      </a>

      {/* Floating glass info pills */}
      <div className="float-card float-top" key={`top-${v.id}`}>
        <span className="float-dot" aria-hidden="true" />
        <div>
          <small>{v.type}</small>
          <strong>{formatTime(v.time)}</strong>
        </div>
      </div>

      <button
        type="button"
        className="float-card float-play"
        key={`play-${v.id}`}
        aria-label={`Play ${v.name}`}
        onClick={() => play(v)}
      >
        <span className="play-orb" aria-hidden="true">
          <Play size={16} fill="currentColor" />
        </span>
        <div>
          <small>{v.views ? `${format(v.views)} views` : "Signature dish"}</small>
          <strong>{v.name}</strong>
        </div>
      </button>

      {/* Slide controls + animated progress indicators */}
      <div className="stage-controls">
        <button
          type="button"
          className="stage-arrow"
          aria-label="Previous dish"
          onClick={() => move(-1)}
        >
          <ChevronLeft size={18} />
        </button>
        <div className="stage-dots">
          {features.map((f, i) => {
            const active = i === index;
            return (
              <button
                key={f.id}
                type="button"
                aria-label={`Show ${f.name}`}
                aria-pressed={active}
                className={`stage-dot${active ? " is-active" : ""}${paused ? " is-paused" : ""}`}
                onClick={() => setIndex(i)}
              >
                <span key={`${index}-${paused}`} />
              </button>
            );
          })}
        </div>
        <button
          type="button"
          className="stage-arrow"
          aria-label="Next dish"
          onClick={() => move(1)}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

function BentoCard({ v, variant = "compact", index = 0 }) {
  const { play } = useKitchen();
  return (
    <article
      className={`bento-card bento-${variant}`}
      style={{ "--stagger": `${index * 90}ms` }}
    >
      <Thumb v={v} className="bento-img" />
      <div className="bento-scrim" aria-hidden="true" />
      <SaveButton v={v} />
      <div className="bento-content">
        <div className="bento-tags">
          <span className="bento-type">{v.type}</span>
          {v.views ? (
            <span className="bento-views">
              <Eye size={12} /> {format(v.views)}
            </span>
          ) : null}
          <span className="bento-views">{durationLabel(v.seconds)}</span>
        </div>
        <h3>
          <a href={url(v)}>{v.name || v.title}</a>
        </h3>
        {variant === "lead" && v.intro && (
          <p className="bento-intro">{v.intro}</p>
        )}
        <div className="bento-actions">
          <button
            type="button"
            className="bento-play-btn"
            onClick={() => play(v)}
            aria-label={`Play ${v.name || v.title}`}
          >
            <Play size={14} fill="currentColor" />
            <span>Watch</span>
          </button>
          <a href={url(v)} className="bento-link">
            <Clock3 size={14} /> {formatTime(v.time)}
            <ArrowRight size={15} />
          </a>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const { videos, stats } = useKitchen();
  const [heroRef, setHeroPos] = [useRef(null), (e) => {
    if (!heroRef.current || prefersReducedMotion()) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * 16;
    heroRef.current.style.setProperty("--px", `${x.toFixed(1)}px`);
    heroRef.current.style.setProperty("--py", `${y.toFixed(1)}px`);
  }];

  const [bentoRef, bentoVisible] = useReveal();
  const [catRef, catVisible] = useReveal();
  const [moreRef, moreVisible] = useReveal();

  const features = HERO_IDS.map((id) => videos.find((v) => v.id === id)).filter(Boolean);
  const topFour = videos.slice(0, 4);
  const morePicks = [8, 19, 240, 229]
    .map((pos) => videos.find((v) => v.position === pos))
    .filter(Boolean);

  const counts = videos.reduce((acc, v) => {
    acc[v.type] = (acc[v.type] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="home-page">
      {/* Editorial Hero */}
      <section className="hero-section" ref={heroRef} onPointerMove={setHeroPos}>
        <div className="wrap hero-layout">
          <div className="hero-copy">
            <span className="hero-kicker">
              <UtensilsCrossed size={14} aria-hidden="true" />
              Marathi &amp; Hindi Home Kitchen
            </span>
            <h1 className="hero-title">
              <span className="mask-line">
                <span>Homestyle</span>
              </span>
              <span className="mask-line delay-1">
                <span>
                  flavours, <em>crafted</em>
                </span>
              </span>
              <span className="mask-line delay-2">
                <span>for today.</span>
              </span>
            </h1>
            <p className="hero-lead">
              {videos.length} long-form cooking lessons — from comforting
              Maharashtrian bhajis to crisp festive snacks — written cleanly so
              you can cook right alongside every video.
            </p>
            <SearchBox />
            <div className="quick-tags">
              <span className="eyebrow">Trending</span>
              {QUICK_TAGS.map((tag) => (
                <a key={tag} href={lookup(tag)} className="tag-chip">
                  {tag}
                </a>
              ))}
            </div>
            <div className="hero-trust">
              <div>
                <strong>{format(stats.subscribers)}</strong>
                <span>Subscribers</span>
              </div>
              <span className="trust-sep" aria-hidden="true" />
              <div>
                <strong>{videos.length}</strong>
                <span>Full Recipes</span>
              </div>
              <span className="trust-sep" aria-hidden="true" />
              <div>
                <strong>100%</strong>
                <span>Long-form Lessons</span>
              </div>
            </div>
          </div>
          <HeroStage features={features} />
        </div>
      </section>

      {/* Culinary Marquee */}
      <CulinaryMarquee />

      {/* Asymmetric Bento Grid: Most Watched */}
      <section
        ref={bentoRef}
        className={`wrap home-section reveal-block${bentoVisible ? " is-visible" : ""}`}
      >
        <div className="section-head">
          <div>
            <span className="eyebrow accent-eyebrow">
              <Flame size={14} aria-hidden="true" /> Most Watched
            </span>
            <h2>Crowd-favourite <em>dishes</em></h2>
          </div>
          <a href="#/videos" className="section-link">
            All videos <ArrowRight size={17} />
          </a>
        </div>
        <div className="bento-grid">
          {topFour.map((v, i) => (
            <BentoCard
              key={v.id}
              v={v}
              index={i}
              variant={i === 0 ? "lead" : i === 1 ? "wide" : "compact"}
            />
          ))}
        </div>
      </section>

      {/* Editorial Category Strip */}
      <section
        ref={catRef}
        className={`wrap home-section reveal-block${catVisible ? " is-visible" : ""}`}
      >
        <div className="section-head">
          <div>
            <span className="eyebrow">Browse by Course</span>
            <h2>What’s on the <em>menu?</em></h2>
          </div>
          <a href="#/recipes" className="section-link">
            Explore all <ArrowRight size={17} />
          </a>
        </div>
        <div className="category-strip">
          {CATEGORY_META.map((cat, idx) => (
            <a
              key={cat.key}
              href={`#/recipes?type=${encodeURIComponent(cat.query)}`}
              className="category-tile"
              style={{ "--stagger": `${idx * 65}ms` }}
            >
              <span className="cat-index">0{idx + 1}</span>
              <h3>{cat.key}</h3>
              <p>{cat.note}</p>
              <div className="cat-foot">
                <span>{counts[cat.key] || 0} recipes</span>
                <ArrowRight size={16} />
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* More to Cook Grid */}
      <section
        ref={moreRef}
        className={`wrap home-section reveal-block${moreVisible ? " is-visible" : ""}`}
      >
        <div className="section-head">
          <div>
            <span className="eyebrow">Editor’s Pick</span>
            <h2>More from the <em>kitchen</em></h2>
          </div>
          <a href="#/recipes" className="section-link">
            Full recipe index <ArrowRight size={17} />
          </a>
        </div>
        <div className="recipe-grid">
          {morePicks.map((v, i) => (
            <RecipeCard key={v.id} v={v} index={i} />
          ))}
        </div>
      </section>

      {/* Compact Story Band */}
      <About compact />
    </div>
  );
}
