import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import App from "./App";

const recentDonationIso = (() => {
  const d = new Date(Date.now() - 20 * 24 * 60 * 60 * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
})();

const eligibleSoonIso = (() => {
  const d = new Date(Date.now() - 86 * 24 * 60 * 60 * 1000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
})();

const todayIso = (() => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
})();

const mockDonors = [
  {
    id: "d1",
    name: "Arjun Menon",
    blood: "O+",
    place: "Kozhikode",
    phone: "9876543210",
    lastDonatedDate: recentDonationIso,
    createdAt: "2026-01-01T00:00:00.000Z"
  },
  {
    id: "d2",
    name: "Neha Nair",
    blood: "A-",
    place: "Kochi",
    phone: "9123456780",
    createdAt: "2026-01-02T00:00:00.000Z"
  },
  {
    id: "d3",
    name: "Today Donor",
    blood: "B+",
    place: "Palamadam",
    phone: "9998887776",
    lastDonatedDate: todayIso,
    donationHistory: ["2025-10-01", "2026-02-01", todayIso],
    donationCount: 3,
    createdAt: "2026-01-03T00:00:00.000Z"
  },
  {
    id: "d4",
    name: "Soon Donor",
    blood: "AB+",
    place: "Wandoor",
    phone: "9888777666",
    lastDonatedDate: eligibleSoonIso,
    createdAt: "2026-01-04T00:00:00.000Z"
  }
];

const mockSos = [
  {
    id: "sos-1",
    patientName: "ICU Emergency",
    bloodGroup: "O-",
    units: "2",
    hospital: "Govt. Medical College",
    city: "Kozhikode",
    contactPhone: "9000000000",
    urgency: "Critical (Immediate)",
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "sos-expired",
    patientName: "Expired Old Case",
    bloodGroup: "AB+",
    units: "1",
    hospital: "Old Hospital",
    city: "Kochi",
    contactPhone: "9000000001",
    urgency: "Needed within 30 mins",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() - 60 * 1000).toISOString()
  }
];

jest.mock("firebase/auth", () => ({
  getAuth: () => ({ currentUser: null }),
  onAuthStateChanged: (_auth, cb) => {
    cb(null);
    return () => {};
  },
  signInWithEmailAndPassword: async (_auth, email, password) => {
    if (email === "admin@dysredlink.org" && password === "secret123") {
      return { user: { uid: "admin-1", email } };
    }
    const err = new Error("Invalid credentials");
    err.code = "auth/invalid-credential";
    throw err;
  },
  signOut: async () => {}
}));

jest.mock("firebase/firestore", () => ({
  getFirestore: () => ({}),
  collection: (_, name) => ({ name }),
  addDoc: async () => ({ id: "new-doc" }),
  updateDoc: async () => {},
  deleteDoc: async () => {},
  setDoc: async () => {},
  doc: (_, col, id) => ({ col, id }),
  getDocs: async (colRef) => {
    const data =
      colRef.name === "donors"
        ? mockDonors
        : colRef.name === "urgent_requests"
        ? mockSos
        : [];
    return {
      forEach: (cb) =>
        data.forEach((item) =>
          cb({
            id: item.id,
            data: () => item
          })
        )
    };
  },
  onSnapshot: (colRef, onNext) => {
    if (colRef.col === "upcoming_camp") {
      onNext({ exists: () => false, data: () => null });
      return () => {};
    }
    const data =
      colRef.name === "donors"
        ? mockDonors
        : colRef.name === "urgent_requests"
        ? mockSos
        : [];
    onNext({
      forEach: (cb) =>
        data.forEach((item) =>
          cb({
            id: item.id,
            data: () => item
          })
        )
    });
    return () => {};
  }
}));

function mockViewport(isMobile) {
  window.innerWidth = isMobile ? 390 : 1366;
  window.matchMedia = (query) => ({
    matches: isMobile,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false
  });
}

describe("DYS REDLINK (BLOOD DONATION ARMY) Dual Interface (PC & Mobile)", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  test("renders PC Dashboard shell with sidebar, live SOS rail, and cards/table toggle", async () => {
    mockViewport(false);
    const { container } = render(<App />);

    expect(container.querySelector(".pc-shell")).toBeInTheDocument();
    expect(container.querySelector(".mob-shell")).not.toBeInTheDocument();
    expect(container.querySelector(".pc-sidebar")).toBeInTheDocument();
    expect(container.querySelector(".pc-sos-rail")).toBeInTheDocument();
    expect(screen.getByText("Arjun Menon")).toBeInTheDocument();
    expect(screen.getByText("ICU Emergency")).toBeInTheDocument();
    expect(screen.queryByText("Expired Old Case")).not.toBeInTheDocument();

    // 90-day Eligibility badges (Arjun donated 20 days ago -> Resting; Neha -> Available Now)
    expect(screen.getByText(/Resting • 70d left/i)).toBeInTheDocument();
    expect(screen.getByText(/Available Now/i)).toBeInTheDocument();

    // Donation Count, Star Donor badge & Donation History modal
    expect(screen.getByText(/3 Donations/i)).toBeInTheDocument();
    expect(screen.getByText(/Star Donor/i)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Donation history for Today Donor/i));
    expect(screen.getByText(/Donation History/i)).toBeInTheDocument();
    expect(screen.getByText(/2025-10-01/i)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Close donation history modal/i));

    // Available Only toggle filters out resting donors
    fireEvent.click(screen.getByRole("button", { name: /Available Only/i }));
    expect(screen.queryByText("Arjun Menon")).not.toBeInTheDocument();
    expect(screen.getByText("Neha Nair")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Reset$/i }));
    expect(screen.getByText("Arjun Menon")).toBeInTheDocument();

    // Upcoming Blood Camp Banner, Pre-Register modal & Camp QR Poster modal
    expect(screen.getByText(/UPCOMING BLOOD CAMP/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Pre-Register/i }));
    expect(screen.getByText(/Camp Pre-Registration/i)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Close camp registration modal/i));

    fireEvent.click(screen.getByRole("button", { name: /Camp QR/i }));
    expect(screen.getByText(/Camp Registration QR Poster/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Print/i })).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Close QR poster modal/i));

    // PWA Install App button & EN <-> Malayalam Language Toggle
    expect(screen.getByRole("button", { name: /Install App/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Toggle Language/i }));
    expect(screen.getByText(/രക്തദാതാക്കളെ കണ്ടെത്തുക/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Toggle Language/i }));
    expect(screen.getByText(/Find Blood Donors/i)).toBeInTheDocument();

    // Bilingual blood donation photo banner (English & Malayalam, overlay variant)
    expect(container.querySelector(".dys-quote-card")).toBeInTheDocument();
    expect(container.querySelector(".dys-stage.dys-overlay")).toBeInTheDocument();
    expect(
      screen.getByText(/A single drop of your blood can give someone a whole lifetime/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/നിങ്ങളുടെ ഒരു തുള്ളി രക്തം മറ്റൊരാൾക്ക് ഒരു ആയുസ്സ് മുഴുവൻ സമ്മാനിച്ചേക്കാം/i)
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Next quote/i }));
    expect(screen.getByText(/Donate blood today/i)).toBeInTheDocument();

    // Non-admin user sees Edit, NOT Delete, NOT Export CSV, NOT Eligible Soon and NOT Share List
    expect(container.querySelector(".donor-card-edit-btn")).toBeInTheDocument();
    expect(container.querySelector(".donor-card-menu-btn")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Export CSV/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Eligible Soon/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Share List/i })).not.toBeInTheDocument();

    // Thank You Donor Card button ONLY appears for same-day donors
    expect(screen.queryByLabelText(/Thank You card for Arjun Menon/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Thank You card for Neha Nair/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Thank You card for Today Donor/i)).toBeInTheDocument();

    // Non-admin clicking Thank You Donor Card button does NOT see Add Donor Photo
    fireEvent.click(screen.getByLabelText(/Thank You card for Today Donor/i));
    expect(screen.getByText(/Thank You Donor Card/i)).toBeInTheDocument();
    expect(container.querySelector(".thankyou-canvas")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Add Donor Photo/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Close thank you card modal/i));

    // Sign in via Firebase Admin Email/Password -> Delete, Export CSV, Unavailable Toggle & Edit Camp appear
    fireEvent.click(screen.getByRole("button", { name: /Admin Login/i }));
    fireEvent.change(screen.getByPlaceholderText(/admin@example\.com/i), {
      target: { value: "admin@dysredlink.org" }
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter password/i), {
      target: { value: "secret123" }
    });
    fireEvent.click(screen.getByRole("button", { name: /^Sign In$/i }));
    expect(await screen.findByRole("button", { name: /Export CSV/i })).toBeInTheDocument();
    expect(container.querySelector(".donor-card-menu-btn")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Edit Camp/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /View List/i })).toBeInTheDocument();

    // Admin-only Quick WhatsApp List Share opens wa.me with formatted donor list
    const openSpy = jest.spyOn(window, "open").mockImplementation(() => null);
    fireEvent.click(screen.getByRole("button", { name: /Share List/i }));
    expect(openSpy).toHaveBeenCalledTimes(1);
    const sharedUrl = decodeURIComponent(openSpy.mock.calls[0][0]);
    expect(sharedUrl).toContain("https://wa.me/?text=");
    expect(sharedUrl).toContain("DYS REDLINK");
    expect(sharedUrl).toContain("Neha Nair");
    expect(sharedUrl).toContain("Resting");
    openSpy.mockRestore();

    // Admin sees Eligible Soon (1) and WhatsApp reminder link inside modal
    fireEvent.click(screen.getByRole("button", { name: /Eligible Soon \(1\)/i }));
    expect(screen.getByText(/Eligible Within 7 Days \(1\)/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Remind Soon Donor on WhatsApp/i)).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/919888777666")
    );
    fireEvent.click(screen.getByLabelText(/Close eligible soon modal/i));

    // Admin Unavailable/Available toggle button is available
    expect(screen.getByLabelText(/Mark Arjun Menon unavailable/i)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Mark Arjun Menon unavailable/i));

    // Admin opening Thank You Donor Card DOES see Add Donor Photo
    fireEvent.click(screen.getByLabelText(/Thank You card for Today Donor/i));
    expect(screen.getByRole("button", { name: /Add Donor Photo/i })).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Close thank you card modal/i));
    fireEvent.click(screen.getByRole("button", { name: /View List/i }));
    expect(screen.getByText(/Camp Pre-Registrations/i)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Close camp registrations modal/i));

    // SOS card "Find Compatible Donors" filters directory cleanly
    fireEvent.click(screen.getByRole("button", { name: /Compatible \(O-\)/i }));
    expect(screen.getByText(/Compatible with O-/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Clear$/i }));

    // SOS card Poster button opens Emergency SOS Poster modal
    fireEvent.click(screen.getByLabelText(/Create SOS poster for ICU Emergency/i));
    expect(screen.getByText(/Emergency SOS Poster/i)).toBeInTheDocument();
    expect(container.querySelector(".thankyou-canvas")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Close SOS poster modal/i));

    // Switch to Table view on PC
    fireEvent.click(screen.getByRole("button", { name: /Table/i }));
    expect(container.querySelector(".donor-data-table")).toBeInTheDocument();

    // Navigate to Camp Gallery on PC & open lightbox
    fireEvent.click(screen.getByRole("button", { name: /Camp Gallery/i }));
    expect(
      screen.getByText(/Voluntary Blood Donation Camp — Palamadam/i)
    ).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Official Blood Camp Recognition/i));
    expect(screen.getByLabelText(/Close image preview/i)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Close image preview/i));

    // Navigate to Register Donor -> shows live preview panel on PC & blocks duplicate phone
    fireEvent.click(screen.getAllByRole("button", { name: /^Register Donor$/i })[0]);
    expect(container.querySelector(".register-preview-panel")).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. Rahul Sharma/i), {
      target: { value: "Duplicate User" }
    });
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. 9876543210/i), {
      target: { value: "9876543210" }
    });
    fireEvent.click(screen.getByRole("button", { name: /Complete Registration/i }));
    expect(
      screen.getByText(/is already registered for Arjun Menon \(O\+\)/i)
    ).toBeInTheDocument();

    // Open SOS modal -> centered dialog (not mobile bottom sheet)
    fireEvent.click(screen.getByRole("button", { name: /Broadcast SOS/i }));
    expect(container.querySelector(".modal-dialog--sos")).toBeInTheDocument();
    expect(container.querySelector(".modal-sheet")).not.toBeInTheDocument();
  }, 25000);

  test("renders Mobile App shell with bottom navigation, SOS ticker, guide hub, and bottom sheet", () => {
    mockViewport(true);
    const { container } = render(<App />);

    expect(container.querySelector(".mob-shell")).toBeInTheDocument();
    expect(container.querySelector(".pc-shell")).not.toBeInTheDocument();
    expect(container.querySelector(".mob-bottom-nav")).toBeInTheDocument();
    expect(container.querySelector(".mob-sos-ticker")).toBeInTheDocument();
    expect(screen.getByText("Arjun Menon")).toBeInTheDocument();
    expect(container.querySelector(".dys-quote-card")).toBeInTheDocument();

    // Navigate to Guide tab -> segmented switch between Compatibility, Checklist & Camp Photos
    fireEvent.click(screen.getByRole("button", { name: /Guide/i }));
    expect(container.querySelector(".segmented-pill-switch")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Checklist/i }));
    expect(screen.getByText(/Blood Donation Eligibility Criteria/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Camp Photos/i }));
    expect(screen.getByText(/Official Blood Camp Recognition/i)).toBeInTheDocument();

    // Navigate back to Donors and open SOS FAB -> renders bottom sheet modal
    fireEvent.click(screen.getByRole("button", { name: /Donors/i }));
    fireEvent.click(screen.getByRole("button", { name: /Broadcast Emergency SOS/i }));
    expect(container.querySelector(".modal-sheet")).toBeInTheDocument();
  });
});
