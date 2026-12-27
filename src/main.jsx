import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/500.css";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/400-italic.css";
import "@fontsource/playfair-display/600-italic.css";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/noto-sans-devanagari/400.css";
import "@fontsource/noto-sans-devanagari/600.css";
import "@fontsource/noto-sans-devanagari/700.css";
import "./style.css";
import { request } from "./client";
import { KitchenContext } from "./context/KitchenContext";
import { parseHash } from "./utils/recipeTools";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Player from "./components/Player";
import { AmbientGrain, BackToTop, ToastHost } from "./components/MotionExtras";
import Home from "./pages/Home";
import Library from "./pages/Library";
import Recipe from "./pages/Recipe";
import About from "./pages/About";

function App({ catalog, profile }) {
  const videos = catalog.items;
  const [hash, setHash] = useState(location.hash);
  const [playing, setPlaying] = useState(null);
  const [guest, setGuest] = useState(() => {
    try {
      const ids = JSON.parse(localStorage.getItem("tds.saved"));
      return Array.isArray(ids) ? ids : [];
    } catch {
      return [];
    }
  });
  const [user, setUser] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef(0);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("tds.theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  const notify = useCallback((message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2800);
  }, []);

  const clearToast = useCallback(() => {
    clearTimeout(toastTimer.current);
    setToast("");
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#130e0b" : "#faf6ee");
    try {
      localStorage.setItem("tds.theme", theme);
    } catch {
      /* Ignore storage failure */
    }
  }, [theme]);

  const saved = (user.name ? user.saved : guest).filter((id) =>
    videos.some((v) => v.id === id),
  );

  async function toggle(id) {
    const alreadySaved = saved.includes(id);
    if (user.name) {
      setSaving(true);
      try {
        const ids = await request(
          "saved/" + id,
          alreadySaved ? "DELETE" : "PUT",
          undefined,
          user.name,
        );
        setUser((prev) => ({ ...prev, saved: ids }));
        notify(alreadySaved ? "Removed from recipe box" : "Saved to your account");
      } catch (e) {
        notify(e.message);
      } finally {
        setSaving(false);
      }
      return;
    }
    const next = alreadySaved ? saved.filter((x) => x !== id) : [...saved, id];
    setGuest(next);
    notify(alreadySaved ? "Removed from recipe box" : "Saved on this device");
    try {
      localStorage.setItem("tds.saved", JSON.stringify(next));
    } catch {
      /* Session only when storage is unavailable */
    }
  }

  const { page, id, params } = parseHash(hash);
  const queryParams = new URLSearchParams(params);
  const activeRecipe = videos.find((v) => v.id === id);

  useEffect(() => {
    function onHashChange() {
      setHash(location.hash);
      setPlaying(null);
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    const pageTitle =
      activeRecipe?.name ||
      activeRecipe?.title ||
      {
        recipes: "Recipes",
        videos: "Videos",
        saved: "Saved recipes",
        about: "About",
      }[page] ||
      "Indian home cooking";
    document.title = `${pageTitle} • The Delicious Site`;
  }, [page, activeRecipe]);

  return (
    <KitchenContext.Provider
      value={{
        saved,
        toggle,
        play: setPlaying,
        videos,
        stats: catalog,
        user,
        setUser,
        saving,
        theme,
        toggleTheme,
        toast,
        notify,
        clearToast,
      }}
    >
      <AmbientGrain />
      <Header page={page} />
      <main key={hash} className="page-stage">
        {!page ? (
          <Home />
        ) : ["recipes", "videos", "saved"].includes(page) ? (
          <Library
            page={page}
            initial={queryParams.get("q") || ""}
            initialType={queryParams.get("type") || ""}
          />
        ) : page === "about" ? (
          <About />
        ) : activeRecipe ? (
          <Recipe v={activeRecipe} />
        ) : (
          <section className="wrap empty-state standalone-empty">
            <h2>Page not found</h2>
            <p>That dish or section may have moved.</p>
            <a href="#/" className="btn btn-primary">
              Back home
            </a>
          </section>
        )}
      </main>
      <Footer />
      <BackToTop />
      <ToastHost />
      {playing && <Player v={playing} close={() => setPlaying(null)} />}
    </KitchenContext.Provider>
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

  if (error) {
    return (
      <main className="wrap empty-state standalone-empty">
        <h2>Couldn’t open the kitchen</h2>
        <p>{error}</p>
        <button className="btn btn-primary" onClick={() => location.reload()}>
          Try again
        </button>
      </main>
    );
  }

  return data ? (
    <App {...data} />
  ) : (
    <main className="loading-screen" role="status">
      <div className="loading-pot" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p>Warming up the kitchen…</p>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<Bootstrap />);
