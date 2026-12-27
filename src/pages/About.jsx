import { ArrowRight } from "lucide-react";
import { channel, format } from "../shared";
import { useKitchen } from "../context/KitchenContext";
import { useCountUp, useReveal } from "../hooks/useMotion";
import { YouTubeIcon } from "../components/Icons";

function AnimatedStat({ target, label, compactNumber = false }) {
  const [ref, visible] = useReveal();
  const count = useCountUp(target, 1200, visible);
  return (
    <div ref={ref} className="story-stat">
      <strong>{compactNumber ? format(count) : count}</strong>
      <span>{label}</span>
    </div>
  );
}

export default function About({ compact = false }) {
  const { videos, stats } = useKitchen();
  const [ref, visible] = useReveal();
  const Heading = compact ? "h2" : "h1";

  return (
    <section
      ref={ref}
      className={`wrap story-section${compact ? " is-compact" : ""} reveal-block${visible ? " is-visible" : ""}`}
    >
      <div className="story-card">
        <div className="story-copy">
          <span className="eyebrow accent-eyebrow">Our Kitchen Story</span>
          <Heading>
            The Delicious <em>Site</em>
          </Heading>
          <p>
            Our kitchen speaks Hindi and Marathi. Here you’ll find comforting
            Maharashtrian bhajis, crunchy Diwali snacks, and dependable ways to
            bring classic Indian dishes to your home table.
          </p>
          {!compact && (
            <>
              <p>
                Started in July 2020, every featured lesson is a full,
                unhurried walkthrough — from Khandeshi bharit and varan batti to
                everyday tiffin and festive sweets.
              </p>
              <div className="bilingual-quotes">
                <blockquote lang="mr">
                  घरच्या घरी बनवा सोप्या आणि चविष्ट मराठी रेसिपी.
                </blockquote>
                <blockquote lang="hi">
                  आसान हिंदी रेसिपी के साथ घर पर बनाइए स्वादिष्ट खाना।
                </blockquote>
              </div>
            </>
          )}

          <div className="story-stats">
            <AnimatedStat
              target={stats.subscribers}
              label="Subscribers"
              compactNumber
            />
            <AnimatedStat target={videos.length} label="Recipes" />
            <div className="story-stat">
              <strong>2020</strong>
              <span>Cooking Since</span>
            </div>
          </div>

          {compact ? (
            <a className="btn btn-outline" href="#/about">
              Read our story <ArrowRight size={16} />
            </a>
          ) : (
            <a
              className="btn btn-primary"
              href={channel + "?sub_confirmation=1"}
              target="_blank"
              rel="noreferrer"
            >
              <YouTubeIcon size={17} />
              Subscribe on YouTube
            </a>
          )}
        </div>

        <div className="story-media">
          <div className="story-banner-frame">
            <img
              alt="The Delicious Site original YouTube banner"
              src="./images/banner.png"
              loading="lazy"
            />
          </div>
          <div className="story-logo-badge">
            <img
              alt="The Delicious Site channel logo"
              src="./images/logo.jpg"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
