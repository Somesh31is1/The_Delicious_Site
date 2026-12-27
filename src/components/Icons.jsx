export function YouTubeIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={Math.round((size * 17) / 24)}
      viewBox="0 0 24 17"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M4 .6Q12 -.2 20 .6Q23 .9 23.5 4Q24.2 8.5 23.5 13Q23 16 20 16.4Q12 17.3 4 16.4Q1 16 .5 13Q-.2 8.5 .5 4Q1 1 4 .6M10 5V12L16 8.5Z"
      />
    </svg>
  );
}

export function BrandLogo({ onDark = false }) {
  return (
    <a
      className={onDark ? "brand brand-dark" : "brand"}
      href="#/"
      aria-label="The Delicious Site home"
    >
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none">
          <path
            className="steam s-a"
            d="M18 15c0-3 2-4 2-6.5S18 5 18 3"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            className="steam s-b"
            d="M24 14c0-3 2-4 2-6.5S24 4 24 2"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            className="steam s-c"
            d="M30 15c0-3 2-4 2-6.5S30 5 30 3"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M8 23h32v3c0 8.5-5.5 14-16 14S8 34.5 8 26v-3Z"
            fill="currentColor"
          />
          <path
            d="M5 23h38M12 20h24"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M24 35.5c-4.5-3-7-5.5-7-8.2 0-1.9 1.5-3.3 3.4-3.3 1.5 0 2.8.8 3.6 2 .8-1.2 2.1-2 3.6-2 1.9 0 3.4 1.4 3.4 3.3 0 2.7-2.5 5.2-7 8.2Z"
            fill="var(--mark-heart)"
          />
        </svg>
      </span>
      <span className="brand-text">
        The Delicious <em>Site</em>
      </span>
    </a>
  );
}
