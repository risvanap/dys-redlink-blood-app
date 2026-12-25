import { useEffect } from "react";
import { FiClock, FiPhone, FiX } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { getText } from "../data/translations";

export default function EligibleSoonModal({
  isOpen,
  isMobile,
  donors = [],
  lang = "en",
  onClose
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className={`modal-overlay ${isMobile ? "modal-overlay--sheet" : ""}`}
      onClick={onClose}
    >
      <div
        className={`modal-dialog ${isMobile ? "modal-sheet" : "modal-dialog--wide"}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="eligible-soon-modal-title"
      >
        {isMobile && <div className="sheet-drag-handle" aria-hidden="true" />}

        <div className="modal-top-bar">
          <div className="modal-icon-wrap modal-icon-wrap--admin">
            <FiClock />
          </div>
          <button
            type="button"
            className="modal-close-x"
            onClick={onClose}
            aria-label="Close eligible soon modal"
          >
            <FiX />
          </button>
        </div>

        <h3 id="eligible-soon-modal-title" className="modal-title">
          {getText(lang, "eligibleSoonTitle")} ({donors.length})
        </h3>
        <p className="modal-desc">{getText(lang, "eligibleSoonDesc")}</p>

        <div className="camp-regs-list-wrap">
          {donors.length === 0 ? (
            <div className="camp-regs-empty">{getText(lang, "eligibleSoonEmpty")}</div>
          ) : (
            <div className="camp-regs-list">
              {donors.map((d) => {
                const cleanPhone = (d.phone || "").toString().replace(/\D/g, "");
                const days = d.eligibility?.daysRemaining ?? 0;
                const eligDate = d.eligibility?.eligibleDateLabel || "soon";
                const waText = `Hello ${d.name}, greetings from DYS REDLINK (BLOOD DONATION ARMY)! Your 90-day resting period ends in ${days} day(s) (${eligDate}). Thank you for saving lives — let us know if you'd like to donate again soon!\n\nനമസ്കാരം ${d.name}, നിങ്ങളുടെ 90 ദിവസത്തെ വിശ്രമകാലം ${days} ദിവസത്തിനുള്ളിൽ (${eligDate}) പൂർത്തിയാകുകയാണ്. വീണ്ടും രക്തദാനത്തിന് തയ്യാറാകാമോ?`;
                const waHref = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(waText)}`;
                return (
                  <div key={d.id} className="camp-reg-item eligible-soon-item">
                    <div className="camp-reg-left">
                      <span className="table-blood-pill">{d.blood}</span>
                      <div>
                        <strong className="camp-reg-name">{d.name}</strong>
                        <div className="camp-reg-meta">
                          <span>
                            <FiClock /> {days}d {getText(lang, "leftSuffix")} • {eligDate}
                          </span>
                          <a href={`tel:${cleanPhone}`}>
                            <FiPhone /> +91 {cleanPhone}
                          </a>
                        </div>
                      </div>
                    </div>

                    <a
                      href={waHref}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-eligible-wa"
                      title="Send WhatsApp reminder"
                      aria-label={`Remind ${d.name} on WhatsApp`}
                    >
                      <FaWhatsapp /> {getText(lang, "eligibleSoonRemind")}
                    </a>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
