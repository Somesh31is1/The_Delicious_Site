import { useEffect, useRef } from "react";
import { ArrowRight, ExternalLink, X } from "lucide-react";
import { watch } from "../shared";
import { url } from "../utils/recipeTools";

export default function Player({ v, close }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.showModal();
    return () => {
      if (el.open) el.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="video-dialog"
      onCancel={close}
      onClick={(e) => e.target === ref.current && close()}
      aria-label={v.name || v.title}
    >
      <div className="video-modal">
        <div className="video-modal-head">
          <div>
            {v.type && <span className="eyebrow">{v.type}</span>}
            <h3>{v.name || v.title}</h3>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close video"
            onClick={close}
          >
            <X size={20} />
          </button>
        </div>
        <div className="video-frame-wrap">
          <iframe
            title={v.title}
            src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
        <div className="video-modal-foot">
          {v.name && (
            <a className="btn btn-primary" onClick={close} href={url(v)}>
              Open Written Recipe
              <ArrowRight size={16} />
            </a>
          )}
          <a
            className="btn btn-outline"
            href={watch(v)}
            target="_blank"
            rel="noreferrer"
          >
            Watch on YouTube
            <ExternalLink size={15} />
          </a>
        </div>
      </div>
    </dialog>
  );
}
