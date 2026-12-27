import { ArrowUpRight } from "lucide-react";
import { channel } from "../shared";
import { BrandLogo, YouTubeIcon } from "./Icons";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <BrandLogo onDark />
          <p>
            Home-style Maharashtrian &amp; North Indian cooking in Hindi and
            Marathi — warm spices, simple steps, honest flavours.
          </p>
          <p className="footer-bilingual" lang="mr">
            घरच्या घरी बनवा सोप्या आणि चविष्ट रेसिपी.
          </p>
        </div>

        <div className="footer-col">
          <span className="eyebrow">Explore</span>
          <a href="#/">Home</a>
          <a href="#/recipes">All Recipes</a>
          <a href="#/videos">Cooking Videos</a>
          <a href="#/saved">Saved Recipe Box</a>
          <a href="#/about">About the Kitchen</a>
        </div>

        <div className="footer-col">
          <span className="eyebrow">Popular Categories</span>
          <a href="#/recipes?q=bhaji">Sabzi &amp; Bhaji</a>
          <a href="#/recipes?q=nashta">Morning Breakfast</a>
          <a href="#/recipes?q=chakli">Crispy Snacks</a>
          <a href="#/recipes?q=sweet">Festive Sweets</a>
        </div>

        <div className="footer-cta">
          <span className="eyebrow">Cook Along</span>
          <p>Watch long-form step-by-step lessons on YouTube.</p>
          <a
            className="btn btn-primary"
            href={channel + "?sub_confirmation=1"}
            target="_blank"
            rel="noreferrer"
          >
            <YouTubeIcon size={17} />
            Subscribe on YouTube
          </a>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© {new Date().getFullYear()} The Delicious Site</span>
        <a
          className="footer-ext"
          href={channel}
          target="_blank"
          rel="noreferrer"
        >
          youtube.com/@thedelicioussite9621
          <ArrowUpRight size={15} />
        </a>
      </div>
    </footer>
  );
}
