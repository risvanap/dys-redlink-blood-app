import { FiUserPlus, FiUsers, FiPhone, FiMapPin, FiShield, FiCheckCircle, FiCalendar } from "react-icons/fi";
import { BLOOD_GROUPS, POPULAR_LOCATIONS, getTodayDateString } from "../data/bloodData";
import { getText } from "../data/translations";

export default function RegisterDonorView({
  isMobile,
  lang = "en",
  name,
  setName,
  phone,
  setPhone,
  blood,
  setBlood,
  place,
  setPlace,
  lastDonatedDate,
  setLastDonatedDate,
  consent,
  setConsent,
  isSubmitting,
  onSubmit
}) {
  const formContent = (
    <div className="register-main-card">
      <div className="register-card-header">
        <div className="reg-icon-badge">
          <FiUserPlus />
        </div>
        <h2 className="reg-title">{getText(lang, "regTitle")}</h2>
        <p className="reg-subtitle">{getText(lang, "regSubtitle")}</p>
      </div>

      <form onSubmit={onSubmit} className="form-body">
        {/* Visual Blood Group Selector Grid */}
        <div>
          <label className="form-group-label">
            {getText(lang, "regBloodLabel")} <span>*</span>
          </label>
          <div className="blood-selector-grid">
            {BLOOD_GROUPS.map((bg) => (
              <button
                type="button"
                key={bg}
                className={`blood-select-tile ${blood === bg ? "selected" : ""}`}
                onClick={() => setBlood(bg)}
              >
                <span>{bg}</span>
                <span className="tile-sub">
                  {bg === "O-" ? "Universal" : bg === "AB+" ? "Recipient" : "Group"}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Form Input Fields Grid */}
        <div className="form-inputs-grid">
          <div className="input-field-wrap">
            <label className="form-group-label">
              {getText(lang, "regNameLabel")} <span>*</span>
            </label>
            <div className="input-with-icon">
              <FiUsers className="field-icon" />
              <input
                type="text"
                placeholder="e.g. Rahul Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-field-wrap">
            <label className="form-group-label">
              {getText(lang, "regPhoneLabel")} <span>*</span>
            </label>
            <div className="input-with-icon">
              <FiPhone className="field-icon" />
              <input
                type="tel"
                inputMode="tel"
                placeholder="e.g. 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={10}
                required
              />
            </div>
          </div>
        </div>

        {/* City / Place Input */}
        <div className="input-field-wrap">
          <label className="form-group-label">
            {getText(lang, "regPlaceLabel")} <span>*</span>
          </label>
          <div className="input-with-icon">
            <FiMapPin className="field-icon" />
            <input
              type="text"
              placeholder="e.g. Calicut / Kochi"
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              required
            />
          </div>

          {/* Popular Location Quick Tags */}
          <div className="quick-places-row">
            <span className="quick-places-label">{getText(lang, "regQuickSelect")}</span>
            {POPULAR_LOCATIONS.map((loc) => (
              <button
                type="button"
                key={loc}
                className={`quick-place-tag ${place.toLowerCase() === loc.toLowerCase() ? "active" : ""}`}
                onClick={() => setPlace(loc)}
              >
                {loc}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Last Donated Date (90-day eligibility tracking) */}
        <div className="input-field-wrap">
          <label className="form-group-label">
            {getText(lang, "regLastDonatedLabel")}{" "}
            <span className="optional-label">{getText(lang, "regOptional")}</span>
          </label>
          <div className="input-with-icon">
            <FiCalendar className="field-icon" />
            <input
              type="date"
              max={getTodayDateString()}
              value={lastDonatedDate}
              onChange={(e) => setLastDonatedDate(e.target.value)}
            />
          </div>
          <p className="field-hint-text">{getText(lang, "regLastDonatedHint")}</p>
        </div>

        {/* Consent Checkbox */}
        <label className="consent-checkbox-wrap">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          <span className="consent-text">{getText(lang, "regConsent")}</span>
        </label>

        {/* Submit Button */}
        <button type="submit" className="btn-submit-register" disabled={isSubmitting}>
          {isSubmitting ? (
            getText(lang, "regSubmitting")
          ) : (
            <>
              <FiShield /> {getText(lang, "regSubmit")}
            </>
          )}
        </button>
      </form>
    </div>
  );

  if (isMobile) {
    return <section className="register-card-container register-card-container--mobile">{formContent}</section>;
  }

  // PC Split View: Form on left + Live Donor Badge Preview & Pledge on right
  return (
    <section className="register-desktop-split">
      <div>{formContent}</div>

      <aside className="register-preview-panel">
        <div className="preview-card-shell">
          <div className="preview-eyebrow">{getText(lang, "regPreviewLabel")}</div>
          <div className="donor-card donor-card--preview">
            <div className="donor-card-top">
              <div className="donor-blood-badge">{blood || "?"}</div>
              <div className="donor-profile-info">
                <div className="donor-name-row">
                  <h3 className="donor-name">{name.trim() || "Your Full Name"}</h3>
                  <FiCheckCircle className="verified-icon" />
                </div>
                <span className="donor-location-tag">
                  <FiMapPin className="icon-pin" />
                  <span>{place.trim() || "Your City / Hub"}</span>
                </span>
              </div>
            </div>
            <div className="donor-contact-box">
              <span className="phone-display">
                <FiPhone /> +91 {phone.trim() || "9876543210"}
              </span>
            </div>
          </div>
        </div>

        <div className="preview-tips-card">
          <h4>{getText(lang, "regBeforeTitle")}</h4>
          <ul>
            <li>{getText(lang, "regTip1")}</li>
            <li>{getText(lang, "regTip2")}</li>
            <li>{getText(lang, "regTip3")}</li>
          </ul>
        </div>
      </aside>
    </section>
  );
}
