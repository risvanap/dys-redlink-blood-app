import { useState, useMemo } from "react";
import {
  FiPhone,
  FiMapPin,
  FiShare2,
  FiAlertTriangle,
  FiClock,
  FiCheckCircle,
  FiDroplet,
  FiEdit2,
  FiTrash2,
  FiSearch,
  FiImage
} from "react-icons/fi";
import { FaBroadcastTower, FaHospital, FaWhatsapp } from "react-icons/fa";
import {
  BLOOD_GROUPS,
  EMERGENCY_HELPLINES,
  formatSosRemaining
} from "../data/bloodData";
import { getText } from "../data/translations";

export function SosRequestCard({
  req,
  nowMs,
  isAdmin = false,
  lang = "en",
  onShareSos,
  onEditSos,
  onResolveSos,
  onFindCompatible,
  onOpenPoster,
  compact = false
}) {
  const isCritical = (req.urgency || "").toLowerCase().includes("critical");
  const cleanPhone = (req.contactPhone || "").toString().replace(/\D/g, "");
  const remainingText = formatSosRemaining(req, nowMs);
  const waText = `🚨 URGENT SOS BLOOD NEED: ${req.units} unit(s) of ${req.bloodGroup} blood needed at ${req.hospital} (${req.city}). Patient/Attendant: ${req.patientName}. Call: ${req.contactPhone}`;

  return (
    <article className={`sos-card ${compact ? "sos-card--compact" : ""}`}>
      <div className="sos-card-header">
        <div className="sos-card-title-group">
          <div className="sos-blood-pill">{req.bloodGroup}</div>
          <div>
            <h4 className="sos-patient-name">{req.patientName}</h4>
            <div className="sos-badges-row">
              <span className={`urgency-badge ${isCritical ? "critical" : "moderate"}`}>
                {req.urgency}
              </span>
              <span className="sos-expiry-badge" title="Automatically removed when time expires">
                <FiClock /> {remainingText}
              </span>
            </div>
          </div>
        </div>
        <div className="sos-header-actions">
          {onEditSos && (
            <button
              type="button"
              className="sos-edit-btn"
              onClick={() => onEditSos(req)}
              title="Edit SOS Details"
              aria-label={`Edit SOS for ${req.patientName}`}
            >
              <FiEdit2 /> {!compact && getText(lang, "sosEdit")}
            </button>
          )}
          {isAdmin && onResolveSos && !compact && (
            <button
              type="button"
              className="sos-resolve-btn"
              onClick={() => onResolveSos(req)}
              title="Delete / Remove SOS (Admin Only)"
            >
              <FiTrash2 /> {getText(lang, "sosRemove")}
            </button>
          )}
        </div>
      </div>

      <div className="sos-details-list">
        <div className="sos-detail-row">
          <FaHospital />
          <span>
            <strong>{req.hospital}</strong> • {req.city}
          </span>
        </div>
        <div className="sos-detail-row">
          <FiDroplet />
          <span>
            {getText(lang, "sosRequirement")} <strong>{req.units} {getText(lang, "sosUnits")}</strong>
          </span>
        </div>
        {!compact && (
          <div className="sos-detail-row">
            <FiClock />
            <span>{getText(lang, "sosAttendant")} +91 {req.contactPhone}</span>
          </div>
        )}
      </div>

      {onFindCompatible && (
        <button
          type="button"
          className="btn-sos-compatible"
          onClick={() => onFindCompatible(req.bloodGroup)}
          title={`Find compatible donors for ${req.bloodGroup}`}
        >
          <FiSearch /> {compact ? `${getText(lang, "sosFindShort")} (${req.bloodGroup})` : `${getText(lang, "sosFindCompatible")} (${req.bloodGroup})`}
        </button>
      )}

      <div className="sos-actions-row">
        <a href={`tel:${cleanPhone}`} className="btn-sos-call">
          <FiPhone /> {getText(lang, "call")}
        </a>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(waText)}`}
          target="_blank"
          rel="noreferrer"
          className="btn-sos-wa"
          title="Share SOS on WhatsApp"
        >
          <FaWhatsapp /> {compact ? getText(lang, "sosShare") : getText(lang, "whatsapp")}
        </a>
        {onOpenPoster && (
          <button
            type="button"
            className="btn-sos-poster"
            onClick={() => onOpenPoster(req)}
            title="Create SOS WhatsApp Status Poster"
            aria-label={`Create SOS poster for ${req.patientName}`}
          >
            <FiImage /> {!compact && getText(lang, "sosPosterBtn")}
          </button>
        )}
        {!compact && (
          <button
            type="button"
            className="btn-action-share"
            onClick={() => onShareSos(req)}
            title="Copy / Share SOS"
          >
            <FiShare2 />
          </button>
        )}
      </div>
    </article>
  );
}

export default function SosAlertsView({
  isMobile,
  sosRequests,
  nowMs,
  isAdmin = false,
  lang = "en",
  onOpenSosModal,
  onShareSos,
  onEditSos,
  onResolveSos,
  onFindCompatible,
  onOpenPoster
}) {
  const [filterBlood, setFilterBlood] = useState("ALL");

  const filteredSos = useMemo(() => {
    if (filterBlood === "ALL") return sosRequests;
    return sosRequests.filter((r) => r.bloodGroup === filterBlood);
  }, [sosRequests, filterBlood]);

  return (
    <section className={`sos-view ${isMobile ? "sos-view--mobile" : "sos-view--desktop"}`}>
      {/* Top Broadcast Hero */}
      <div className="sos-command-banner">
        <div className="sos-command-info">
          <div className="sos-live-pill">
            <span className="sos-beacon-dot"></span>
            {getText(lang, "sosLiveFeed")} ({sosRequests.length})
          </div>
          <h2>{getText(lang, "sosTitle")}</h2>
          <p>{getText(lang, "sosDesc")}</p>
        </div>
        <button type="button" className="btn-open-sos btn-open-sos--lg" onClick={onOpenSosModal}>
          <FaBroadcastTower /> {getText(lang, "sosBroadcastBtn")}
        </button>
      </div>

      {/* Filter by Blood Group */}
      <div className="filter-panel filter-panel--compact">
        <div className="blood-chips-row">
          <span className="chips-label">
            <FiAlertTriangle /> {getText(lang, "sosFilterLabel")}
          </span>
          <button
            type="button"
            className={`blood-chip-btn ${filterBlood === "ALL" ? "active" : ""}`}
            onClick={() => setFilterBlood("ALL")}
          >
            {getText(lang, "all")} ({sosRequests.length})
          </button>
          {BLOOD_GROUPS.map((bg) => (
            <button
              type="button"
              key={bg}
              className={`blood-chip-btn ${filterBlood === bg ? "active" : ""}`}
              onClick={() => setFilterBlood(bg)}
            >
              {bg}
            </button>
          ))}
        </div>
      </div>

      {/* SOS Requests Grid */}
      <div className={`sos-requests-grid ${isMobile ? "sos-requests-grid--mobile" : ""}`}>
        {filteredSos.map((req) => (
          <SosRequestCard
            key={req.id}
            req={req}
            nowMs={nowMs}
            isAdmin={isAdmin}
            lang={lang}
            onShareSos={onShareSos}
            onEditSos={onEditSos}
            onResolveSos={onResolveSos}
            onFindCompatible={onFindCompatible}
            onOpenPoster={onOpenPoster}
          />
        ))}
        {filteredSos.length === 0 && (
          <div className="empty-state-card">
            <div className="empty-icon-wrap">
              <FiCheckCircle />
            </div>
            <h3 className="empty-title">
              {sosRequests.length === 0
                ? getText(lang, "sosEmptyTitle")
                : `${getText(lang, "sosNoGroupPrefix")} ${filterBlood}`}
            </h3>
            <p className="empty-subtitle">
              {sosRequests.length === 0
                ? getText(lang, "sosEmptyDesc")
                : getText(lang, "sosNoGroupDesc")}
            </p>
            {sosRequests.length === 0 ? (
              <button type="button" className="btn-empty-action" onClick={onOpenSosModal}>
                <FaBroadcastTower /> {getText(lang, "sosBroadcastBtn")}
              </button>
            ) : (
              <button type="button" className="btn-empty-action" onClick={() => setFilterBlood("ALL")}>
                {getText(lang, "sosShowAll")}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Emergency Helplines Quick Access */}
      <div className="emergency-helplines-card" style={{ marginTop: "24px" }}>
        <div className="helplines-header">
          <FiMapPin className="icon-emergency" />
          <h3>{getText(lang, "helplinesTitle")}</h3>
        </div>
        <div className="helplines-grid">
          {EMERGENCY_HELPLINES.map((h) => (
            <div key={h.id} className="helpline-item">
              <div className="helpline-info">
                <h4>{h.title}</h4>
                <p>{h.subtitle}</p>
              </div>
              <a href={`tel:${h.phone}`} className="btn-helpline-call">
                <FiPhone /> {getText(lang, "call")} {h.phone}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
