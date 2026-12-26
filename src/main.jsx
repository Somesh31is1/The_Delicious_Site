import React, {
  useEffect,
  useState,
  createContext,
  useContext,
  useRef,
} from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Heart,
  Play,
  Search,
  Menu,
  X,
  Clock3,
  Eye,
  Users,
  Printer,
  Share2,
  ExternalLink,
  Check,
  ChefHat,
} from "lucide-react";
import "@fontsource-variable/dm-sans";
import "@fontsource/caprasimo/latin-400.css";
import "@fontsource/caveat/latin-700.css";
import { channel, format, search, watch, img } from "./shared";
import { request } from "./client";
import "./style.css";
import Account from "./Account";

const Kitchen = createContext(null);
const url = (v) => "#/" + (v.name ? "recipe" : "video") + "/" + v.id;
const lookup = (q) => "#/recipes?q=" + encodeURIComponent(q.trim());
function YouTube() {
  return (
    <svg width="23" viewBox="0 0 24 17" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M4 .6Q12 -.2 20 .6Q23 .9 23.5 4Q24.2 8.5 23.5 13Q23 16 20 16.4Q12 17.3 4 16.4Q1 16 .5 13Q-.2 8.5 .5 4Q1 1 4 .6M10 5V12L16 8.5Z"
      />
    </svg>
  );
}
function Logo() {
  return (
    <a className="brand" href="#/" aria-label="The Delicious Site home">
      <svg viewBox="0 0 64 60" aria-hidden="true">
        <g fill="currentColor" transform="rotate(-9 32 30)">
          <path d="M7 30Q5 29 6 26Q8 22 21 19Q35 16 47 20Q55 22 56 26Q56 28 53 28ZM24 17C21 9 37 8 35 16Z" />
          <path d="M10 33Q33 31 54 31L54 35L60 34Q64 34 62 38L54 41Q52 55 45 56Q33 58 19 56Q13 55 11 42L3 40Q0 39 2 36L10 37Z" />
          <path
            fill="var(--cream)"
            d="M32 51C12 39 28 34 32 41C37 33 50 40 32 51"
          />
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            d="m45 12 3-6m2 9 7-4M14 16l-5-4"
          />
        </g>
      </svg>
      <span>
        The Delicious <em>Site</em>
      </span>
    </a>
  );
}
function Subscribe() {
  return (
    <a
      className="btn subscribe"
      href={channel + "?sub_confirmation=1"}
      target="_blank"
      rel="noreferrer"
    >
      <YouTube />
      Subscribe
    </a>
  );
}
function Header({ page }) {
  const { saved } = useContext(Kitchen);
  const [open, setOpen] = useState(false);
  return (
    <header onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <div
        className="wrap bar"
        onClick={(e) => e.target.closest("a") && setOpen(false)}
      >
        <Logo />
        <nav className={open ? "open" : ""}>
          {["Home", "Recipes", "Videos", "About"].map((s, i) => {
            const path = i ? s.toLowerCase() : "";
            return (
              <a
                key={s}
                href={"#/" + path}
                aria-current={
                  path === page || page + "s" === path ? "page" : undefined
                }
              >
                {s}
              </a>
            );
          })}
        </nav>
        <div className="actions">
          <a
            href="#/saved"
            aria-label={"Saved recipes, " + saved.length}
            title="Saved recipes"
            className="saved"
          >
            <Heart size={23} fill={saved.length ? "currentColor" : "none"} />
            {saved.length > 0 && <small>{saved.length}</small>}
          </a>
          <Subscribe />
          <button
            className="menu"
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
function SearchBox({ value, onChange, all = false }) {
  const [text, setText] = useState("");
  const [active, setActive] = useState(false);
  const q = value ?? text;
  const { videos } = useContext(Kitchen);
  const matches = q.trim() ? search(videos, q) : [];
  const update = onChange ?? setText;
  function submit(e) {
    e.preventDefault();
    if (matches.length === 1) location.hash = url(matches[0]);
    else if (value === undefined) location.hash = lookup(q);
    else
      document
        .querySelector(".library .grid, .library .empty")
        ?.scrollIntoView({ block: "nearest" });
    setActive(false);
  }
  return (
    <form
      className="search"
      role="search"
      onSubmit={submit}
      onFocus={() => setActive(true)}
      onBlur={(e) =>
        !e.currentTarget.contains(e.relatedTarget) && setActive(false)
      }
      onKeyDown={(e) => e.key === "Escape" && setActive(false)}
    >
      <Search size={23} />
      <input
        aria-label={all ? "Search videos" : "Search recipes"}
        value={q}
        placeholder={
          all
            ? "Search videos or paste a YouTube link…"
            : "Search for a recipe..."
        }
        onChange={(e) => {
          update(e.target.value);
          setActive(true);
        }}
      />
      {q && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => update("")}
        >
          <X size={19} />
        </button>
      )}
      <button className="go" aria-label="Search">
        <ArrowRight />
      </button>
      {active && value === undefined && q.trim() && (
        <div className="suggest">
          {matches.slice(0, 4).map((v) => (
            <a href={url(v)} key={v.id}>
              <Thumb v={v} />
              <strong>{v.name || v.title}</strong>
              <ChevronRight />
            </a>
          ))}
          <a href={lookup(q)}>
            {matches.length ? "All results" : "See search results"}{" "}
            <ArrowRight size={18} />
          </a>
        </div>
      )}
    </form>
  );
}
function Thumb({ v }) {
  return (
    <img
      loading="lazy"
      alt=""
      src={img(v)}
      onError={(e) => {
        e.currentTarget.src = "./images/dish-12.webp";
        e.currentTarget.classList.add("fallback");
      }}
    />
  );
}
function HeroDish() {
  const { videos: dishes } = useContext(Kitchen);
  const features = ["io7C2sqcHTY", "2o2JlFG4ngE", "frbLky7VNmU"]
    .map((id) => dishes.find((v) => v.id === id))
    .filter(Boolean);
  const [index, setIndex] = useState(0);
  const v = features[index];
  const { play } = useContext(Kitchen);
  const swipe = useRef(null);
  function move(n) {
    setIndex((i) => (i + n + features.length) % features.length);
  }
  if (!v) return null;
  return (
    <div
      className="feature"
      aria-label="Featured dishes"
      onTouchStart={(e) => (swipe.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const delta = e.changedTouches[0].clientX - swipe.current;
        if (Math.abs(delta) > 60) move(delta < 0 ? 1 : -1);
      }}
    >
      <svg className="splash" viewBox="0 0 630 530" aria-hidden="true">
        <path
          d="M37 254C34 127 177 53 277 52C369 51 447 -13 542 65C658 159 583 279 539 365C486 468 429 487 307 472C166 455 43 436 37 254Z"
          fill="#ffcc54"
        />
        <ellipse
          cx="322"
          cy="268"
          rx="288"
          ry="216"
          transform="rotate(-22 322 268)"
          stroke="#e99b27"
          strokeWidth="2"
          strokeDasharray="9 9"
          fill="none"
        />
      </svg>
      <a className="platter" key={v.id} href={url(v)}>
        <img
          className={v.dish === 11 ? "" : "roundPhoto"}
          src={v.dish === 11 ? "./images/thali.webp" : img(v)}
          alt={v.name + " recipe"}
        />
      </a>
      {[0, 1, 2, 3].map((n) => (
        <img
          className={"spice s" + n}
          key={n}
          src={"./images/garnish-" + n + ".webp"}
          alt=""
        />
      ))}
      <svg className="rays" viewBox="0 0 84 70" role="presentation">
        <path
          d="M53 47Q41 18 32 5M64 51L72 21M38 54L9 38"
          fill="none"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </svg>
      <button
        className="featured"
        aria-label={"Play " + v.name}
        onClick={() => play(v)}
      >
        <i>
          <Play size={20} fill="currentColor" />
        </i>
        <span aria-live="polite">{v.name}</span>
      </button>
      <div className="slides">
        <button aria-label="Previous dish" onClick={() => move(-1)}>
          <ChevronLeft />
        </button>
        {features.map((f, i) => (
          <button
            aria-label={"Show " + f.name}
            className={i === index ? "dot selected" : "dot"}
            key={f.id}
            onClick={() => setIndex(i)}
          />
        ))}
        <button aria-label="Next dish" onClick={() => move(1)}>
          <ChevronRight />
        </button>
      </div>
    </div>
  );
}
function Hero() {
  function drift(e) {
    const el = e.currentTarget;
    el.style.setProperty("--dx", (e.clientX / innerWidth - 0.5) * 18 + "px");
    el.style.setProperty("--dy", (e.clientY / innerHeight - 0.5) * 15 + "px");
  }
  return (
    <section className="hero" onPointerMove={drift}>
      <div className="wrap heroInner">
        <div className="copy">
          <div className="hello">
            Namaste, foodies!{" "}
            <svg viewBox="0 0 44 40" aria-hidden="true">
              <path
                d="M17 35Q-3 11 6 5C11 1 16 6 19 16C30 -3 44 6 36 17Q31 25 17 35Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <h1>
            Big flavours.
            <br />
            <em>
              Made easy.
              <svg viewBox="0 0 238 24" aria-hidden="true">
                <path
                  d="M4 18Q96 -4 232 10Q144 6 64 22"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="6"
                />
              </svg>
            </em>
          </h1>
          <p>
            Simple, home-style Indian recipes in Hindi and Marathi, straight
            from our kitchen to yours.
          </p>
          <SearchBox />
          <div className="try">
            <b>Try</b>
            {["Bhaji", "Varan Batti", "Chakli"].map((q) => (
              <a key={q} href={lookup(q)}>
                {q}
              </a>
            ))}
          </div>
        </div>
        <HeroDish />
      </div>
      <svg
        className="wave"
        preserveAspectRatio="none"
        viewBox="0 0 1440 52"
        aria-hidden="true"
      >
        <path d="M0 21 Q190 59 407 24T809 25T1166 24T1440 17V52H0Z" />
      </svg>
    </section>
  );
}
function Save({ v, large = false }) {
  const { saved, toggle, saving } = useContext(Kitchen);
  const active = saved.includes(v.id);
  return (
    <button
      className={large ? "btn secondary" : "save"}
      aria-label={(active ? "Unsave " : "Save ") + v.name}
      aria-pressed={active}
      disabled={saving}
      onClick={() => toggle(v.id)}
    >
      <Heart size={19} fill={active ? "currentColor" : "none"} />
      {large && (active ? "Saved" : "Save recipe")}
    </button>
  );
}
function Card({ v, film }) {
  const { play } = useContext(Kitchen);
  return (
    <article className="card">
      <div className="photo">
        {film ? (
          <button
            aria-label={"Play " + (v.name || v.title)}
            onClick={() => play(v)}
          >
            <Thumb v={v} />
            <i>
              <Play fill="currentColor" size={16} />
            </i>
          </button>
        ) : (
          <a href={url(v)} tabIndex="-1" aria-hidden="true">
            <Thumb v={v} />
          </a>
        )}
        {v.name && <Save v={v} />}
        {film && (
          <span className="views">
            {v.views && <>{format(v.views)} views · </>}
            {Math.floor(v.seconds / 60)}:
            {String(v.seconds % 60).padStart(2, "0")}
          </span>
        )}
      </div>
      <h3>
        <a href={url(v)}>{v.name || v.title}</a>
      </h3>
      <div className="meta">
        <Clock3 />
        {v.time} min
        <span />{" "}
        <a href={url(v)}>
          View recipe <ArrowRight />
        </a>
      </div>
    </article>
  );
}
function Grid({ items, film = false }) {
  return (
    <div className="grid">
      {items.map((v) => (
        <Card key={v.id} v={v} film={film} />
      ))}
    </div>
  );
}
function Home() {
  const { videos: dishes } = useContext(Kitchen);
  return (
    <>
      <Hero />
      <section className="wrap section">
        <div className="row">
          <h2>
            <svg viewBox="0 0 36 44" className="flame" aria-hidden="true">
              <path
                fill="#fa5029"
                d="M12 0C18 12 1 16 1 28A17 16 0 0 0 35 28Q36 19 28 10Q29 17 24 19Q23 6 12 0"
              />
              <path
                fill="#ffcd46"
                d="M18 42C3 38 13 28 18 23C17 30 29 33 23 40Z"
              />
            </svg>
            Most watched
          </h2>
          <a href="#/videos">
            View all videos <ArrowRight />
          </a>
        </div>
        <Grid items={dishes.slice(0, 4)} film />
      </section>
      <section className="wrap section">
        <div className="row">
          <h2>More to cook</h2>
          <a href="#/recipes">
            All recipes <ArrowRight />
          </a>
        </div>
        <Grid
          items={[8, 19, 240, 229]
            .map((n) => dishes.find((v) => v.position === n))
            .filter(Boolean)}
        />
      </section>
      <About compact />
    </>
  );
}
function Library({ page, initial }) {
  const { videos } = useContext(Kitchen);
  const dishes = videos;
  const { saved } = useContext(Kitchen);
  const { user, setUser, saving } = useContext(Kitchen);
  const film = page === "videos",
    favourites = page === "saved";
  const [q, setQ] = useState(initial);
  const [filter, setFilter] = useState("All");
  const [order, setOrder] = useState("Featured");
  const all = favourites
    ? dishes.filter((v) => saved.includes(v.id))
    : film
      ? videos
      : dishes;
  const orderBy = {
    Quickest: (a, b) => a.time - b.time,
    Newest: (a, b) => a.position - b.position,
  };
  const list = search(all, q).filter(
    (v) => filter === "All" || v.type === filter,
  );
  if (orderBy[order]) list.sort(orderBy[order]);

  return (
    <section className="wrap library">
      <h1>
        {film ? "Cooking videos" : favourites ? "Saved recipes" : "All recipes"}
      </h1>
      {favourites && (
        <Account name={user.name} onChange={setUser} disabled={saving} />
      )}
      {favourites && !all.length ? (
        <div className="empty">
          <Heart />
          <h3>Your recipe box is empty</h3>
          <p>Tap the heart on a dish to keep it here on this device.</p>
          <a className="btn" href="#/recipes">
            Explore recipes <ArrowRight />
          </a>
        </div>
      ) : (
        <>
          <SearchBox
            value={q}
            onChange={(s) => {
              setQ(s);
              setFilter("All");
            }}
            all={film}
          />
          <div className="filters">
            {["All", ...new Set(all.map((v) => v.type))].map((f) => (
              <button
                aria-pressed={filter === f}
                key={f}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
            <select
              aria-label="Sort results"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
            >
              {(film
                ? ["Featured", "Newest"]
                : ["Featured", "Quickest", "Newest"]
              ).map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
          {list.length ? (
            <Grid items={list} film={film} />
          ) : (
            <div className="empty">
              <ChefHat />
              <h3>No matching {film ? "videos" : "recipes"} here</h3>
              <button
                className="link"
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
function Recipe({ v }) {
  const { play } = useContext(Kitchen);
  const [shared, setShared] = useState("");
  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title: v.name, url: location.href });
        return;
      }
      await navigator.clipboard.writeText(location.href);
      setShared("Link copied");
      setTimeout(() => setShared(""), 2000);
    } catch (e) {
      if (e.name !== "AbortError")
        setShared("Copy the address from your browser to share.");
    }
  }
  const back = v.name ? "Recipes" : "Videos";
  return (
    <section className="wrap detail">
      <a className="link" href={"#/" + back.toLowerCase()}>
        <ArrowLeft size={18} />
        {back}
      </a>
      <div className="overview">
        <div className="cover">
          <Thumb v={v} />
          <button className="btn" onClick={() => play(v)}>
            <Play fill="currentColor" size={17} />
            Watch video
          </button>
        </div>
        <div>
          <span className="hello">{v.type || "From the channel"}</span>
          <h1>{v.name || v.title}</h1>
          {v.intro && <p>{v.intro}</p>}
          <div className="meta">
            <Clock3 />
            {v.time} minutes <Users />
            Serves {v.serves}{" "}
            {v.views && (
              <>
                <Eye />
                {format(v.views)} views
              </>
            )}
          </div>
          <div className="actions">
            <Save large v={v} />
            <button
              className="circle"
              aria-label="Print recipe"
              onClick={() => window.print()}
            >
              <Printer size={20} />
            </button>
            <button
              aria-label="Share recipe"
              className="circle"
              onClick={share}
            >
              <Share2 size={20} />
            </button>
            <small role="status">{shared}</small>
          </div>
        </div>
      </div>
      {v.name && (
        <>
          <p className="note">
            Kitchen adaptation inspired by{" "}
            <a href={watch(v)} target="_blank" rel="noreferrer">
              {v.title}
            </a>
            . Ingredients, timing and steps may differ from the video.
          </p>
          <div className="method">
            <div>
              <h2>Ingredients</h2>
              {v.ingredients.map((s) => (
                <label key={s}>
                  <input type="checkbox" />
                  <span>
                    <Check size={14} />
                  </span>
                  {s}
                </label>
              ))}
            </div>
            <div>
              <h2>How to make it</h2>
              <ol>
                {v.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
function About({ compact = false }) {
  const { videos, stats } = useContext(Kitchen);
  const Heading = compact ? "h2" : "h1";
  return (
    <section className={"about wrap " + (compact ? "compact" : "")}>
      <div>
        <div className="hello">Namaste!</div>
        <Heading>The Delicious Site</Heading>
        <p>
          Our kitchen speaks Hindi and Marathi. Here you’ll find everyday
          Maharashtrian bhajis, crunchy Diwali snacks and simple ways to make
          favourite Indian dishes at home.
        </p>
        {!compact && (
          <>
            <p>
              The channel started in July 2020. Explore long-form cooking
              lessons on everything from Khandeshi bharit to homemade Diwali
              sweets.
            </p>
            <p lang="mr">घरच्या घरी बनवा सोप्या आणि चविष्ट मराठी रेसिपी.</p>
            <p lang="hi">आसान हिंदी रेसिपी के साथ घर पर बनाइए स्वादिष्ट खाना।</p>
          </>
        )}
        <div className="stats">
          {[
            [stats.subscribers, "Subscribers"],
            [videos.length, "Recipes"],
            [2020, "Since"],
          ].map(([n, l]) => (
            <div key={l}>
              <strong>{l === "Since" ? n : format(n)}</strong>
              {l}
            </div>
          ))}
        </div>
        {compact ? (
          <a className="link" href="#/about">
            About the channel <ArrowRight />
          </a>
        ) : (
          <Subscribe />
        )}
      </div>
      <div className="art">
        <img
          alt="The Delicious Site original YouTube banner"
          src="./images/banner.png"
        />
        <img alt="The Delicious Site channel logo" src="./images/logo.jpg" />
      </div>
    </section>
  );
}
function Player({ v, close }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => e.target === ref.current && close()}
      aria-label={v.name || v.title}
    >
      <div className="modal">
        <div className="row">
          <h3>{v.name || v.title}</h3>
          <button aria-label="Close video" onClick={close}>
            <X />
          </button>
        </div>
        <iframe
          title={v.title}
          src={
            "https://www.youtube-nocookie.com/embed/" +
            v.id +
            "?autoplay=1&rel=0"
          }
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
        <div className="row">
          {v.name && (
            <a onClick={close} href={url(v)}>
              View recipe <ArrowRight />
            </a>
          )}
          <a href={watch(v)} target="_blank" rel="noreferrer">
            YouTube <ExternalLink />
          </a>
        </div>
      </div>
    </dialog>
  );
}
function Bootstrap() {
  const [data, setData] = useState();
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([request("recipes"), request("me")])
      .then(([catalog, profile]) => setData({ catalog, profile }))
      .catch((e) => setError(e.message));
  }, []);
  if (error)
    return (
      <main className="wrap empty">
        <h2>Couldn’t open the kitchen</h2>
        <p>{error}</p>
        <button className="btn" onClick={() => location.reload()}>
          Try again
        </button>
      </main>
    );
  return data ? (
    <App {...data} />
  ) : (
    <main className="wrap empty" role="status">
      Loading recipes…
    </main>
  );
}
function App({ catalog, profile }) {
  const videos = catalog.items;
  const [hash, navigate] = useState(location.hash);
  const [playing, play] = useState(null);
  const [guest, save] = useState(() => {
    try {
      const ids = JSON.parse(localStorage.getItem("tds.saved"));
      return Array.isArray(ids) ? ids : [];
    } catch {
      return [];
    }
  });
  const [user, setUser] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const saved = (user.name ? user.saved : guest).filter((id) =>
    videos.some((v) => v.id === id),
  );
  async function toggle(id) {
    if (user.name) {
      setSaving(true);
      try {
        const ids = await request(
          "saved/" + id,
          saved.includes(id) ? "DELETE" : "PUT",
          undefined,
          user.name,
        );
        setUser({ ...user, saved: ids });
      } catch (e) {
        setNotice(e.message);
      } finally {
        setSaving(false);
      }
      return;
    }
    const next = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    save(next);
    try {
      localStorage.setItem("tds.saved", JSON.stringify(next));
    } catch {
      /* Session only when storage is unavailable */
    }
  }
  const [path, params] = hash.slice(2).split("?");
  const [page, id] = path.split("/");
  const v = videos.find((v) => v.id === id);
  useEffect(() => {
    function change() {
      navigate(location.hash);
      play(null);
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.title =
      (v?.name ||
        v?.title ||
        {
          recipes: "Recipes",
          videos: "Videos",
          saved: "Saved recipes",
          about: "About",
        }[page] ||
        "Indian home cooking") + " • The Delicious Site";
  }, [hash]);
  return (
    <Kitchen.Provider
      value={{
        saved,
        toggle,
        play,
        videos,
        stats: catalog,
        user,
        setUser,
        saving,
      }}
    >
      {notice && (
        <button className="notice" onClick={() => setNotice("")}>
          {notice} ×
        </button>
      )}
      <Header page={page} key={"nav" + hash} />
      <main key={hash}>
        {!page ? (
          <Home />
        ) : ["recipes", "videos", "saved"].includes(page) ? (
          <Library
            page={page}
            initial={new URLSearchParams(params).get("q") || ""}
          />
        ) : page === "about" ? (
          <About />
        ) : v ? (
          <Recipe v={v} />
        ) : (
          <div className="wrap empty">
            <h2>Page not found</h2>
            <a href="#/" className="link">
              Back home
            </a>
          </div>
        )}
      </main>
      <footer>
        <div className="wrap bar">
          <Logo />
          <a className="link" href={channel} target="_blank" rel="noreferrer">
            <YouTube />
            YouTube
          </a>
        </div>
      </footer>
      {playing && <Player v={playing} close={() => play(null)} />}
    </Kitchen.Provider>
  );
}
createRoot(document.getElementById("root")).render(<Bootstrap />);
