import { useEffect, useState } from "react";
import { FiAlertCircle, FiEdit2, FiEye, FiEyeOff, FiShield, FiX } from "react-icons/fi";
import { FaBroadcastTower } from "react-icons/fa";
import { BLOOD_GROUPS, POPULAR_LOCATIONS, SOS_URGENCY_OPTIONS, getTodayDateString } from "../data/bloodData";

export function SosModal({
  isOpen,
  isMobile,
  isEditing = false,
  onClose,
  sosForm,
  setSosForm,
  isSubmittingSos,
  onSubmit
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
        className={`modal-dialog ${isMobile ? "modal-sheet" : "modal-dialog--sos"}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sos-modal-title"
      >
        {isMobile && <div className="sheet-drag-handle" aria-hidden="true" />}

        <div className="modal-top-bar">
          <div className="modal-icon-wrap modal-icon-wrap--sos">
            {isEditing ? <FiEdit2 /> : <FaBroadcastTower />}
          </div>
          <button
            type="button"
            className="modal-close-x"
            onClick={onClose}
            aria-label="Close SOS modal"
          >
            <FiX />
          </button>
        </div>

        <h3 id="sos-modal-title" className="modal-title">
          {isEditing ? "Edit SOS Alert" : "Broadcast Emergency SOS"}
        </h3>
        <p className="modal-desc">
          {isEditing
            ? "Update patient, hospital, contact, or urgency details for this live SOS alert."
            : "Post an urgent blood requirement. This alert will be broadcasted live to donors across DYS REDLINK (BLOOD DONATION ARMY)."}
        </p>

        <form onSubmit={onSubmit} className="modal-form">
          <div className="modal-two-col">
            <div>
              <label className="form-group-label">Blood Group Needed *</label>
              <select
                className="sort-dropdown modal-input-full"
                value={sosForm.bloodGroup}
                onChange={(e) => setSosForm({ ...sosForm, bloodGroup: e.target.value })}
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-group-label">Units Needed *</label>
              <input
                type="number"
                min="1"
                max="15"
                className="search-input-field modal-input-compact"
                value={sosForm.units}
                onChange={(e) => setSosForm({ ...sosForm, units: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="form-group-label">Patient / Attendant Name *</label>
            <input
              type="text"
              className="search-input-field modal-input-compact"
              placeholder="e.g. Sreejith (Attendant: Rahul)"
              value={sosForm.patientName}
              onChange={(e) => setSosForm({ ...sosForm, patientName: e.target.value })}
              required
            />
          </div>

          <div className="modal-two-col">
            <div>
              <label className="form-group-label">Hospital Name *</label>
              <input
                type="text"
                className="search-input-field modal-input-compact"
                placeholder="e.g. Baby Memorial"
                value={sosForm.hospital}
                onChange={(e) => setSosForm({ ...sosForm, hospital: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="form-group-label">City / District *</label>
              <input
                type="text"
                className="search-input-field modal-input-compact"
                placeholder="e.g. Kozhikode"
                value={sosForm.city}
                onChange={(e) => setSosForm({ ...sosForm, city: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="form-group-label">Attendant Contact Phone *</label>
            <input
              type="tel"
              inputMode="tel"
              className="search-input-field modal-input-compact"
              placeholder="e.g. 9876543210"
              value={sosForm.contactPhone}
              onChange={(e) => setSosForm({ ...sosForm, contactPhone: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="form-group-label">Urgency & Auto-Expire Time</label>
            <select
              className="sort-dropdown modal-input-full"
              value={sosForm.urgency}
              onChange={(e) => setSosForm({ ...sosForm, urgency: e.target.value })}
            >
              {SOS_URGENCY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="modal-actions" style={{ marginTop: "6px" }}>
            <button type="button" className="btn-modal-cancel" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn-modal-delete"
              disabled={isSubmittingSos}
            >
              {isSubmittingSos
                ? isEditing
                  ? "Saving..."
                  : "Broadcasting..."
                : isEditing
                ? "Save Changes"
                : "Broadcast SOS"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function DeleteModal({ isOpen, isMobile, donor, onClose, onConfirm }) {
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
        className={`modal-dialog ${isMobile ? "modal-sheet" : ""}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {isMobile && <div className="sheet-drag-handle" aria-hidden="true" />}

        <div className="modal-icon-wrap">
          <FiAlertCircle />
        </div>
        <h3 className="modal-title">Remove Donor?</h3>
        <p className="modal-desc">
          Are you sure you want to remove this donor from the public network? This action cannot be undone.
        </p>
        {donor && (
          <div className="modal-highlight-box">
            {donor.name} • {donor.blood} ({donor.place})
          </div>
        )}
        <div className="modal-actions">
          <button type="button" className="btn-modal-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-modal-delete" onClick={onConfirm}>
            Yes, Remove
          </button>
        </div>
      </div>
    </div>
  );
}

export function EditDonorModal({
  isOpen,
  isMobile,
  donorForm,
  setDonorForm,
  isSaving,
  onClose,
  onSubmit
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
        className={`modal-dialog ${isMobile ? "modal-sheet" : "modal-dialog--sos"}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-donor-title"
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
            aria-label="Close edit donor modal"
          >
            <FiX />
          </button>
        </div>

        <h3 id="edit-donor-title" className="modal-title">
          Edit Donor Details
        </h3>
        <p className="modal-desc">
          Update donor information. Only Admin can delete records.
        </p>

        <form onSubmit={onSubmit} className="modal-form">
          <div className="modal-two-col">
            <div>
              <label className="form-group-label">Blood Group *</label>
              <select
                className="sort-dropdown modal-input-full"
                value={donorForm.blood}
                onChange={(e) => setDonorForm({ ...donorForm, blood: e.target.value })}
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-group-label">Phone Number *</label>
              <input
                type="tel"
                inputMode="tel"
                maxLength={10}
                className="search-input-field modal-input-compact"
                placeholder="10-digit number"
                value={donorForm.phone}
                onChange={(e) => setDonorForm({ ...donorForm, phone: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="form-group-label">Full Name *</label>
            <input
              type="text"
              className="search-input-field modal-input-compact"
              placeholder="Donor full name"
              value={donorForm.name}
              onChange={(e) => setDonorForm({ ...donorForm, name: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="form-group-label">City / Location *</label>
            <input
              type="text"
              className="search-input-field modal-input-compact"
              placeholder="e.g. Calicut / Kochi"
              value={donorForm.place}
              onChange={(e) => setDonorForm({ ...donorForm, place: e.target.value })}
              required
            />
            <div className="quick-places-row">
              {POPULAR_LOCATIONS.map((loc) => (
                <button
                  type="button"
                  key={loc}
                  className={`quick-place-tag ${
                    donorForm.place.toLowerCase() === loc.toLowerCase() ? "active" : ""
                  }`}
                  onClick={() => setDonorForm({ ...donorForm, place: loc })}
                >
                  {loc}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="form-group-label">
              Last Donated Date <span className="optional-label">(Optional)</span>
            </label>
            <input
              type="date"
              max={getTodayDateString()}
              className="search-input-field modal-input-compact"
              value={donorForm.lastDonatedDate || ""}
              onChange={(e) =>
                setDonorForm({ ...donorForm, lastDonatedDate: e.target.value })
              }
            />
          </div>

          <div className="modal-actions" style={{ marginTop: "6px" }}>
            <button type="button" className="btn-modal-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-modal-save" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminLoginModal({ isOpen, isMobile, onClose, onSignIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setEmail("");
      setPassword("");
      setShowPassword(false);
      setIsSigningIn(false);
      setErrorMsg("");
      return;
    }
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMsg("Please enter both admin email and password.");
      return;
    }
    setIsSigningIn(true);
    setErrorMsg("");
    try {
      const res = await onSignIn(email.trim(), password);
      if (!res?.ok) {
        setErrorMsg(res?.error || "Invalid email or password. Please try again.");
      }
    } finally {
      setIsSigningIn(false);
    }
  };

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
        aria-labelledby="admin-login-title"
      >
        {isMobile && <div className="sheet-drag-handle" aria-hidden="true" />}

        <div className="modal-top-bar">
          <div className="modal-icon-wrap modal-icon-wrap--admin">
            <FiShield />
          </div>
          <button
            type="button"
            className="modal-close-x"
            onClick={onClose}
            aria-label="Close admin login"
          >
            <FiX />
          </button>
        </div>

        <h3 id="admin-login-title" className="modal-title">
          Admin Sign In
        </h3>
        <p className="modal-desc">
          Sign in with your Firebase Admin email &amp; password to unlock Delete, Camp Edit, and CSV Export controls.
        </p>

        <form onSubmit={handleSubmit} className="modal-form">
          <div>
            <label className="form-group-label">Admin Email *</label>
            <input
              type="email"
              className="search-input-field modal-input-compact"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              autoComplete="email"
              autoFocus
              required
            />
          </div>

          <div>
            <label className="form-group-label">Password *</label>
            <div className="admin-pin-input-wrap">
              <input
                type={showPassword ? "text" : "password"}
                className="search-input-field modal-input-compact"
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="admin-pin-eye-btn"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {errorMsg && <p className="modal-inline-error">{errorMsg}</p>}
          </div>

          <div className="modal-actions" style={{ marginTop: "6px" }}>
            <button type="button" className="btn-modal-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-modal-save" disabled={isSigningIn}>
              {isSigningIn ? "Signing In..." : "Sign In"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
