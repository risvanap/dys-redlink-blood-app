import React, { useEffect, useState } from "react";
import "./QuoteSlideshow.css";

const ASSET_BASE = process.env.PUBLIC_URL || "";

const QUOTES = [
  {
    id: 1,
    theme: "Gift of Life",
    en: "“A single drop of your blood can give someone a whole lifetime.”",
    ml: "നിങ്ങളുടെ ഒരു തുള്ളി രക്തം മറ്റൊരാൾക്ക് ഒരു ആയുസ്സ് മുഴുവൻ സമ്മാനിച്ചേക്കാം.",
    image: `${ASSET_BASE}/images/quotes/quote-1-gift-of-life.jpg`,
    alt: "Smiling blood donor at a modern blood donation center",
  },
  {
    id: 2,
    theme: "Be a Hero",
    en: "“Donate blood today — because tomorrow, someone you love may need a hero.”",
    ml: "ഇന്ന് രക്തം ദാനം ചെയ്യൂ — നാളെ നിങ്ങളുടെ പ്രിയപ്പെട്ടവർക്കും ഒരു ജീവൻരക്ഷകനെ ആവശ്യമായി വന്നേക്കാം.",
    image: `${ASSET_BASE}/images/quotes/quote-2-be-a-hero.jpg`,
    alt: "Happy family smiling together in warm golden sunlight",
  },
  {
    id: 3,
    theme: "Save a Life",
    en: "“You don't need to be a doctor to save a life; just roll up your sleeve and donate.”",
    ml: "ഒരു ജീവൻ രക്ഷിക്കാൻ ഡോക്ടറാകണമെന്നില്ല; രക്തദാനത്തിനായി കൈനീട്ടിയാൽ മാത്രം മതി.",
    image: `${ASSET_BASE}/images/quotes/quote-3-save-a-life.jpg`,
    alt: "Volunteer rolling up their sleeve at a community blood donation camp",
  },
  {
    id: 4,
    theme: "Humanity",
    en: "“Blood cannot be manufactured in factories; it only comes from generous hearts.”",
    ml: "രക്തം ഫാക്ടറികളിൽ നിർമ്മിക്കാനാവില്ല; അത് കരുണയുള്ള ഹൃദയങ്ങളിൽ നിന്ന് മാത്രമേ ലഭിക്കൂ.",
    image: `${ASSET_BASE}/images/quotes/quote-4-humanity.jpg`,
    alt: "Two caring hands gently holding each other in soft morning light",
  },
  {
    id: 5,
    theme: "Second Chance",
    en: "“Share life, give blood — every unit donated is a second chance at life.”",
    ml: "ജീവൻ പങ്കുവെക്കൂ, രക്തം ദാനം ചെയ്യൂ — ഓരോ തുള്ളിയും മറ്റൊരാൾക്ക് രണ്ടാം ജന്മമാണ്.",
    image: `${ASSET_BASE}/images/quotes/quote-5-second-chance.jpg`,
    alt: "Recovered patient smiling beside a sunlit window with a loved one",
  },
  {
    id: 6,
    theme: "Silent Heroes",
    en: "“Real heroes don't wear capes; they donate blood and save lives silently.”",
    ml: "യഥാർത്ഥ നായകന്മാർ നിശ്ശബ്ദരായി രക്തം ദാനം ചെയ്ത് ജീവനുകൾ രക്ഷിക്കുന്നവരാണ്.",
    image: `${ASSET_BASE}/images/quotes/quote-6-silent-heroes.jpg`,
    alt: "Community volunteers warmly welcoming blood donors at a local drive",
  },
];

export default function QuoteSlideshow({ variant = "split", intervalMs = 5500 }) {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    if (isPaused || isCollapsed) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % QUOTES.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [isPaused, isCollapsed, intervalMs]);

  const current = QUOTES[index];
  const prevSlide = () => setIndex((prev) => (prev - 1 + QUOTES.length) % QUOTES.length);
  const nextSlide = () => setIndex((prev) => (prev + 1) % QUOTES.length);

  const handleShare = async () => {
    const text = `${current.en}\n${current.ml}\n— DYS REDLINK | Blood Donation Army`;
    if (navigator.share) {
      try { await navigator.share({ title: "DYS REDLINK", text }); return; } catch {}
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
    }
  };

  return (
    <section
      className="dys-quote-card"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Life Saver Thought Slideshow"
    >
      <div className="dys-quote-header">
        <div className="dys-badges">
          <span className="dys-thought-badge">
            <span className="dys-pulse-dot" />
            LIFE SAVER THOUGHT
          </span>
          <span className="dys-theme-pill">{current.theme}</span>
        </div>

        <div className="dys-actions">
          <span className="dys-counter">{index + 1} / {QUOTES.length}</span>
          <button type="button" className="dys-icon-btn" onClick={handleShare} title="Share quote">↗</button>
          <button type="button" className="dys-icon-btn" onClick={() => setIsCollapsed((c) => !c)} title="Toggle">
            {isCollapsed ? "⌄" : "⌃"}
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <>
          <div className={`dys-stage dys-${variant}`}>
            <button type="button" className="dys-arrow prev" onClick={prevSlide} aria-label="Previous quote">‹</button>

            <div className="dys-photo-wrap">
              {variant === "overlay" && (
                <img
                  key={`bg-${current.id}`}
                  src={current.image}
                  alt=""
                  aria-hidden="true"
                  className="dys-photo-backdrop"
                />
              )}
              <img key={current.id} src={current.image} alt={current.alt} className="dys-photo" />
            </div>

            <div className="dys-text-wrap">
              <blockquote className="dys-en">{current.en}</blockquote>
              <p className="dys-ml">{current.ml}</p>
            </div>

            <button type="button" className="dys-arrow next" onClick={nextSlide} aria-label="Next quote">›</button>
          </div>

          <div className="dys-dots">
            {QUOTES.map((q, i) => (
              <button
                key={q.id}
                type="button"
                className={`dys-dot ${i === index ? "active" : ""}`}
                onClick={() => setIndex(i)}
                aria-label={`Slide ${i + 1}: ${q.theme}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
