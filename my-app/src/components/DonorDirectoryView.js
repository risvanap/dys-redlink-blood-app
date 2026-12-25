import {
  FiSearch,
  FiUserPlus,
  FiPhone,
  FiMapPin,
  FiEdit2,
  FiTrash2,
  FiShare2,
  FiCopy,
  FiCheck,
  FiDroplet,
  FiCheckCircle,
  FiX,
  FiCompass,
  FiGrid,
  FiList,
  FiMessageSquare,
  FiClock,
  FiDownload,
  FiAward,
  FiUserX,
  FiUserCheck,
  FiStar
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import {
  BLOOD_GROUPS,
  getCompatibleDonors,
  isDonatedToday,
  getDonationCount,
  getHeroBadge
} from "../data/bloodData";
import { getText } from "../data/translations";
import DonorCard from "./DonorCard";
import { CampSpotlightStrip } from "./CampGalleryView";
import QuoteSlideshow from "./QuoteSlideshow";
import UpcomingCampBanner from "./UpcomingCampBanner";

export default function DonorDirectoryView({
  isMobile,
  donors,
  filteredDonors,
  loading,
  selectedBlood,
  setSelectedBlood,
  bloodCounts,
  searchQuery,
  setSearchQuery,
  availableOnly = false,
  setAvailableOnly,
  userLocation,
  isLocating,
  detectLocation,
  sortBy,
  setSortBy,
  viewMode,
  setViewMode,
  isAdmin = false,
  copiedId,
  onCopyPhone,
  onShare,
  onShareList,
  onExportCsv,
  onEdit,
  onDelete,
  onToggleUnavailable,
  onOpenThankYou,
  onOpenHistory,
  onNavigateRegister,
  onOpenPhoto,
  onOpenGallery,
  lang = "en",
  compatibleForGroup = null,
  setCompatibleForGroup,
  upcomingCamp,
  campRegistrationsCount = 0,
  onOpenCampPreRegister,
  onOpenEditCamp,
  onOpenViewCampRegs,
  onOpenQrPoster,
  eligibleSoonCount = 0,
  onOpenEligibleSoon
}) {
  const hasActiveFilter =
    selectedBlood !== "ALL" || searchQuery || sortBy !== "default" || availableOnly || Boolean(compatibleForGroup);

  const resetFilters = () => {
    setSelectedBlood("ALL");
    setCompatibleForGroup?.(null);
    setSearchQuery("");
    setSortBy("default");
    setAvailableOnly?.(false);
  };

  return (
    <section className={`directory-section ${isMobile ? "directory-section--mobile" : "directory-section--desktop"}`}>
      {/* Opening Bilingual Blood Donation Photo Banner Slideshow */}
      <QuoteSlideshow variant="overlay" intervalMs={5500} />

      {/* Upcoming Blood Camp Banner & Pre-Registration */}
      {onOpenCampPreRegister && (
        <UpcomingCampBanner
          camp={upcomingCamp}
          registrationsCount={campRegistrationsCount}
          isAdmin={isAdmin}
          lang={lang}
          onOpenPreRegister={onOpenCampPreRegister}
          onOpenEditCamp={onOpenEditCamp}
          onOpenViewRegs={onOpenViewCampRegs}
          onOpenQrPoster={onOpenQrPoster}
        />
      )}

      {compatibleForGroup && (
        <div className="compat-active-banner">
          <span>
            <strong>{getText(lang, "compatibleWith")} {compatibleForGroup}:</strong>{" "}
            {getCompatibleDonors(compatibleForGroup).join(", ")}
          </span>
          <button
            type="button"
            className="compat-clear-btn"
            onClick={() => setCompatibleForGroup?.(null)}
          >
            {getText(lang, "clearFilter")}
          </button>
        </div>
      )}

      {/* Search & Filter Panel */}
      <div className="filter-panel">
        <div className="search-input-row">
          <div className="search-box-wrap">
            <FiSearch className="search-icon-inside" />
            <input
              type="text"
              className="search-input-field"
              placeholder={
                isMobile
                  ? getText(lang, "searchPlaceholderMobile")
                  : getText(lang, "searchPlaceholderDesktop")
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => setSearchQuery("")}
                title="Clear Search"
                aria-label="Clear Search"
              >
                <FiX />
              </button>
            )}
          </div>

          {!isMobile && (
            <div className="view-mode-switch" role="group" aria-label="View mode">
              <button
                type="button"
                className={`view-mode-btn ${viewMode === "grid" ? "active" : ""}`}
                onClick={() => setViewMode("grid")}
                title="Grid Cards View"
              >
                <FiGrid /> {getText(lang, "cards")}
              </button>
              <button
                type="button"
                className={`view-mode-btn ${viewMode === "table" ? "active" : ""}`}
                onClick={() => setViewMode("table")}
                title="Compact Table View"
              >
                <FiList /> {getText(lang, "table")}
              </button>
            </div>
          )}
        </div>

        {/* Blood Group Filter Chips */}
        <div className="blood-chips-row">
          {!isMobile && (
            <span className="chips-label">
              <FiDroplet /> {getText(lang, "groupLabel")}
            </span>
          )}

          <button
            type="button"
            className={`blood-chip-btn ${selectedBlood === "ALL" && !compatibleForGroup ? "active" : ""}`}
            onClick={() => {
              setSelectedBlood("ALL");
              setCompatibleForGroup?.(null);
            }}
          >
            {getText(lang, "all")} <span className="chip-count">{donors.length}</span>
          </button>

          {BLOOD_GROUPS.map((bg) => (
            <button
              type="button"
              key={bg}
              className={`blood-chip-btn ${selectedBlood === bg && !compatibleForGroup ? "active" : ""}`}
              onClick={() => {
                setSelectedBlood(bg);
                setCompatibleForGroup?.(null);
              }}
            >
              {bg} <span className="chip-count">{bloodCounts[bg] || 0}</span>
            </button>
          ))}
        </div>

        {/* Location & Sorting Controls */}
        <div className="location-sort-bar">
          <div className="location-detect-group">
            <button
              type="button"
              className={`btn-detect-loc ${userLocation ? "active" : ""}`}
              onClick={detectLocation}
              disabled={isLocating}
              title="Detect device GPS to sort nearest donors first"
            >
              <FiCompass className={isLocating ? "pulse-heart" : ""} />
              {isLocating
                ? getText(lang, "locating")
                : userLocation
                ? `Near ${userLocation.name}`
                : isMobile
                ? getText(lang, "nearestGps")
                : getText(lang, "sortByDistance")}
            </button>
            {setAvailableOnly && (
              <button
                type="button"
                className={`btn-available-toggle ${availableOnly ? "active" : ""}`}
                onClick={() => setAvailableOnly(!availableOnly)}
                title="Show only donors eligible to donate right now"
              >
                <FiCheckCircle /> {getText(lang, "availableOnly")}
              </button>
            )}
            {userLocation && !isMobile && (
              <span className="user-loc-text">
                <FiCheckCircle style={{ color: "var(--accent-success)" }} /> Nearest sorted
              </span>
            )}
          </div>

          <div className="sort-select-wrap">
            {!isMobile && <label className="sort-select-label">Sort:</label>}
            <select
              className="sort-dropdown"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort donors"
            >
              <option value="default">Default Order</option>
              <option value="nearest">Nearest First</option>
              <option value="newest">Newest First</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Status Header */}
      <div className="results-status-bar">
        <span className="results-count-text">
          {getText(lang, "showing")} <strong>{filteredDonors.length}</strong>{" "}
          {filteredDonors.length === 1 ? getText(lang, "donorWord") : getText(lang, "donorsWord")}
          {selectedBlood !== "ALL" && ` • ${selectedBlood}`}
          {availableOnly && ` • ${getText(lang, "availableOnly")}`}
          {searchQuery && ` matching "${searchQuery}"`}
        </span>

        <div className="results-status-actions">
          {isAdmin && onOpenEligibleSoon && (
            <button
              type="button"
              className="btn-eligible-soon"
              onClick={onOpenEligibleSoon}
              title="Donors finishing 90-day rest within 7 days (Admin Only)"
            >
              <FiClock /> {getText(lang, "eligibleSoonBtn")} ({eligibleSoonCount})
            </button>
          )}
          {isAdmin && filteredDonors.length > 0 && onExportCsv && (
            <button
              type="button"
              className="btn-csv-export"
              onClick={onExportCsv}
              title="Export filtered donor list as Excel/CSV (Admin Only)"
            >
              <FiDownload /> {getText(lang, "exportCsv")}
            </button>
          )}
          {isAdmin && filteredDonors.length > 0 && onShareList && (
            <button
              type="button"
              className="btn-wa-list-share"
              onClick={onShareList}
              title="Share filtered donor list to WhatsApp group (Admin Only)"
            >
              <FaWhatsapp /> {getText(lang, "shareList")}
            </button>
          )}
          {hasActiveFilter && (
            <button type="button" className="reset-filter-link" onClick={resetFilters}>
              {getText(lang, "reset")}
            </button>
          )}
        </div>
      </div>

      {/* Loading Indicator */}
      {loading && (
        <div className="loading-state-card">
          <div className="loading-spinner"></div>
          <p>Syncing live donor directory...</p>
        </div>
      )}

      {/* PC Table View (only on Desktop when Table mode is selected) */}
      {!loading && !isMobile && viewMode === "table" && filteredDonors.length > 0 && (
        <div className="donor-table-wrap">
          <table className="donor-data-table">
            <thead>
              <tr>
                <th>Group</th>
                <th>Donor Name</th>
                <th>Location</th>
                <th>Phone</th>
                <th style={{ textAlign: "right" }}>Quick Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDonors.map((d) => {
                const cleanPhone = (d.phone || "").toString().replace(/\D/g, "");
                const dCount = getDonationCount(d);
                const dHero = getHeroBadge(dCount);
                return (
                  <tr key={d.id}>
                    <td>
                      <span className="table-blood-pill">{d.blood}</span>
                    </td>
                    <td>
                      <div className="table-donor-name">
                        <span>{d.name}</span>
                        <FiCheckCircle className="verified-icon" title="Voluntary Donor" />
                        {dHero && (
                          <span className={`hero-star-badge hero-star-badge--${dHero.tier} eligibility-badge--compact`}>
                            <FiStar /> {dHero.tier === "hero" ? getText(lang, "superHero") : getText(lang, "starDonor")}
                          </span>
                        )}
                        {dCount > 0 && (
                          <button
                            type="button"
                            className="donation-count-pill eligibility-badge--compact"
                            onClick={() => onOpenHistory?.(d)}
                            title={getText(lang, "historyTitle")}
                          >
                            <FiDroplet /> {dCount}
                          </button>
                        )}
                        {d.isUnavailable ? (
                          <span className="eligibility-badge unavailable eligibility-badge--compact">
                            {getText(lang, "unavailable")}
                          </span>
                        ) : d.eligibility && !d.eligibility.isAvailable ? (
                          <span
                            className="eligibility-badge resting eligibility-badge--compact"
                            title={`Eligible on ${d.eligibility.eligibleDateLabel}`}
                          >
                            <FiClock /> {getText(lang, "resting")} ({d.eligibility.daysRemaining}d)
                          </span>
                        ) : (
                          <span className="eligibility-badge available eligibility-badge--compact">
                            {getText(lang, "availableNow")}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="table-location-cell">
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.place || "")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="donor-location-tag"
                        >
                          <FiMapPin className="icon-pin" />
                          <span>{d.place}</span>
                        </a>
                        {d.distance !== null && d.distance !== undefined && (
                          <span className="distance-badge">~{d.distance} km</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="table-phone-cell">
                        <span>+91 {d.phone}</span>
                        <button
                          type="button"
                          className={`copy-phone-btn ${copiedId === d.id ? "copied" : ""}`}
                          onClick={() => onCopyPhone(d.id, d.phone)}
                          title="Copy Number"
                        >
                          {copiedId === d.id ? <FiCheck /> : <FiCopy />}
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="table-actions-cell">
                        <a href={`tel:${d.phone}`} className="table-btn table-btn--call" title="Call">
                          <FiPhone /> Call
                        </a>
                        <a
                          href={`https://wa.me/91${cleanPhone}?text=Hello%20${encodeURIComponent(
                            d.name || ""
                          )},%20urgent%20need%20for%20${encodeURIComponent(d.blood || "")}%20blood%20in%20${encodeURIComponent(
                            d.place || ""
                          )}.`}
                          target="_blank"
                          rel="noreferrer"
                          className="table-btn table-btn--wa"
                          title="WhatsApp"
                        >
                          <FaWhatsapp />
                        </a>
                        <a
                          href={`sms:${cleanPhone}?body=URGENT%20BLOOD%20REQUEST:%20Need%20${encodeURIComponent(
                            d.blood || ""
                          )}%20in%20${encodeURIComponent(d.place || "")}.`}
                          className="table-btn table-btn--sms"
                          title="SMS"
                        >
                          <FiMessageSquare />
                        </a>
                        <button
                          type="button"
                          className="table-btn table-btn--neutral"
                          onClick={() => onShare(d)}
                          title="Share"
                        >
                          <FiShare2 />
                        </button>
                        {onOpenThankYou && isDonatedToday(d.lastDonatedDate) && (
                          <button
                            type="button"
                            className="table-btn table-btn--award"
                            onClick={() => onOpenThankYou(d)}
                            title="Thank You Donor Card (Donated Today)"
                            aria-label={`Thank You card for ${d.name}`}
                          >
                            <FiAward />
                          </button>
                        )}
                        {isAdmin && onToggleUnavailable && (
                          <button
                            type="button"
                            className="table-btn table-btn--neutral"
                            onClick={() => onToggleUnavailable(d)}
                            title={
                              d.isUnavailable
                                ? getText(lang, "markAvailable")
                                : getText(lang, "markUnavailable")
                            }
                          >
                            {d.isUnavailable ? <FiUserCheck /> : <FiUserX />}
                          </button>
                        )}
                        <button
                          type="button"
                          className="table-btn table-btn--edit"
                          onClick={() => onEdit(d)}
                          title="Edit Donor"
                        >
                          <FiEdit2 />
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            className="table-btn table-btn--danger"
                            onClick={() => onDelete(d)}
                            title="Remove (Admin)"
                          >
                            <FiTrash2 />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Donor Cards Grid (Mobile always uses single-col mobile cards; Desktop uses multi-col cards when Grid mode) */}
      {!loading && (isMobile || viewMode === "grid") && (
        <div className={`donors-grid ${isMobile ? "donors-grid--mobile" : "donors-grid--desktop"}`}>
          {filteredDonors.map((d) => (
            <DonorCard
              key={d.id}
              donor={d}
              isAdmin={isAdmin}
              lang={lang}
              copiedId={copiedId}
              onCopyPhone={onCopyPhone}
              onShare={onShare}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleUnavailable={onToggleUnavailable}
              onOpenThankYou={onOpenThankYou}
              onOpenHistory={onOpenHistory}
              variant={isMobile ? "mobile" : "desktop"}
            />
          ))}

          {filteredDonors.length === 0 && (
            <div className="empty-state-card">
              <div className="empty-icon-wrap">
                <FiDroplet />
              </div>
              <h3 className="empty-title">
                {selectedBlood !== "ALL"
                  ? `No donors found for ${selectedBlood}`
                  : "No matching donors found"}
              </h3>
              <p className="empty-subtitle">
                {selectedBlood !== "ALL"
                  ? `Be the first life saver to register under blood group ${selectedBlood} in our community network.`
                  : "Try searching with a different city name or reset the search filter."}
              </p>
              <button type="button" className="btn-empty-action" onClick={onNavigateRegister}>
                <FiUserPlus /> Register as a {selectedBlood !== "ALL" ? selectedBlood : ""} Donor
              </button>
            </div>
          )}
        </div>
      )}

      {/* Camp Recognition & Photos Spotlight */}
      {onOpenPhoto && (
        <CampSpotlightStrip
          onOpenPhoto={onOpenPhoto}
          onOpenGalleryTab={onOpenGallery}
        />
      )}
    </section>
  );
}
