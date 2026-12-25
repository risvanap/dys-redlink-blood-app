import { useState, useEffect, useMemo, useRef } from "react";
import { db, auth } from "./firebase";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "firebase/auth";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  doc,
  getDocs,
  onSnapshot
} from "firebase/firestore";
import { FiAlertCircle, FiCheckCircle, FiInfo } from "react-icons/fi";
import "./App.css";

import {
  BLOOD_GROUPS,
  HOSPITALS_DATA,
  calculateDistance,
  getCoordsForPlace,
  computeSosExpiryIso,
  isSosExpired,
  normalizePhone10,
  getDonorEligibility,
  getCompatibleDonors,
  isDonatedToday,
  getTodayDateString,
  getDonationHistory,
  getDonationCount
} from "./data/bloodData";
import { useViewport } from "./hooks/useViewport";
import DesktopLayout from "./layouts/DesktopLayout";
import MobileLayout from "./layouts/MobileLayout";
import DonorDirectoryView from "./components/DonorDirectoryView";
import SosAlertsView from "./components/SosAlertsView";
import RegisterDonorView from "./components/RegisterDonorView";
import BloodBanksView from "./components/BloodBanksView";
import {
  CompatibilitySection,
  ChecklistSection,
  MobileGuideHub
} from "./components/GuideAndCompatView";
import {
  SosModal,
  DeleteModal,
  EditDonorModal,
  AdminLoginModal
} from "./components/Modals";
import CampGalleryView, { GalleryLightbox } from "./components/CampGalleryView";
import {
  DEFAULT_UPCOMING_CAMP,
  CampPreRegisterModal,
  EditCampModal,
  CampRegistrationsModal
} from "./components/UpcomingCampBanner";
import ThankYouCardModal from "./components/ThankYouCardModal";
import SosPosterModal from "./components/SosPosterModal";
import DonationHistoryModal from "./components/DonationHistoryModal";
import QrPosterModal from "./components/QrPosterModal";
import EligibleSoonModal from "./components/EligibleSoonModal";

function App() {
  const { isMobile } = useViewport(900);

  // Theme state
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem("blood_theme") === "dark";
  });

  // Language state: 'en' | 'ml'
  const [lang, setLang] = useState(() => {
    return localStorage.getItem("redlink_lang") === "ml" ? "ml" : "en";
  });
  const toggleLang = () => setLang((prev) => (prev === "en" ? "ml" : "en"));

  // PWA Install Prompt state
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isAppInstalled, setIsAppInstalled] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(display-mode: standalone)").matches;
  });

  // Upcoming Blood Camp & Pre-Registration state
  const [upcomingCamp, setUpcomingCamp] = useState(DEFAULT_UPCOMING_CAMP);
  const [campRegistrations, setCampRegistrations] = useState([]);
  const [isCampPreRegOpen, setIsCampPreRegOpen] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get("camp") === "register";
    } catch {
      return false;
    }
  });
  const [isEditCampOpen, setIsEditCampOpen] = useState(false);
  const [isCampRegsOpen, setIsCampRegsOpen] = useState(false);
  const [isSubmittingCampReg, setIsSubmittingCampReg] = useState(false);
  const [isSavingCamp, setIsSavingCamp] = useState(false);

  // Compatible blood group filter triggered from SOS card
  const [compatibleForGroup, setCompatibleForGroup] = useState(null);

  // Shareable Thank You Donor Card, SOS Poster, Donation History & QR Poster modals
  const [thankYouDonor, setThankYouDonor] = useState(null);
  const [isSavingThankYouPhoto, setIsSavingThankYouPhoto] = useState(false);
  const [sosPosterReq, setSosPosterReq] = useState(null);
  const [historyDonor, setHistoryDonor] = useState(null);
  const [isQrPosterOpen, setIsQrPosterOpen] = useState(false);
  const [isEligibleSoonOpen, setIsEligibleSoonOpen] = useState(false);

  // Active tab: read ?tab= from URL so scanned QR codes open Register directly
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const param = new URLSearchParams(window.location.search).get("tab");
      const allowed = ["find", "sos", "register", "blood-banks", "compatibility", "guide", "gallery"];
      if (param && allowed.includes(param)) return param;
    } catch {}
    return "find";
  });

  // Desktop view mode: 'grid' | 'table'
  const [viewMode, setViewMode] = useState("grid");

  // Donors & live database state
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & filter state
  const [selectedBlood, setSelectedBlood] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);

  // Hospital and blood bank filter state
  const [selectedDistrict, setSelectedDistrict] = useState("All Districts");
  const [bankSearchQuery, setBankSearchQuery] = useState("");

  // Geolocation & distance sorting state
  const [userLocation, setUserLocation] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const [sortBy, setSortBy] = useState("default");

  // Emergency SOS Broadcast state
  const [urgentRequests, setUrgentRequests] = useState([]);
  const [sosSyncRetryKey, setSosSyncRetryKey] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const expiredCleanupIdsRef = useRef(new Set());
  const [isSosModalOpen, setIsSosModalOpen] = useState(false);
  const [isSubmittingSos, setIsSubmittingSos] = useState(false);
  const [sosForm, setSosForm] = useState({
    patientName: "",
    bloodGroup: "O+",
    units: "1",
    hospital: "",
    city: "",
    contactPhone: "",
    urgency: "Critical (Immediate)"
  });

  // Registration form fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [blood, setBlood] = useState("");
  const [place, setPlace] = useState("");
  const [lastDonatedDate, setLastDonatedDate] = useState("");
  const [consent, setConsent] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // In-App Toast notification system
  const [toasts, setToasts] = useState([]);

  // Delete confirmation dialog modal state
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, donor: null });

  // Admin permission state (backed by Firebase Authentication)
  const [adminUser, setAdminUser] = useState(null);
  const isAdmin = Boolean(adminUser);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  // Edit Donor & Edit SOS modal states (available to all users)
  const [editingDonorId, setEditingDonorId] = useState(null);
  const [editDonorForm, setEditDonorForm] = useState({
    name: "",
    phone: "",
    blood: "O+",
    place: "",
    lastDonatedDate: ""
  });
  const [isSavingDonor, setIsSavingDonor] = useState(false);
  const [editingSos, setEditingSos] = useState(null);

  // 1-Click Copy feedback state
  const [copiedId, setCopiedId] = useState(null);

  // Gallery photo lightbox index (null when closed)
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // Apply theme to document element and sync with localStorage
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", isDarkMode ? "dark" : "light");
    localStorage.setItem("blood_theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  // Apply language attribute & persist
  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
    localStorage.setItem("redlink_lang", lang);
  }, [lang]);

  // Listen to Firebase Auth state for Admin access
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setAdminUser(user || null);
    });
    return () => unsubAuth();
  }, []);

  // Capture PWA beforeinstallprompt event
  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => {
      setIsAppInstalled(true);
      setDeferredPrompt(null);
      showToast("success", "DYS REDLINK installed on your device!");
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === "accepted") {
          setIsAppInstalled(true);
        }
      } catch {}
      setDeferredPrompt(null);
      return;
    }
    showToast(
      "info",
      lang === "ml"
        ? "ഇൻസ്റ്റാൾ ചെയ്യാൻ ബ്രൗസർ മെനുവിൽ (⋮ / Share) → 'Add to Home screen' ടാപ്പ് ചെയ്യൂ."
        : "To install: tap browser menu (⋮ / Share) → Add to Home screen."
    );
  };

  // Toast generator helper
  const showToast = (type, message) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Real-time Firestore sync for donors
  useEffect(() => {
    setLoading(true);
    const unsubscribe = onSnapshot(
      collection(db, "donors"),
      (snapshot) => {
        const list = [];
        snapshot.forEach((docSnapshot) => {
          list.push({ ...docSnapshot.data(), id: docSnapshot.id });
        });
        setDonors(list);
        setLoading(false);
      },
      (error) => {
        console.error("Firestore error:", error);
        showToast("error", "Unable to connect to live donor database.");
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // Real-time Emergency SOS Requests listener (auto-recovers via sosSyncRetryKey)
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "urgent_requests"),
      (snapshot) => {
        const list = [];
        snapshot.forEach((docSnap) => {
          list.push({ ...docSnap.data(), id: docSnap.id });
        });
        list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setUrgentRequests(list);
      },
      (err) => {
        console.warn("Could not sync urgent requests:", err);
      }
    );
    return () => unsub();
  }, [sosSyncRetryKey]);

  // Refresh SOS list when switching to the SOS tab in case listener was stale
  useEffect(() => {
    if (activeTab !== "sos" || typeof getDocs !== "function") return;
    let cancelled = false;
    getDocs(collection(db, "urgent_requests"))
      .then((snapshot) => {
        if (cancelled || !snapshot) return;
        const list = [];
        snapshot.forEach((docSnap) => {
          list.push({ ...docSnap.data(), id: docSnap.id });
        });
        list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setUrgentRequests(list);
      })
      .catch((err) => {
        console.warn("SOS tab refresh error:", err);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  // Live 30-second clock tick so expired SOS alerts disappear automatically in real time
  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  // Real-time sync for upcoming camp config & pre-registrations (gracefully optional)
  useEffect(() => {
    const unsubCamp = onSnapshot(
      doc(db, "upcoming_camp", "next"),
      (docSnap) => {
        if (docSnap && typeof docSnap.exists === "function" && docSnap.exists()) {
          const data = docSnap.data();
          if (data?.isRemoved) {
            setUpcomingCamp(null);
          } else {
            setUpcomingCamp({ ...DEFAULT_UPCOMING_CAMP, ...data });
          }
        }
      },
      () => {
        // Keep default camp details if collection rules aren't configured yet
      }
    );
    const unsubRegs = onSnapshot(
      collection(db, "camp_registrations"),
      (snapshot) => {
        if (!snapshot || typeof snapshot.forEach !== "function") return;
        const list = [];
        snapshot.forEach((docSnap) => {
          list.push({ ...docSnap.data(), id: docSnap.id });
        });
        setCampRegistrations(list);
      },
      () => {
        // Silently ignore if Firestore rules haven't enabled camp_registrations yet
      }
    );
    return () => {
      unsubCamp();
      unsubRegs();
    };
  }, []);

  // Handle camp pre-registration
  const handleCampPreRegister = async (form) => {
    const cleanPhone = normalizePhone10(form.phone);
    if (!form.name?.trim()) {
      showToast("error", "Please enter your full name.");
      return false;
    }
    if (!cleanPhone || cleanPhone.length < 10) {
      showToast("error", "Please enter a valid 10-digit phone number.");
      return false;
    }
    if (campRegistrations.some((r) => normalizePhone10(r.phone) === cleanPhone)) {
      showToast("info", "This phone number is already pre-registered for the camp.");
      return false;
    }

    setIsSubmittingCampReg(true);
    const payload = {
      name: form.name.trim(),
      phone: cleanPhone,
      bloodGroup: form.bloodGroup || "O+",
      slot: form.slot || "",
      campDate: upcomingCamp.date || "",
      createdAt: new Date().toISOString()
    };
    try {
      const ref = await addDoc(collection(db, "camp_registrations"), payload);
      setCampRegistrations((prev) => [{ ...payload, id: ref?.id || `reg-${Date.now()}` }, ...prev]);
      showToast("success", `Pre-registered ${payload.name} for the blood camp!`);
      setIsCampPreRegOpen(false);
      return true;
    } catch (err) {
      console.warn("Camp pre-registration error:", err);
      const msg =
        err?.code === "permission-denied"
          ? "Update Firestore Rules to allow 'camp_registrations' writes."
          : "Could not save pre-registration. Please try again.";
      showToast("error", msg);
      return false;
    } finally {
      setIsSubmittingCampReg(false);
    }
  };

  // Admin: update upcoming camp details
  const handleSaveCampDetails = async (campData) => {
    if (!isAdmin) return;
    setIsSavingCamp(true);
    const payload = {
      title: campData.title?.trim() || DEFAULT_UPCOMING_CAMP.title,
      date: campData.date?.trim() || DEFAULT_UPCOMING_CAMP.date,
      time: campData.time?.trim() || DEFAULT_UPCOMING_CAMP.time,
      location: campData.location?.trim() || DEFAULT_UPCOMING_CAMP.location,
      supportBy: campData.supportBy?.trim() || "",
      contactPhone: campData.contactPhone?.trim() || "",
      note: campData.note?.trim() || "",
      isRemoved: false,
      updatedAt: new Date().toISOString()
    };
    try {
      await setDoc(doc(db, "upcoming_camp", "next"), payload);
      setUpcomingCamp(payload);
      setIsEditCampOpen(false);
      showToast("success", "Upcoming blood camp details updated!");
    } catch (err) {
      console.warn("Save camp error:", err);
      setUpcomingCamp(payload);
      setIsEditCampOpen(false);
      showToast(
        "info",
        "Updated locally. Add 'upcoming_camp' rule in Firestore to sync across devices."
      );
    } finally {
      setIsSavingCamp(false);
    }
  };

  // Admin: remove/hide upcoming camp details across all devices
  const handleDeleteCamp = async () => {
    if (!isAdmin) return;
    setIsSavingCamp(true);
    try {
      await setDoc(doc(db, "upcoming_camp", "next"), {
        isRemoved: true,
        updatedAt: new Date().toISOString()
      });
      setUpcomingCamp(null);
      setIsEditCampOpen(false);
      showToast("info", "Upcoming camp details removed.");
    } catch (err) {
      console.warn("Remove camp error:", err);
      setUpcomingCamp(null);
      setIsEditCampOpen(false);
      showToast("info", "Removed locally.");
    } finally {
      setIsSavingCamp(false);
    }
  };

  // Automatically remove expired SOS records from Firestore & local list
  useEffect(() => {
    const expiredDocs = urgentRequests.filter((req) => isSosExpired(req, nowMs));
    if (expiredDocs.length === 0) return;

    expiredDocs.forEach((req) => {
      if (!req.id || expiredCleanupIdsRef.current.has(req.id)) return;
      expiredCleanupIdsRef.current.add(req.id);
      deleteDoc(doc(db, "urgent_requests", req.id)).catch((err) => {
        console.warn("Could not auto-delete expired SOS:", err);
      });
    });

    setUrgentRequests((prev) => prev.filter((req) => !isSosExpired(req, nowMs)));
  }, [urgentRequests, nowMs]);

  // Only active (unexpired) real live SOS alerts from Firestore are shown
  const displaySosRequests = useMemo(() => {
    return urgentRequests.filter((req) => !isSosExpired(req, nowMs));
  }, [urgentRequests, nowMs]);

  // Geolocation detector
  const detectLocation = () => {
    if (!navigator.geolocation) {
      showToast("error", "Geolocation is not supported by your browser.");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          name: "Your GPS"
        });
        setSortBy("nearest");
        setIsLocating(false);
        showToast("success", "Location detected! Sorting donors by nearest distance.");
      },
      (err) => {
        console.warn("Geolocation fallback:", err);
        setUserLocation({ lat: 11.2588, lng: 75.7804, name: "Calicut Hub" });
        setSortBy("nearest");
        setIsLocating(false);
        showToast("info", "Using Central Calicut for nearest distance sorting.");
      },
      { timeout: 7000 }
    );
  };

  const resetSosForm = () => {
    setSosForm({
      patientName: "",
      bloodGroup: "O+",
      units: "1",
      hospital: "",
      city: "",
      contactPhone: "",
      urgency: "Critical (Immediate)"
    });
  };

  const openCreateSosModal = () => {
    setEditingSos(null);
    resetSosForm();
    setIsSosModalOpen(true);
  };

  const openEditSosModal = (req) => {
    setEditingSos(req);
    setSosForm({
      patientName: req.patientName || "",
      bloodGroup: req.bloodGroup || "O+",
      units: req.units || "1",
      hospital: req.hospital || "",
      city: req.city || "",
      contactPhone: req.contactPhone || "",
      urgency: req.urgency || "Critical (Immediate)"
    });
    setIsSosModalOpen(true);
  };

  // Submit or Edit Emergency SOS Request
  const handlePostSos = async (e) => {
    e?.preventDefault();
    if (!sosForm.patientName || !sosForm.hospital || !sosForm.contactPhone) {
      showToast("error", "Please fill all required SOS fields.");
      return;
    }
    setIsSubmittingSos(true);
    const createdAtIso = editingSos?.createdAt || new Date().toISOString();
    const sosPayload = {
      patientName: sosForm.patientName.trim(),
      bloodGroup: sosForm.bloodGroup,
      units: sosForm.units,
      hospital: sosForm.hospital.trim(),
      city: sosForm.city.trim() || "Kerala",
      contactPhone: sosForm.contactPhone.replace(/\D/g, ""),
      urgency: sosForm.urgency,
      createdAt: createdAtIso,
      expiresAt: computeSosExpiryIso(createdAtIso, sosForm.urgency)
    };
    try {
      if (editingSos?.id) {
        await updateDoc(doc(db, "urgent_requests", editingSos.id), sosPayload);
        setUrgentRequests((prev) =>
          prev.map((item) =>
            item.id === editingSos.id ? { ...sosPayload, id: editingSos.id } : item
          )
        );
        showToast("success", "SOS Alert updated successfully.");
        setEditingSos(null);
      } else {
        const docRef = await addDoc(collection(db, "urgent_requests"), sosPayload);
        const createdId = docRef?.id || `sos-${Date.now()}`;
        setUrgentRequests((prev) => [
          { ...sosPayload, id: createdId },
          ...prev.filter((item) => item.id !== createdId)
        ]);
        setSosSyncRetryKey((k) => k + 1);
        showToast("success", "Urgent SOS Blood Request broadcasted live!");
        setActiveTab("sos");
      }
      setIsSosModalOpen(false);
      resetSosForm();
    } catch (err) {
      console.error("SOS submission error:", err);
      const msg =
        err?.code === "permission-denied"
          ? "Firebase permission denied for 'urgent_requests'. Update Firestore Rules to allow SOS posts."
          : "Failed to save SOS. Check connection.";
      showToast("error", msg);
    } finally {
      setIsSubmittingSos(false);
    }
  };

  // Remove SOS Alert (Admin Only)
  const handleResolveSos = async (req) => {
    if (!isAdmin) {
      showToast("error", "Admin login required to delete SOS alerts.");
      return;
    }
    if (!req?.id || req.isSample) return;
    try {
      await deleteDoc(doc(db, "urgent_requests", req.id));
      setUrgentRequests((prev) => prev.filter((item) => item.id !== req.id));
      showToast("success", `SOS request for ${req.patientName} removed.`);
    } catch (err) {
      console.error("Error resolving SOS:", err);
      showToast("error", "Could not remove SOS request.");
    }
  };

  // Share SOS alert
  const handleShareSos = async (req) => {
    const shareText = `🚨 URGENT BLOOD SOS:\n🩸 Group: ${req.bloodGroup} (${req.units} unit(s))\n🏥 Hospital: ${req.hospital}, ${req.city}\n👤 Patient/Attendant: ${req.patientName}\n📞 Contact: ${req.contactPhone}\nShared via DYS REDLINK (BLOOD DONATION ARMY).`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Urgent ${req.bloodGroup} Blood Needed`,
          text: shareText
        });
      } catch (err) {
        // Cancelled
      }
    } else {
      navigator.clipboard.writeText(shareText);
      showToast("info", "SOS alert copied! Paste in WhatsApp or SMS.");
    }
  };

  // Compute counts per blood group dynamically
  const bloodCounts = useMemo(() => {
    const counts = {};
    BLOOD_GROUPS.forEach((bg) => (counts[bg] = 0));
    donors.forEach((d) => {
      if (d.blood && counts[d.blood] !== undefined) {
        counts[d.blood]++;
      }
    });
    return counts;
  }, [donors]);

  // Admin: export camp pre-registrations CSV
  const handleExportCampRegsCsv = () => {
    if (!isAdmin || !campRegistrations.length) return;
    const escapeCsv = (val) => {
      const s = String(val ?? "");
      const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const headers = ["Sl No", "Name", "Blood Group", "Phone", "Time Slot", "Registered At"];
    const rows = campRegistrations.map((r, i) => [
      i + 1,
      r.name || "",
      r.bloodGroup || "",
      normalizePhone10(r.phone),
      r.slot || "",
      r.createdAt || ""
    ]);
    const csvContent =
      "\uFEFF" +
      [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `dys-redlink-camp-registrations-${today}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("success", `Exported ${campRegistrations.length} camp registration(s)!`);
  };

  // Admin: export camp pre-registrations as print-ready PDF (supports Malayalam cleanly)
  const handleExportCampRegsPdf = () => {
    if (!isAdmin || !campRegistrations.length) return;
    const escapeHtml = (val) =>
      String(val ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    const camp = upcomingCamp || DEFAULT_UPCOMING_CAMP;
    const generatedAt = new Date().toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
    const rowsHtml = campRegistrations
      .map(
        (r, i) => `
          <tr>
            <td style="text-align:center;">${i + 1}</td>
            <td><strong>${escapeHtml(r.name || "")}</strong></td>
            <td style="text-align:center;"><span class="bg-pill">${escapeHtml(r.bloodGroup || "?")}</span></td>
            <td>+91 ${escapeHtml(normalizePhone10(r.phone))}</td>
            <td>${escapeHtml(r.slot || "-")}</td>
            <td style="width:90px;"></td>
          </tr>`
      )
      .join("");

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>DYS REDLINK - Camp Pre-Registrations</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', 'Noto Sans Malayalam', Arial, sans-serif; color: #0f172a; margin: 0; padding: 18px; background: #fff; }
    .header { border-bottom: 3px solid #be123c; padding-bottom: 12px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; }
    .brand { color: #be123c; font-size: 20px; font-weight: 900; letter-spacing: 0.02em; }
    .sub { font-size: 11px; font-weight: 700; color: #475569; margin-top: 2px; }
    .meta { text-align: right; font-size: 11px; color: #334155; }
    .camp-box { background: #fff1f2; border: 1px solid #fecdd3; border-radius: 8px; padding: 10px 14px; margin-bottom: 14px; font-size: 12px; }
    .camp-box strong { color: #9f1239; font-size: 14px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th { background: #0f172a; color: #fff; padding: 8px 10px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.03em; }
    td { padding: 8px 10px; border-bottom: 1px solid #cbd5e1; vertical-align: middle; }
    tr:nth-child(even) td { background: #f8fafc; }
    .bg-pill { display: inline-block; background: #fee2e2; color: #be123c; font-weight: 800; padding: 2px 8px; border-radius: 999px; font-size: 11px; }
    .footer { margin-top: 16px; font-size: 10px; color: #64748b; display: flex; justify-content: space-between; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">DYS REDLINK • BLOOD DONATION ARMY</div>
      <div class="sub">CAMP PRE-REGISTRATIONS LIST (${campRegistrations.length} REGISTERED)</div>
    </div>
    <div class="meta">Generated: ${escapeHtml(generatedAt)}</div>
  </div>
  <div class="camp-box">
    <strong>${escapeHtml(camp.title)}</strong><br/>
    Date: ${escapeHtml(camp.date)} &nbsp;|&nbsp; Time: ${escapeHtml(camp.time)} &nbsp;|&nbsp; Location: ${escapeHtml(camp.location)}
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:48px;text-align:center;">Sl</th>
        <th>Donor Name</th>
        <th style="width:90px;text-align:center;">Group</th>
        <th style="width:130px;">Phone</th>
        <th style="width:150px;">Time Slot</th>
        <th style="width:90px;">Sign / Tick</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="footer">
    <span>DYS REDLINK • Connect • Donate • Save Lives</span>
    <span>dys-redlink-blood-app.vercel.app</span>
  </div>
</body>
</html>`;

    // Popup-free print-to-PDF using a hidden iframe (works on iOS Safari, Android & Desktop)
    try {
      const iframe = document.createElement("iframe");
      iframe.setAttribute("aria-hidden", "true");
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      iframe.style.visibility = "hidden";
      document.body.appendChild(iframe);

      const docObj = iframe.contentDocument || iframe.contentWindow?.document;
      if (!docObj) {
        iframe.remove();
        showToast("error", "Could not prepare PDF print view on this browser.");
        return;
      }
      docObj.open();
      docObj.write(html);
      docObj.close();

      const cleanup = () => {
        setTimeout(() => {
          try {
            iframe.remove();
          } catch {}
        }, 1500);
      };

      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          showToast("info", "Choose 'Save as PDF' in the print dialog to download.");
        } catch {
          showToast("error", "Could not open print dialog on this device.");
        } finally {
          cleanup();
        }
      }, 250);
    } catch (err) {
      console.error("PDF export error:", err);
      showToast("error", "Could not export PDF right now.");
    }
  };

  // Admin: remove a camp pre-registration
  const handleDeleteCampReg = async (reg) => {
    if (!isAdmin || !reg?.id) return;
    try {
      await deleteDoc(doc(db, "camp_registrations", reg.id));
      setCampRegistrations((prev) => prev.filter((item) => item.id !== reg.id));
      showToast("info", `Removed pre-registration for ${reg.name}.`);
    } catch (err) {
      console.error("Delete camp reg error:", err);
      showToast("error", "Could not remove pre-registration.");
    }
  };

  // Jump from SOS card to compatible donors in directory
  const handleFindCompatibleFromSos = (recipientGroup) => {
    const groups = getCompatibleDonors(recipientGroup);
    setCompatibleForGroup(recipientGroup);
    setSelectedBlood("ALL");
    setSearchQuery("");
    setActiveTab("find");
    showToast(
      "info",
      `Showing compatible donors for ${recipientGroup}: ${groups.join(", ")}`
    );
  };

  // Filter and sort donors
  const filteredDonors = useMemo(() => {
    const compatGroups = compatibleForGroup ? getCompatibleDonors(compatibleForGroup) : null;
    let result = donors.filter((d) => {
      const donorBg = (d.blood || "").toUpperCase();
      const matchesBlood = compatGroups
        ? compatGroups.includes(donorBg)
        : selectedBlood === "ALL" || donorBg === selectedBlood.toUpperCase();
      const query = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !query ||
        (d.place && d.place.toLowerCase().includes(query)) ||
        (d.name && d.name.toLowerCase().includes(query)) ||
        (d.phone && d.phone.includes(query));
      return matchesBlood && matchesQuery;
    });

    result = result.map((d) => {
      let distance = null;
      if (userLocation) {
        const coords = getCoordsForPlace(d.place);
        if (coords) {
          distance = calculateDistance(
            userLocation.lat,
            userLocation.lng,
            coords.lat,
            coords.lng
          );
        }
      }
      const eligibility = getDonorEligibility(d.lastDonatedDate, nowMs);
      return { ...d, distance, eligibility };
    });

    if (availableOnly) {
      result = result.filter((d) => d.eligibility.isAvailable && !d.isUnavailable);
    }

    if (sortBy === "nearest") {
      result.sort((a, b) => {
        if (a.distance !== null && b.distance !== null) return a.distance - b.distance;
        if (a.distance !== null) return -1;
        if (b.distance !== null) return 1;
        return 0;
      });
    } else if (sortBy === "name") {
      result.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    } else if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }

    return result;
  }, [donors, selectedBlood, compatibleForGroup, searchQuery, userLocation, sortBy, availableOnly, nowMs]);

  // Admin-only list of donors finishing 90-day rest within the next 7 days
  const eligibleSoonDonors = useMemo(() => {
    return donors
      .filter((d) => !d.isUnavailable)
      .map((d) => ({ ...d, eligibility: getDonorEligibility(d.lastDonatedDate, nowMs) }))
      .filter((d) => !d.eligibility.isAvailable && d.eligibility.daysRemaining <= 7)
      .sort((a, b) => a.eligibility.daysRemaining - b.eligibility.daysRemaining);
  }, [donors, nowMs]);

  // Filter hospitals and certified blood banks
  const filteredHospitals = useMemo(() => {
    return HOSPITALS_DATA.filter((h) => {
      const matchesDistrict =
        selectedDistrict === "All Districts" ||
        h.district.toLowerCase() === selectedDistrict.toLowerCase();
      const query = bankSearchQuery.trim().toLowerCase();
      const matchesQuery =
        !query ||
        h.name.toLowerCase().includes(query) ||
        h.address.toLowerCase().includes(query) ||
        h.district.toLowerCase().includes(query) ||
        h.components.some((c) => c.toLowerCase().includes(query));
      return matchesDistrict && matchesQuery;
    });
  }, [selectedDistrict, bankSearchQuery]);

  // Handle donor registration
  const handleRegister = async (e) => {
    e?.preventDefault();

    if (!name.trim()) {
      showToast("error", "Please enter the donor's full name.");
      return;
    }
    const cleanPhone = normalizePhone10(phone);
    if (!cleanPhone || cleanPhone.length < 10) {
      showToast("error", "Please enter a valid 10-digit phone number.");
      return;
    }
    const duplicate = donors.find((d) => normalizePhone10(d.phone) === cleanPhone);
    if (duplicate) {
      showToast(
        "error",
        `Phone ${cleanPhone} is already registered for ${duplicate.name} (${duplicate.blood}).`
      );
      return;
    }
    if (!blood) {
      showToast("error", "Please select your blood group.");
      return;
    }
    if (!place.trim()) {
      showToast("error", "Please enter your city / location.");
      return;
    }
    if (!consent) {
      showToast("error", "Please accept the consent to be contacted in emergencies.");
      return;
    }

    setIsSubmitting(true);
    const trimmedDate = lastDonatedDate || "";
    const newDonorPayload = {
      name: name.trim(),
      phone: cleanPhone,
      blood: blood.trim(),
      place: place.trim(),
      lastDonatedDate: trimmedDate,
      donationHistory: trimmedDate ? [trimmedDate] : [],
      donationCount: trimmedDate ? 1 : 0,
      createdAt: new Date().toISOString()
    };
    try {
      const ref = await addDoc(collection(db, "donors"), newDonorPayload);

      showToast("success", `Thank you! ${name.trim()} is now registered as a ${blood} donor.`);
      if (isDonatedToday(newDonorPayload.lastDonatedDate)) {
        setThankYouDonor({ id: ref?.id || "new", ...newDonorPayload });
      }
      setName("");
      setPhone("");
      setBlood("");
      setPlace("");
      setLastDonatedDate("");
      setActiveTab("find");
      setSelectedBlood(blood.trim());
    } catch (error) {
      console.error("Error adding donor:", error);
      showToast("error", "Failed to register donor. Please check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Admin Firebase Authentication handlers
  const handleAdminSignIn = async (email, password) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      setAdminUser(cred?.user || auth.currentUser || { email });
      setIsAdminModalOpen(false);
      showToast("success", "Admin signed in! Delete, Camp Edit & CSV Export enabled.");
      return { ok: true };
    } catch (err) {
      console.warn("Admin sign-in error:", err?.code, err?.message);
      const code = err?.code || "";
      let message = "Sign-in failed. Please check your email and password.";
      if (
        code === "auth/invalid-credential" ||
        code === "auth/wrong-password" ||
        code === "auth/user-not-found"
      ) {
        message = "Invalid admin email or password.";
      } else if (code === "auth/operation-not-allowed") {
        message = "Enable Email/Password sign-in in Firebase Console → Authentication.";
      } else if (code === "auth/too-many-requests") {
        message = "Too many attempts. Please wait a moment and try again.";
      }
      return { ok: false, error: message };
    }
  };

  const handleAdminLogout = async () => {
    try {
      await signOut(auth);
      setAdminUser(null);
      showToast("info", "Signed out of Admin Mode.");
    } catch (err) {
      console.error("Admin sign-out error:", err);
      showToast("error", "Could not sign out right now.");
    }
  };

  // Admin-only CSV / Excel Export (UTF-8 BOM + formula-injection protection)
  const handleExportCsv = () => {
    if (!isAdmin) {
      showToast("error", "Admin login required to export donor list.");
      return;
    }
    if (!filteredDonors.length) {
      showToast("error", "No donors to export.");
      return;
    }
    const escapeCsv = (val) => {
      const s = String(val ?? "");
      const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const headers = [
      "Sl No",
      "Name",
      "Blood Group",
      "Location",
      "Phone",
      "Last Donated Date",
      "Total Donations",
      "Status",
      "Days Remaining",
      "Registered At"
    ];
    const rows = filteredDonors.map((d, i) => [
      i + 1,
      d.name || "",
      d.blood || "",
      d.place || "",
      normalizePhone10(d.phone),
      d.lastDonatedDate || "",
      getDonationCount(d),
      d.isUnavailable
        ? "Unavailable"
        : d.eligibility && !d.eligibility.isAvailable
        ? "Resting"
        : "Available Now",
      d.eligibility ? d.eligibility.daysRemaining : 0,
      d.createdAt || ""
    ]);
    const csvContent =
      "\uFEFF" +
      [headers, ...rows].map((row) => row.map(escapeCsv).join(",")).join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);
    const groupSlug = selectedBlood === "ALL" ? "all" : selectedBlood.toLowerCase();
    link.href = url;
    link.download = `dys-redlink-donors-${groupSlug}-${today}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("success", `Exported ${filteredDonors.length} donor(s) to CSV!`);
  };

  // Edit donor handlers (available to all users)
  const openEditDonor = (donor) => {
    setEditingDonorId(donor.id);
    setEditDonorForm({
      name: donor.name || "",
      phone: donor.phone || "",
      blood: donor.blood || "O+",
      place: donor.place || "",
      lastDonatedDate: donor.lastDonatedDate || ""
    });
  };

  const handleSaveDonorEdit = async (e) => {
    e?.preventDefault();
    if (!editingDonorId) return;
    const cleanPhone = normalizePhone10(editDonorForm.phone);
    if (!editDonorForm.name.trim()) {
      showToast("error", "Please enter donor's full name.");
      return;
    }
    if (!cleanPhone || cleanPhone.length < 10) {
      showToast("error", "Please enter a valid 10-digit phone number.");
      return;
    }
    const duplicate = donors.find(
      (d) => d.id !== editingDonorId && normalizePhone10(d.phone) === cleanPhone
    );
    if (duplicate) {
      showToast(
        "error",
        `Phone ${cleanPhone} is already registered for ${duplicate.name} (${duplicate.blood}).`
      );
      return;
    }
    if (!editDonorForm.place.trim()) {
      showToast("error", "Please enter city / location.");
      return;
    }

    setIsSavingDonor(true);
    const previousDonor = donors.find((d) => d.id === editingDonorId);
    const prevHistory = getDonationHistory(previousDonor);
    const nextDate = editDonorForm.lastDonatedDate || "";
    const nextHistory = Array.from(
      new Set(nextDate ? [nextDate, ...prevHistory] : prevHistory)
    ).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
    const nextCount = Math.max(getDonationCount(previousDonor), nextHistory.length);
    const updatedFields = {
      name: editDonorForm.name.trim(),
      phone: cleanPhone,
      blood: editDonorForm.blood,
      place: editDonorForm.place.trim(),
      lastDonatedDate: nextDate,
      donationHistory: nextHistory,
      donationCount: nextCount,
      updatedAt: new Date().toISOString()
    };
    const markedDonatedToday =
      isDonatedToday(updatedFields.lastDonatedDate) &&
      !isDonatedToday(previousDonor?.lastDonatedDate);
    try {
      await updateDoc(doc(db, "donors", editingDonorId), updatedFields);
      showToast("success", `Updated details for ${updatedFields.name}.`);
      setDonors((prev) =>
        prev.map((d) => (d.id === editingDonorId ? { ...d, ...updatedFields } : d))
      );
      if (markedDonatedToday) {
        setThankYouDonor({ id: editingDonorId, ...previousDonor, ...updatedFields });
      }
      setEditingDonorId(null);
    } catch (err) {
      console.error("Error updating donor:", err);
      showToast("error", "Failed to update donor details.");
    } finally {
      setIsSavingDonor(false);
    }
  };

  // Admin-only: toggle donor temporarily Unavailable / Available without deleting
  const handleToggleDonorUnavailable = async (donor) => {
    if (!isAdmin || !donor?.id) {
      showToast("error", "Admin login required to change availability status.");
      return;
    }
    const nextUnavailable = !donor.isUnavailable;
    try {
      await updateDoc(doc(db, "donors", donor.id), {
        isUnavailable: nextUnavailable,
        updatedAt: new Date().toISOString()
      });
      setDonors((prev) =>
        prev.map((d) => (d.id === donor.id ? { ...d, isUnavailable: nextUnavailable } : d))
      );
      showToast(
        "info",
        nextUnavailable
          ? `${donor.name} marked as Unavailable.`
          : `${donor.name} marked as Available.`
      );
    } catch (err) {
      console.error("Toggle unavailable error:", err);
      showToast("error", "Could not update donor status.");
    }
  };

  // Admin-only: save/remove compressed same-day Thank You photo in Firestore
  const handleSaveThankYouPhoto = async (donor, photoDataUrl) => {
    if (!isAdmin || !donor?.id) {
      showToast("error", "Admin login required to save donor photo.");
      return;
    }
    const today = getTodayDateString();
    const fields = photoDataUrl
      ? {
          thankYouPhotoDataUrl: photoDataUrl,
          thankYouPhotoDate: today,
          updatedAt: new Date().toISOString()
        }
      : {
          thankYouPhotoDataUrl: "",
          thankYouPhotoDate: "",
          updatedAt: new Date().toISOString()
        };
    setIsSavingThankYouPhoto(true);
    try {
      await updateDoc(doc(db, "donors", donor.id), fields);
      setDonors((prev) =>
        prev.map((d) => (d.id === donor.id ? { ...d, ...fields } : d))
      );
      setThankYouDonor((prev) =>
        prev && prev.id === donor.id ? { ...prev, ...fields } : prev
      );
      showToast(
        "success",
        photoDataUrl
          ? "Donor photo saved for today's Thank You Card!"
          : "Donor photo removed."
      );
    } catch (err) {
      console.error("Error saving Thank You photo:", err);
      showToast("error", "Could not save photo. Try a smaller image.");
    } finally {
      setIsSavingThankYouPhoto(false);
    }
  };

  // Delete modal handlers (Admin Only)
  const requestDelete = (donor) => {
    if (!isAdmin) {
      showToast("error", "Admin permission required to remove donors.");
      return;
    }
    setDeleteModal({ isOpen: true, donor });
  };

  const confirmDelete = async () => {
    if (!isAdmin || !deleteModal.donor) return;
    const { id, name: donorName } = deleteModal.donor;
    try {
      await deleteDoc(doc(db, "donors", id));
      showToast("info", `Donor record for ${donorName || "User"} removed.`);
    } catch (error) {
      console.error("Error deleting donor:", error);
      showToast("error", "Failed to remove donor record.");
    } finally {
      setDeleteModal({ isOpen: false, donor: null });
    }
  };

  // Copy phone number to clipboard
  const handleCopyPhone = (id, phoneNumber) => {
    navigator.clipboard.writeText(phoneNumber);
    setCopiedId(id);
    showToast("info", `Phone number ${phoneNumber} copied to clipboard.`);
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Share donor info
  const handleShare = async (donor) => {
    const shareText = `🚨 Urgent Blood Requirement / Available Donor:\n🩸 Blood Group: ${donor.blood}\n👤 Name: ${donor.name}\n📍 Location: ${donor.place}\n📞 Contact: ${donor.phone}\nShared via DYS REDLINK (BLOOD DONATION ARMY).`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Blood Donor: ${donor.name} (${donor.blood})`,
          text: shareText
        });
      } catch (err) {
        // Cancelled
      }
    } else {
      navigator.clipboard.writeText(shareText);
      showToast("info", "Donor details copied! Paste in your WhatsApp group.");
    }
  };

  // Share filtered donor list straight to WhatsApp group (Admin Only)
  const handleShareDonorList = () => {
    if (!isAdmin) {
      showToast("error", "Admin login required to share donor list.");
      return;
    }
    if (!filteredDonors.length) {
      showToast("error", "No matching donors to share.");
      return;
    }
    const ordered = [...filteredDonors].sort((a, b) => {
      const aAvail = !a.isUnavailable && a.eligibility?.isAvailable !== false;
      const bAvail = !b.isUnavailable && b.eligibility?.isAvailable !== false;
      return Number(bAvail) - Number(aAvail);
    });
    const maxItems = 25;
    const shown = ordered.slice(0, maxItems);
    const groupLabel = selectedBlood === "ALL" ? "All Blood Groups" : `${selectedBlood} Blood Donors`;
    const locLabel = searchQuery.trim() ? ` (${searchQuery.trim()})` : "";
    const statusLabel = availableOnly ? " • Available Now" : "";
    const lines = shown.map((d, i) => {
      const statusNote = d.isUnavailable
        ? " [Unavailable]"
        : d.eligibility && !d.eligibility.isAvailable
        ? ` [Resting - ${d.eligibility.daysRemaining}d left]`
        : "";
      return `${i + 1}. ${d.name} (${d.blood}) — ${d.place} | +91 ${normalizePhone10(d.phone)}${statusNote}`;
    });
    const moreNote =
      ordered.length > maxItems ? `\n...and ${ordered.length - maxItems} more donors.` : "";
    const message = `🩸 *DYS REDLINK • BLOOD DONATION ARMY*\n📋 *${groupLabel}${locLabel}${statusLabel}*\nTotal: ${ordered.length} donor(s)\n\n${lines.join("\n")}${moreNote}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    showToast("info", `Sharing ${shown.length} donor(s) to WhatsApp!`);
  };

  // Quick-select blood group from PC sidebar inventory
  const handleQuickSelectBlood = (bg) => {
    setSelectedBlood((prev) => (activeTab === "find" && prev === bg ? "ALL" : bg));
    setActiveTab("find");
  };

  // Render active tab view
  const renderActiveView = () => {
    const effectiveTab = isMobile && activeTab === "compatibility" ? "guide" : activeTab;

    switch (effectiveTab) {
      case "find":
        return (
          <DonorDirectoryView
            isMobile={isMobile}
            donors={donors}
            filteredDonors={filteredDonors}
            loading={loading}
            selectedBlood={selectedBlood}
            setSelectedBlood={setSelectedBlood}
            bloodCounts={bloodCounts}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            availableOnly={availableOnly}
            setAvailableOnly={setAvailableOnly}
            userLocation={userLocation}
            isLocating={isLocating}
            detectLocation={detectLocation}
            sortBy={sortBy}
            setSortBy={setSortBy}
            viewMode={viewMode}
            setViewMode={setViewMode}
            isAdmin={isAdmin}
            copiedId={copiedId}
            onCopyPhone={handleCopyPhone}
            onShare={handleShare}
            onShareList={handleShareDonorList}
            onExportCsv={handleExportCsv}
            onEdit={openEditDonor}
            onDelete={requestDelete}
            onToggleUnavailable={handleToggleDonorUnavailable}
            onOpenThankYou={(donor) => setThankYouDonor(donor)}
            onOpenHistory={(donor) => setHistoryDonor(donor)}
            onNavigateRegister={() => setActiveTab("register")}
            onOpenPhoto={(idx) => setLightboxIndex(idx)}
            onOpenGallery={() => setActiveTab(isMobile ? "guide" : "gallery")}
            lang={lang}
            compatibleForGroup={compatibleForGroup}
            setCompatibleForGroup={setCompatibleForGroup}
            upcomingCamp={upcomingCamp}
            campRegistrationsCount={campRegistrations.length}
            onOpenCampPreRegister={() => setIsCampPreRegOpen(true)}
            onOpenEditCamp={() => setIsEditCampOpen(true)}
            onOpenViewCampRegs={() => setIsCampRegsOpen(true)}
            onOpenQrPoster={() => setIsQrPosterOpen(true)}
            eligibleSoonCount={eligibleSoonDonors.length}
            onOpenEligibleSoon={() => setIsEligibleSoonOpen(true)}
          />
        );

      case "sos":
        return (
          <SosAlertsView
            isMobile={isMobile}
            sosRequests={displaySosRequests}
            nowMs={nowMs}
            isAdmin={isAdmin}
            lang={lang}
            onOpenSosModal={openCreateSosModal}
            onShareSos={handleShareSos}
            onEditSos={openEditSosModal}
            onResolveSos={handleResolveSos}
            onFindCompatible={handleFindCompatibleFromSos}
            onOpenPoster={(req) => setSosPosterReq(req)}
          />
        );

      case "register":
        return (
          <RegisterDonorView
            isMobile={isMobile}
            lang={lang}
            name={name}
            setName={setName}
            phone={phone}
            setPhone={setPhone}
            blood={blood}
            setBlood={setBlood}
            place={place}
            setPlace={setPlace}
            lastDonatedDate={lastDonatedDate}
            setLastDonatedDate={setLastDonatedDate}
            consent={consent}
            setConsent={setConsent}
            isSubmitting={isSubmitting}
            onSubmit={handleRegister}
          />
        );

      case "blood-banks":
        return (
          <BloodBanksView
            isMobile={isMobile}
            lang={lang}
            filteredHospitals={filteredHospitals}
            selectedDistrict={selectedDistrict}
            setSelectedDistrict={setSelectedDistrict}
            bankSearchQuery={bankSearchQuery}
            setBankSearchQuery={setBankSearchQuery}
          />
        );

      case "gallery":
        return isMobile ? (
          <MobileGuideHub onOpenPhoto={(idx) => setLightboxIndex(idx)} lang={lang} />
        ) : (
          <CampGalleryView isMobile={false} onOpenPhoto={(idx) => setLightboxIndex(idx)} />
        );

      case "compatibility":
        return <CompatibilitySection isMobile={isMobile} lang={lang} />;

      case "guide":
        return isMobile ? (
          <MobileGuideHub onOpenPhoto={(idx) => setLightboxIndex(idx)} lang={lang} />
        ) : (
          <ChecklistSection lang={lang} />
        );

      default:
        return null;
    }
  };

  return (
    <div className={`app-wrapper ${isMobile ? "app-wrapper--mobile" : "app-wrapper--desktop"}`}>
      {isMobile ? (
        <MobileLayout
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          lang={lang}
          onToggleLang={toggleLang}
          showInstallBtn={!isAppInstalled}
          onInstallApp={handleInstallApp}
          donorsCount={donors.length}
          displaySosRequests={displaySosRequests}
          nowMs={nowMs}
          isAdmin={isAdmin}
          onOpenAdminModal={() => setIsAdminModalOpen(true)}
          onLogoutAdmin={handleAdminLogout}
          onOpenSosModal={openCreateSosModal}
        >
          {renderActiveView()}
        </MobileLayout>
      ) : (
        <DesktopLayout
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          lang={lang}
          onToggleLang={toggleLang}
          showInstallBtn={!isAppInstalled}
          onInstallApp={handleInstallApp}
          donorsCount={donors.length}
          filteredDonorsCount={filteredDonors.length}
          filteredHospitalsCount={filteredHospitals.length}
          bloodCounts={bloodCounts}
          selectedBlood={selectedBlood}
          onQuickSelectBlood={handleQuickSelectBlood}
          displaySosRequests={displaySosRequests}
          nowMs={nowMs}
          isAdmin={isAdmin}
          onOpenAdminModal={() => setIsAdminModalOpen(true)}
          onLogoutAdmin={handleAdminLogout}
          onOpenSosModal={openCreateSosModal}
          onShareSos={handleShareSos}
          onEditSos={openEditSosModal}
          onResolveSos={handleResolveSos}
          onFindCompatible={handleFindCompatibleFromSos}
          onOpenSosPoster={(req) => setSosPosterReq(req)}
        >
          {renderActiveView()}
        </DesktopLayout>
      )}

      {/* Adaptive Modals (Dialog on PC, Bottom Sheet on Mobile) */}
      <SosModal
        isOpen={isSosModalOpen}
        isMobile={isMobile}
        isEditing={Boolean(editingSos)}
        onClose={() => {
          setIsSosModalOpen(false);
          setEditingSos(null);
        }}
        sosForm={sosForm}
        setSosForm={setSosForm}
        isSubmittingSos={isSubmittingSos}
        onSubmit={handlePostSos}
      />

      <EditDonorModal
        isOpen={Boolean(editingDonorId)}
        isMobile={isMobile}
        donorForm={editDonorForm}
        setDonorForm={setEditDonorForm}
        isSaving={isSavingDonor}
        onClose={() => setEditingDonorId(null)}
        onSubmit={handleSaveDonorEdit}
      />

      <AdminLoginModal
        isOpen={isAdminModalOpen}
        isMobile={isMobile}
        onClose={() => setIsAdminModalOpen(false)}
        onSignIn={handleAdminSignIn}
      />

      <DeleteModal
        isOpen={deleteModal.isOpen}
        isMobile={isMobile}
        donor={deleteModal.donor}
        onClose={() => setDeleteModal({ isOpen: false, donor: null })}
        onConfirm={confirmDelete}
      />

      <GalleryLightbox
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={setLightboxIndex}
      />

      <CampPreRegisterModal
        isOpen={isCampPreRegOpen}
        isMobile={isMobile}
        camp={upcomingCamp}
        lang={lang}
        isSubmitting={isSubmittingCampReg}
        onClose={() => setIsCampPreRegOpen(false)}
        onSubmit={handleCampPreRegister}
      />

      <EditCampModal
        isOpen={isEditCampOpen}
        isMobile={isMobile}
        camp={upcomingCamp}
        lang={lang}
        isSaving={isSavingCamp}
        onClose={() => setIsEditCampOpen(false)}
        onSubmit={handleSaveCampDetails}
        onDeleteCamp={handleDeleteCamp}
      />

      <CampRegistrationsModal
        isOpen={isCampRegsOpen}
        isMobile={isMobile}
        registrations={campRegistrations}
        camp={upcomingCamp}
        lang={lang}
        onClose={() => setIsCampRegsOpen(false)}
        onExportCsv={handleExportCampRegsCsv}
        onExportPdf={handleExportCampRegsPdf}
        onDeleteReg={handleDeleteCampReg}
      />

      <ThankYouCardModal
        isOpen={Boolean(thankYouDonor)}
        isMobile={isMobile}
        isAdmin={isAdmin}
        donor={thankYouDonor}
        lang={lang}
        isSavingPhoto={isSavingThankYouPhoto}
        onSavePhoto={handleSaveThankYouPhoto}
        onClose={() => setThankYouDonor(null)}
      />

      <SosPosterModal
        isOpen={Boolean(sosPosterReq)}
        isMobile={isMobile}
        req={sosPosterReq}
        lang={lang}
        onClose={() => setSosPosterReq(null)}
      />

      <DonationHistoryModal
        isOpen={Boolean(historyDonor)}
        isMobile={isMobile}
        donor={historyDonor}
        lang={lang}
        onClose={() => setHistoryDonor(null)}
      />

      <QrPosterModal
        isOpen={isQrPosterOpen}
        isMobile={isMobile}
        camp={upcomingCamp}
        lang={lang}
        onClose={() => setIsQrPosterOpen(false)}
      />

      <EligibleSoonModal
        isOpen={isEligibleSoonOpen}
        isMobile={isMobile}
        donors={eligibleSoonDonors}
        lang={lang}
        onClose={() => setIsEligibleSoonOpen(false)}
      />

      {/* Toast Notifications */}
      <div className={`toast-container ${isMobile ? "toast-container--mobile" : ""}`}>
        {toasts.map((t) => (
          <div key={t.id} className={`toast-item ${t.type}`}>
            <div className="toast-icon">
              {t.type === "success" && <FiCheckCircle />}
              {t.type === "error" && <FiAlertCircle />}
              {t.type === "info" && <FiInfo />}
            </div>
            <div className="toast-msg">{t.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
