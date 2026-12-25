import { useEffect, useRef, useState } from "react";
import { FiDownload, FiImage, FiX } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import dysRedlinkEmblem from "../assets/dys-redlink-emblem.png";
import { getText } from "../data/translations";

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text || "").split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

function renderSosPosterCanvas(canvas, req, dateLabel) {
  if (!canvas || !req) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = 1080;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;

  const paint = (logoImg) => {
    // High-contrast emergency obsidian-crimson background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#1c050d");
    bg.addColorStop(0.5, "#3b0a18");
    bg.addColorStop(1, "#0d0914");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Urgent radial crimson glow behind blood group badge
    const glow = ctx.createRadialGradient(W / 2, 495, 50, W / 2, 495, 420);
    glow.addColorStop(0, "rgba(244, 63, 94, 0.5)");
    glow.addColorStop(1, "rgba(244, 63, 94, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Bold alert frame
    drawRoundedRect(ctx, 42, 42, W - 84, H - 84, 34);
    ctx.strokeStyle = "rgba(251, 113, 133, 0.65)";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Inner hairline frame
    drawRoundedRect(ctx, 60, 60, W - 120, H - 120, 26);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Top urgent bar
    const barGrad = ctx.createLinearGradient(110, 92, W - 110, 92);
    barGrad.addColorStop(0, "#e11d48");
    barGrad.addColorStop(1, "#be123c");
    drawRoundedRect(ctx, 110, 92, W - 220, 74, 37);
    ctx.fillStyle = barGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 32px Outfit, Segoe UI, sans-serif";
    ctx.fillText("EMERGENCY SOS • URGENT BLOOD NEEDED", W / 2, 140);

    // Malayalam urgent eyebrow
    ctx.fillStyle = "#fecdd3";
    ctx.font = "700 30px 'Noto Sans Malayalam', Segoe UI, sans-serif";
    ctx.fillText("അടിയന്തര രക്തം ആവശ്യമുണ്ട്", W / 2, 224);

    // Emblem + org line
    if (logoImg) {
      ctx.drawImage(logoImg, W / 2 - 42, 254, 84, 84);
    }
    ctx.fillStyle = "#f1f5f9";
    ctx.font = "800 24px Outfit, Segoe UI, sans-serif";
    ctx.fillText("DYS REDLINK  •  BLOOD DONATION ARMY", W / 2, 370);

    // Giant Blood Group Circle/Badge
    const badgeGrad = ctx.createLinearGradient(W / 2 - 150, 404, W / 2 + 150, 650);
    badgeGrad.addColorStop(0, "#ff2a55");
    badgeGrad.addColorStop(1, "#b91c1c");
    drawRoundedRect(ctx, W / 2 - 150, 404, 300, 220, 44);
    ctx.fillStyle = badgeGrad;
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 128px Outfit, Segoe UI, sans-serif";
    ctx.fillText(req.bloodGroup || "?", W / 2, 558);

    // Units & Urgency pills
    const unitsText = `${req.units || "1"} UNIT(S) REQUIRED`;
    drawRoundedRect(ctx, W / 2 - 230, 654, 460, 56, 28);
    ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 28px Outfit, Segoe UI, sans-serif";
    ctx.fillText(unitsText, W / 2, 692);

    ctx.fillStyle = "#fde047";
    ctx.font = "700 24px 'Plus Jakarta Sans', Segoe UI, sans-serif";
    ctx.fillText(req.urgency || "Urgent Requirement", W / 2, 750);

    // Details Card Box
    drawRoundedRect(ctx, 96, 786, W - 192, 318, 28);
    ctx.fillStyle = "rgba(10, 12, 22, 0.68)";
    ctx.fill();
    ctx.strokeStyle = "rgba(251, 113, 133, 0.32)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Hospital Name (wrapped up to 2 lines)
    ctx.fillStyle = "#fda4af";
    ctx.font = "700 20px Outfit, Segoe UI, sans-serif";
    ctx.fillText("HOSPITAL / ആശുപത്രി", W / 2, 832);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 34px Outfit, Segoe UI, sans-serif";
    const hospLines = wrapText(ctx, `${req.hospital || ""}${req.city ? ` • ${req.city}` : ""}`, W - 260);
    hospLines.forEach((ln, idx) => {
      ctx.fillText(ln, W / 2, 876 + idx * 40);
    });

    const afterHospY = hospLines.length > 1 ? 956 : 926;

    // Patient / Attendant
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 24px 'Plus Jakarta Sans', Segoe UI, sans-serif";
    ctx.fillText(`Patient / Case: ${req.patientName || "Emergency Case"}`, W / 2, afterHospY);

    // Divider inside box
    ctx.beginPath();
    ctx.moveTo(180, 984);
    ctx.lineTo(W - 180, 984);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Huge Contact Number
    ctx.fillStyle = "#86efac";
    ctx.font = "700 20px Outfit, Segoe UI, sans-serif";
    ctx.fillText("CALL IMMEDIATELY / ഉടൻ വിളിക്കൂ", W / 2, 1022);

    const cleanPhone = String(req.contactPhone || "").replace(/\D/g, "");
    const displayPhone = cleanPhone.length === 10 ? `+91 ${cleanPhone}` : req.contactPhone || "";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 54px Outfit, Segoe UI, sans-serif";
    ctx.fillText(displayPhone, W / 2, 1080);

    // Bilingual plea
    ctx.fillStyle = "#f1f5f9";
    ctx.font = "700 24px 'Plus Jakarta Sans', Segoe UI, sans-serif";
    ctx.fillText("Please share this poster — your share can save a life!", W / 2, 1158);

    ctx.fillStyle = "#fda4af";
    ctx.font = "600 22px 'Noto Sans Malayalam', Segoe UI, sans-serif";
    ctx.fillText("ദയവായി ഷെയർ ചെയ്യൂ — ഒരു ജീവൻ രക്ഷിക്കാം!", W / 2, 1198);

    // Footer Date & URL
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 19px 'Plus Jakarta Sans', Segoe UI, sans-serif";
    ctx.fillText(`${dateLabel}  •  dys-redlink-blood-app.vercel.app`, W / 2, 1258);
  };

  paint(null);
  const img = new Image();
  img.onload = () => paint(img);
  img.onerror = () => paint(null);
  img.src = dysRedlinkEmblem;
}

export default function SosPosterModal({ isOpen, isMobile, req, lang = "en", onClose }) {
  const canvasRef = useRef(null);
  const [dateLabel] = useState(() =>
    new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
  );

  useEffect(() => {
    if (!isOpen || !req) return;
    renderSosPosterCanvas(canvasRef.current, req, dateLabel);
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, req, dateLabel, onClose]);

  if (!isOpen || !req) return null;

  const groupSlug = (req.bloodGroup || "blood").toLowerCase().replace(/[^a-z0-9]+/g, "");
  const fileName = `dys-redlink-sos-${groupSlug}-poster.png`;

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {}
  };

  const handleShare = async () => {
    const caption = `🚨 URGENT SOS BLOOD NEED: ${req.units} unit(s) of ${req.bloodGroup} blood needed at ${req.hospital} (${req.city}).\nPatient/Case: ${req.patientName}\nCall: ${req.contactPhone}\n— DYS REDLINK • BLOOD DONATION ARMY\nhttps://dys-redlink-blood-app.vercel.app/`;
    const canvas = canvasRef.current;
    if (canvas && navigator.share && navigator.canShare && typeof canvas.toBlob === "function") {
      canvas.toBlob(async (blob) => {
        if (blob) {
          try {
            const file = new File([blob], fileName, { type: "image/png" });
            if (navigator.canShare({ files: [file] })) {
              await navigator.share({ title: `Urgent ${req.bloodGroup} Blood Needed`, text: caption, files: [file] });
              return;
            }
          } catch {}
        }
        window.open(`https://wa.me/?text=${encodeURIComponent(caption)}`, "_blank", "noopener,noreferrer");
      }, "image/png");
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(caption)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className={`modal-overlay ${isMobile ? "modal-overlay--sheet" : ""}`}
      onClick={onClose}
    >
      <div
        className={`modal-dialog ${isMobile ? "modal-sheet" : "modal-dialog--thankyou"}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sos-poster-modal-title"
      >
        {isMobile && <div className="sheet-drag-handle" aria-hidden="true" />}

        <div className="modal-top-bar">
          <div className="modal-icon-wrap modal-icon-wrap--sos">
            <FiImage />
          </div>
          <button
            type="button"
            className="modal-close-x"
            onClick={onClose}
            aria-label="Close SOS poster modal"
          >
            <FiX />
          </button>
        </div>

        <h3 id="sos-poster-modal-title" className="modal-title">
          {getText(lang, "sosPosterTitle")}
        </h3>
        <p className="modal-desc">{getText(lang, "sosPosterDesc")}</p>

        <div className="thankyou-preview-wrap">
          <canvas ref={canvasRef} className="thankyou-canvas" />
        </div>

        <div className="modal-actions" style={{ marginTop: "14px" }}>
          <button type="button" className="btn-modal-save" onClick={handleDownload}>
            <FiDownload /> {getText(lang, "thankYouDownload")}
          </button>
          <button type="button" className="btn-thankyou-wa" onClick={handleShare}>
            <FaWhatsapp /> {getText(lang, "thankYouShare")}
          </button>
        </div>
      </div>
    </div>
  );
}
