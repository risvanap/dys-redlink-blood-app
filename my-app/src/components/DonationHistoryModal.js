import { useEffect } from "react";
import { FiCalendar, FiDroplet, FiStar, FiX } from "react-icons/fi";
import { getDonationCount, getDonationHistory, getHeroBadge } from "../data/bloodData";
import { getText } from "../data/translations";

function formatDateDisplay(isoDate) {
  const parts = String(isoDate || "").split("-");
  if (parts.length !== 3) return isoDate;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function DonationHistoryModal({ isOpen, isMobile, donor, lang = "en", onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !donor) return null;

  const history = getDonationHistory(donor);
  const count = getDonationCount(donor);
  const hero = getHeroBadge(count);

  return (
    <div
      className={`modal-overlay ${isMobile ? "modal-overlay--sheet" : ""}`}
      onClick={onClose}
    >
      <div
        className={`modal-dialog ${isMobile ? "modal-sheet" : ""}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="donation-history-modal-title"
      >
        {isMobile && <div className="sheet-drag-handle" aria-hidden="true" />}

        <div className="modal-top-bar">
          <div className="modal-icon-wrap modal-icon-wrap--sos">
            <FiDroplet />
          </div>
          <button
            type="button"
            className="modal-close-x"
            onClick={onClose}
            aria-label="Close donation history modal"
          >
            <FiX />
          </button>
        </div>

        <h3 id="donation-history-modal-title" className="modal-title">
          {getText(lang, "historyTitle")}
        </h3>
        <p className="modal-desc">
          <strong>{donor.name}</strong> ({donor.blood}) •{" "}
          <strong>
            {count} {count === 1 ? getText(lang, "donationSingle") : getText(lang, "donationsPlural")}
          </strong>
        </p>

        {hero && (
          <div className={`history-hero-banner history-hero-banner--${hero.tier}`}>
            <FiStar />
            <span>
              {hero.tier === "hero" ? getText(lang, "superHero") : getText(lang, "starDonor")} •{" "}
              {count} {count === 1 ? getText(lang, "donationSingle") : getText(lang, "donationsPlural")}
            </span>
          </div>
        )}

        <div className="camp-regs-list-wrap">
          {history.length === 0 ? (
            <div className="camp-regs-empty">{getText(lang, "historyEmpty")}</div>
          ) : (
            <div className="camp-regs-list">
              {history.map((dateStr, idx) => (
                <div key={dateStr} className="camp-reg-item">
                  <div className="camp-reg-left">
                    <span className="history-index-pill">#{history.length - idx}</span>
                    <div>
                      <strong className="camp-reg-name">{formatDateDisplay(dateStr)}</strong>
                      <div className="camp-reg-meta">
                        <span>
                          <FiCalendar /> {dateStr}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
