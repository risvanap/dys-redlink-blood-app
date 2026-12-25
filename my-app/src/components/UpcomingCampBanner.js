import { useEffect, useState } from "react";
import {
  FiCalendar,
  FiClock,
  FiDownload,
  FiEdit2,
  FiFileText,
  FiGrid,
  FiMapPin,
  FiPhone,
  FiTrash2,
  FiUserPlus,
  FiUsers,
  FiX
} from "react-icons/fi";
import { BLOOD_GROUPS, normalizePhone10 } from "../data/bloodData";
import { getText } from "../data/translations";

export const DEFAULT_UPCOMING_CAMP = {
  title: "Voluntary Blood Donation Camp",
  date: "Coming Soon (Updates by Admin)",
  time: "9:00 AM – 2:00 PM",
  location: "Palamadam, Wandoor, Malappuram",
  supportBy: "DH Perinthalmanna / DH Nilambur Blood Bank"
};

const TIME_SLOTS = [
  "9:00 AM – 10:30 AM",
  "10:30 AM – 12:00 PM",
  "12:00 PM – 2:00 PM"
];

export default function UpcomingCampBanner({
  camp,
  registrationsCount = 0,
  isAdmin = false,
  lang = "en",
  onOpenPreRegister,
  onOpenEditCamp,
  onOpenViewRegs,
  onOpenQrPoster
}) {
  if (!camp) {
    if (!isAdmin) return null;
    return (
      <section className="camp-banner camp-banner--empty" aria-label="No Upcoming Camp">
        <div className="camp-banner-content">
          <div className="camp-banner-eyebrow">
            <span>{getText(lang, "campEyebrow")}</span>
          </div>
          <p className="camp-support-line" style={{ marginTop: 2 }}>
            {getText(lang, "campNoneText")}
          </p>
        </div>
        <div className="camp-banner-actions">
          {onOpenEditCamp && (
            <button type="button" className="btn-camp-register" onClick={onOpenEditCamp}>
              <FiUserPlus /> {getText(lang, "campAddBtn")}
            </button>
          )}
          {onOpenViewRegs && registrationsCount > 0 && (
            <button type="button" className="btn-camp-list" onClick={onOpenViewRegs}>
              <FiUsers /> {getText(lang, "campRegsBtn")} ({registrationsCount})
            </button>
          )}
        </div>
      </section>
    );
  }

  const data = camp;

  return (
    <section className="camp-banner" aria-label="Upcoming Blood Donation Camp">
      <div className="camp-banner-content">
        <div className="camp-banner-eyebrow">
          <span className="camp-live-dot" />
          <span>{getText(lang, "campEyebrow")}</span>
          {registrationsCount > 0 && (
            <span className="camp-count-pill">
              <FiUsers /> {registrationsCount} {getText(lang, "campRegistered")}
            </span>
          )}
        </div>

        <h3 className="camp-banner-title">{data.title}</h3>

        <div className="camp-meta-row">
          <span className="camp-meta-item">
            <FiCalendar /> {data.date}
          </span>
          <span className="camp-meta-item">
            <FiClock /> {data.time}
          </span>
          <span className="camp-meta-item">
            <FiMapPin /> {data.location}
          </span>
        </div>

        {data.supportBy && (
          <p className="camp-support-line">Supported by: {data.supportBy}</p>
        )}
        {data.note && (
          <p className="camp-support-line">{data.note}</p>
        )}
        {data.contactPhone && (
          <p className="camp-support-line">
            <a
              href={`tel:${String(data.contactPhone).replace(/\D/g, "")}`}
              style={{ color: "inherit", textDecoration: "none", fontWeight: 700 }}
            >
              <FiPhone style={{ verticalAlign: "-2px" }} /> {data.contactPhone}
            </a>
          </p>
        )}
      </div>

      <div className="camp-banner-actions">
        <button
          type="button"
          className="btn-camp-register"
          onClick={onOpenPreRegister}
        >
          <FiUserPlus /> {getText(lang, "campPreRegister")}
        </button>
        {onOpenQrPoster && (
          <button
            type="button"
            className="btn-camp-qr"
            onClick={onOpenQrPoster}
            title="Printable Registration QR Poster"
          >
            <FiGrid /> {getText(lang, "campQrBtn")}
          </button>
        )}
        {isAdmin && onOpenViewRegs && (
          <button
            type="button"
            className="btn-camp-list"
            onClick={onOpenViewRegs}
          >
            <FiUsers /> {getText(lang, "campRegsBtn")} ({registrationsCount})
          </button>
        )}
        {isAdmin && onOpenEditCamp && (
          <button
            type="button"
            className="btn-camp-edit"
            onClick={onOpenEditCamp}
          >
            <FiEdit2 /> {getText(lang, "campEdit")}
          </button>
        )}
      </div>
    </section>
  );
}

export function CampPreRegisterModal({
  isOpen,
  isMobile,
  camp,
  lang = "en",
  isSubmitting,
  onClose,
  onSubmit
}) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    bloodGroup: "O+",
    slot: TIME_SLOTS[0]
  });

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const data = camp || DEFAULT_UPCOMING_CAMP;

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const ok = await onSubmit(form);
    if (ok) {
      setForm({ name: "", phone: "", bloodGroup: "O+", slot: TIME_SLOTS[0] });
    }
  };

  return (
    <div
      className={`modal-overlay ${isMobile ? "modal-overlay--sheet" : ""}`}
      onClick={onClose}
    >
      <div
        className={`modal-dialog ${isMobile ? "modal-sheet" : "modal-dialog--sos"}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="camp-reg-title"
      >
        {isMobile && <div className="sheet-drag-handle" aria-hidden="true" />}

        <div className="modal-top-bar">
          <div className="modal-icon-wrap modal-icon-wrap--sos">
            <FiCalendar />
          </div>
          <button
            type="button"
            className="modal-close-x"
            onClick={onClose}
            aria-label="Close camp registration modal"
          >
            <FiX />
          </button>
        </div>

        <h3 id="camp-reg-title" className="modal-title">
          {getText(lang, "campModalTitle")}
        </h3>
        <p className="modal-desc">{getText(lang, "campModalDesc")}</p>
        <div className="modal-highlight-box" style={{ textAlign: "left", marginBottom: "14px" }}>
          {data.title} • {data.date} • {data.location}
        </div>

        <form onSubmit={handleFormSubmit} className="modal-form">
          <div>
            <label className="form-group-label">Full Name *</label>
            <input
              type="text"
              className="search-input-field modal-input-compact"
              placeholder="e.g. Rahul Menon"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="modal-two-col">
            <div>
              <label className="form-group-label">Phone Number *</label>
              <input
                type="tel"
                inputMode="tel"
                maxLength={10}
                className="search-input-field modal-input-compact"
                placeholder="10-digit number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="form-group-label">Blood Group *</label>
              <select
                className="sort-dropdown modal-input-full"
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="form-group-label">{getText(lang, "campPreferredSlot")}</label>
            <select
              className="sort-dropdown modal-input-full"
              value={form.slot}
              onChange={(e) => setForm({ ...form, slot: e.target.value })}
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div className="modal-actions" style={{ marginTop: "6px" }}>
            <button type="button" className="btn-modal-cancel" onClick={onClose}>
              {getText(lang, "campCancel")}
            </button>
            <button type="submit" className="btn-modal-delete" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : getText(lang, "campSubmit")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function EditCampModal({
  isOpen,
  isMobile,
  camp,
  lang = "en",
  isSaving,
  onClose,
  onSubmit,
  onDeleteCamp
}) {
  const [form, setForm] = useState(camp || DEFAULT_UPCOMING_CAMP);
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(camp || DEFAULT_UPCOMING_CAMP);
      setConfirmRemove(false);
    }
  }, [isOpen, camp]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div
      className={`modal-overlay ${isMobile ? "modal-overlay--sheet" : ""}`}
      onClick={onClose}
    >
      <div
        className={`modal-dialog ${isMobile ? "modal-sheet" : "modal-dialog--sos"}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-camp-title"
      >
        {isMobile && <div className="sheet-drag-handle" aria-hidden="true" />}

        <div className="modal-top-bar">
          <div className="modal-icon-wrap modal-icon-wrap--edit">
            <FiEdit2 />
          </div>
          <button
            type="button"
            className="modal-close-x"
            onClick={onClose}
            aria-label="Close edit camp modal"
          >
            <FiX />
          </button>
        </div>

        <h3 id="edit-camp-title" className="modal-title">
          {getText(lang, "campEditTitle")}
        </h3>

        <form onSubmit={handleSubmit} className="modal-form">
          <div>
            <label className="form-group-label">Camp Title *</label>
            <input
              type="text"
              className="search-input-field modal-input-compact"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="modal-two-col">
            <div>
              <label className="form-group-label">Date *</label>
              <input
                type="text"
                className="search-input-field modal-input-compact"
                placeholder="e.g. 15 Jan 2027"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="form-group-label">Time *</label>
              <input
                type="text"
                className="search-input-field modal-input-compact"
                placeholder="e.g. 9:00 AM – 2:00 PM"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="form-group-label">Location *</label>
            <input
              type="text"
              className="search-input-field modal-input-compact"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="form-group-label">Supported By (Blood Bank)</label>
            <input
              type="text"
              className="search-input-field modal-input-compact"
              value={form.supportBy || ""}
              onChange={(e) => setForm({ ...form, supportBy: e.target.value })}
            />
          </div>

          <div className="modal-two-col">
            <div>
              <label className="form-group-label">Contact Phone</label>
              <input
                type="tel"
                inputMode="tel"
                className="search-input-field modal-input-compact"
                placeholder="e.g. 9876543210"
                value={form.contactPhone || ""}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              />
            </div>
            <div>
              <label className="form-group-label">Note / Extra Info</label>
              <input
                type="text"
                className="search-input-field modal-input-compact"
                placeholder="e.g. Free refreshments"
                value={form.note || ""}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
              />
            </div>
          </div>

          <div className="modal-actions" style={{ marginTop: "6px" }}>
            <button type="button" className="btn-modal-cancel" onClick={onClose}>
              {getText(lang, "campCancel")}
            </button>
            <button type="submit" className="btn-modal-save" disabled={isSaving}>
              {isSaving ? "Saving..." : getText(lang, "campSave")}
            </button>
          </div>

          {camp && onDeleteCamp && (
            <div className="camp-remove-zone">
              {!confirmRemove ? (
                <button
                  type="button"
                  className="btn-camp-remove-trigger"
                  onClick={() => setConfirmRemove(true)}
                  disabled={isSaving}
                >
                  <FiTrash2 /> {getText(lang, "campRemoveBtn")}
                </button>
              ) : (
                <div className="camp-remove-confirm-row">
                  <span>{getText(lang, "campRemoveConfirm")}</span>
                  <div className="camp-remove-confirm-btns">
                    <button
                      type="button"
                      className="btn-camp-remove-yes"
                      onClick={onDeleteCamp}
                      disabled={isSaving}
                    >
                      {getText(lang, "campRemoveYes")}
                    </button>
                    <button
                      type="button"
                      className="btn-camp-remove-no"
                      onClick={() => setConfirmRemove(false)}
                      disabled={isSaving}
                    >
                      {getText(lang, "campCancel")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export function CampRegistrationsModal({
  isOpen,
  isMobile,
  registrations = [],
  camp,
  lang = "en",
  onClose,
  onExportCsv,
  onExportPdf,
  onDeleteReg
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

  const data = camp || DEFAULT_UPCOMING_CAMP;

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
        aria-labelledby="camp-regs-title"
      >
        {isMobile && <div className="sheet-drag-handle" aria-hidden="true" />}

        <div className="modal-top-bar">
          <div className="modal-icon-wrap modal-icon-wrap--admin">
            <FiUsers />
          </div>
          <button
            type="button"
            className="modal-close-x"
            onClick={onClose}
            aria-label="Close camp registrations modal"
          >
            <FiX />
          </button>
        </div>

        <div className="camp-regs-header-row">
          <div>
            <h3 id="camp-regs-title" className="modal-title">
              {getText(lang, "campRegsTitle")} ({registrations.length})
            </h3>
            <p className="modal-desc" style={{ marginBottom: 0 }}>
              {data.title} • {data.date}
            </p>
          </div>
          {registrations.length > 0 && (onExportCsv || onExportPdf) && (
            <div className="camp-regs-export-group">
              {onExportCsv && (
                <button type="button" className="btn-csv-export" onClick={onExportCsv}>
                  <FiDownload /> {getText(lang, "campRegsExport")}
                </button>
              )}
              {onExportPdf && (
                <button type="button" className="btn-pdf-export" onClick={onExportPdf}>
                  <FiFileText /> {getText(lang, "campRegsExportPdf")}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="camp-regs-list-wrap">
          {registrations.length === 0 ? (
            <p className="camp-regs-empty">{getText(lang, "campRegsEmpty")}</p>
          ) : (
            <div className="camp-regs-list">
              {registrations.map((reg) => {
                const phone = normalizePhone10(reg.phone);
                return (
                  <div key={reg.id} className="camp-reg-item">
                    <div className="camp-reg-left">
                      <span className="table-blood-pill">{reg.bloodGroup || "?"}</span>
                      <div>
                        <strong className="camp-reg-name">{reg.name}</strong>
                        <div className="camp-reg-meta">
                          <a href={`tel:${phone}`}>
                            <FiPhone /> +91 {phone}
                          </a>
                          {reg.slot && (
                            <span>
                              <FiClock /> {reg.slot}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    {onDeleteReg && (
                      <button
                        type="button"
                        className="donor-card-menu-btn"
                        onClick={() => onDeleteReg(reg)}
                        title={getText(lang, "campRegsRemove")}
                        aria-label={`Remove ${reg.name}`}
                      >
                        <FiTrash2 />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="modal-actions" style={{ marginTop: "14px" }}>
          <button type="button" className="btn-modal-cancel" onClick={onClose}>
            {getText(lang, "campCancel")}
          </button>
        </div>
      </div>
    </div>
  );
}
