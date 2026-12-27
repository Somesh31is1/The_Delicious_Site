import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChefHat,
  Clock3,
  Eye,
  Minus,
  Play,
  Plus,
  Printer,
  Share2,
  Timer,
  Users,
} from "lucide-react";
import { format, img, watch } from "../shared";
import { useKitchen } from "../context/KitchenContext";
import RecipeCard, { SaveButton, Thumb } from "../components/RecipeCard";
import { KitchenTimer } from "../components/MotionExtras";
import {
  durationLabel,
  extractStepTimer,
  formatTime,
  scaleIngredient,
} from "../utils/recipeTools";

export default function Recipe({ v }) {
  const { play, videos, notify } = useKitchen();
  const [servings, setServings] = useState(v.serves || 4);
  const [checked, setChecked] = useState(() => new Set());
  const [activeStep, setActiveStep] = useState(0);
  const [cookMode, setCookMode] = useState(false);
  const [timer, setTimer] = useState(null);

  useEffect(() => {
    setServings(v.serves || 4);
    setChecked(new Set());
    setActiveStep(0);
    setCookMode(false);
    setTimer(null);
  }, [v.id, v.serves]);

  useEffect(() => {
    if (!cookMode) return;
    const onKey = (e) => {
      if (e.key === "Escape") setCookMode(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cookMode]);

  const factor = v.serves ? servings / v.serves : 1;
  const totalIng = v.ingredients?.length || 0;
  const prepPct = totalIng ? Math.round((checked.size / totalIng) * 100) : 0;

  const related = useMemo(() => {
    return videos
      .filter((item) => item.id !== v.id && item.type === v.type)
      .slice(0, 4);
  }, [videos, v.id, v.type]);

  function toggleIngredient(idx) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title: v.name || v.title, url: location.href });
        return;
      }
      await navigator.clipboard.writeText(location.href);
      notify("Recipe link copied to clipboard");
    } catch (e) {
      if (e.name !== "AbortError") {
        notify("Copy the address bar URL to share");
      }
    }
  }

  const back = v.name ? "Recipes" : "Videos";

  return (
    <article className={`detail-page${cookMode ? " is-cook-mode" : ""}`}>
      {/* Ambient blurred header backdrop */}
      <div className="detail-backdrop" aria-hidden="true">
        <img src={img(v)} alt="" />
      </div>

      <div className="wrap detail-inner">
        {cookMode ? (
          <div className="cook-mode-bar" role="region" aria-label="Cook Mode controls">
            <div className="cook-mode-title">
              <ChefHat size={18} aria-hidden="true" />
              <div>
                <small>Cook Mode</small>
                <strong>{v.name || v.title}</strong>
              </div>
            </div>
            <div className="cook-mode-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => play(v)}
              >
                <Play size={15} fill="currentColor" />
                <span>Watch Video</span>
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setCookMode(false)}
              >
                <span>Exit Cook Mode</span>
              </button>
            </div>
          </div>
        ) : (
          <a className="back-link" href={"#/" + back.toLowerCase()}>
            <ArrowLeft size={17} />
            <span>Back to {back}</span>
          </a>
        )}

        {/* Split Hero */}
        <div className="detail-hero">
          <div className="detail-cover">
            <Thumb v={v} eager />
            <div className="cover-scrim" aria-hidden="true" />
            <button
              type="button"
              className="cover-play-btn"
              onClick={() => play(v)}
            >
              <span className="play-orb" aria-hidden="true">
                <Play size={16} fill="currentColor" />
              </span>
              <span>Watch Video · {durationLabel(v.seconds)}</span>
            </button>
          </div>

          <div className="detail-intro">
            <span className="eyebrow accent-eyebrow">
              {v.type || "From the channel"}
            </span>
            <h1>{v.name || v.title}</h1>
            {v.intro && <p className="detail-lead">{v.intro}</p>}

            <div className="detail-stats">
              <div className="stat-box">
                <Clock3 size={17} />
                <div>
                  <small>Total Time</small>
                  <strong>{formatTime(v.time)}</strong>
                </div>
              </div>
              <div className="stat-box">
                <Users size={17} />
                <div>
                  <small>Servings</small>
                  <strong>{servings}</strong>
                </div>
              </div>
              {v.views ? (
                <div className="stat-box">
                  <Eye size={17} />
                  <div>
                    <small>Views</small>
                    <strong>{format(v.views)}</strong>
                  </div>
                </div>
              ) : (
                <div className="stat-box">
                  <Play size={17} />
                  <div>
                    <small>Video</small>
                    <strong>{durationLabel(v.seconds)}</strong>
                  </div>
                </div>
              )}
            </div>

            <div className="detail-actions">
              <SaveButton v={v} large />
              {v.name && (
                <button
                  type="button"
                  className={`btn btn-outline${cookMode ? " is-active" : ""}`}
                  aria-pressed={cookMode}
                  onClick={() => setCookMode((m) => !m)}
                >
                  <ChefHat size={17} />
                  <span>{cookMode ? "Exit Cook Mode" : "Cook Mode"}</span>
                </button>
              )}
              <button
                type="button"
                className="icon-btn"
                aria-label="Print recipe"
                title="Print recipe"
                onClick={() => window.print()}
              >
                <Printer size={18} />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Share recipe"
                title="Share recipe"
                onClick={share}
              >
                <Share2 size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Ingredients + Interactive Steps */}
        {v.name && (
          <>
            <p className="adaptation-note">
              Kitchen adaptation inspired by{" "}
              <a href={watch(v)} target="_blank" rel="noreferrer">
                {v.title}
              </a>
              . Ingredients, timing, and steps may differ from the video.
            </p>

            <div className="recipe-workspace">
              <aside className="ingredients-panel">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">Checklist</span>
                    <h2>Ingredients</h2>
                  </div>
                  <div className="scaler" aria-label="Scale servings">
                    <button
                      type="button"
                      aria-label="Decrease servings"
                      onClick={() => setServings((s) => Math.max(1, s - 1))}
                    >
                      <Minus size={14} />
                    </button>
                    <span>{servings}</span>
                    <button
                      type="button"
                      aria-label="Increase servings"
                      onClick={() => setServings((s) => Math.min(24, s + 1))}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                {factor !== 1 && (
                  <p className="scale-note">
                    Scaled {factor.toFixed(1).replace(/\.0$/, "")}× from original{" "}
                    {v.serves} servings
                  </p>
                )}

                <div className="prep-progress">
                  <div className="prep-bar">
                    <span style={{ width: `${prepPct}%` }} />
                  </div>
                  <small>
                    {checked.size} of {totalIng} prepped
                    {prepPct === 100 ? " · Ready to cook!" : ""}
                  </small>
                </div>

                <ul className="ingredient-list">
                  {v.ingredients.map((item, idx) => {
                    const isChecked = checked.has(idx);
                    return (
                      <li key={idx}>
                        <label className={isChecked ? "is-checked" : ""}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleIngredient(idx)}
                          />
                          <span className="check-box" aria-hidden="true">
                            <Check size={13} strokeWidth={3} />
                          </span>
                          <span className="ing-text">
                            {scaleIngredient(item, factor)}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </aside>

              <section className="steps-panel">
                <div className="panel-head">
                  <div>
                    <span className="eyebrow">Directions</span>
                    <h2>How to make it</h2>
                  </div>
                  <span className="step-count-pill">
                    {v.steps.length} steps
                  </span>
                </div>

                <ol className="steps-timeline">
                  {v.steps.map((step, idx) => {
                    const isCurrent = activeStep === idx;
                    const stepTimer = extractStepTimer(step);
                    return (
                      <li
                        key={idx}
                        className={`step-card${isCurrent ? " is-active" : ""}`}
                        onClick={() => setActiveStep(idx)}
                      >
                        <div className="step-num" aria-hidden="true">
                          {String(idx + 1).padStart(2, "0")}
                        </div>
                        <div className="step-body">
                          <p>{step}</p>
                          {stepTimer && (
                            <button
                              type="button"
                              className="step-timer-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setTimer({
                                  id: `${v.id}-${idx}-${Date.now()}`,
                                  label: `Step ${idx + 1} · ${stepTimer.label}`,
                                  seconds: stepTimer.seconds,
                                });
                              }}
                            >
                              <Timer size={14} />
                              Start {stepTimer.label} timer
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>
            </div>
          </>
        )}

        {/* Related Recipes */}
        {!cookMode && related.length > 0 && (
          <section className="related-section">
            <div className="section-head">
              <div>
                <span className="eyebrow">Keep Cooking</span>
                <h2>More in <em>{v.type}</em></h2>
              </div>
              <a
                href={`#/recipes?type=${encodeURIComponent(v.type)}`}
                className="section-link"
              >
                See all
              </a>
            </div>
            <div className="recipe-grid">
              {related.map((item, i) => (
                <RecipeCard key={item.id} v={item} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>

      {timer && <KitchenTimer timer={timer} onClose={() => setTimer(null)} />}
    </article>
  );
}
