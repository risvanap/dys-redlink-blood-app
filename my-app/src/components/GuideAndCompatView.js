import { useState } from "react";
import { FiAward, FiDroplet, FiCheckCircle, FiUsers, FiHeart, FiShield } from "react-icons/fi";
import { COMPATIBILITY_DATA, BLOOD_GROUPS } from "../data/bloodData";
import { getText } from "../data/translations";
import CampGalleryView from "./CampGalleryView";

export function CompatibilitySection({ isMobile, lang = "en" }) {
  const [selectedGroup, setSelectedGroup] = useState(null);
  const activeRow = COMPATIBILITY_DATA.find((r) => r.group === selectedGroup);

  return (
    <div className="guide-card">
      <h3 className="guide-card-title">
        <FiDroplet style={{ color: "var(--primary)" }} /> {getText(lang, "compatTitle")}
      </h3>
      <p className="guide-card-desc">{getText(lang, "compatDesc")}</p>

      {/* Interactive Quick Selector */}
      <div className="compat-quick-picker">
        {BLOOD_GROUPS.map((bg) => (
          <button
            type="button"
            key={bg}
            className={`blood-chip-btn ${selectedGroup === bg ? "active" : ""}`}
            onClick={() => setSelectedGroup(selectedGroup === bg ? null : bg)}
          >
            {bg}
          </button>
        ))}
      </div>

      {activeRow && (
        <div className="compat-highlight-banner">
          <div>
            <span className="compat-highlight-label">{getText(lang, "compatSelectedGroup")}</span>
            <strong className="compat-highlight-group">{activeRow.group}</strong>
          </div>
          <div className="compat-highlight-cols">
            <div>
              <small>{getText(lang, "compatCanDonateTo")}</small>
              <p>{activeRow.canGive}</p>
            </div>
            <div>
              <small>{getText(lang, "compatCanReceiveFrom")}</small>
              <p>{activeRow.canReceive}</p>
            </div>
          </div>
        </div>
      )}

      {/* Mobile renders stacked cards; PC renders full matrix table */}
      {isMobile ? (
        <div className="compat-mobile-cards">
          {COMPATIBILITY_DATA.map((row) => (
            <div
              key={row.group}
              className={`compat-mobile-card ${selectedGroup === row.group ? "selected" : ""}`}
              onClick={() => setSelectedGroup(selectedGroup === row.group ? null : row.group)}
            >
              <div className="compat-mobile-top">
                <span
                  className={`pill-type ${row.group === "O-" || row.group === "AB+" ? "universal" : ""}`}
                >
                  {row.group}
                </span>
                <span className="compat-role-tag">
                  {row.group === "O-"
                    ? getText(lang, "compatUniversalDonor")
                    : row.group === "AB+"
                    ? getText(lang, "compatUniversalRecipient")
                    : getText(lang, "compatStandardMatch")}
                </span>
              </div>
              <div className="compat-mobile-rows">
                <div>
                  <span className="compat-sub-label">{getText(lang, "compatGivesTo")}</span>
                  <div>
                    {row.canGive.split(", ").map((item, i) => (
                      <span key={i} className="compat-pill">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="compat-sub-label">{getText(lang, "compatReceivesFrom")}</span>
                  <div>
                    {row.canReceive.split(", ").map((item, i) => (
                      <span key={i} className="compat-pill">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="matrix-table-wrap">
          <table className="matrix-table">
            <thead>
              <tr>
                <th>{getText(lang, "compatColGroup")}</th>
                <th>{getText(lang, "compatColGive")}</th>
                <th>{getText(lang, "compatColReceive")}</th>
                <th>{getText(lang, "compatColCategory")}</th>
              </tr>
            </thead>
            <tbody>
              {COMPATIBILITY_DATA.map((row) => (
                <tr
                  key={row.group}
                  className={selectedGroup === row.group ? "matrix-row-selected" : ""}
                  onClick={() => setSelectedGroup(selectedGroup === row.group ? null : row.group)}
                  style={{ cursor: "pointer" }}
                >
                  <td>
                    <span
                      className={`pill-type ${row.group === "O-" || row.group === "AB+" ? "universal" : ""}`}
                    >
                      {row.group}
                    </span>
                  </td>
                  <td>
                    {row.canGive.split(", ").map((item, i) => (
                      <span key={i} className="compat-pill">
                        {item}
                      </span>
                    ))}
                  </td>
                  <td>
                    {row.canReceive.split(", ").map((item, i) => (
                      <span key={i} className="compat-pill">
                        {item}
                      </span>
                    ))}
                  </td>
                  <td>
                    {row.group === "O-" && <strong>{getText(lang, "compatUniversalDonor")}</strong>}
                    {row.group === "AB+" && <strong>{getText(lang, "compatUniversalRecipient")}</strong>}
                    {row.group !== "O-" && row.group !== "AB+" && getText(lang, "compatStandardMatch")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function ChecklistSection({ lang = "en" }) {
  return (
    <div className="guide-card">
      <h3 className="guide-card-title">
        <FiCheckCircle style={{ color: "var(--accent-success)" }} /> {getText(lang, "checklistTitle")}
      </h3>
      <p className="guide-card-desc">{getText(lang, "checklistDesc")}</p>

      <div className="checklist-grid">
        <div className="checklist-item-card">
          <div className="checklist-icon">
            <FiUsers />
          </div>
          <div className="checklist-content">
            <h4>{getText(lang, "checkAgeTitle")}</h4>
            <p>{getText(lang, "checkAgeDesc")}</p>
          </div>
        </div>

        <div className="checklist-item-card">
          <div className="checklist-icon">
            <FiHeart />
          </div>
          <div className="checklist-content">
            <h4>{getText(lang, "checkHealthTitle")}</h4>
            <p>{getText(lang, "checkHealthDesc")}</p>
          </div>
        </div>

        <div className="checklist-item-card">
          <div className="checklist-icon">
            <FiShield />
          </div>
          <div className="checklist-content">
            <h4>{getText(lang, "checkIntervalTitle")}</h4>
            <p>{getText(lang, "checkIntervalDesc")}</p>
          </div>
        </div>

        <div className="checklist-item-card">
          <div className="checklist-icon">
            <FiDroplet />
          </div>
          <div className="checklist-content">
            <h4>{getText(lang, "checkCareTitle")}</h4>
            <p>{getText(lang, "checkCareDesc")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MobileGuideHub({ onOpenPhoto, lang = "en" }) {
  const [subTab, setSubTab] = useState("compatibility");

  return (
    <section className="mobile-guide-hub">
      <div className="segmented-pill-switch segmented-pill-switch--three">
        <button
          type="button"
          className={`segmented-pill-btn ${subTab === "compatibility" ? "active" : ""}`}
          onClick={() => setSubTab("compatibility")}
        >
          <FiDroplet /> {getText(lang, "tabCompat")}
        </button>
        <button
          type="button"
          className={`segmented-pill-btn ${subTab === "checklist" ? "active" : ""}`}
          onClick={() => setSubTab("checklist")}
        >
          <FiCheckCircle /> {getText(lang, "tabChecklist")}
        </button>
        <button
          type="button"
          className={`segmented-pill-btn ${subTab === "camp" ? "active" : ""}`}
          onClick={() => setSubTab("camp")}
        >
          <FiAward /> {getText(lang, "tabCampPhotos")}
        </button>
      </div>

      {subTab === "compatibility" && <CompatibilitySection isMobile={true} lang={lang} />}
      {subTab === "checklist" && <ChecklistSection lang={lang} />}
      {subTab === "camp" && <CampGalleryView isMobile={true} onOpenPhoto={onOpenPhoto} />}
    </section>
  );
}
