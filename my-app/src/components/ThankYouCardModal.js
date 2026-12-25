import { useEffect, useRef, useState } from "react";
import { FiAward, FiCamera, FiDownload, FiTrash2, FiX } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import dysRedlinkEmblem from "../assets/dys-redlink-emblem.png";
import { getTodayDateString } from "../data/bloodData";
import { getText } from "../data/translations";

function compressPhotoFileToDataUrl(file, maxSize = 360, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Invalid image data."));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(reader.result);
      img.onload = () => {
        try {
          const w = img.naturalWidth || img.width;
          const h = img.naturalHeight || img.height;
          if (!w || !h) {
            resolve(reader.result);
            return;
          }
          const side = Math.min(w, h);
          const sx = (w - side) / 2;
          const sy = (h - side) / 2;
          const outSize = Math.min(maxSize, side);
          const off = document.createElement("canvas");
          off.width = outSize;
          off.height = outSize;
          const ctx = off.getContext("2d");
          if (!ctx) {
            resolve(reader.result);
            return;
          }
          ctx.drawImage(img, sx, sy, side, side, 0, 0, outSize, outSize);
          resolve(off.toDataURL("image/jpeg", quality));
        } catch {
          resolve(reader.result);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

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

function drawCircularCoverImage(ctx, img, cx, cy, radius) {
  const size = radius * 2;
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;
  if (!imgW || !imgH) return;

  const scale = Math.max(size / imgW, size / imgH);
  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const dx = cx - drawW / 2;
  const dy = cy - drawH / 2;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}

function renderCertificateCanvas(canvas, donor, dateLabel, photoDataUrl) {
  if (!canvas || !donor) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = 1080;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;

  const paint = (logoImg, photoImg) => {
    const hasPhoto = Boolean(photoImg);

    // Rich obsidian-crimson backdrop
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#0b1020");
    bg.addColorStop(0.45, "#230916");
    bg.addColorStop(1, "#090d18");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial crimson aura behind centerpiece
    const aura = ctx.createRadialGradient(W / 2, hasPhoto ? 640 : 470, 60, W / 2, hasPhoto ? 640 : 470, 440);
    aura.addColorStop(0, "rgba(225, 29, 72, 0.34)");
    aura.addColorStop(1, "rgba(225, 29, 72, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, W, H);

    // Outer luxury border frame
    drawRoundedRect(ctx, 48, 48, W - 96, H - 96, 36);
    ctx.strokeStyle = "rgba(251, 113, 133, 0.38)";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Inner hairline border
    drawRoundedRect(ctx, 68, 68, W - 136, H - 136, 26);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Emblem logo
    if (logoImg) {
      const size = hasPhoto ? 124 : 148;
      ctx.drawImage(logoImg, (W - size) / 2, hasPhoto ? 94 : 112, size, size);
    }

    // Organization Header
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = hasPhoto ? "800 42px Outfit, Segoe UI, sans-serif" : "800 46px Outfit, Segoe UI, sans-serif";
    ctx.fillText("DYS REDLINK", W / 2, hasPhoto ? 270 : 318);

    ctx.fillStyle = "#fb7185";
    ctx.font = hasPhoto ? "700 20px Outfit, Segoe UI, sans-serif" : "700 22px Outfit, Segoe UI, sans-serif";
    ctx.fillText("BLOOD DONATION ARMY  •  PALAMADAM", W / 2, hasPhoto ? 304 : 356);

    // Appreciation Eyebrow Pill
    const pillY = hasPhoto ? 336 : 404;
    drawRoundedRect(ctx, W / 2 - 210, pillY, 420, 50, 25);
    ctx.fillStyle = "rgba(225, 29, 72, 0.22)";
    ctx.fill();
    ctx.strokeStyle = "rgba(251, 113, 133, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#fecdd3";
    ctx.font = "800 20px Outfit, Segoe UI, sans-serif";
    ctx.fillText("APPRECIATION CERTIFICATE", W / 2, pillY + 33);

    // Main Headline
    ctx.fillStyle = "#ffffff";
    ctx.font = hasPhoto ? "900 62px Outfit, Segoe UI, sans-serif" : "900 72px Outfit, Segoe UI, sans-serif";
    ctx.fillText("Thank You!", W / 2, hasPhoto ? 464 : 558);

    ctx.fillStyle = "#fda4af";
    ctx.font = hasPhoto
      ? "700 28px 'Noto Sans Malayalam', Segoe UI, sans-serif"
      : "700 32px 'Noto Sans Malayalam', Segoe UI, sans-serif";
    ctx.fillText("നന്ദി, ജീവൻരക്ഷകാ!", W / 2, hasPhoto ? 510 : 614);

    if (hasPhoto) {
      const cx = W / 2;
      const cy = 670;
      const radius = 122;

      // Outer luminous ring
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 12, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(251, 113, 133, 0.45)";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Circular portrait photo
      drawCircularCoverImage(ctx, photoImg, cx, cy, radius);

      // Crisp border around portrait
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = "#fda4af";
      ctx.lineWidth = 6;
      ctx.stroke();

      // Floating Blood Group badge at bottom-right of portrait
      const bx = cx + 52;
      const by = cy + 72;
      const bgGrad = ctx.createLinearGradient(bx, by, bx + 112, by + 62);
      bgGrad.addColorStop(0, "#f43f5e");
      bgGrad.addColorStop(1, "#be123c");
      drawRoundedRect(ctx, bx, by, 112, 62, 22);
      ctx.fillStyle = bgGrad;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 34px Outfit, Segoe UI, sans-serif";
      ctx.fillText(donor.blood || "?", bx + 56, by + 43);
    } else {
      // Classic Blood Group Badge
      const bgGrad = ctx.createLinearGradient(W / 2 - 90, 665, W / 2 + 90, 825);
      bgGrad.addColorStop(0, "#f43f5e");
      bgGrad.addColorStop(1, "#be123c");
      drawRoundedRect(ctx, W / 2 - 90, 665, 180, 150, 32);
      ctx.fillStyle = bgGrad;
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "900 66px Outfit, Segoe UI, sans-serif";
      ctx.fillText(donor.blood || "?", W / 2, 762);
    }

    // Donor Name & Location
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 54px Outfit, Segoe UI, sans-serif";
    const displayName = (donor.name || "Life Saver").slice(0, 26);
    ctx.fillText(displayName, W / 2, hasPhoto ? 876 : 902);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 28px 'Plus Jakarta Sans', Segoe UI, sans-serif";
    ctx.fillText(donor.place || "Kerala", W / 2, hasPhoto ? 922 : 948);

    // Divider line
    const divY = hasPhoto ? 972 : 998;
    ctx.beginPath();
    ctx.moveTo(220, divY);
    ctx.lineTo(W - 220, divY);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Bilingual Gratitude Quote
    const qBase = hasPhoto ? 1036 : 1062;
    ctx.fillStyle = "#f1f5f9";
    ctx.font = "600 26px 'Plus Jakarta Sans', Segoe UI, sans-serif";
    ctx.fillText("“A single drop of your blood can give someone", W / 2, qBase);
    ctx.fillText("a whole lifetime of hope.”", W / 2, qBase + 36);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 23px 'Noto Sans Malayalam', Segoe UI, sans-serif";
    ctx.fillText("നിങ്ങളുടെ ഒരു തുള്ളി രക്തം മറ്റൊരാൾക്ക്", W / 2, qBase + 86);
    ctx.fillText("ഒരു ആയുസ്സ് മുഴുവൻ സമ്മാനിച്ചേക്കാം.", W / 2, qBase + 122);

    // Footer Date & URL
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 20px 'Plus Jakarta Sans', Segoe UI, sans-serif";
    ctx.fillText(`${dateLabel}  •  dys-redlink-blood-app.vercel.app`, W / 2, 1252);
  };

  let logoImg = null;
  let photoImg = null;
  const drawNow = () => paint(logoImg, photoImg);

  drawNow();

  const logo = new Image();
  logo.onload = () => {
    logoImg = logo;
    drawNow();
  };
  logo.src = dysRedlinkEmblem;

  if (photoDataUrl) {
    const pImg = new Image();
    pImg.onload = () => {
      photoImg = pImg;
      drawNow();
    };
    pImg.src = photoDataUrl;
  }
}

export default function ThankYouCardModal({
  isOpen,
  isMobile,
  isAdmin = false,
  donor,
  lang = "en",
  isSavingPhoto = false,
  onSavePhoto,
  onClose
}) {
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const [photoDataUrl, setPhotoDataUrl] = useState(null);
  const [dateLabel] = useState(() =>
    new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
  );

  // Sync saved same-day photo from Firestore donor record when opening or switching donor
  useEffect(() => {
    if (!isOpen || !donor) {
      setPhotoDataUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    const today = getTodayDateString();
    if (donor.thankYouPhotoDataUrl && donor.thankYouPhotoDate === today) {
      setPhotoDataUrl(donor.thankYouPhotoDataUrl);
    } else {
      setPhotoDataUrl(null);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [isOpen, donor]);

  useEffect(() => {
    if (!isOpen || !donor) return;
    renderCertificateCanvas(canvasRef.current, donor, dateLabel, photoDataUrl);
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, donor, dateLabel, photoDataUrl, onClose]);

  if (!isOpen || !donor) return null;

  const handlePhotoChange = async (e) => {
    if (!isAdmin) return;
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type || !file.type.startsWith("image/")) return;
    try {
      const compressed = await compressPhotoFileToDataUrl(file);
      setPhotoDataUrl(compressed);
      if (onSavePhoto) {
        await onSavePhoto(donor, compressed);
      }
    } catch {}
  };

  const handleRemovePhoto = async () => {
    if (!isAdmin) return;
    setPhotoDataUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (onSavePhoto) {
      await onSavePhoto(donor, null);
    }
  };

  const slug = (donor.name || "donor")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const fileName = `dys-redlink-thank-you-${slug || "donor"}.png`;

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
    const caption = `🙏 Thank you ${donor.name} (${donor.blood}) for saving lives!\n— DYS REDLINK • BLOOD DONATION ARMY\nhttps://dys-redlink-blood-app.vercel.app/`;
    const canvas = canvasRef.current;
    if (canvas && navigator.share && navigator.canShare && typeof canvas.toBlob === "function") {
      canvas.toBlob(async (blob) => {
        if (blob) {
          try {
            const file = new File([blob], fileName, { type: "image/png" });
            if (navigator.canShare({ files: [file] })) {
              await navigator.share({ title: "Thank You Life Saver", text: caption, files: [file] });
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
        aria-labelledby="thankyou-modal-title"
      >
        {isMobile && <div className="sheet-drag-handle" aria-hidden="true" />}

        <div className="modal-top-bar">
          <div className="modal-icon-wrap modal-icon-wrap--sos">
            <FiAward />
          </div>
          <button
            type="button"
            className="modal-close-x"
            onClick={onClose}
            aria-label="Close thank you card modal"
          >
            <FiX />
          </button>
        </div>

        <h3 id="thankyou-modal-title" className="modal-title">
          {getText(lang, "thankYouTitle")}
        </h3>
        <p className="modal-desc">
          {getText(lang, isAdmin ? "thankYouDesc" : "thankYouDescSimple")}
        </p>

        <div className="thankyou-preview-wrap">
          <canvas ref={canvasRef} className="thankyou-canvas" />
        </div>

        {isAdmin && (
          <div className="thankyou-photo-controls">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="thankyou-photo-input"
              aria-label={getText(lang, "thankYouAddPhoto")}
            />
            <button
              type="button"
              className="btn-thankyou-photo"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSavingPhoto}
            >
              <FiCamera />{" "}
              {isSavingPhoto
                ? "Saving..."
                : photoDataUrl
                ? getText(lang, "thankYouChangePhoto")
                : getText(lang, "thankYouAddPhoto")}
            </button>
            {photoDataUrl && (
              <button
                type="button"
                className="btn-thankyou-photo-remove"
                onClick={handleRemovePhoto}
                disabled={isSavingPhoto}
              >
                <FiTrash2 /> {getText(lang, "thankYouRemovePhoto")}
              </button>
            )}
          </div>
        )}

        <div className="modal-actions" style={{ marginTop: "12px" }}>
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
