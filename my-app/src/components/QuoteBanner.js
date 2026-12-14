import { useEffect, useState } from "react";
import {
  FiCheck,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiChevronUp,
  FiDroplet,
  FiShare2
} from "react-icons/fi";
import dysRedlinkEmblem from "../assets/dys-redlink-emblem.png";
import { BLOOD_DONATION_QUOTES } from "../data/bloodData";

function QuoteArtwork({ visual, quoteId }) {
  return (
    <div key={`${quoteId}-${visual}`} className="quote-visual-stage" aria-hidden="true">
      <div className="quote-ambient-orb quote-ambient-orb--1" />
      <div className="quote-ambient-orb quote-ambient-orb--2" />
      <span className="quote-spark quote-spark--1" />
      <span className="quote-spark quote-spark--2" />
      <span className="quote-spark quote-spark--3" />

      {visual === "lifeline" && (
        <div className="quote-svg-float">
          <svg className="quote-art-svg" viewBox="0 0 260 180" fill="none">
          <defs>
            <radialGradient id="dropGrad" cx="42%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#fda4af" />
              <stop offset="45%" stopColor="#e11d48" />
              <stop offset="100%" stopColor="#881337" />
            </radialGradient>
            <linearGradient id="ecgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(251,113,133,0.1)" />
              <stop offset="50%" stopColor="#fb7185" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
          <circle className="q-ring q-ring--1" cx="130" cy="84" r="46" stroke="rgba(251,113,133,0.35)" strokeWidth="1.5" />
          <circle className="q-ring q-ring--2" cx="130" cy="84" r="64" stroke="rgba(225,29,72,0.2)" strokeWidth="1.2" />
          <g className="q-float-group">
            <path
              d="M130 34C130 34 94 74 94 98C94 117.882 110.118 134 130 134C149.882 134 166 117.882 166 98C166 74 130 34 130 34Z"
              fill="url(#dropGrad)"
            />
            <path
              d="M115 86C112 94 114 106 121 113"
              stroke="rgba(255,255,255,0.48)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M124 94H136M130 88V100"
              stroke="rgba(255,255,255,0.9)"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
          <path
            className="q-ecg-line"
            d="M12 150 H78 L92 132 L106 164 L120 116 L134 158 L148 140 L160 150 H248"
            stroke="url(#ecgGrad)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          </svg>
        </div>
      )}

      {visual === "heart" && (
        <div className="quote-svg-float quote-svg-float--heart">
          <svg className="quote-art-svg" viewBox="0 0 260 180" fill="none">
          <defs>
            <radialGradient id="heartGrad" cx="45%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fecdd3" />
              <stop offset="45%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#9f1239" />
            </radialGradient>
          </defs>
          <circle className="q-ring q-ring--1" cx="130" cy="82" r="52" stroke="rgba(251,113,133,0.32)" strokeWidth="1.5" />
          <g className="q-heartbeat-group">
            <path
              d="M130 124C130 124 84 96 84 68C84 53.6 95.6 42 110 42C118.4 42 125.8 46.1 130 52.3C134.2 46.1 141.6 42 150 42C164.4 42 176 53.6 176 68C176 96 130 124 130 124Z"
              fill="url(#heartGrad)"
            />
            <path
              d="M101 66C101 59 106 54 112 53"
              stroke="rgba(255,255,255,0.48)"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </g>
          {/* Caring Cradle Arcs */}
          <path
            className="q-cradle-arc"
            d="M64 112C76 138 102 148 130 148C158 148 184 138 196 112"
            stroke="rgba(56,189,248,0.68)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle className="q-orbit-dot q-orbit-dot--1" cx="76" cy="54" r="4" fill="#fb7185" />
          <circle className="q-orbit-dot q-orbit-dot--2" cx="186" cy="58" r="3.5" fill="#38bdf8" />
          </svg>
        </div>
      )}

      {visual === "network" && (
        <div className="quote-svg-float">
          <svg className="quote-art-svg" viewBox="0 0 260 180" fill="none">
          <defs>
            <linearGradient id="netLine" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fb7185" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
          <path
            className="q-net-flow"
            d="M64 118 L130 58 L196 118 L64 118 Z"
            stroke="url(#netLine)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            className="q-net-flow"
            d="M130 58 V100"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="2"
          />
          <circle className="q-ring q-ring--1" cx="130" cy="58" r="22" stroke="rgba(251,113,133,0.45)" strokeWidth="1.4" />
          <g className="q-float-group">
            <circle cx="130" cy="58" r="14" fill="#e11d48" />
            <path d="M130 48C130 48 123 56 123 60.5C123 64.4 126.1 67.5 130 67.5C133.9 67.5 137 64.4 137 60.5C137 56 130 48 130 48Z" fill="#ffffff" />
          </g>
          <circle className="q-node-pulse" cx="64" cy="118" r="11" fill="#0284c7" />
          <circle cx="64" cy="118" r="4.5" fill="#ffffff" />
          <circle className="q-node-pulse" cx="196" cy="118" r="11" fill="#e11d48" />
          <circle cx="196" cy="118" r="4.5" fill="#ffffff" />
          <circle className="q-node-pulse" cx="130" cy="112" r="10" fill="#10b981" />
          <circle cx="130" cy="112" r="4" fill="#ffffff" />
          </svg>
        </div>
      )}

      {visual === "emblem" && (
        <div className="quote-emblem-stage">
          <div className="quote-emblem-halo" />
          <img
            src={dysRedlinkEmblem}
            alt="DYS REDLINK Emblem"
            className="quote-emblem-img"
          />
        </div>
      )}
    </div>
  );
}

export default function QuoteBanner({ isMobile }) {
  const [index, setIndex] = useState(0);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [copied, setCopied] = useState(false);

  const total = BLOOD_DONATION_QUOTES.length;
  const quote = BLOOD_DONATION_QUOTES[index] || BLOOD_DONATION_QUOTES[0];

  useEffect(() => {
    if (isCollapsed || total <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % total);
    }, 9000);
    return () => clearInterval(timer);
  }, [isCollapsed, total]);

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % total);
  };

  const handleShareQuote = async () => {
    const text = `🩸 "${quote.en}"\n\n${quote.ml}\n\n— DYS REDLINK • BLOOD DONATION ARMY`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Blood Donation Quote", text });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isCollapsed) {
    return (
      <div className="quote-collapsed-bar">
        <span className="quote-collapsed-label">
          <FiDroplet /> Blood Donation Quote • രക്തദാന സന്ദേശം
        </span>
        <button
          type="button"
          className="quote-expand-btn"
          onClick={() => setIsCollapsed(false)}
          aria-label="Show blood donation quote"
        >
          Show <FiChevronDown />
        </button>
      </div>
    );
  }

  return (
    <section
      className={`quote-spotlight-card ${isMobile ? "quote-spotlight-card--mobile" : ""}`}
      aria-label="Blood Donation Inspiration"
    >
      <div className="quote-spotlight-grid">
        {/* Left / Top Animated Artwork Visual */}
        <QuoteArtwork visual={quote.visual || "lifeline"} quoteId={quote.id} />

        {/* Right / Bottom Bilingual Text Stage */}
        <div className="quote-content-stage">
          <div className="quote-spotlight-top">
            <div className="quote-eyebrow-group">
              <span className="quote-eyebrow-pill">
                <FiDroplet />
                <span>LIFE SAVER THOUGHT</span>
              </span>
              <span className="quote-tag-badge">{quote.tag}</span>
            </div>

            <div className="quote-controls">
              <button
                type="button"
                className="quote-icon-btn"
                onClick={handlePrev}
                title="Previous quote"
                aria-label="Previous quote"
              >
                <FiChevronLeft />
              </button>
              <button
                type="button"
                className="quote-icon-btn"
                onClick={handleNext}
                title="Next quote"
                aria-label="Next quote"
              >
                <FiChevronRight />
              </button>
              <button
                type="button"
                className={`quote-icon-btn ${copied ? "copied" : ""}`}
                onClick={handleShareQuote}
                title="Share or copy quote"
                aria-label="Share quote"
              >
                {copied ? <FiCheck /> : <FiShare2 />}
              </button>
              <button
                type="button"
                className="quote-icon-btn"
                onClick={() => setIsCollapsed(true)}
                title="Minimize quote"
                aria-label="Minimize quote banner"
              >
                <FiChevronUp />
              </button>
            </div>
          </div>

          <div key={quote.id} className="quote-body quote-body--animated">
            <p className="quote-en-text" lang="en">
              &ldquo;{quote.en}&rdquo;
            </p>
            <p className="quote-ml-text" lang="ml">
              {quote.ml}
            </p>
          </div>

          <div className="quote-footer-bar">
            <div className="quote-dots-row" role="group" aria-label="Select quote">
              {BLOOD_DONATION_QUOTES.map((q, idx) => (
                <button
                  type="button"
                  key={q.id}
                  className={`quote-dot-btn ${idx === index ? "active" : ""}`}
                  onClick={() => setIndex(idx)}
                  aria-label={`Quote ${idx + 1}`}
                  aria-pressed={idx === index}
                />
              ))}
            </div>

            <span className="quote-counter-text">
              {index + 1} / {total}
            </span>
          </div>
        </div>
      </div>

      {/* Smooth 9-second Auto-Advance Progress Line */}
      <div className="quote-progress-track" aria-hidden="true">
        <div key={quote.id} className="quote-progress-fill" />
      </div>
    </section>
  );
}
