"use strict";

/* ==========================================================================
   AVVENTURA · MOTORE · DISEGNO
   Pittura procedurale Canvas 2D: cieli, colline, alberi, Lino animato,
   Gufo, lanterne, lucciole. Nessuna immagine remota: tutto disegnato qui.
   ========================================================================== */
(function () {
  const MONDI = {
    A: { cielo1: "#D9F1FF", cielo2: "#FFF4CC", collina1: "#BFE8A8", collina2: "#8FD67A", terra: "#7CCF6A", terraScura: "#5AAF52", albero: "#2E7D46", albero2: "#3E9B5A", sole: "#FFD23F", accento: "#FF8A00" },
    B: { cielo1: "#DDF4FF", cielo2: "#E6F7E9", collina1: "#A8E06B", collina2: "#58B368", terra: "#58B368", terraScura: "#3E9450", albero: "#2E7D46", albero2: "#4CA85E", sole: "#FFD23F", accento: "#FF7AA2" },
    C: { cielo1: "#2F3560", cielo2: "#B8683A", collina1: "#5A4A38", collina2: "#3F5A3A", terra: "#6A4A2E", terraScura: "#4A3320", albero: "#243B2A", albero2: "#35553A", sole: "#FFE08A", accento: "#FFB347" },
    D: { cielo1: "#D8EEF0", cielo2: "#F6E3C8", collina1: "#C98A4B", collina2: "#8A5A30", terra: "#A86B3C", terraScura: "#7A4A26", albero: "#2E8B94", albero2: "#4FA7AE", sole: "#FFC078", accento: "#FF8A00" },
    E: { cielo1: "#FFE2C8", cielo2: "#F5D7A8", collina1: "#D9A86C", collina2: "#B77A4A", terra: "#C98A4B", terraScura: "#9A6232", albero: "#6E8B4A", albero2: "#8AA85E", sole: "#FFD23F", accento: "#8E6FD8" },
    F: { cielo1: "#1F2350", cielo2: "#4A3F7A", collina1: "#3A3566", collina2: "#2A2750", terra: "#5A4A7A", terraScura: "#3A3058", albero: "#2B2A55", albero2: "#3D3A70", sole: "#FFE9A0", accento: "#E86A7A" }
  };

  function palette(mondo) { return MONDI[mondo] || MONDI.A; }

  function arrotonda(ctx, x, y, w, h, r) {
    const rr = Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function ellisse(ctx, x, y, rx, ry, colore, rot) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = colore;
    ctx.fill();
    ctx.restore();
  }

  function cielo(ctx, w, h, mondo, t) {
    const p = palette(mondo);
    const g = ctx.createLinearGradient(0, 0, 0, h * 0.75);
    g.addColorStop(0, p.cielo1);
    g.addColorStop(1, p.cielo2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // sole o luna
    const sx = w * 0.82, sy = h * 0.18, sr = Math.min(w, h) * 0.075;
    const alone = ctx.createRadialGradient(sx, sy, sr * 0.2, sx, sy, sr * 2.6);
    alone.addColorStop(0, "rgba(255,220,110,.55)");
    alone.addColorStop(1, "rgba(255,220,110,0)");
    ctx.fillStyle = alone;
    ctx.beginPath(); ctx.arc(sx, sy, sr * 2.6, 0, Math.PI * 2); ctx.fill();
    ellisse(ctx, sx, sy, sr, sr, p.sole);
    if (mondo === "F") {
      // stelle
      ctx.fillStyle = "rgba(255,255,255,.8)";
      for (let i = 0; i < 26; i++) {
        const x = (i * 97 + 31) % w, y = (i * 53 + 17) % (h * 0.5);
        const r = 1 + ((i + Math.floor((t || 0) * 2 + i)) % 3 === 0 ? 1.2 : 0);
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    // nuvole
    const vel = ((t || 0) * 6) % (w + 240);
    for (let i = 0; i < 3; i++) {
      const cx = ((i * (w / 2.4) + 80 + vel * (0.4 + i * 0.1)) % (w + 200)) - 100;
      const cy = h * (0.16 + i * 0.06);
      ctx.globalAlpha = mondo === "F" || mondo === "C" ? 0.18 : 0.72;
      ellisse(ctx, cx, cy, 46, 16, "#FFFFFF");
      ellisse(ctx, cx + 30, cy - 8, 30, 14, "#FFFFFF");
      ellisse(ctx, cx - 28, cy + 2, 26, 11, "#FFFFFF");
      ctx.globalAlpha = 1;
    }
  }

  function colline(ctx, w, h, mondo, offset) {
    const p = palette(mondo);
    const off = (offset || 0) % w;
    for (let k = -1; k < 2; k++) {
      const base = k * w - off;
      ctx.fillStyle = p.collina1;
      ctx.beginPath();
      ctx.moveTo(base, h * 0.66);
      ctx.quadraticCurveTo(base + w * 0.2, h * 0.48, base + w * 0.42, h * 0.62);
      ctx.quadraticCurveTo(base + w * 0.68, h * 0.44, base + w, h * 0.64);
      ctx.lineTo(base + w, h); ctx.lineTo(base, h); ctx.closePath(); ctx.fill();
      ctx.fillStyle = p.collina2;
      ctx.beginPath();
      ctx.moveTo(base, h * 0.76);
      ctx.quadraticCurveTo(base + w * 0.26, h * 0.6, base + w * 0.5, h * 0.74);
      ctx.quadraticCurveTo(base + w * 0.76, h * 0.6, base + w, h * 0.76);
      ctx.lineTo(base + w, h); ctx.lineTo(base, h); ctx.closePath(); ctx.fill();
    }
  }

  function albero(ctx, x, baseY, altezza, colore, colore2, t) {
    const sway = Math.sin((t || 0) * 1.2 + x * 0.02) * 2;
    ctx.fillStyle = "#7A4E28";
    arrotonda(ctx, x - altezza * 0.05, baseY - altezza * 0.5, altezza * 0.1, altezza * 0.5, 4);
    ctx.fill();
    ellisse(ctx, x + sway, baseY - altezza * 0.62, altezza * 0.3, altezza * 0.28, colore);
    ellisse(ctx, x - altezza * 0.16 + sway, baseY - altezza * 0.48, altezza * 0.22, altezza * 0.2, colore2);
    ellisse(ctx, x + altezza * 0.18 + sway, baseY - altezza * 0.5, altezza * 0.2, altezza * 0.19, colore2);
  }

  function prato(ctx, w, h, mondo, offset) {
    const p = palette(mondo);
    ctx.fillStyle = p.terra;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.quadraticCurveTo(w * 0.5, h * 0.66, w, h * 0.72);
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = p.terraScura;
    ctx.globalAlpha = 0.35;
    const off = (offset || 0) % 160;
    for (let i = -1; i < Math.ceil(w / 160) + 1; i++) {
      const x = i * 160 - off;
      ctx.beginPath();
      ctx.ellipse(x + 40, h * 0.86, 62, 9, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 130, h * 0.93, 50, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* ---------------- Lino (procedurale, animato) ---------------- */
  /**
   * lino(ctx, x, y, scala, opzioni)
   * x,y = punto a terra (piedi). opzioni: { stato: "corsa"|"salto"|"inciampo"|"festa"|"fermo"|"ascolta", t, fase }
   */
  function lino(ctx, x, y, scala, opzioni) {
    const o = opzioni || {};
    const s = scala || 1;
    const stato = o.stato || "fermo";
    const t = o.t || 0;
    const fase = o.fase != null ? o.fase : t * 9;
    const MARRONE = "#C98A4B", MARRONE_SCURO = "#A86B3A", PANNA = "#F6DDB8", INCHIOSTRO = "#3A2A1C";
    let salto = 0, inchino = 0, passo = 0;
    if (stato === "salto") { salto = -Math.sin(Math.min(1, o.saltoT || 0) * Math.PI) * 46 * s; passo = 0.6; }
    else if (stato === "corsa") { passo = Math.sin(fase); }
    else if (stato === "inciampo") { inchino = 0.18 * s; }
    ctx.save();
    ctx.translate(x, y + salto);
    ctx.scale(s, s);
    // ombra
    ctx.save();
    ctx.globalAlpha = 0.18 - Math.min(0.1, Math.abs(salto) / (500 * s));
    ctx.beginPath(); ctx.ellipse(0, 2 + Math.abs(salto) * 0.06, 30, 7, 0, 0, Math.PI * 2); ctx.fillStyle = "#25384D"; ctx.fill();
    ctx.restore();
    ctx.rotate(inchino * 0.6);
    ctx.translate(0, inchino * 8);
    // zampe
    const zampa = (dx, swing) => {
      ellisse(ctx, dx + swing * 7, -10, 9, 12, MARRONE_SCURO, swing * 0.3);
      ellisse(ctx, dx + swing * 9, -2, 10, 5, MARRONE, 0);
    };
    zampa(-16, passo);
    zampa(16, -passo);
    // corpo
    ellisse(ctx, 0, -34, 26, 26, MARRONE);
    ellisse(ctx, 0, -28, 16, 17, PANNA);
    // testa
    const testaY = -72 + Math.sin(t * 2) * (stato === "fermo" ? 1.2 : 0);
    // orecchie
    ellisse(ctx, -19, testaY - 18, 10, 10, MARRONE);
    ellisse(ctx, -19, testaY - 18, 5.5, 5.5, "#F0C99A");
    ellisse(ctx, 19, testaY - 18, 10, 10, MARRONE);
    ellisse(ctx, 19, testaY - 18, 5.5, 5.5, "#F0C99A");
    ellisse(ctx, 0, testaY + 8, 25, 21, MARRONE);
    ellisse(ctx, 0, testaY + 14, 12.5, 9.5, PANNA);
    ellisse(ctx, 0, testaY + 10, 4.4, 3.4, INCHIOSTRO);
    // muso
    ctx.strokeStyle = INCHIOSTRO; ctx.lineWidth = 1.8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, testaY + 14); ctx.quadraticCurveTo(-1, testaY + 18, -5, testaY + 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, testaY + 14); ctx.quadraticCurveTo(1, testaY + 18, 5, testaY + 18); ctx.stroke();
    // occhi
    ctx.fillStyle = INCHIOSTRO;
    const blink = stato === "fermo" && Math.sin(t * 1.3) > 0.985;
    if (stato === "festa" || (stato === "corsa" && passo > 0.4)) {
      ctx.lineWidth = 2.4; ctx.strokeStyle = INCHIOSTRO;
      ctx.beginPath(); ctx.arc(-10, testaY + 2, 4.2, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(10, testaY + 2, 4.2, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    } else if (stato === "ascolta") {
      ctx.lineWidth = 2.4; ctx.strokeStyle = INCHIOSTRO;
      ctx.beginPath(); ctx.arc(-10, testaY + 2, 4.2, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(10, testaY + 2, 4.2, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    } else if (blink) {
      ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-14, testaY + 2); ctx.lineTo(-6, testaY + 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, testaY + 2); ctx.lineTo(14, testaY + 2); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(-10, testaY + 2, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(10, testaY + 2, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FFF";
      ctx.beginPath(); ctx.arc(-9, testaY + 1, 1, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(11, testaY + 1, 1, 0, Math.PI * 2); ctx.fill();
    }
    // braccia
    const braccioY = -44;
    const braccioSu = (stato === "festa") ? -22 + Math.sin(t * 8) * 4 : (stato === "salto" ? -34 : 0);
    ellisse(ctx, -25, braccioY + braccioSu, 8, 12, MARRONE_SCURO, -0.4 - (stato === "festa" ? 0.7 : 0));
    ellisse(ctx, 25, braccioY + braccioSu, 8, 12, MARRONE_SCURO, 0.4 + (stato === "festa" ? 0.7 : 0));
    // sciarpa
    ctx.strokeStyle = "#E86A7A"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-14, -56); ctx.quadraticCurveTo(0, -52, 14, -56); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -55); ctx.quadraticCurveTo(22 + passo * 4, -50, 26 + passo * 6, -38); ctx.stroke();
    ctx.restore();
  }

  /* ---------------- Gufo ---------------- */
  function gufo(ctx, x, y, scala, t) {
    const s = scala || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.rotate(Math.sin((t || 0) * 1.4) * 0.03);
    ellisse(ctx, 0, -40, 24, 30, "#8B6A4A");
    ellisse(ctx, 0, -34, 15, 21, "#F0DCC0");
    ctx.fillStyle = "#7A5A3C";
    ctx.beginPath(); ctx.moveTo(-22, -62); ctx.quadraticCurveTo(-12, -80, -2, -70); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(22, -62); ctx.quadraticCurveTo(12, -80, 2, -70); ctx.closePath(); ctx.fill();
    const blink = Math.sin((t || 0) * 0.9) > 0.97;
    ellisse(ctx, -10, -52, 10, blink ? 2 : 10, "#FFF8EA");
    ellisse(ctx, 10, -52, 10, blink ? 2 : 10, "#FFF8EA");
    if (!blink) {
      ellisse(ctx, -10 + Math.sin((t || 0) * 0.7) * 2, -52, 4.6, 4.6, "#25384D");
      ellisse(ctx, 10 + Math.sin((t || 0) * 0.7) * 2, -52, 4.6, 4.6, "#25384D");
      ellisse(ctx, -9 + Math.sin((t || 0) * 0.7) * 2, -53.5, 1.4, 1.4, "#FFF");
      ellisse(ctx, 11 + Math.sin((t || 0) * 0.7) * 2, -53.5, 1.4, 1.4, "#FFF");
    }
    ctx.fillStyle = "#F2A23A";
    ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(-6, -38); ctx.lineTo(6, -38); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#F2A23A"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-12, -11); ctx.lineTo(-12, -4); ctx.moveTo(0, -9); ctx.lineTo(0, -2); ctx.moveTo(12, -11); ctx.lineTo(12, -4); ctx.stroke();
    ctx.restore();
  }

  /* ---------------- Lanterna ---------------- */
  function lanterna(ctx, x, y, scala, accesa, colore, t) {
    const s = scala || 1;
    const c = colore || "#FFD23F";
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (accesa) {
      const alone = ctx.createRadialGradient(0, -26, 4, 0, -26, 78);
      alone.addColorStop(0, c);
      alone.addColorStop(1, "rgba(255,210,63,0)");
      ctx.globalAlpha = 0.55 + Math.sin((t || 0) * 3) * 0.08;
      ctx.fillStyle = alone;
      ctx.beginPath(); ctx.arc(0, -26, 78, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    // base e cappello
    ctx.fillStyle = "#5A4A3A";
    arrotonda(ctx, -12, -6, 24, 7, 3); ctx.fill();
    arrotonda(ctx, -14, -48, 28, 7, 3); ctx.fill();
    // vetro
    arrotonda(ctx, -10, -42, 20, 36, 8);
    ctx.fillStyle = accesa ? c : "rgba(255,255,255,.35)";
    ctx.fill();
    ctx.strokeStyle = "#5A4A3A"; ctx.lineWidth = 2.5; ctx.stroke();
    // manico
    ctx.beginPath(); ctx.arc(0, -48, 8, Math.PI, 0); ctx.strokeStyle = "#5A4A3A"; ctx.lineWidth = 3; ctx.stroke();
    if (accesa) {
      ellisse(ctx, 0, -26, 5, 8, "#FFF6C9");
    }
    ctx.restore();
  }

  function lucciola(ctx, x, y, r, colore, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.9 : alpha;
    const g = ctx.createRadialGradient(x, y, 0, x, y, (r || 3) * 4);
    g.addColorStop(0, colore || "#FFE9A0");
    g.addColorStop(1, "rgba(255,233,160,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, (r || 3) * 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFFBE0";
    ctx.beginPath(); ctx.arc(x, y, r || 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function macchiaLuce(ctx, x, y, raggio, colore, alpha) {
    ctx.save();
    const g = ctx.createRadialGradient(x, y, 0, x, y, raggio);
    g.addColorStop(0, colore || "rgba(255,220,120,.6)");
    g.addColorStop(1, "rgba(255,220,120,0)");
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, raggio, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function testo(ctx, txt, x, y, opzioni) {
    const o = opzioni || {};
    ctx.save();
    ctx.font = `800 ${o.size || 26}px ${o.font || "system-ui, -apple-system, Segoe UI, sans-serif"}`;
    ctx.textAlign = o.align || "center";
    ctx.textBaseline = "middle";
    if (o.ombra !== false) {
      ctx.fillStyle = "rgba(37,56,77,.28)";
      ctx.fillText(txt, x + 2, y + 3);
    }
    // Un contorno opaco mantiene il contrasto anche quando lo sfondo si muove.
    ctx.fillStyle = o.colore || "#25384D";
    const rgb = /^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(ctx.fillStyle);
    const chiaro = !rgb || rgb.slice(1).reduce((sum, c, i) =>
      sum + [0.2126, 0.7152, 0.0722][i] * Math.pow((parseInt(c, 16) / 255 + 0.055) / 1.055, 2.4), 0) > 0.179;
    ctx.lineJoin = "round";
    ctx.strokeStyle = chiaro ? "#000" : "#fff";
    ctx.lineWidth = Math.max(3, (o.size || 26) * .17);
    ctx.strokeText(txt, x, y);
    ctx.fillText(txt, x, y);
    ctx.restore();
  }

  window.AvventuraDisegno = {
    MONDI, palette, arrotonda, ellisse, cielo, colline, albero, prato, lino, gufo, lanterna, lucciola, macchiaLuce, testo
  };
})();
