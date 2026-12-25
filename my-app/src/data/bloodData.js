// Major City Coordinates for Distance Calculations (Kerala & Nearby Hubs)
export const CITY_COORDINATES = {
  kozhikode: { lat: 11.2588, lng: 75.7804 },
  calicut: { lat: 11.2588, lng: 75.7804 },
  kochi: { lat: 9.9312, lng: 76.2673 },
  ernakulam: { lat: 9.9816, lng: 76.2999 },
  trivandrum: { lat: 8.5241, lng: 76.9366 },
  thiruvananthapuram: { lat: 8.5241, lng: 76.9366 },
  kannur: { lat: 11.8745, lng: 75.3704 },
  thrissur: { lat: 10.5276, lng: 76.2144 },
  malappuram: { lat: 11.0735, lng: 76.074 },
  manjeri: { lat: 11.1214, lng: 76.1214 },
  palakkad: { lat: 10.7867, lng: 76.6548 },
  kollam: { lat: 8.8932, lng: 76.6141 },
  kottayam: { lat: 9.5916, lng: 76.5222 },
  alappuzha: { lat: 9.4981, lng: 76.3388 },
  wayanad: { lat: 11.6854, lng: 76.132 },
  kasaragod: { lat: 12.5102, lng: 74.9852 },
  palamadam: { lat: 11.222, lng: 76.257 },
  wandoor: { lat: 11.1955, lng: 76.2359 },
  perinthalmanna: { lat: 10.9757, lng: 76.2263 },
  nilambur: { lat: 11.2855, lng: 76.2386 },
  pandikkad: { lat: 11.0958, lng: 76.2236 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  chennai: { lat: 13.0827, lng: 80.2707 },
  coimbatore: { lat: 11.0168, lng: 76.9558 }
};

// Haversine Great-Circle Distance Calculator (in km)
export function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function getCoordsForPlace(placeStr) {
  if (!placeStr) return null;
  const p = placeStr.toLowerCase().trim();
  for (const [key, coords] of Object.entries(CITY_COORDINATES)) {
    if (p.includes(key)) return coords;
  }
  return null;
}

// Supported Standard Blood Groups
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

// Compatible donor blood groups for each recipient blood group
export const COMPATIBLE_DONORS_MAP = {
  "O-": ["O-"],
  "O+": ["O+", "O-"],
  "A-": ["A-", "O-"],
  "A+": ["A+", "A-", "O+", "O-"],
  "B-": ["B-", "O-"],
  "B+": ["B+", "B-", "O+", "O-"],
  "AB-": ["AB-", "A-", "B-", "O-"],
  "AB+": ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]
};

export function getCompatibleDonors(recipientGroup) {
  if (!recipientGroup) return [];
  return COMPATIBLE_DONORS_MAP[recipientGroup.toUpperCase()] || [recipientGroup];
}

// Bilingual Blood Donation Quotes (English & Malayalam)
export const BLOOD_DONATION_QUOTES = [
  {
    id: "q1",
    tag: "Gift of Life",
    visual: "lifeline",
    en: "A single drop of your blood can give someone a whole lifetime.",
    ml: "നിങ്ങളുടെ ഒരു തുള്ളി രക്തം മറ്റൊരാൾക്ക് ഒരു ആയുസ്സ് മുഴുവൻ സമ്മാനിച്ചേക്കാം."
  },
  {
    id: "q2",
    tag: "Be a Hero",
    visual: "heart",
    en: "Donate blood today — because tomorrow, someone you love may need a hero.",
    ml: "ഇന്ന് രക്തം ദാനം ചെയ്യൂ — നാളെ നിങ്ങളുടെ പ്രിയപ്പെട്ടവർക്കും ഒരു ജീവൻരക്ഷകനെ ആവശ്യമായി വന്നേക്കാം."
  },
  {
    id: "q3",
    tag: "Save a Life",
    visual: "network",
    en: "You don't need to be a doctor to save a life; just roll up your sleeve and donate.",
    ml: "ഒരു ജീവൻ രക്ഷിക്കാൻ ഡോക്ടറാകണമെന്നില്ല; രക്തദാനത്തിനായി കൈനീട്ടിയാൽ മാത്രം മതി."
  },
  {
    id: "q4",
    tag: "Humanity",
    visual: "emblem",
    en: "Blood cannot be manufactured in factories; it only comes from generous hearts.",
    ml: "രക്തം ഫാക്ടറികളിൽ നിർമ്മിക്കാനാവില്ല; അത് കരുണയുള്ള ഹൃദയങ്ങളിൽ നിന്ന് മാത്രമേ ലഭിക്കൂ."
  },
  {
    id: "q5",
    tag: "Second Chance",
    visual: "lifeline",
    en: "Share life, give blood — every unit donated is a second chance at life.",
    ml: "ജീവൻ പങ്കുവെക്കൂ, രക്തം ദാനം ചെയ്യൂ — ഓരോ തുള്ളിയും മറ്റൊരാൾക്ക് രണ്ടാം ജന്മമാണ്."
  },
  {
    id: "q6",
    tag: "Silent Heroes",
    visual: "network",
    en: "Real heroes don't wear capes; they donate blood and save lives silently.",
    ml: "യഥാർത്ഥ നായകന്മാർ നിശ്ശബ്ദരായി രക്തം ദാനം ചെയ്ത് ജീവനുകൾ രക്ഷിക്കുന്നവരാണ്."
  }
];

// Whole blood donation cooldown period (days)
export const DONATION_COOLDOWN_DAYS = 90;

export function normalizePhone10(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export function getTodayDateString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function isDonatedToday(lastDonatedDate, nowMs = Date.now()) {
  if (!lastDonatedDate || typeof lastDonatedDate !== "string") return false;
  const parts = lastDonatedDate.split("-");
  let donatedDate;
  if (parts.length === 3) {
    donatedDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  } else {
    donatedDate = new Date(lastDonatedDate);
  }
  if (Number.isNaN(donatedDate.getTime())) return false;
  const today = new Date(nowMs);
  return (
    donatedDate.getFullYear() === today.getFullYear() &&
    donatedDate.getMonth() === today.getMonth() &&
    donatedDate.getDate() === today.getDate()
  );
}

export function getDonationHistory(donor) {
  if (!donor) return [];
  const raw = Array.isArray(donor.donationHistory) ? donor.donationHistory : [];
  const set = new Set(
    raw
      .map((d) => String(d || "").trim())
      .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
  );
  if (donor.lastDonatedDate && /^\d{4}-\d{2}-\d{2}$/.test(String(donor.lastDonatedDate).trim())) {
    set.add(String(donor.lastDonatedDate).trim());
  }
  return Array.from(set).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
}

export function getDonationCount(donor) {
  if (!donor) return 0;
  const history = getDonationHistory(donor);
  const explicit = Number(donor.donationCount) || 0;
  return Math.max(explicit, history.length);
}

export function getHeroBadge(count) {
  if (count >= 5) return { tier: "hero", label: "Super Hero", shortLabel: "Hero" };
  if (count >= 3) return { tier: "star", label: "Star Donor", shortLabel: "Star" };
  return null;
}

export function getDonorEligibility(lastDonatedDate, nowMs = Date.now()) {
  if (!lastDonatedDate || typeof lastDonatedDate !== "string") {
    return {
      isAvailable: true,
      daysSince: null,
      daysRemaining: 0,
      eligibleDateLabel: null,
      lastDonatedLabel: null
    };
  }

  const parts = lastDonatedDate.split("-");
  let donatedDate;
  if (parts.length === 3) {
    donatedDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  } else {
    donatedDate = new Date(lastDonatedDate);
  }
  if (Number.isNaN(donatedDate.getTime())) {
    return {
      isAvailable: true,
      daysSince: null,
      daysRemaining: 0,
      eligibleDateLabel: null,
      lastDonatedLabel: null
    };
  }

  const today = new Date(nowMs);
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const donatedStart = new Date(
    donatedDate.getFullYear(),
    donatedDate.getMonth(),
    donatedDate.getDate()
  );

  const msPerDay = 24 * 60 * 60 * 1000;
  const daysSince = Math.floor((todayStart.getTime() - donatedStart.getTime()) / msPerDay);
  const eligibleDate = new Date(donatedStart.getTime() + DONATION_COOLDOWN_DAYS * msPerDay);

  const formatShort = (d) =>
    d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

  if (daysSince >= DONATION_COOLDOWN_DAYS) {
    return {
      isAvailable: true,
      daysSince,
      daysRemaining: 0,
      eligibleDateLabel: formatShort(eligibleDate),
      lastDonatedLabel: formatShort(donatedStart)
    };
  }

  return {
    isAvailable: false,
    daysSince: Math.max(0, daysSince),
    daysRemaining: Math.max(1, DONATION_COOLDOWN_DAYS - Math.max(0, daysSince)),
    eligibleDateLabel: formatShort(eligibleDate),
    lastDonatedLabel: formatShort(donatedStart)
  };
}

// Blood Compatibility Reference Table
export const COMPATIBILITY_DATA = [
  { group: "O-", canGive: "Everyone (Universal Donor)", canReceive: "O-", highlight: "universal-donor" },
  { group: "O+", canGive: "O+, A+, B+, AB+", canReceive: "O+, O-", highlight: "common" },
  { group: "A-", canGive: "A-, A+, AB-, AB+", canReceive: "A-, O-", highlight: "" },
  { group: "A+", canGive: "A+, AB+", canReceive: "A+, A-, O+, O-", highlight: "" },
  { group: "B-", canGive: "B-, B+, AB-, AB+", canReceive: "B-, O-", highlight: "" },
  { group: "B+", canGive: "B+, AB+", canReceive: "B+, B-, O+, O-", highlight: "" },
  { group: "AB-", canGive: "AB-, AB+", canReceive: "AB-, A-, B-, O-", highlight: "" },
  { group: "AB+", canGive: "AB+ only", canReceive: "Everyone (Universal Recipient)", highlight: "universal-recipient" }
];

export const POPULAR_LOCATIONS = [
  "Palamadam",
  "Wandoor",
  "Perinthalmanna",
  "Manjeri",
  "Nilambur",
  "Pandikkad",
  "Calicut",
  "Kochi",
  "Trivandrum",
  "Kannur",
  "Thrissur",
  "Palakkad"
];

export const DISTRICTS = [
  "All Districts",
  "Kozhikode",
  "Ernakulam",
  "Thiruvananthapuram",
  "Kannur",
  "Thrissur",
  "Malappuram",
  "Palakkad",
  "National"
];

export const EMERGENCY_HELPLINES = [
  {
    id: "helpline-104",
    title: "National Blood Helpline",
    subtitle: "Government of India (Toll-Free)",
    phone: "104"
  },
  {
    id: "helpline-1910",
    title: "Red Cross Blood Centre",
    subtitle: "Emergency Blood & Rare Groups",
    phone: "1910"
  },
  {
    id: "helpline-108",
    title: "Emergency Ambulance",
    subtitle: "National Emergency Medical Care",
    phone: "108"
  }
];

export const SOS_URGENCY_OPTIONS = [
  { value: "Needed within 30 mins", label: "Urgent • 30 Minutes", durationMs: 30 * 60 * 1000 },
  { value: "Critical (Immediate)", label: "Critical (Immediate • 2 Hours)", durationMs: 2 * 60 * 60 * 1000 },
  { value: "Needed within 4 hours", label: "Needed within 4 Hours", durationMs: 4 * 60 * 60 * 1000 },
  { value: "Needed within 6 hours", label: "Needed within 6 Hours", durationMs: 6 * 60 * 60 * 1000 },
  { value: "Needed Today", label: "Needed Today (Until 11:59 PM)", durationMs: null },
  { value: "Needed within 24 hours", label: "Needed within 24 Hours", durationMs: 24 * 60 * 60 * 1000 }
];

const LEGACY_URGENCY_MS = {
  "Needed within 2 hours": 2 * 60 * 60 * 1000
};

export function computeSosExpiryIso(createdAtIso, urgency) {
  const baseDate = createdAtIso ? new Date(createdAtIso) : new Date();
  const baseMs = Number.isNaN(baseDate.getTime()) ? Date.now() : baseDate.getTime();

  const option = SOS_URGENCY_OPTIONS.find((opt) => opt.value === urgency);
  if (option && option.durationMs) {
    return new Date(baseMs + option.durationMs).toISOString();
  }
  if (LEGACY_URGENCY_MS[urgency]) {
    return new Date(baseMs + LEGACY_URGENCY_MS[urgency]).toISOString();
  }

  // "Needed Today" -> expires at 11:59:59.999 PM of that local day
  const endOfDay = new Date(baseMs);
  endOfDay.setHours(23, 59, 59, 999);
  return endOfDay.toISOString();
}

export function getSosExpiryMs(req) {
  if (!req) return 0;
  if (req.expiresAt) {
    const parsed = new Date(req.expiresAt).getTime();
    if (!Number.isNaN(parsed)) return parsed;
  }
  const fallbackIso = computeSosExpiryIso(req.createdAt, req.urgency);
  return new Date(fallbackIso).getTime();
}

export function isSosExpired(req, nowMs = Date.now()) {
  const expiryMs = getSosExpiryMs(req);
  return expiryMs > 0 && nowMs >= expiryMs;
}

export function formatSosRemaining(req, nowMs = Date.now()) {
  const diffMs = getSosExpiryMs(req) - nowMs;
  if (diffMs <= 0) return "Expired";
  const totalMins = Math.ceil(diffMs / 60000);
  if (totalMins < 60) return `${totalMins}m left`;
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return mins > 0 ? `${hours}h ${mins}m left` : `${hours}h left`;
}

// Verified Certified Blood Banks & Hospital Centers
export const HOSPITALS_DATA = [
  {
    id: "gmc-clt",
    name: "Govt. Medical College Blood Bank, Kozhikode",
    district: "Kozhikode",
    category: "Govt. Medical College",
    phone: "04952350216",
    timing: "Open 24/7",
    components: ["Whole Blood", "PRBC", "Platelets (RDP)", "FFP"],
    address: "Medical College Junction, Kozhikode, Kerala 673008"
  },
  {
    id: "mims-clt",
    name: "Aster MIMS Hospital Blood Centre",
    district: "Kozhikode",
    category: "NABH Accredited Blood Centre",
    phone: "04952488000",
    timing: "Open 24/7",
    components: ["Whole Blood", "Single Donor Platelets (SDP)", "PRBC", "FFP"],
    address: "Mini Bypass Road, Govindapuram, Kozhikode 673016"
  },
  {
    id: "bmh-clt",
    name: "Baby Memorial Hospital Blood Bank",
    district: "Kozhikode",
    category: "Super-Specialty Hospital",
    phone: "04952723272",
    timing: "Open 24/7",
    components: ["Whole Blood", "Platelets", "PRBC", "Cryoprecipitate"],
    address: "Indira Gandhi Road, Arayidathupalam, Kozhikode 673004"
  },
  {
    id: "aims-ekm",
    name: "Amrita Institute of Medical Sciences (AIMS)",
    district: "Ernakulam",
    category: "Apex Medical Research Centre",
    phone: "04842851234",
    timing: "Open 24/7",
    components: ["Whole Blood", "SDP (Apheresis)", "PRBC", "FFP", "Cryo"],
    address: "AIMS Ponekkara P.O., Edappally, Kochi 682041"
  },
  {
    id: "lisie-ekm",
    name: "Lisie Hospital Blood Centre",
    district: "Ernakulam",
    category: "Multi-Specialty Hospital",
    phone: "04842402044",
    timing: "Open 24/7",
    components: ["Whole Blood", "Platelets", "PRBC", "FFP"],
    address: "Lisie Hospital Road, Kaloor, Kochi 682018"
  },
  {
    id: "aster-ekm",
    name: "Aster Medcity Blood Centre",
    district: "Ernakulam",
    category: "Advanced Quaternary Care",
    phone: "04846699999",
    timing: "Open 24/7",
    components: ["Whole Blood", "SDP (Apheresis)", "PRBC", "FFP"],
    address: "Kuttisahib Road, Cheranalloor, South Chittoor, Kochi 682027"
  },
  {
    id: "rcc-tvm",
    name: "Regional Cancer Centre (RCC) Blood Bank",
    district: "Thiruvananthapuram",
    category: "Regional Cancer Institute",
    phone: "04712442541",
    timing: "Open 24/7",
    components: ["Platelets (SDP & RDP)", "PRBC", "FFP", "Whole Blood"],
    address: "Medical College Campus, Thiruvananthapuram 695011"
  },
  {
    id: "gmch-tvm",
    name: "Govt. Medical College Hospital Blood Bank",
    district: "Thiruvananthapuram",
    category: "Govt. Medical College",
    phone: "04712528300",
    timing: "Open 24/7",
    components: ["Whole Blood", "PRBC", "Platelets", "FFP"],
    address: "Medical College PO, Thiruvananthapuram 695011"
  },
  {
    id: "kims-tvm",
    name: "KIMSHEALTH Blood Centre",
    district: "Thiruvananthapuram",
    category: "Super-Specialty Blood Centre",
    phone: "04713041000",
    timing: "Open 24/7",
    components: ["Whole Blood", "Platelets", "PRBC", "FFP"],
    address: "P.B. No. 1, Anayara P.O., Thiruvananthapuram 695029"
  },
  {
    id: "gmc-knr",
    name: "Govt. Medical College Blood Bank, Kannur",
    district: "Kannur",
    category: "Govt. Medical College",
    phone: "04972808080",
    timing: "Open 24/7",
    components: ["Whole Blood", "PRBC", "Platelets", "FFP"],
    address: "Pariyaram, Kannur, Kerala 670503"
  },
  {
    id: "gmc-tsr",
    name: "Govt. Medical College Blood Bank, Thrissur",
    district: "Thrissur",
    category: "Govt. Medical College",
    phone: "04872200310",
    timing: "Open 24/7",
    components: ["Whole Blood", "PRBC", "Platelets", "FFP"],
    address: "Medical College Road, Mulankunnathukavu, Thrissur 680596"
  },
  {
    id: "jubilee-tsr",
    name: "Jubilee Mission Medical College Hospital",
    district: "Thrissur",
    category: "Medical College Hospital",
    phone: "04872432200",
    timing: "Open 24/7",
    components: ["Whole Blood", "SDP", "PRBC", "FFP"],
    address: "PB No. 737, Jubilee Mission PO, Thrissur 680005"
  },
  {
    id: "dh-pmna",
    name: "District Hospital Blood Centre, Perinthalmanna",
    district: "Malappuram",
    category: "Govt. District Hospital Blood Centre",
    phone: "04933226505",
    timing: "Open 24/7",
    components: ["Whole Blood", "PRBC", "Platelets", "FFP"],
    address: "District Hospital Road, Perinthalmanna, Malappuram, Kerala 679322"
  },
  {
    id: "dh-nbr",
    name: "Government District Hospital Blood Bank, Nilambur",
    district: "Malappuram",
    category: "Govt. District Hospital Blood Bank",
    phone: "9400063081",
    timing: "Open 24/7",
    components: ["Whole Blood", "PRBC", "Blood Storage Unit"],
    address: "Nilambur P.O., Malappuram District, Kerala 679329"
  },
  {
    id: "gmc-mlp",
    name: "Govt. Medical College Blood Bank, Manjeri",
    district: "Malappuram",
    category: "Govt. Medical College",
    phone: "04832766056",
    timing: "Open 24/7",
    components: ["Whole Blood", "PRBC", "FFP"],
    address: "Vettekode, Manjeri, Malappuram 676121"
  },
  {
    id: "dh-pkd",
    name: "District Hospital Blood Bank, Palakkad",
    district: "Palakkad",
    category: "District Hospital Blood Centre",
    phone: "04912534524",
    timing: "Open 24/7",
    components: ["Whole Blood", "PRBC", "FFP"],
    address: "TB Road, Sultanpet, Palakkad 678001"
  },
  {
    id: "redcross-nat",
    name: "Indian Red Cross Society Blood Centre",
    district: "National",
    category: "Humanitarian Blood Services",
    phone: "1910",
    timing: "24/7 Emergency",
    components: ["All Blood Components", "Rare Blood Bank Support"],
    address: "Red Cross Bhawan, State & National Centres"
  }
];
