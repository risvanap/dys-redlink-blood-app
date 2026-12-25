import { FiSearch, FiPhone, FiMapPin, FiClock, FiNavigation, FiX } from "react-icons/fi";
import { FaHeartbeat, FaHospital } from "react-icons/fa";
import { DISTRICTS, EMERGENCY_HELPLINES } from "../data/bloodData";
import { getText } from "../data/translations";

export default function BloodBanksView({
  isMobile,
  lang = "en",
  filteredHospitals,
  selectedDistrict,
  setSelectedDistrict,
  bankSearchQuery,
  setBankSearchQuery
}) {
  return (
    <section className={`banks-section ${isMobile ? "banks-section--mobile" : "banks-section--desktop"}`}>
      {/* Emergency Helplines Card */}
      <div className="emergency-helplines-card">
        <div className="helplines-header">
          <FaHeartbeat className="icon-emergency pulse-heart" />
          <h3>{getText(lang, "helplinesTitle")}</h3>
        </div>
        <div className="helplines-grid">
          {EMERGENCY_HELPLINES.map((item) => (
            <div key={item.id} className="helpline-item">
              <div className="helpline-info">
                <h4>{item.title}</h4>
                <p>{item.subtitle}</p>
              </div>
              <a href={`tel:${item.phone}`} className="btn-helpline-call">
                <FiPhone /> {getText(lang, "call")} {item.phone}
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Filter Panel for Blood Banks */}
      <div className="filter-panel">
        <div className="search-input-row">
          <div className="search-box-wrap">
            <FiSearch className="search-icon-inside" />
            <input
              type="text"
              className="search-input-field"
              placeholder={
                isMobile
                  ? getText(lang, "banksSearchMobile")
                  : getText(lang, "banksSearchDesktop")
              }
              value={bankSearchQuery}
              onChange={(e) => setBankSearchQuery(e.target.value)}
            />
            {bankSearchQuery && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => setBankSearchQuery("")}
                title="Clear Search"
                aria-label="Clear Search"
              >
                <FiX />
              </button>
            )}
          </div>
        </div>

        {/* District Filter Chips */}
        <div className="blood-chips-row">
          {!isMobile && (
            <span className="chips-label">
              <FiMapPin /> {getText(lang, "banksDistrictLabel")}
            </span>
          )}
          {DISTRICTS.map((d) => (
            <button
              type="button"
              key={d}
              className={`blood-chip-btn ${selectedDistrict === d ? "active" : ""}`}
              onClick={() => setSelectedDistrict(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Results Status Bar */}
      <div className="results-status-bar">
        <span className="results-count-text">
          {getText(lang, "banksShowing")} <strong>{filteredHospitals.length}</strong>{" "}
          {filteredHospitals.length === 1
            ? getText(lang, "banksCentre")
            : getText(lang, "banksCentres")}
          {selectedDistrict !== "All Districts" && ` • ${selectedDistrict}`}
          {bankSearchQuery && ` "${bankSearchQuery}"`}
        </span>

        {(selectedDistrict !== "All Districts" || bankSearchQuery) && (
          <button
            type="button"
            className="reset-filter-link"
            onClick={() => {
              setSelectedDistrict("All Districts");
              setBankSearchQuery("");
            }}
          >
            {getText(lang, "banksResetFilters")}
          </button>
        )}
      </div>

      {/* Blood Banks Grid */}
      <div className={`blood-banks-grid ${isMobile ? "blood-banks-grid--mobile" : ""}`}>
        {filteredHospitals.map((h) => (
          <article key={h.id} className="bank-card">
            <div>
              <div className="bank-card-header">
                <div className="bank-title-area">
                  <span className="bank-category-badge">{h.category}</span>
                  <h4 className="bank-name">{h.name}</h4>
                </div>
                <div className="bank-icon-wrap">
                  <FaHospital />
                </div>
              </div>

              <div className="bank-status-row">
                <span className="bank-timing">
                  <FiClock /> {h.timing}
                </span>
                <span className="bank-district-tag">{h.district}</span>
              </div>

              <div style={{ margin: "12px 0" }}>
                <p className="bank-address-text">
                  <FiMapPin className="icon-pin" />
                  <span>{h.address}</span>
                </p>
              </div>

              <div>
                <div className="components-label">{getText(lang, "banksComponents")}</div>
                <div className="components-list">
                  {h.components.map((comp, i) => (
                    <span key={i} className="component-chip">
                      {comp}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="bank-actions-row">
              <a href={`tel:${h.phone}`} className="btn-bank-call">
                <FiPhone /> {getText(lang, "call")} {h.phone}
              </a>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  h.name + " " + h.address
                )}`}
                target="_blank"
                rel="noreferrer"
                className="btn-bank-map"
                title="Open in Google Maps"
              >
                <FiNavigation /> {getText(lang, "banksDirections")}
              </a>
            </div>
          </article>
        ))}

        {filteredHospitals.length === 0 && (
          <div className="empty-state-card">
            <div className="empty-icon-wrap">
              <FaHospital />
            </div>
            <h3 className="empty-title">{getText(lang, "banksEmptyTitle")}</h3>
            <p className="empty-subtitle">{getText(lang, "banksEmptyDesc")}</p>
            <button
              type="button"
              className="btn-empty-action"
              onClick={() => {
                setSelectedDistrict("All Districts");
                setBankSearchQuery("");
              }}
            >
              {getText(lang, "banksResetDirectory")}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
