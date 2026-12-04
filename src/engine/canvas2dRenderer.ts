import { evaluateKeyframes, getPaletteById } from '../data/presets';
import type { Palette, SceneConfig } from '../types/studio';

function drawSubtleGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  isLightBg: boolean
) {
  ctx.save();
  ctx.strokeStyle = isLightBg ? 'rgba(22, 27, 38, 0.07)' : 'rgba(243, 245, 248, 0.05)';
  ctx.lineWidth = 1;
  const step = 48;
  for (let x = step; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = step; y < h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCaptionOverlay(
  ctx: CanvasRenderingContext2D,
  h: number,
  caption: string,
  subtitle: string,
  palette: Palette
) {
  if (!caption) return;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = palette.ink;
  ctx.globalAlpha = 0.88;
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(caption, 32, h - 108);

  ctx.globalAlpha = 0.56;
  ctx.font = '500 12px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, 32, h - 88);
  ctx.restore();
}

function isLightPalette(palette: Palette): boolean {
  return palette.id === 'cartoon-daylight' || palette.id === 'bauhaus-paper';
}

/* ============================================================================
   1. 2D MOTION SCENES
   ============================================================================ */

function renderKineticWaves(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  intensity: number,
  scale: number,
  rotOffset: number,
  palette: Palette
) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, palette.background);
  grad.addColorStop(1, palette.backgroundAlt);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.48;

  // Ambient concentric orbital rings
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 0.14 * intensity + rotOffset);
  for (let r = 0; r < 5; r++) {
    const radius = (85 + r * 54) * scale;
    ctx.beginPath();
    ctx.strokeStyle = r % 2 === 0 ? palette.primary : palette.secondary;
    ctx.globalAlpha = 0.16 - r * 0.02;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([12 + r * 6, 10]);
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();

  // Layered harmonic wave ribbons
  const layers = 6;
  for (let l = 0; l < layers; l++) {
    ctx.save();
    ctx.beginPath();
    const baseY = cy + (l - layers / 2 + 0.5) * 34 * scale;
    const amp = (28 + l * 8) * intensity * scale;
    const freq = 0.0045 + l * 0.0008;
    const phase = t * (1.2 + l * 0.22) * intensity + l * 0.8 + rotOffset;

    for (let x = 0; x <= w; x += 8) {
      const env = Math.sin((x / w) * Math.PI);
      const y =
        baseY +
        Math.sin(x * freq + phase) * amp * env +
        Math.cos(x * freq * 1.9 - phase * 0.7) * (amp * 0.35) * env;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.strokeStyle = l % 3 === 0 ? palette.primary : l % 3 === 1 ? palette.secondary : palette.accent;
    ctx.lineWidth = 3.2 - l * 0.3;
    ctx.globalAlpha = 0.88 - l * 0.1;
    ctx.stroke();
    ctx.restore();
  }

  // Synchronized kinetic nodes riding the center wave
  const nodeCount = 9;
  for (let i = 0; i < nodeCount; i++) {
    const u = (i + 1) / (nodeCount + 1);
    const x = w * u;
    const env = Math.sin(u * Math.PI);
    const phase = t * 1.42 * intensity + rotOffset;
    const y = cy + Math.sin(x * 0.0053 + phase) * 44 * intensity * scale * env;
    const pulse = (6 + Math.sin(t * 3 + i) * 2.5) * scale;

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, pulse, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? palette.accent : palette.ink;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, pulse + 6, 0, Math.PI * 2);
    ctx.strokeStyle = palette.primary;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}

function renderBauhausPendulum(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  intensity: number,
  scale: number,
  rotOffset: number,
  palette: Palette
) {
  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.47;
  const unit = Math.min(w, h) * 0.24 * scale;

  ctx.save();
  ctx.translate(cx, cy);

  // Structural editorial frame lines
  ctx.strokeStyle = palette.ink;
  ctx.globalAlpha = 0.14;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-unit * 2.1, 0);
  ctx.lineTo(unit * 2.1, 0);
  ctx.moveTo(0, -unit * 1.5);
  ctx.lineTo(0, unit * 1.5);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Rotating half-disc
  ctx.save();
  ctx.rotate(Math.sin(t * 0.85 * intensity) * 0.85 + rotOffset);
  ctx.beginPath();
  ctx.arc(0, 0, unit * 1.05, 0, Math.PI);
  ctx.closePath();
  ctx.fillStyle = palette.primary;
  ctx.fill();
  ctx.restore();

  // Counter-rotating quarter arc
  ctx.save();
  ctx.rotate(-t * 0.65 * intensity - rotOffset);
  ctx.beginPath();
  ctx.arc(0, 0, unit * 1.32, 0, Math.PI * 0.6);
  ctx.strokeStyle = palette.secondary;
  ctx.lineWidth = unit * 0.16;
  ctx.lineCap = 'butt';
  ctx.stroke();
  ctx.restore();

  // Oscillating geometric bar & sphere counterbalance
  const swing = Math.sin(t * 1.35 * intensity + rotOffset) * 0.55;
  ctx.save();
  ctx.rotate(swing);
  ctx.fillStyle = palette.ink;
  ctx.fillRect(-unit * 1.45, -4, unit * 2.9, 8);

  // Left weighted square
  ctx.fillStyle = palette.secondary;
  ctx.fillRect(-unit * 1.45 - 24, -24, 48, 48);

  // Right accent circle
  ctx.beginPath();
  ctx.arc(unit * 1.45, 0, 28, 0, Math.PI * 2);
  ctx.fillStyle = palette.accent;
  ctx.fill();

  // Center pivot ring
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fillStyle = palette.background;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = palette.ink;
  ctx.stroke();
  ctx.restore();

  // Secondary rhythmic dots along bottom axis
  for (let i = -3; i <= 3; i++) {
    const offset = Math.sin(t * 2.2 * intensity + i * 0.7) * 16;
    ctx.beginPath();
    ctx.arc(i * 42 * scale, unit * 1.3 + offset, 6, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? palette.primary : palette.ink;
    ctx.globalAlpha = i === 0 ? 1 : 0.4;
    ctx.fill();
  }
  ctx.restore();
}

function renderAuroraRibbons(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  intensity: number,
  scale: number,
  rotOffset: number,
  palette: Palette
) {
  const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.48, Math.max(w, h) * 0.7);
  grad.addColorStop(0, palette.backgroundAlt);
  grad.addColorStop(1, palette.background);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.47;
  const rx = Math.min(w, h) * 0.34 * scale;
  const ry = Math.min(w, h) * 0.24 * scale;

  const ribbons = 3;
  const colors = [palette.primary, palette.secondary, palette.accent];

  for (let r = 0; r < ribbons; r++) {
    ctx.save();
    ctx.beginPath();
    const steps = 180;
    const freqX = 2 + r;
    const freqY = 3 + r;
    const phaseShift = t * (0.7 + r * 0.15) * intensity + r * 1.1 + rotOffset;

    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const x = cx + Math.sin(a * freqX + phaseShift) * rx * (1 - r * 0.14);
      const y = cy + Math.cos(a * freqY - phaseShift * 0.75) * ry * (1 - r * 0.12);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.strokeStyle = colors[r];
    ctx.lineWidth = 2.6;
    ctx.globalAlpha = 0.72;
    ctx.stroke();

    // Bright traveling head particle on each ribbon
    const headA = (t * (1.2 + r * 0.3) * intensity) % (Math.PI * 2);
    const hx = cx + Math.sin(headA * freqX + phaseShift) * rx * (1 - r * 0.14);
    const hy = cy + Math.cos(headA * freqY - phaseShift * 0.75) * ry * (1 - r * 0.12);

    ctx.beginPath();
    ctx.arc(hx, hy, 8 * scale, 0, Math.PI * 2);
    ctx.fillStyle = palette.ink;
    ctx.globalAlpha = 1;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(hx, hy, 18 * scale, 0, Math.PI * 2);
    ctx.fillStyle = colors[r];
    ctx.globalAlpha = 0.28;
    ctx.fill();
    ctx.restore();
  }
}

/* ============================================================================
   2. CARTOON SCENES (CEL-SHADED, SQUASH & STRETCH)
   ============================================================================ */

function drawCartoonCloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, fill: string, stroke: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-48, 16);
  ctx.arc(-28, 2, 22, Math.PI * 0.65, Math.PI * 1.85);
  ctx.arc(0, -10, 28, Math.PI * 1.05, Math.PI * 1.95);
  ctx.arc(30, 2, 20, Math.PI * 1.15, Math.PI * 0.45);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = stroke;
  ctx.stroke();
  ctx.restore();
}

function renderRocketPup(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  intensity: number,
  scale: number,
  rotOffset: number,
  palette: Palette
) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, palette.background);
  sky.addColorStop(1, palette.backgroundAlt);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const outline = '#12151F';

  // Twinkling comic stars
  for (let i = 0; i < 26; i++) {
    const sx = ((i * 197 + 45) % w + w - (t * 45 * intensity * (1 + (i % 3) * 0.4)) % w) % w;
    const sy = ((i * 113 + 30) % (h * 0.72));
    const twinkle = 2 + Math.sin(t * 4 + i) * 1.3;
    ctx.fillStyle = i % 3 === 0 ? palette.accent : '#FFFFFF';
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(1.2, twinkle), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Parallax comic speed lines
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const ly = h * 0.14 + i * (h * 0.095);
    const speed = (220 + (i % 3) * 110) * intensity;
    const lx = w - ((t * speed + i * 240) % (w + 260)) + 80;
    const len = 60 + (i % 4) * 32;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + len, ly);
    ctx.stroke();
  }
  ctx.restore();

  // Drifting stylized clouds in foreground/midground
  for (let i = 0; i < 4; i++) {
    const cx = w + 100 - ((t * (70 + i * 22) * intensity + i * 330) % (w + 260));
    const cy = h * 0.68 + (i % 2) * 44;
    drawCartoonCloud(ctx, cx, cy, (0.8 + (i % 3) * 0.25) * scale, 'rgba(255,248,240,0.92)', outline);
  }

  // Cel-shaded retro rocket with bobbing & exhaust puffs
  const rx = w * 0.5 + Math.sin(t * 1.4 * intensity) * 26;
  const ry = h * 0.44 + Math.cos(t * 2.4 * intensity) * 18;
  const tilt = Math.sin(t * 2.4 * intensity) * 0.08 + rotOffset * 0.25;

  // Exhaust puffs trailing left
  for (let p = 0; p < 6; p++) {
    const age = ((t * 2.6 * intensity + p * 0.16) % 1);
    const px = rx - (78 + age * 170) * scale;
    const py = ry + Math.sin(age * 9 + p) * 14 * scale;
    const pr = (18 + age * 26) * scale;
    ctx.save();
    ctx.globalAlpha = (1 - age) * 0.85;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fillStyle = age < 0.35 ? palette.accent : '#FFF7ED';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = outline;
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(rx, ry);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);

  // Flickering rocket flame
  const flameLen = 52 + Math.sin(t * 28 * intensity) * 14;
  ctx.beginPath();
  ctx.moveTo(-66, -18);
  ctx.quadraticCurveTo(-66 - flameLen, 0, -66, 18);
  ctx.closePath();
  ctx.fillStyle = palette.accent;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = outline;
  ctx.stroke();

  // Top & Bottom Fins
  ctx.fillStyle = palette.primary;
  ctx.beginPath();
  ctx.moveTo(-48, -26);
  ctx.lineTo(-82, -58);
  ctx.lineTo(-22, -32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-48, 26);
  ctx.lineTo(-82, 58);
  ctx.lineTo(-22, 32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rocket Hull (capsule shape)
  ctx.beginPath();
  ctx.moveTo(-64, -30);
  ctx.quadraticCurveTo(36, -42, 92, 0);
  ctx.quadraticCurveTo(36, 42, -64, 30);
  ctx.closePath();
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = outline;
  ctx.stroke();

  // Nose Cone
  ctx.beginPath();
  ctx.moveTo(46, -24);
  ctx.quadraticCurveTo(75, -15, 92, 0);
  ctx.quadraticCurveTo(75, 15, 46, 24);
  ctx.closePath();
  ctx.fillStyle = palette.primary;
  ctx.fill();
  ctx.stroke();

  // Cel highlight stripe on hull
  ctx.beginPath();
  ctx.moveTo(-46, -16);
  ctx.quadraticCurveTo(8, -24, 38, -14);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Porthole window with cute blinking cartoon pilot
  ctx.beginPath();
  ctx.arc(8, 0, 22, 0, Math.PI * 2);
  ctx.fillStyle = '#BAE6FD';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = outline;
  ctx.stroke();

  // Pilot ears & face inside porthole
  ctx.save();
  ctx.beginPath();
  ctx.arc(8, 0, 19, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#E08E45';
  ctx.beginPath();
  ctx.arc(8, 7, 13, 0, Math.PI * 2);
  ctx.fill();
  // Eyes with periodic blink
  const blink = (t % 3.2) > 3.02;
  ctx.fillStyle = outline;
  if (blink) {
    ctx.fillRect(1, 3, 5, 2);
    ctx.fillRect(11, 3, 5, 2);
  } else {
    ctx.beginPath();
    ctx.arc(4, 4, 2.5, 0, Math.PI * 2);
    ctx.arc(13, 4, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

function renderBouncyFox(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  intensity: number,
  scale: number,
  rotOffset: number,
  palette: Palette
) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, palette.background);
  sky.addColorStop(1, palette.backgroundAlt);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const outline = '#161B26';

  // Warm comic sun with rotating rays
  ctx.save();
  ctx.translate(w * 0.8, h * 0.2);
  ctx.rotate(t * 0.3 * intensity);
  for (let i = 0; i < 10; i++) {
    ctx.rotate((Math.PI * 2) / 10);
    ctx.fillStyle = palette.secondary;
    ctx.fillRect(36, -3, 16, 6);
  }
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fillStyle = palette.secondary;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = outline;
  ctx.stroke();
  ctx.restore();

  // Clouds
  drawCartoonCloud(ctx, ((w * 0.24 - t * 24 * intensity) % (w + 180) + w + 180) % (w + 180) - 90, h * 0.22, 0.9, '#FFFFFF', outline);
  drawCartoonCloud(ctx, ((w * 0.66 - t * 18 * intensity) % (w + 180) + w + 180) % (w + 180) - 90, h * 0.16, 0.72, '#FFFFFF', outline);

  // Rolling parallax hills
  const groundY = h * 0.67;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 12) {
    const y = groundY - 26 + Math.sin((x + t * 55 * intensity) * 0.005) * 28;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fillStyle = '#6EE7B7';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = outline;
  ctx.stroke();

  // Foreground meadow
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 12) {
    const y = groundY + 18 + Math.sin((x + t * 120 * intensity) * 0.009) * 14;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fillStyle = '#34D399';
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Squash & Stretch bounce math
  const hopPhase = (t * 2.1 * intensity) % Math.PI;
  const hopHeight = Math.sin(hopPhase); // 0 to 1
  const bounceY = groundY + 14 - hopHeight * 92 * scale;
  const stretchY = 1 + (hopHeight - 0.35) * 0.22;
  const squashX = 1 / Math.sqrt(stretchY);
  const foxX = w * 0.5;

  // Ground contact shadow
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(foxX, groundY + 24, (44 - hopHeight * 16) * scale, 10 * scale, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(22, 27, 38, 0.22)';
  ctx.fill();
  ctx.restore();

  // Cel-shaded Fox Character
  ctx.save();
  ctx.translate(foxX, bounceY);
  ctx.rotate(Math.cos(hopPhase) * 0.14 + rotOffset * 0.2);
  ctx.scale(squashX * scale, stretchY * scale);

  // Fluffy wagging tail
  ctx.save();
  ctx.translate(-34, -8);
  ctx.rotate(-0.4 + Math.sin(t * 9 * intensity) * 0.25);
  ctx.beginPath();
  ctx.ellipse(-26, -6, 30, 15, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = palette.primary;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = outline;
  ctx.stroke();
  // White tail tip
  ctx.beginPath();
  ctx.arc(-48, -12, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFBEB';
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Paws
  const pawSwing = Math.sin(t * 8 * intensity) * 14;
  ctx.fillStyle = '#1E293B';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = outline;
  ctx.beginPath();
  ctx.roundRect(-24 - pawSwing * 0.5, 10, 14, 22, 7);
  ctx.roundRect(12 + pawSwing * 0.5, 10, 14, 22, 7);
  ctx.fill();
  ctx.stroke();

  // Round Torso
  ctx.beginPath();
  ctx.ellipse(0, -4, 38, 28, 0, 0, Math.PI * 2);
  ctx.fillStyle = palette.primary;
  ctx.fill();
  ctx.stroke();

  // Cream chest patch
  ctx.beginPath();
  ctx.ellipse(16, 4, 16, 14, 0.2, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFBEB';
  ctx.fill();

  // Head
  ctx.save();
  ctx.translate(28, -32);
  // Ears
  ctx.fillStyle = palette.primary;
  ctx.beginPath();
  ctx.moveTo(-18, -14);
  ctx.lineTo(-26, -44);
  ctx.lineTo(-2, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(4, -18);
  ctx.lineTo(14, -46);
  ctx.lineTo(20, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Face oval
  ctx.beginPath();
  ctx.ellipse(2, -4, 28, 23, 0, 0, Math.PI * 2);
  ctx.fillStyle = palette.primary;
  ctx.fill();
  ctx.stroke();

  // White cheek fur
  ctx.beginPath();
  ctx.ellipse(12, 4, 17, 11, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFBEB';
  ctx.fill();

  // Blinking happy eyes
  const isBlinking = (t % 3.5) > 3.35;
  ctx.strokeStyle = outline;
  ctx.fillStyle = outline;
  ctx.lineWidth = 3;
  if (isBlinking) {
    ctx.beginPath();
    ctx.moveTo(-4, -8);
    ctx.lineTo(3, -8);
    ctx.moveTo(12, -8);
    ctx.lineTo(19, -8);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, -8, 3.5, 0, Math.PI * 2);
    ctx.arc(15, -8, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute button nose
  ctx.beginPath();
  ctx.arc(28, 0, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = outline;
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function renderCloudBalloon(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  intensity: number,
  scale: number,
  rotOffset: number,
  palette: Palette
) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, palette.backgroundAlt);
  sky.addColorStop(1, palette.background);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const outline = '#161B26';

  // Stylized distant paper mountains
  ctx.save();
  ctx.fillStyle = '#93C5FD';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(w * 0.16, h * 0.62);
  ctx.lineTo(w * 0.34, h * 0.78);
  ctx.lineTo(w * 0.56, h * 0.58);
  ctx.lineTo(w * 0.78, h * 0.74);
  ctx.lineTo(w * 0.94, h * 0.6);
  ctx.lineTo(w, h * 0.7);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Clouds gliding left
  for (let i = 0; i < 4; i++) {
    const cx = ((w - t * (32 + i * 10) * intensity + i * 320) % (w + 220) + (w + 220)) % (w + 220) - 110;
    const cy = h * (0.2 + i * 0.14);
    drawCartoonCloud(ctx, cx, cy, 0.7 + (i % 2) * 0.28, '#FFFFFF', outline);
  }

  // Flapping silhouette birds
  ctx.save();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  for (let b = 0; b < 3; b++) {
    const bx = ((t * 68 * intensity + b * 140) % (w + 160)) - 80;
    const by = h * 0.25 + b * 26 + Math.sin(t * 3 + b) * 10;
    const flap = Math.sin(t * 10 * intensity + b * 2) * 9;
    ctx.beginPath();
    ctx.moveTo(bx - 14, by + flap);
    ctx.quadraticCurveTo(bx - 6, by - 8, bx, by);
    ctx.quadraticCurveTo(bx + 6, by - 8, bx + 14, by + flap);
    ctx.stroke();
  }
  ctx.restore();

  // Hot Air Balloon drifting gently
  const bx = w * 0.5 + Math.sin(t * 0.7 * intensity) * 44;
  const by = h * 0.42 + Math.cos(t * 1.15 * intensity) * 22;

  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(Math.sin(t * 0.9 * intensity) * 0.07 + rotOffset * 0.2);
  ctx.scale(scale, scale);

  // Ropes
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-18, 56);
  ctx.lineTo(-14, 88);
  ctx.moveTo(18, 56);
  ctx.lineTo(14, 88);
  ctx.stroke();

  // Wicker basket
  ctx.fillStyle = '#D97706';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(-22, 86, 44, 30, 6);
  ctx.fill();
  ctx.stroke();

  // Balloon Envelope
  ctx.beginPath();
  ctx.moveTo(-24, 58);
  ctx.bezierCurveTo(-78, 12, -74, -74, 0, -78);
  ctx.bezierCurveTo(74, -74, 78, 12, 24, 58);
  ctx.closePath();
  ctx.fillStyle = palette.primary;
  ctx.fill();
  ctx.stroke();

  // Center vertical stripe
  ctx.beginPath();
  ctx.moveTo(-11, 58);
  ctx.bezierCurveTo(-28, 6, -28, -72, 0, -78);
  ctx.bezierCurveTo(28, -72, 28, 6, 11, 58);
  ctx.closePath();
  ctx.fillStyle = palette.secondary;
  ctx.fill();
  ctx.stroke();

  // Horizontal decorative band
  ctx.beginPath();
  ctx.moveTo(-58, -10);
  ctx.quadraticCurveTo(0, 4, 58, -10);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.restore();
}

/* ============================================================================
   3. EDUCATIONAL SIMULATIONS & EXPLAINERS
   ============================================================================ */

function renderKeplerOrbits(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  intensity: number,
  scale: number,
  rotOffset: number,
  palette: Palette,
  showLabels: boolean
) {
  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.48;
  const a = Math.min(w, h) * 0.34 * scale;
  const e = 0.52; // eccentricity
  const b = a * Math.sqrt(1 - e * e);
  const c = a * e; // focal offset

  const sunX = cx - c;
  const sunY = cy;

  // Solve Kepler's Equation M = E - e*sin(E) via Newton iterations
  const meanAnomaly = (t * 0.9 * intensity + rotOffset) % (Math.PI * 2);
  let E = meanAnomaly;
  for (let i = 0; i < 5; i++) {
    E = E - (E - e * Math.sin(E) - meanAnomaly) / (1 - e * Math.cos(E));
  }

  const px = cx + a * Math.cos(E);
  const py = cy + b * Math.sin(E);

  // Swept equal-area wedge (trailing delta M = 0.45 rad)
  const deltaM = 0.55;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(sunX, sunY);
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const mSample = meanAnomaly - deltaM * (1 - i / steps);
    let es = mSample;
    for (let k = 0; k < 4; k++) {
      es = es - (es - e * Math.sin(es) - mSample) / (1 - e * Math.cos(es));
    }
    ctx.lineTo(cx + a * Math.cos(es), cy + b * Math.sin(es));
  }
  ctx.closePath();
  ctx.fillStyle = palette.primary;
  ctx.globalAlpha = 0.28;
  ctx.fill();
  ctx.globalAlpha = 0.85;
  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Elliptical orbit track
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, a, b, 0, 0, Math.PI * 2);
  ctx.strokeStyle = palette.ink;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Radius vector from Sun to Planet
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(sunX, sunY);
  ctx.lineTo(px, py);
  ctx.strokeStyle = palette.secondary;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Sun at primary focus
  ctx.save();
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34 * scale, 0, Math.PI * 2);
  ctx.fillStyle = palette.accent;
  ctx.globalAlpha = 0.2;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(sunX, sunY, 20 * scale, 0, Math.PI * 2);
  ctx.fillStyle = palette.accent;
  ctx.globalAlpha = 1;
  ctx.fill();

  // Empty second focus marker
  ctx.beginPath();
  ctx.arc(cx + c, cy, 4, 0, Math.PI * 2);
  ctx.fillStyle = palette.ink;
  ctx.globalAlpha = 0.4;
  ctx.fill();
  ctx.restore();

  // Orbiting Planet + velocity arrow
  const rDist = Math.hypot(px - sunX, py - sunY) / a;
  const speedNorm = Math.sqrt(Math.max(0.2, 2 / rDist - 1));
  const vx = -a * Math.sin(E);
  const vy = b * Math.cos(E);
  const vLen = Math.hypot(vx, vy) || 1;
  const arrowLen = 28 + speedNorm * 28;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + (vx / vLen) * arrowLen, py + (vy / vLen) * arrowLen);
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(px, py, 11 * scale, 0, Math.PI * 2);
  ctx.fillStyle = palette.secondary;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = palette.ink;
  ctx.stroke();
  ctx.restore();

  if (showLabels) {
    ctx.save();
    ctx.fillStyle = palette.ink;
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText('FOCUS 1 (STAR)', sunX - 46, sunY + 40 * scale);
    ctx.globalAlpha = 0.6;
    ctx.fillText('FOCUS 2', cx + c - 24, cy + 20);
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = palette.secondary;
    ctx.fillText(`v = ${(speedNorm * 29.8).toFixed(1)} km/s`, px + 16, py - 14);
    ctx.fillStyle = palette.ink;
    ctx.globalAlpha = 0.75;
    ctx.fillText(`r = ${rDist.toFixed(2)} AU   ·   e = ${e.toFixed(2)}`, 32, 92);
    ctx.restore();
  }
}

function renderPhotosynthesis(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  intensity: number,
  scale: number,
  palette: Palette,
  showLabels: boolean
) {
  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.52;
  const groundY = h * 0.72;

  // Soil layer
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(w, groundY);
  ctx.stroke();

  // Animated Sun + photon particles flowing to leaf
  const sunX = w * 0.22;
  const sunY = h * 0.22;
  ctx.save();
  ctx.beginPath();
  ctx.arc(sunX, sunY, 30 * scale, 0, Math.PI * 2);
  ctx.fillStyle = palette.accent;
  ctx.fill();

  for (let i = 0; i < 6; i++) {
    const progress = (t * 0.45 * intensity + i / 6) % 1;
    const lx = sunX + (cx - 50 - sunX) * progress;
    const ly = sunY + (groundY - 165 * scale - sunY) * progress + Math.sin(progress * 10 + i) * 6;
    ctx.beginPath();
    ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = palette.accent;
    ctx.globalAlpha = Math.sin(progress * Math.PI);
    ctx.fill();
  }
  ctx.restore();

  // Plant stem & roots
  ctx.save();
  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 8 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, groundY);
  ctx.quadraticCurveTo(cx - 8, groundY - 90 * scale, cx, groundY - 200 * scale);
  ctx.stroke();

  // Roots underground
  ctx.lineWidth = 3 * scale;
  ctx.strokeStyle = palette.secondary;
  ctx.globalAlpha = 0.7;
  for (let r = -2; r <= 2; r++) {
    ctx.beginPath();
    ctx.moveTo(cx, groundY);
    ctx.quadraticCurveTo(cx + r * 26 * scale, groundY + 32 * scale, cx + r * 48 * scale, groundY + 62 * scale);
    ctx.stroke();
  }
  ctx.restore();

  // Swaying leaves
  const sway = Math.sin(t * 1.4 * intensity) * 0.08;
  const drawLeaf = (x: number, y: number, angle: number, s: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + sway);
    ctx.scale(s * scale, s * scale);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(38, -36, 98, -28, 120, 0);
    ctx.bezierCurveTo(98, 28, 38, 36, 0, 0);
    ctx.fillStyle = palette.primary;
    ctx.globalAlpha = 0.85;
    ctx.fill();
    ctx.strokeStyle = palette.ink;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(106, 0);
    ctx.stroke();
    ctx.restore();
  };

  drawLeaf(cx - 2, groundY - 125 * scale, -2.55, 1.0);
  drawLeaf(cx + 2, groundY - 150 * scale, -0.45, 1.08);
  drawLeaf(cx - 2, groundY - 195 * scale, -1.9, 0.78);

  // Water molecules rising through xylem
  for (let i = 0; i < 6; i++) {
    const u = (t * 0.55 * intensity + i / 6) % 1;
    const wy = groundY + 40 - u * 210 * scale;
    const wx = cx + Math.sin(u * 6) * 4;
    ctx.beginPath();
    ctx.arc(wx, wy, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#38BDF8';
    ctx.fill();
  }

  // O2 bubbles released from right leaf
  for (let i = 0; i < 5; i++) {
    const u = (t * 0.42 * intensity + i / 5) % 1;
    const ox = cx + 80 * scale + u * 90 + Math.sin(u * 8 + i) * 10;
    const oy = groundY - 165 * scale - u * 115;
    ctx.save();
    ctx.globalAlpha = Math.sin(u * Math.PI);
    ctx.beginPath();
    ctx.arc(ox, oy, 7, 0, Math.PI * 2);
    ctx.strokeStyle = palette.secondary;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  if (showLabels) {
    ctx.save();
    ctx.fillStyle = palette.ink;
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillStyle = palette.accent;
    ctx.fillText('LIGHT ENERGY (hν)', sunX - 24, sunY + 52 * scale);
    ctx.fillStyle = '#38BDF8';
    ctx.fillText('H₂O UPTAKE (XYLEM)', cx + 70, groundY + 38);
    ctx.fillStyle = palette.secondary;
    ctx.fillText('O₂ RELEASED', cx + 145 * scale, groundY - 230 * scale);
    ctx.fillStyle = palette.ink;
    ctx.globalAlpha = 0.75;
    ctx.fillText('6CO₂ + 6H₂O + Light  →  C₆H₁₂O₆ + 6O₂', 32, 92);
    ctx.restore();
  }
}

function renderHarmonicWaves(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  intensity: number,
  scale: number,
  rotOffset: number,
  palette: Palette,
  showLabels: boolean
) {
  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, w, h);

  const marginX = 56;
  const plotW = w - marginX * 2;
  const row1Y = h * 0.3;
  const row2Y = h * 0.46;
  const row3Y = h * 0.66;
  const amp = 32 * scale;
  const phase1 = t * 2.2 * intensity;
  const phase2 = -t * 1.6 * intensity + rotOffset * 2;

  const drawAxis = (y: number, label: string, color: string) => {
    ctx.save();
    ctx.strokeStyle = palette.ink;
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(marginX, y);
    ctx.lineTo(w - marginX, y);
    ctx.stroke();
    if (showLabels) {
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = color;
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText(label, marginX, y - amp - 10);
    }
    ctx.restore();
  };

  drawAxis(row1Y, 'WAVE A  ·  f₁ = 2.0 Hz', palette.primary);
  drawAxis(row2Y, 'WAVE B  ·  f₂ = 3.0 Hz', palette.secondary);
  drawAxis(row3Y, 'SUPERPOSITION  ·  y(x,t) = y₁ + y₂', palette.accent);

  const drawWave = (yCenter: number, color: string, fn: (u: number) => number, width: number) => {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= 220; i++) {
      const u = i / 220;
      const x = marginX + u * plotW;
      const y = yCenter + fn(u);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.restore();
  };

  drawWave(row1Y, palette.primary, (u) => Math.sin(u * Math.PI * 4 + phase1) * amp, 2.5);
  drawWave(row2Y, palette.secondary, (u) => Math.sin(u * Math.PI * 6 + phase2) * amp * 0.85, 2.5);
  drawWave(
    row3Y,
    palette.accent,
    (u) =>
      Math.sin(u * Math.PI * 4 + phase1) * amp +
      Math.sin(u * Math.PI * 6 + phase2) * amp * 0.85,
    3.2
  );
}

function renderHarmonicPendulum(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  intensity: number,
  scale: number,
  rotOffset: number,
  palette: Palette,
  showLabels: boolean
) {
  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, w, h);

  const pivotX = w * 0.48;
  const pivotY = h * 0.2;
  const length = Math.min(w, h) * 0.36 * scale;
  const maxTheta = 0.72;
  const omega = 2.0 * intensity;
  const theta = maxTheta * Math.cos(omega * t + rotOffset);

  const bobX = pivotX + Math.sin(theta) * length;
  const bobY = pivotY + Math.cos(theta) * length;

  // Potential vs Kinetic Energy normalized (0..1)
  const potential = (1 - Math.cos(theta)) / (1 - Math.cos(maxTheta));
  const kinetic = Math.max(0, 1 - potential);

  // Arc trajectory guide
  ctx.save();
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, length, Math.PI * 0.5 - maxTheta, Math.PI * 0.5 + maxTheta);
  ctx.strokeStyle = palette.ink;
  ctx.globalAlpha = 0.2;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Support bar
  ctx.save();
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(pivotX - 70, pivotY);
  ctx.lineTo(pivotX + 70, pivotY);
  ctx.stroke();

  // Rod
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY);
  ctx.lineTo(bobX, bobY);
  ctx.stroke();

  // Pivot joint
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, 7, 0, Math.PI * 2);
  ctx.fillStyle = palette.primary;
  ctx.fill();

  // Bob
  ctx.beginPath();
  ctx.arc(bobX, bobY, 22 * scale, 0, Math.PI * 2);
  ctx.fillStyle = palette.primary;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = palette.ink;
  ctx.stroke();
  ctx.restore();

  // Live Energy Bar Chart on the right side
  if (showLabels) {
    const chartX = w * 0.74;
    const chartBottom = h * 0.62;
    const barMaxH = 150;
    const barW = 34;

    ctx.save();
    ctx.fillStyle = palette.secondary;
    ctx.fillRect(chartX, chartBottom - kinetic * barMaxH, barW, kinetic * barMaxH);

    ctx.fillStyle = palette.accent;
    ctx.fillRect(chartX + 54, chartBottom - potential * barMaxH, barW, potential * barMaxH);

    ctx.strokeStyle = palette.ink;
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.moveTo(chartX - 10, chartBottom);
    ctx.lineTo(chartX + 104, chartBottom);
    ctx.stroke();

    ctx.globalAlpha = 0.85;
    ctx.fillStyle = palette.ink;
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText('KE', chartX + 8, chartBottom + 18);
    ctx.fillText('PE', chartX + 62, chartBottom + 18);
    ctx.fillText(`${Math.round(kinetic * 100)}%`, chartX + 2, chartBottom - kinetic * barMaxH - 8);
    ctx.fillText(`${Math.round(potential * 100)}%`, chartX + 56, chartBottom - potential * barMaxH - 8);
    ctx.restore();
  }
}

/* ============================================================================
   MAIN DISPATCHER
   ============================================================================ */

export function render2DSceneFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  scene: SceneConfig
) {
  const palette = getPaletteById(scene.paletteId);
  const track = evaluateKeyframes(scene.keyframes, time, scene.intensity, scene.scale);
  const light = isLightPalette(palette);

  switch (scene.presetId) {
    case 'kinetic-waves':
      renderKineticWaves(ctx, width, height, time, track.intensity, track.scale, track.rotationOffset, palette);
      break;
    case 'bauhaus-pendulum':
      renderBauhausPendulum(ctx, width, height, time, track.intensity, track.scale, track.rotationOffset, palette);
      break;
    case 'aurora-ribbons':
      renderAuroraRibbons(ctx, width, height, time, track.intensity, track.scale, track.rotationOffset, palette);
      break;
    case 'rocket-pup':
      renderRocketPup(ctx, width, height, time, track.intensity, track.scale, track.rotationOffset, palette);
      break;
    case 'bouncy-fox':
      renderBouncyFox(ctx, width, height, time, track.intensity, track.scale, track.rotationOffset, palette);
      break;
    case 'cloud-balloon':
      renderCloudBalloon(ctx, width, height, time, track.intensity, track.scale, track.rotationOffset, palette);
      break;
    case 'kepler-orbits':
      renderKeplerOrbits(
        ctx,
        width,
        height,
        time,
        track.intensity,
        track.scale,
        track.rotationOffset,
        palette,
        scene.showLabels
      );
      break;
    case 'photosynthesis':
      renderPhotosynthesis(
        ctx,
        width,
        height,
        time,
        track.intensity,
        track.scale,
        palette,
        scene.showLabels
      );
      break;
    case 'harmonic-waves':
      renderHarmonicWaves(
        ctx,
        width,
        height,
        time,
        track.intensity,
        track.scale,
        track.rotationOffset,
        palette,
        scene.showLabels
      );
      break;
    case 'double-pendulum':
      renderHarmonicPendulum(
        ctx,
        width,
        height,
        time,
        track.intensity,
        track.scale,
        track.rotationOffset,
        palette,
        scene.showLabels
      );
      break;
    default:
      renderKineticWaves(ctx, width, height, time, track.intensity, track.scale, track.rotationOffset, palette);
      break;
  }

  if (scene.showGrid) {
    drawSubtleGrid(ctx, width, height, light);
  }

  if (scene.showLabels && scene.caption) {
    const modeLabel =
      scene.mode === '2d'
        ? '2D MOTION'
        : scene.mode === 'cartoon'
          ? 'CARTOON CEL'
          : 'EDUCATIONAL';
    drawCaptionOverlay(
      ctx,
      height,
      scene.caption,
      `${modeLabel} · ${time.toFixed(2)}s / ${scene.duration.toFixed(1)}s`,
      palette
    );
  }
}
