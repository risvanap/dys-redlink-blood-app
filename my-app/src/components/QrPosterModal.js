import { useEffect, useRef, useState } from "react";
import { FiDownload, FiGrid, FiPrinter, FiX } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import dysRedlinkEmblem from "../assets/dys-redlink-emblem.png";
import { getText } from "../data/translations";

export const REGISTER_QR_URL = "https://dys-redlink-blood-app.vercel.app/?camp=register";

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

function renderQrPosterCanvas(canvas, camp, qrUrl) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = 1080;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;

  const paint = (logoImg, qrImg) => {
    // Print-friendly crisp white canvas
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);

    // Bold crimson outer border frame
    drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 36);
    ctx.strokeStyle = "#be123c";
    ctx.lineWidth = 10;
    ctx.stroke();

    // Inner subtle frame
    drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 26);
    ctx.strokeStyle = "rgba(190, 18, 60, 0.22)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Top crimson banner header
    drawRoundedRect(ctx, 78, 78, W - 156, 206, 28);
    const headerGrad = ctx.createLinearGradient(78, 78, W - 78, 284);
    headerGrad.addColorStop(0, "#e11d48");
    headerGrad.addColorStop(1, "#9f1239");
    ctx.fillStyle = headerGrad;
    ctx.fill();

    if (logoImg) {
      ctx.save();
      drawRoundedRect(ctx, 114, 114, 134, 134, 24);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.restore();
      ctx.drawImage(logoImg, 122, 122, 118, 118);
    }

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 54px Outfit, Segoe UI, sans-serif";
    ctx.fillText("DYS REDLINK", logoImg ? 276 : 120, 174);

    ctx.fillStyle = "#ffe4e6";
    ctx.font = "700 24px Outfit, Segoe UI, sans-serif";
    ctx.fillText("BLOOD DONATION ARMY  •  PALAMADAM", logoImg ? 276 : 120, 214);

    ctx.fillStyle = "#fecdd3";
    ctx.font = "600 20px 'Plus Jakarta Sans', Segoe UI, sans-serif";
    ctx.fillText("CONNECT  •  DONATE  •  SAVE LIVES", logoImg ? 276 : 120, 248);

    // Main Scan Headline
    ctx.textAlign = "center";
    ctx.fillStyle = "#0f172a";
    ctx.font = "900 44px Outfit, Segoe UI, sans-serif";
    ctx.fillText("SCAN TO REGISTER", W / 2, 360);

    ctx.fillStyle = "#be123c";
    ctx.font = "800 32px Outfit, Segoe UI, sans-serif";
    ctx.fillText("FOR BLOOD DONATION CAMP", W / 2, 404);

    ctx.fillStyle = "#334155";
    ctx.font = "700 26px 'Noto Sans Malayalam', Segoe UI, sans-serif";
    ctx.fillText("ക്യാമ്പിൽ പ്രീ-രജിസ്റ്റർ ചെയ്യാൻ സ്കാൻ ചെയ്യൂ", W / 2, 452);

    // QR Code white card frame
    const qrBoxSize = 520;
    const qrX = (W - qrBoxSize) / 2;
    const qrY = 486;

    drawRoundedRect(ctx, qrX - 18, qrY - 18, qrBoxSize + 36, qrBoxSize + 36, 30);
    ctx.fillStyle = "#fff1f2";
    ctx.fill();
    ctx.strokeStyle = "#e11d48";
    ctx.lineWidth = 5;
    ctx.stroke();

    drawRoundedRect(ctx, qrX, qrY, qrBoxSize, qrBoxSize, 18);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    if (qrImg) {
      ctx.drawImage(qrImg, qrX + 18, qrY + 18, qrBoxSize - 36, qrBoxSize - 36);
    } else {
      ctx.fillStyle = "#64748b";
      ctx.font = "700 26px Outfit, Segoe UI, sans-serif";
      ctx.fillText("Loading QR Code...", W / 2, qrY + qrBoxSize / 2);
    }

    // URL pill below QR
    drawRoundedRect(ctx, 130, 1044, W - 260, 62, 31);
    ctx.fillStyle = "#0f172a";
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 24px Outfit, Segoe UI, sans-serif";
    ctx.fillText("dys-redlink-blood-app.vercel.app/?camp=register", W / 2, 1084);

    // Optional camp venue info
    if (camp && camp.location) {
      ctx.fillStyle = "#475569";
      ctx.font = "700 23px 'Plus Jakarta Sans', Segoe UI, sans-serif";
      ctx.fillText(camp.title || "Voluntary Blood Donation Camp", W / 2, 1152);
      ctx.fillStyle = "#64748b";
      ctx.font = "600 21px 'Plus Jakarta Sans', Segoe UI, sans-serif";
      ctx.fillText(`${camp.date || ""}  •  ${camp.location}`, W / 2, 1184);
    }

    // Footer plea
    ctx.fillStyle = "#be123c";
    ctx.font = "800 24px Outfit, Segoe UI, sans-serif";
    ctx.fillText("Every drop counts — Save a life today!", W / 2, 1236);

    ctx.fillStyle = "#475569";
    ctx.font = "600 21px 'Noto Sans Malayalam', Segoe UI, sans-serif";
    ctx.fillText("ഒരു തുള്ളി രക്തം • ഒരു ജീവൻ രക്ഷിക്കാം", W / 2, 1270);
  };

  let logoImg = null;
  let qrImg = null;
  const drawNow = () => paint(logoImg, qrImg);
  drawNow();

  const logo = new Image();
  logo.onload = () => {
    logoImg = logo;
    drawNow();
  };
  logo.src = dysRedlinkEmblem;

  const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=600x600&margin=12&data=${encodeURIComponent(qrUrl)}`;
  const qr = new Image();
  qr.crossOrigin = "anonymous";
  qr.onload = () => {
    qrImg = qr;
    drawNow();
  };
  qr.src = qrApiUrl;
}

export default function QrPosterModal({ isOpen, isMobile, camp, lang = "en", onClose }) {
  const canvasRef = useRef(null);
  const [canExport, setCanExport] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    setCanExport(true);
    renderQrPosterCanvas(canvasRef.current, camp, REGISTER_QR_URL);
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, camp, onClose]);

  if (!isOpen) return null;

  const fileName = "dys-redlink-registration-qr-poster.png";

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
    } catch {
      setCanExport(false);
    }
  };

  const handlePrint = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL("image/png");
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
        handleDownload();
        return;
      }
      docObj.open();
      docObj.write(
        `<!doctype html><html><head><title>DYS REDLINK QR Poster</title><style>@page{margin:8mm;}body{margin:0;display:flex;align-items:center;justify-content:center;background:#fff;}img{max-width:100%;max-height:100vh;height:auto;}@media print{body{margin:0;}img{width:100%;max-height:none;}}</style></head><body><img src="${dataUrl}" /></body></html>`
      );
      docObj.close();

      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch {
          handleDownload();
        } finally {
          setTimeout(() => {
            try {
              iframe.remove();
            } catch {}
          }, 1500);
        }
      }, 250);
    } catch {
      setCanExport(false);
    }
  };

  const handleShare = async () => {
    const caption = `🩸 Pre-register for the DYS REDLINK Blood Donation Camp!\nScan or open this link to reserve your slot:\n${REGISTER_QR_URL}`;
    const canvas = canvasRef.current;
    if (canvas && navigator.share && navigator.canShare && typeof canvas.toBlob === "function") {
      try {
        canvas.toBlob(async (blob) => {
          if (blob) {
            try {
              const file = new File([blob], fileName, { type: "image/png" });
              if (navigator.canShare({ files: [file] })) {
                await navigator.share({ title: "DYS REDLINK Registration QR", text: caption, files: [file] });
                return;
              }
            } catch {}
          }
          window.open(`https://wa.me/?text=${encodeURIComponent(caption)}`, "_blank", "noopener,noreferrer");
        }, "image/png");
        return;
      } catch {}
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
        aria-labelledby="qr-poster-modal-title"
      >
        {isMobile && <div className="sheet-drag-handle" aria-hidden="true" />}

        <div className="modal-top-bar">
          <div className="modal-icon-wrap modal-icon-wrap--sos">
            <FiGrid />
          </div>
          <button
            type="button"
            className="modal-close-x"
            onClick={onClose}
            aria-label="Close QR poster modal"
          >
            <FiX />
          </button>
        </div>

        <h3 id="qr-poster-modal-title" className="modal-title">
          {getText(lang, "qrPosterTitle")}
        </h3>
        <p className="modal-desc">{getText(lang, "qrPosterDesc")}</p>

        <div className="thankyou-preview-wrap">
          <canvas ref={canvasRef} className="thankyou-canvas" />
        </div>

        {!canExport && (
          <p className="modal-inline-error" style={{ textAlign: "center" }}>
            QR image is still loading. Please try again in a second.
          </p>
        )}

        <div className="modal-actions qr-actions-row" style={{ marginTop: "14px" }}>
          <button type="button" className="btn-qr-print" onClick={handlePrint}>
            <FiPrinter /> {getText(lang, "qrPrint")}
          </button>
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
