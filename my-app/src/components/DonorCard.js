import {
  FiPhone,
  FiMapPin,
  FiEdit2,
  FiTrash2,
  FiShare2,
  FiCopy,
  FiCheck,
  FiCheckCircle,
  FiMessageSquare,
  FiCompass,
  FiClock,
  FiAward,
  FiUserX,
  FiUserCheck,
  FiStar,
  FiDroplet
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { getText } from "../data/translations";
import { isDonatedToday, getDonationCount, getHeroBadge } from "../data/bloodData";

export default function DonorCard({
  donor,
  isAdmin = false,
  lang = "en",
  copiedId,
  onCopyPhone,
  onShare,
  onEdit,
  onDelete,
  onToggleUnavailable,
  onOpenThankYou,
  onOpenHistory,
  variant = "desktop"
}) {
  const donationCount = getDonationCount(donor);
  const heroBadge = getHeroBadge(donationCount);
  const cleanPhone = (donor.phone || "").toString().replace(/\D/g, "");
  const waHref = `https://wa.me/91${cleanPhone}?text=Hello%20${encodeURIComponent(
    donor.name || ""
  )},%20we%20found%20your%20contact%20on%20DYS%20REDLINK%20(BLOOD%20DONATION%20ARMY).%20There%20is%20an%20urgent%20need%20for%20${encodeURIComponent(
    donor.blood || ""
  )}%20blood%20in%20${encodeURIComponent(donor.place || "")}.%20Could%20you%20please%20help?`;
  const smsHref = `sms:${cleanPhone}?body=URGENT%20BLOOD%20REQUEST:%20Need%20${encodeURIComponent(
    donor.blood || ""
  )}%20blood%20in%20${encodeURIComponent(donor.place || "")}.%20Patient%20in%20critical%20need.%20Can%20you%20please%20help?`;

  return (
    <article className={`donor-card donor-card--${variant} ${donor.isUnavailable ? "donor-card--unavailable" : ""}`}>
      <div className="donor-card-top">
        <div className="donor-blood-badge">{donor.blood}</div>

        <div className="donor-profile-info">
          <div className="donor-name-row">
            <h3 className="donor-name" title={donor.name}>
              {donor.name}
            </h3>
            <FiCheckCircle className="verified-icon" title="Voluntary Donor" />
          </div>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(donor.place || "")}`}
            target="_blank"
            rel="noreferrer"
            className="donor-location-tag"
            title="View on Google Maps"
          >
            <FiMapPin className="icon-pin" />
            <span>{donor.place}</span>
          </a>

          {donor.distance !== null && donor.distance !== undefined && (
            <div>
              <span className="distance-badge" title="Calculated distance from your location">
                <FiCompass /> ~{donor.distance} km away
              </span>
            </div>
          )}

          {(donor.isUnavailable || donor.eligibility || donationCount > 0) && (
            <div className="eligibility-badge-row">
              {donor.isUnavailable ? (
                <span className="eligibility-badge unavailable" title="Temporarily unreachable">
                  <FiUserX /> {getText(lang, "unavailable")}
                </span>
              ) : donor.eligibility && donor.eligibility.isAvailable ? (
                <span
                  className="eligibility-badge available"
                  title={
                    donor.eligibility.lastDonatedLabel
                      ? `Last donated on ${donor.eligibility.lastDonatedLabel}`
                      : "Eligible to donate blood"
                  }
                >
                  <FiCheckCircle /> {getText(lang, "availableNow")}
                </span>
              ) : donor.eligibility ? (
                <span
                  className="eligibility-badge resting"
                  title={`Last donated: ${donor.eligibility.lastDonatedLabel}. Eligible on ${donor.eligibility.eligibleDateLabel}`}
                >
                  <FiClock /> {getText(lang, "resting")} • {donor.eligibility.daysRemaining}d {getText(lang, "leftSuffix")}
                </span>
              ) : null}

              {heroBadge && (
                <span
                  className={`hero-star-badge hero-star-badge--${heroBadge.tier}`}
                  title={heroBadge.tier === "hero" ? getText(lang, "superHero") : getText(lang, "starDonor")}
                >
                  <FiStar /> {heroBadge.tier === "hero" ? getText(lang, "superHero") : getText(lang, "starDonor")}
                </span>
              )}

              {donationCount > 0 && (
                <button
                  type="button"
                  className="donation-count-pill"
                  onClick={() => onOpenHistory?.(donor)}
                  title={getText(lang, "historyTitle")}
                  aria-label={`Donation history for ${donor.name}`}
                >
                  <FiDroplet /> {donationCount}{" "}
                  {donationCount === 1 ? getText(lang, "donationSingle") : getText(lang, "donationsPlural")}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="card-top-actions">
          {onOpenThankYou && isDonatedToday(donor.lastDonatedDate) && (
            <button
              type="button"
              className="donor-card-award-btn"
              onClick={() => onOpenThankYou(donor)}
              title="Thank You Donor Card (Donated Today)"
              aria-label={`Thank You card for ${donor.name}`}
            >
              <FiAward />
            </button>
          )}

          {isAdmin && onToggleUnavailable && (
            <button
              type="button"
              className={`donor-card-status-btn ${donor.isUnavailable ? "is-unavailable" : ""}`}
              onClick={() => onToggleUnavailable(donor)}
              title={
                donor.isUnavailable
                  ? getText(lang, "markAvailable")
                  : getText(lang, "markUnavailable")
              }
              aria-label={
                donor.isUnavailable
                  ? `Mark ${donor.name} available`
                  : `Mark ${donor.name} unavailable`
              }
            >
              {donor.isUnavailable ? <FiUserCheck /> : <FiUserX />}
            </button>
          )}

          <button
            type="button"
            className="donor-card-edit-btn"
            onClick={() => onEdit(donor)}
            title="Edit Donor Details"
            aria-label={`Edit ${donor.name}`}
          >
            <FiEdit2 />
          </button>

          {isAdmin && (
            <button
              type="button"
              className="donor-card-menu-btn"
              onClick={() => onDelete(donor)}
              title="Remove Donor Record (Admin)"
              aria-label={`Remove ${donor.name}`}
            >
              <FiTrash2 />
            </button>
          )}
        </div>
      </div>

      {/* Contact display box */}
      <div className="donor-contact-box">
        <span className="phone-display">
          <FiPhone /> +91 {donor.phone}
        </span>
        <button
          type="button"
          className={`copy-phone-btn ${copiedId === donor.id ? "copied" : ""}`}
          onClick={() => onCopyPhone(donor.id, donor.phone)}
          title="Copy Number"
        >
          {copiedId === donor.id ? (
            <>
              <FiCheck /> {getText(lang, "copied")}
            </>
          ) : (
            <>
              <FiCopy /> {getText(lang, "copy")}
            </>
          )}
        </button>
      </div>

      {/* Action Buttons: Direct Call, WhatsApp, SMS & Share */}
      <div className="donor-action-buttons">
        <a href={`tel:${donor.phone}`} className="btn-action-call" title="Call Donor Directly">
          <FiPhone /> {getText(lang, "call")}
        </a>

        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          className="btn-action-wa"
          title="Chat on WhatsApp"
        >
          <FaWhatsapp /> {getText(lang, "whatsapp")}
        </a>

        <a href={smsHref} className="btn-action-sms" title="Send Instant SMS Alert">
          <FiMessageSquare /> {getText(lang, "sms")}
        </a>

        <button
          type="button"
          className="btn-action-share"
          onClick={() => onShare(donor)}
          title="Share Donor Contact"
          aria-label="Share Donor Contact"
        >
          <FiShare2 />
        </button>
      </div>
    </article>
  );
}
