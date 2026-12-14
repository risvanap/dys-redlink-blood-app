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
import { BLOOD_DONATION_QUOTES } from "../data/bloodData";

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

      <div className="quote-body">
        <p className="quote-en-text" lang="en">
          &ldquo;{quote.en}&rdquo;
        </p>
        <p className="quote-ml-text" lang="ml">
          {quote.ml}
        </p>
      </div>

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
    </section>
  );
}
