// Original stylised SVG illustrations used as in-game "photographs".
// Each returns a complete 800x500 SVG document string, usable as <img src> (React) and as a Phaser texture.

import { L, getLang } from '../i18n';

const W = 800;
const H = 500;

const wrap = (defs: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs}</defs>${body}</svg>`;

const sky = (id: string, top: string, bottom: string) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;

const grain = `<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 0.08"/></feComponentTransfer><feBlend in2="SourceGraphic" mode="multiply"/></filter>`;
const grainLayer = `<rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.5"/>`;

const blossomTree = (x: number, y: number, s = 1) => {
  const dots = [
    [0, 0, 46], [-40, 18, 36], [40, 16, 38], [-18, -32, 34], [24, -30, 32], [0, 30, 30], [-60, -6, 26], [62, -4, 26],
  ]
    .map(([dx, dy, r]) => `<circle cx="${x + dx * s}" cy="${y + dy * s}" r="${r * s}" fill="#f7b6cf" opacity="0.92"/>`)
    .join('');
  const specks = Array.from({ length: 24 }, (_, i) => {
    const a = (i * 137.5 * Math.PI) / 180;
    const rr = (i % 6) * 9 * s;
    return `<circle cx="${(x + Math.cos(a) * rr * 1.6).toFixed(1)}" cy="${(y + Math.sin(a) * rr).toFixed(1)}" r="${3 * s}" fill="#fde4ee"/>`;
  }).join('');
  return `<rect x="${x - 6 * s}" y="${y + 20 * s}" width="${12 * s}" height="${110 * s}" fill="#5b3a2e"/>${dots}${specks}`;
};

export const ART: Record<string, () => string> = {
  kaminarimon: () =>
    wrap(
      sky('s', '#9fd0f0', '#e8f4fb') + grain,
      `<rect width="800" height="500" fill="url(#s)"/>
      <!-- Skytree -->
      <g fill="#e9eef3" stroke="#9aa8b5" stroke-width="2">
        <polygon points="645,18 665,18 690,420 620,420"/>
        <rect x="632" y="132" width="46" height="18" rx="6"/>
        <rect x="627" y="198" width="56" height="24" rx="8"/>
      </g>
      <g stroke="#b8c4cf" stroke-width="1">${Array.from({ length: 18 }, (_, i) => `<line x1="${648 - i * 1.4}" y1="${40 + i * 21}" x2="${662 + i * 1.4}" y2="${40 + i * 21}"/>`).join('')}</g>
      <line x1="655" y1="0" x2="655" y2="20" stroke="#9aa8b5" stroke-width="3"/>
      <!-- city backdrop -->
      <g fill="#c9d3dc"><rect x="0" y="300" width="800" height="120"/><rect x="520" y="270" width="60" height="60"/><rect x="40" y="280" width="70" height="40"/></g>
      ${blossomTree(110, 215, 1.1)}${blossomTree(730, 250, 0.9)}
      <!-- gate roof -->
      <polygon points="170,150 630,150 600,110 200,110" fill="#3b3f46"/>
      <polygon points="150,170 650,170 630,150 170,150" fill="#2c2f35"/>
      <rect x="210" y="170" width="380" height="18" fill="#a01818"/>
      <!-- pillars -->
      <g fill="#c22020"><rect x="220" y="188" width="26" height="232"/><rect x="554" y="188" width="26" height="232"/><rect x="290" y="188" width="18" height="232"/><rect x="492" y="188" width="18" height="232"/></g>
      <rect x="246" y="188" width="44" height="232" fill="#7d1414" opacity="0.5"/>
      <rect x="510" y="188" width="44" height="232" fill="#7d1414" opacity="0.5"/>
      <!-- lantern -->
      <rect x="380" y="200" width="40" height="18" fill="#222"/>
      <ellipse cx="400" cy="300" rx="62" ry="86" fill="#d42a1e"/>
      <g stroke="#9c1a12" stroke-width="2" fill="none">${[-60, -40, -20, 0, 20, 40, 60].map((d) => `<ellipse cx="400" cy="${300 + d}" rx="${62 * Math.sqrt(1 - (d / 86) ** 2)}" ry="4"/>`).join('')}</g>
      <text x="400" y="292" font-size="44" text-anchor="middle" fill="#141414" font-family="serif" font-weight="700">雷</text>
      <text x="400" y="340" font-size="44" text-anchor="middle" fill="#141414" font-family="serif" font-weight="700">門</text>
      <rect x="374" y="382" width="52" height="16" fill="#222"/>
      <!-- road and cars (left-hand traffic) -->
      <rect x="0" y="420" width="800" height="80" fill="#55595f"/>
      <g fill="#f2f2f2">${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 90}" y="458" width="50" height="5"/>`).join('')}</g>
      <g><rect x="120" y="428" width="110" height="26" rx="8" fill="#f4d03f"/><rect x="140" y="418" width="64" height="16" rx="5" fill="#f4d03f"/><rect x="186" y="420" width="16" height="12" fill="#bde3f6"/><circle cx="145" cy="456" r="8" fill="#222"/><circle cx="208" cy="456" r="8" fill="#222"/><text x="172" y="446" font-size="10" text-anchor="middle" fill="#333">TAXI</text></g>
      <g><rect x="560" y="470" width="110" height="24" rx="8" fill="#e5e7ea"/><circle cx="585" cy="496" r="7" fill="#222"/><circle cx="648" cy="496" r="7" fill="#222"/></g>
      <!-- people -->
      <g fill="#2d3540">${[330, 350, 455, 475].map((x, i) => `<circle cx="${x}" cy="${398 - (i % 2) * 4}" r="7"/><rect x="${x - 7}" y="${405 - (i % 2) * 4}" width="14" height="22" rx="5"/>`).join('')}</g>
      ${grainLayer}`,
    ),

  parliament: () =>
    wrap(
      sky('s', '#f6c58f', '#b8d8f0') + grain + `<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d86a8"/><stop offset="1" stop-color="#2d4e6b"/></linearGradient>`,
      `<rect width="800" height="500" fill="url(#s)"/>
      <rect y="340" width="800" height="20" fill="#7d7468"/>
      <!-- building -->
      <g fill="#e7dcc6" stroke="#b59f7c" stroke-width="1.5">
        <rect x="70" y="230" width="660" height="110"/>
        <rect x="320" y="190" width="160" height="150"/>
        ${[90, 150, 210, 270, 530, 590, 650, 710].map((x) => `<polygon points="${x - 8},230 ${x},180 ${x + 8},230"/>`).join('')}
      </g>
      <path d="M340 190 Q400 70 460 190 Z" fill="#c75a3d" stroke="#8c3a26" stroke-width="2"/>
      <g stroke="#8c3a26" stroke-width="1.5">${[355, 370, 385, 400, 415, 430, 445].map((x) => `<line x1="${x}" y1="190" x2="400" y2="95"/>`).join('')}</g>
      <polygon points="395,95 400,40 405,95" fill="#b59f7c"/>
      ${[300, 500].map((x) => `<polygon points="${x - 10},190 ${x},120 ${x + 10},190" fill="#e7dcc6" stroke="#b59f7c"/>`).join('')}
      <g fill="#9b8a6c">${Array.from({ length: 30 }, (_, i) => `<rect x="${82 + i * 21.5}" y="255" width="8" height="26" rx="3"/><rect x="${82 + i * 21.5}" y="295" width="8" height="26" rx="3"/>`).join('')}</g>
      <!-- tram -->
      <g><rect x="60" y="348" width="120" height="26" rx="5" fill="#f2c200"/><g fill="#cfe7f7">${[70, 95, 120, 145].map((x) => `<rect x="${x}" y="353" width="18" height="10"/>`).join('')}</g></g>
      <!-- river -->
      <rect y="380" width="800" height="120" fill="url(#w)"/>
      <g opacity="0.35" fill="#e7dcc6">${Array.from({ length: 14 }, (_, i) => `<rect x="${80 + i * 48}" y="${392 + (i % 3) * 14}" width="${30 + (i % 4) * 8}" height="3"/>`).join('')}</g>
      <path d="M340 400 Q400 470 460 400" fill="#c75a3d" opacity="0.25"/>
      ${grainLayer}`,
    ),

  stephansdom: () =>
    wrap(
      sky('s', '#8fb8de', '#dfeaf3') + grain,
      `<rect width="800" height="500" fill="url(#s)"/>
      <g fill="#cfc3ad"><rect x="0" y="350" width="800" height="150"/><rect x="20" y="300" width="120" height="80"/><rect x="680" y="290" width="110" height="90"/></g>
      <!-- nave walls -->
      <rect x="140" y="280" width="420" height="150" fill="#bba985" stroke="#8a7a5c" stroke-width="2"/>
      <g fill="#6c5d44">${[170, 230, 290, 350, 410, 470, 520].map((x) => `<path d="M${x} 420 v-80 q12 -24 24 0 v80 z"/>`).join('')}</g>
      <!-- patterned roof -->
      <clipPath id="roof"><polygon points="130,282 570,282 470,120 230,120"/></clipPath>
      <polygon points="130,282 570,282 470,120 230,120" fill="#e9c94a"/>
      <g clip-path="url(#roof)">
        ${Array.from({ length: 9 }, (_, r) => Array.from({ length: 16 }, (_, c) => `<polyline points="${100 + c * 32},${300 - r * 22} ${116 + c * 32},${286 - r * 22} ${132 + c * 32},${300 - r * 22}" fill="none" stroke="${['#1f6b4f', '#1d3e7a', '#3a2a1a'][r % 3]}" stroke-width="7"/>`).join('')).join('')}
        <g transform="translate(350 205)"><path d="M-30 -20 L0 10 L30 -20 L18 24 L0 14 L-18 24 Z" fill="#111"/><circle cx="-14" cy="-22" r="7" fill="#111"/><circle cx="14" cy="-22" r="7" fill="#111"/></g>
      </g>
      <!-- south tower -->
      <polygon points="560,430 640,430 625,230 575,230" fill="#a6936e" stroke="#7a6a4d" stroke-width="2"/>
      <polygon points="575,232 625,232 600,20" fill="#9a8762" stroke="#7a6a4d" stroke-width="2"/>
      <g stroke="#7a6a4d" stroke-width="1.5" fill="none">${Array.from({ length: 10 }, (_, i) => `<line x1="${578 + i * 2.2}" y1="${220 - i * 20}" x2="${622 - i * 2.2}" y2="${220 - i * 20}"/>`).join('')}</g>
      <g fill="#5d4f38">${[250, 300, 350].map((y) => `<rect x="590" y="${y}" width="20" height="34" rx="9"/>`).join('')}</g>
      <!-- people and square -->
      <g fill="#384250">${[80, 110, 250, 420, 700, 730].map((x, i) => `<circle cx="${x}" cy="${440 + (i % 2) * 8}" r="7"/><rect x="${x - 7}" y="${447 + (i % 2) * 8}" width="14" height="24" rx="5"/>`).join('')}</g>
      ${grainLayer}`,
    ),

  charlesbridge: () =>
    wrap(
      sky('s', '#f3a76b', '#fbe2c0') + grain + `<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7896ae"/><stop offset="1" stop-color="#3c566c"/></linearGradient>`,
      `<rect width="800" height="500" fill="url(#s)"/>
      <!-- castle hill -->
      <path d="M380 240 Q520 150 800 170 L800 300 L380 300 Z" fill="#6f7f5e"/>
      <g fill="#d8cdb8"><rect x="500" y="150" width="240" height="60"/><g fill="#c6b9a0">${Array.from({ length: 12 }, (_, i) => `<rect x="${508 + i * 19}" y="165" width="8" height="12"/>`).join('')}</g></g>
      <polygon points="590,150 600,60 610,150" fill="#4c5a4a"/>
      <polygon points="625,150 632,90 639,150" fill="#4c5a4a"/>
      <polygon points="560,150 566,105 572,150" fill="#4c5a4a"/>
      <!-- river -->
      <rect y="300" width="800" height="200" fill="url(#w)"/>
      <!-- bridge -->
      <rect x="60" y="268" width="740" height="26" fill="#6b5e50"/>
      <g fill="#5a4f43">${[140, 290, 440, 590, 740].map((x) => `<path d="M${x - 70} 294 h140 v70 q-70 -60 -140 0 z"/>`).join('')}</g>
      <g fill="#2f2a26">${Array.from({ length: 15 }, (_, i) => `<rect x="${170 + i * 42}" y="236" width="10" height="32"/><circle cx="${175 + i * 42}" cy="230" r="7"/>`).join('')}</g>
      <!-- bridge tower -->
      <rect x="70" y="140" width="100" height="154" fill="#4b4540"/>
      <polygon points="64,142 176,142 120,70" fill="#2f2b28"/>
      ${[74, 166].map((x) => `<polygon points="${x - 6},142 ${x + 6},142 ${x},106" fill="#2f2b28"/>`).join('')}
      <path d="M100 294 v-50 q20 -30 40 0 v50 z" fill="#2a2522"/>
      <g fill="#ffd27a" opacity="0.8"><rect x="96" y="170" width="10" height="16"/><rect x="134" y="170" width="10" height="16"/></g>
      <g opacity="0.3" fill="#fbe2c0">${Array.from({ length: 12 }, (_, i) => `<rect x="${60 + i * 60}" y="${380 + (i % 3) * 20}" width="36" height="3"/>`).join('')}</g>
      ${grainLayer}`,
    ),

  titicaca: () =>
    wrap(
      sky('s', '#3c7fc7', '#bfe0f7') + grain,
      `<rect width="800" height="500" fill="url(#s)"/>
      <path d="M380 230 L470 120 L520 170 L600 90 L690 165 L760 120 L800 150 L800 240 L380 240 Z" fill="#7c8796"/>
      <path d="M455 140 L470 120 L486 140 Z M580 110 L600 90 L622 112 Z M675 152 L690 165 L705 150 L690 140 Z M748 128 L760 120 L775 132 Z" fill="#fff"/>
      <rect y="235" width="800" height="265" fill="#1f5c9e"/>
      <g opacity="0.35" fill="#bfe0f7">${Array.from({ length: 18 }, (_, i) => `<rect x="${(i * 97) % 760}" y="${260 + (i % 6) * 36}" width="${40 + (i % 3) * 20}" height="3"/>`).join('')}</g>
      <!-- reed island -->
      <ellipse cx="130" cy="420" rx="170" ry="40" fill="#c9a85b"/>
      <g fill="#b48f45">${Array.from({ length: 16 }, (_, i) => `<rect x="${10 + i * 15}" y="395" width="4" height="40" transform="rotate(${-10 + i} ${12 + i * 15} 415)"/>`).join('')}</g>
      <path d="M60 400 L90 350 L120 400 Z" fill="#d8bb72"/>
      <!-- reed boat with puma head prow -->
      <g transform="translate(300 360)">
        <path d="M-120 0 Q0 40 120 0 Q100 26 0 30 Q-100 26 -120 0 Z" fill="#d9b25c" stroke="#9a7633" stroke-width="2"/>
        <g stroke="#9a7633" stroke-width="1.5">${Array.from({ length: 10 }, (_, i) => `<line x1="${-100 + i * 22}" y1="6" x2="${-98 + i * 22}" y2="26"/>`).join('')}</g>
        <path d="M120 0 Q150 -20 140 -60 Q160 -70 168 -50 Q160 -40 150 -36 Q150 -10 120 4 Z" fill="#d9b25c" stroke="#9a7633" stroke-width="2"/>
        <circle cx="156" cy="-56" r="3" fill="#333"/>
        <path d="M-120 0 Q-145 -20 -138 -50" stroke="#9a7633" stroke-width="10" fill="none"/>
        <g fill="#30343a"><circle cx="-10" cy="-24" r="9"/><rect x="-18" y="-16" width="16" height="22" rx="6" fill="#c0392b"/></g>
      </g>
      ${grainLayer}`,
    ),

  colca: () =>
    wrap(
      sky('s', '#79b5e6', '#e3f1fb') + grain,
      `<rect width="800" height="500" fill="url(#s)"/>
      <path d="M0 140 L120 110 L250 150 L330 130 L330 500 L0 500 Z" fill="#8a6d4b"/>
      <path d="M800 120 L690 100 L560 150 L470 140 L470 500 L800 500 Z" fill="#7a5e40"/>
      <path d="M330 130 L400 500 L470 140 Z" fill="#5b4430"/>
      <path d="M380 500 Q400 470 420 500 Z" fill="#6ca0c8"/>
      <path d="M392 500 L400 440 L408 500" stroke="#6ca0c8" stroke-width="6" fill="none"/>
      <!-- terraces -->
      <g stroke="#a8c27a" stroke-width="6" fill="none" opacity="0.9">${Array.from({ length: 9 }, (_, i) => `<path d="M${10 + i * 6} ${220 + i * 28} Q${150} ${210 + i * 30} ${300 - i * 3} ${240 + i * 27}"/>`).join('')}</g>
      <g stroke="#9db46f" stroke-width="5" fill="none" opacity="0.8">${Array.from({ length: 7 }, (_, i) => `<path d="M${500 + i * 4} ${250 + i * 30} Q${640} ${235 + i * 30} ${790} ${245 + i * 30}"/>`).join('')}</g>
      <!-- condor -->
      <g transform="translate(520 110)">
        <path d="M-90 0 Q-50 -26 -12 -4 L0 -10 L12 -4 Q50 -26 90 0 Q50 -8 14 6 L0 16 L-14 6 Q-50 -8 -90 0 Z" fill="#1b1b1d"/>
        <path d="M-70 -4 Q-50 -12 -30 -6" stroke="#f0f0f0" stroke-width="4" fill="none"/>
        <path d="M70 -4 Q50 -12 30 -6" stroke="#f0f0f0" stroke-width="4" fill="none"/>
        <circle cx="0" cy="-12" r="5" fill="#d9a3a3"/><path d="M-6 -6 Q0 -2 6 -6" stroke="#fff" stroke-width="3" fill="none"/>
      </g>
      <g transform="translate(250 70) scale(0.4)"><path d="M-90 0 Q-50 -26 -12 -4 L0 -10 L12 -4 Q50 -26 90 0 Q50 -8 14 6 L0 16 L-14 6 Q-50 -8 -90 0 Z" fill="#2a2a2c"/></g>
      <!-- viewpoint cross -->
      <g transform="translate(690 118)"><rect x="-3" y="-30" width="6" height="34" fill="#efe6d4"/><rect x="-12" y="-22" width="24" height="5" fill="#efe6d4"/></g>
      ${grainLayer}`,
    ),

  misti: () =>
    wrap(
      sky('s', '#4d8fd6', '#cfe6f7') + grain,
      `<rect width="800" height="500" fill="url(#s)"/>
      <path d="M140 330 L360 60 L440 60 L660 330 Z" fill="#8b7f86"/>
      <path d="M330 100 L360 60 L440 60 L470 100 Q450 120 430 104 Q410 126 395 106 Q375 124 355 104 Q340 118 330 100 Z" fill="#ffffff"/>
      <path d="M0 330 L140 300 L250 270 L240 330 Z M560 330 L650 270 L800 250 L800 330 Z" fill="#a29399"/>
      <rect y="320" width="800" height="180" fill="#ede7da"/>
      <!-- white sillar cathedral -->
      <g fill="#f7f3ea" stroke="#c9bfa9" stroke-width="2">
        <rect x="230" y="320" width="340" height="120"/>
        <rect x="250" y="250" width="60" height="190"/><rect x="490" y="250" width="60" height="190"/>
        <path d="M250 250 q30 -40 60 0 Z M490 250 q30 -40 60 0 Z"/>
      </g>
      <g fill="#b9ad94">${[270, 510].map((x) => `<rect x="${x}" y="280" width="20" height="30" rx="10"/>`).join('')}${Array.from({ length: 7 }, (_, i) => `<path d="M${325 + i * 23} 440 v-40 q8 -14 16 0 v40 z"/>`).join('')}</g>
      <!-- arcade buildings -->
      <g fill="#f3eee2" stroke="#cfc6b2">${[0, 600].map((x) => `<rect x="${x}" y="370" width="200" height="130"/>`).join('')}</g>
      <g fill="#c4b89f">${Array.from({ length: 6 }, (_, i) => `<path d="M${15 + i * 32} 500 v-50 q12 -20 24 0 v50 z"/><path d="M${615 + i * 32} 500 v-50 q12 -20 24 0 v50 z"/>`).join('')}</g>
      <g fill="#3b4f2c">${[215, 585].map((x) => `<circle cx="${x}" cy="440" r="22"/><rect x="${x - 3}" y="450" width="6" height="40"/>`).join('')}</g>
      ${grainLayer}`,
    ),

  satmap: () =>
    wrap(
      `<radialGradient id="t" cx="0.4" cy="0.5" r="0.8"><stop offset="0" stop-color="#8a7a58"/><stop offset="1" stop-color="#5e5340"/></radialGradient>` + grain,
      `<rect width="800" height="500" fill="url(#t)"/>
      <g opacity="0.25" fill="#3c3527">${Array.from({ length: 40 }, (_, i) => `<ellipse cx="${(i * 173) % 800}" cy="${(i * 97) % 500}" rx="${20 + (i % 5) * 12}" ry="${8 + (i % 4) * 6}"/>`).join('')}</g>
      <!-- Lake Titicaca -->
      <path d="M600 150 Q660 120 720 160 Q770 210 740 280 Q760 330 700 360 Q650 340 620 300 Q580 260 610 220 Q580 190 600 150 Z" fill="#2c6aa8" stroke="#9cc6ea" stroke-width="2"/>
      <!-- Colca canyon -->
      <path d="M60 90 Q120 140 180 110 Q230 90 260 140 Q290 180 340 160" stroke="#2a2118" stroke-width="16" fill="none" stroke-linecap="round"/>
      <path d="M60 90 Q120 140 180 110 Q230 90 260 140 Q290 180 340 160" stroke="#4a7aa0" stroke-width="3" fill="none"/>
      <!-- Misti & Arequipa -->
      <circle cx="300" cy="370" r="44" fill="#7d7067"/><circle cx="300" cy="370" r="26" fill="#a59a94"/><circle cx="300" cy="370" r="9" fill="#fff"/>
      <g fill="#cfcac0">${Array.from({ length: 16 }, (_, i) => `<rect x="${220 + (i % 4) * 14}" y="${400 + Math.floor(i / 4) * 12}" width="10" height="8"/>`).join('')}</g>
      <!-- roads -->
      <path d="M250 430 Q400 330 600 260" stroke="#d8cfb8" stroke-width="3" fill="none" stroke-dasharray="8 5"/>
      <path d="M250 420 Q240 300 300 190 Q320 170 345 160" stroke="#d8cfb8" stroke-width="3" fill="none" stroke-dasharray="8 5"/>
      <!-- grid -->
      <g stroke="#e6f1ff" stroke-width="1" opacity="0.6">
        <line x1="0" y1="140" x2="800" y2="140"/><line x1="0" y1="380" x2="800" y2="380"/>
        <line x1="160" y1="0" x2="160" y2="500"/><line x1="400" y1="0" x2="400" y2="500"/><line x1="640" y1="0" x2="640" y2="500"/>
      </g>
      <g font-family="monospace" font-size="13" fill="#e6f1ff">
        <text x="6" y="134">15.5° S</text><text x="6" y="374">16.5° S</text>
        <text x="164" y="494">72° W</text><text x="404" y="494">71° W</text><text x="644" y="494">70° W</text>
      </g>
      <g font-family="sans-serif" font-size="12" fill="#fff" font-weight="700"><text x="350" y="152">${L('צ׳יבאי', 'CHIVAY')}</text><text x="220" y="460">${L('ארקיפה', 'AREQUIPA')}</text><text x="560" y="330">${L('פונו', 'PUNO')}</text></g>
      <circle cx="560" cy="320" r="5" fill="#fff"/><circle cx="345" cy="160" r="5" fill="#fff"/>
      ${grainLayer}`,
    ),

  colosseum: () =>
    wrap(
      sky('s', '#7fb2e0', '#e7f1f9') + grain,
      `<rect width="800" height="500" fill="url(#s)"/>
      <rect y="420" width="800" height="80" fill="#cdbd9c"/>
      <path d="M90 420 L90 160 Q400 100 710 160 L710 300 Q640 320 620 260 L600 420 Z" fill="#d7b88a" stroke="#a88a5e" stroke-width="2"/>
      ${[0, 1, 2].map((r) => `<g fill="#6f5638">${Array.from({ length: 13 }, (_, i) => { const x = 110 + i * 46; const y = 360 - r * 80; return x < 620 || r === 0 ? `<path d="M${x} ${y + 50} v-36 q14 -22 28 0 v36 z"/>` : ''; }).join('')}</g>`).join('')}
      <g stroke="#a88a5e" stroke-width="3">${[300, 220, 160].map((y) => `<line x1="90" y1="${y}" x2="${y === 160 ? 710 : 640}" y2="${y}"/>`).join('')}</g>
      <rect x="90" y="140" width="440" height="22" fill="#cfae7e"/>
      <path d="M620 260 L650 210 L690 230 L710 160 L710 300 Q650 320 620 260" fill="#b99a6c"/>
      <g fill="#384250">${[200, 230, 480, 520, 560].map((x, i) => `<circle cx="${x}" cy="${440 + (i % 2) * 6}" r="6"/><rect x="${x - 6}" y="${446 + (i % 2) * 6}" width="12" height="20" rx="4"/>`).join('')}</g>
      ${grainLayer}`,
    ),

  tajmahal: () =>
    wrap(
      sky('s', '#f6b38a', '#fde9d2') + grain,
      `<rect width="800" height="500" fill="url(#s)"/>
      <rect y="330" width="800" height="170" fill="#7d9b5a"/>
      <g fill="#fbf8f2" stroke="#d6cfc2" stroke-width="2">
        <rect x="250" y="210" width="300" height="130"/>
        <path d="M320 210 Q320 110 400 80 Q480 110 480 210 Z"/>
        <path d="M395 80 L400 40 L405 80 Z"/>
        ${[285, 515].map((x) => `<path d="M${x - 25} 210 Q${x - 25} 170 ${x} 160 Q${x + 25} 170 ${x + 25} 210 Z"/>`).join('')}
        ${[150, 650].map((x) => `<rect x="${x - 10}" y="150" width="20" height="190"/><path d="M${x - 14} 150 Q${x} 120 ${x + 14} 150 Z"/>`).join('')}
        ${[205, 595].map((x) => `<rect x="${x - 8}" y="200" width="16" height="140"/><path d="M${x - 11} 200 Q${x} 176 ${x + 11} 200 Z"/>`).join('')}
      </g>
      <path d="M370 340 v-90 q30 -40 60 0 v90 z" fill="#d6cfc2"/>
      <g fill="#e6dfd2">${[280, 500].map((x) => `<path d="M${x} 330 v-60 q20 -26 40 0 v60 z"/>`).join('')}</g>
      <!-- reflecting pool -->
      <rect x="360" y="340" width="80" height="160" fill="#7fb0d4"/>
      <path d="M380 360 Q400 420 420 360 L420 500 L380 500 Z" fill="#fbf8f2" opacity="0.25"/>
      <g fill="#3e6b34">${[330, 470, 300, 500].map((x, i) => `<path d="M${x} ${480 - i * 30} l10 -40 l10 40 z"/>`).join('')}</g>
      ${grainLayer}`,
    ),

  pyramids: () =>
    wrap(
      sky('s', '#f0a04b', '#fbe4b8') + grain,
      `<rect width="800" height="500" fill="url(#s)"/>
      <circle cx="660" cy="110" r="42" fill="#fff3c4" opacity="0.9"/>
      <rect y="360" width="800" height="140" fill="#e2b874"/>
      <polygon points="330,90 140,370 520,370" fill="#d9a55e"/><polygon points="330,90 520,370 400,370" fill="#b98545"/>
      <polygon points="560,170 430,370 690,370" fill="#d9a55e"/><polygon points="560,170 690,370 610,370" fill="#b98545"/>
      <polygon points="720,250 650,370 790,370" fill="#d9a55e"/><polygon points="720,250 790,370 750,370" fill="#b98545"/>
      <g stroke="#a7783e" stroke-width="1" opacity="0.5">${Array.from({ length: 12 }, (_, i) => `<line x1="${330 - (i + 1) * 15.8}" y1="${90 + (i + 1) * 23.3}" x2="${330 + (i + 1) * 15.8}" y2="${90 + (i + 1) * 23.3}"/>`).join('')}</g>
      <g fill="#6b4a2a"><path d="M60 360 q10 -30 22 -10 q8 -14 14 0 l0 24 h-6 v-14 h-22 v14 h-6 z"/><rect x="80" y="346" width="10" height="10" rx="3"/></g>
      ${grainLayer}`,
    ),

  chichenitza: () =>
    wrap(
      sky('s', '#5aa4e0', '#dcefff') + grain,
      `<rect width="800" height="500" fill="url(#s)"/>
      <rect y="380" width="800" height="120" fill="#7ea153"/>
      <g fill="#3f6b2e">${Array.from({ length: 12 }, (_, i) => `<circle cx="${i * 70}" cy="${370 + (i % 3) * 10}" r="${40 + (i % 2) * 10}"/>`).join('')}</g>
      ${Array.from({ length: 9 }, (_, i) => `<rect x="${170 + i * 22}" y="${380 - (i + 1) * 26}" width="${460 - i * 44}" height="26" fill="${i % 2 ? '#c8b28a' : '#bfa77c'}" stroke="#9a855c"/>`).join('')}
      <rect x="370" y="140" width="60" height="240" fill="#d8c49c"/>
      <g stroke="#9a855c" stroke-width="2">${Array.from({ length: 22 }, (_, i) => `<line x1="370" y1="${150 + i * 10.5}" x2="430" y2="${150 + i * 10.5}"/>`).join('')}</g>
      <rect x="350" y="90" width="100" height="56" fill="#c8b28a" stroke="#9a855c"/>
      <g fill="#4a3c28"><rect x="364" y="110" width="16" height="36"/><rect x="392" y="110" width="16" height="36"/><rect x="420" y="110" width="16" height="36"/></g>
      <path d="M370 380 q-14 -10 -10 -24 q14 6 10 24 z" fill="#6a5a3c"/>
      ${grainLayer}`,
    ),

  machupicchu: () =>
    wrap(
      sky('s', '#8ab4d8', '#eef4f8') + grain,
      `<rect width="800" height="500" fill="url(#s)"/>
      <g fill="#ffffff" opacity="0.7"><ellipse cx="150" cy="150" rx="120" ry="20"/><ellipse cx="700" cy="260" rx="140" ry="18"/></g>
      <path d="M440 330 Q500 260 520 160 Q540 80 570 60 Q600 80 620 170 Q650 260 720 330 Z" fill="#3d6b3a"/>
      <path d="M0 260 Q120 220 250 250 Q350 230 450 300 L800 330 L800 500 L0 500 Z" fill="#4f7d44"/>
      <g stroke="#7d9a5d" stroke-width="5" fill="none">${Array.from({ length: 8 }, (_, i) => `<path d="M${60 + i * 8} ${330 + i * 22} Q${250} ${320 + i * 22} ${430 - i * 6} ${340 + i * 22}"/>`).join('')}</g>
      <g fill="#b9ad97" stroke="#7f7564">${Array.from({ length: 10 }, (_, i) => `<rect x="${200 + (i % 5) * 50}" y="${270 + Math.floor(i / 5) * 34}" width="40" height="24"/>`).join('')}</g>
      <g fill="#6d5c44">${Array.from({ length: 10 }, (_, i) => `<polygon points="${196 + (i % 5) * 50},${270 + Math.floor(i / 5) * 34} ${220 + (i % 5) * 50},${252 + Math.floor(i / 5) * 34} ${244 + (i % 5) * 50},${270 + Math.floor(i / 5) * 34}"/>`).join('')}</g>
      <g fill="#f3efe6">${[120, 140].map((x) => `<circle cx="${x}" cy="420" r="6"/><rect x="${x - 6}" y="426" width="12" height="18" rx="4"/>`).join('')}</g>
      ${grainLayer}`,
    ),

  operahouse: () =>
    wrap(
      sky('s', '#4f97d6', '#d6ecfb') + grain,
      `<rect width="800" height="500" fill="url(#s)"/>
      <!-- harbour bridge -->
      <path d="M520 230 Q650 90 780 230" stroke="#5a6470" stroke-width="10" fill="none"/>
      <rect x="500" y="226" width="300" height="10" fill="#5a6470"/>
      <g stroke="#5a6470" stroke-width="2">${Array.from({ length: 12 }, (_, i) => `<line x1="${530 + i * 21}" y1="230" x2="${530 + i * 21}" y2="${230 - Math.sin(((i + 0.5) / 12) * Math.PI) * 120}"/>`).join('')}</g>
      <rect x="500" y="200" width="20" height="36" fill="#b8a98e"/><rect x="780" y="200" width="20" height="36" fill="#b8a98e"/>
      <rect y="300" width="800" height="200" fill="#2d6fa8"/>
      <rect x="140" y="300" width="460" height="40" fill="#d8c3a5"/>
      <!-- shells -->
      <g fill="#fbfbf7" stroke="#cfd6dc" stroke-width="2">
        <path d="M180 300 Q200 180 300 160 Q270 230 280 300 Z"/>
        <path d="M260 300 Q290 150 400 130 Q360 220 370 300 Z"/>
        <path d="M350 300 Q380 170 480 160 Q450 230 455 300 Z"/>
        <path d="M430 300 Q450 210 530 200 Q510 250 515 300 Z"/>
      </g>
      <g stroke="#e1e6ea" stroke-width="1" fill="none">${Array.from({ length: 6 }, (_, i) => `<path d="M${270 + i * 16} 300 Q${300 + i * 10} 210 ${400 - i * 4} 132"/>`).join('')}</g>
      <g opacity="0.3" fill="#d6ecfb">${Array.from({ length: 14 }, (_, i) => `<rect x="${(i * 113) % 780}" y="${360 + (i % 5) * 26}" width="44" height="3"/>`).join('')}</g>
      <path d="M620 400 l60 0 l-10 14 l-44 0 z" fill="#f2f2f2"/><rect x="640" y="384" width="20" height="16" fill="#f2f2f2"/>
      ${grainLayer}`,
    ),

  inbox: () =>
    wrap(
      `<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d1b2e"/><stop offset="1" stop-color="#14263f"/></linearGradient>`,
      `<rect width="800" height="500" fill="url(#bg)"/>
      ${[0, 1, 2, 3, 4].map((i) => `<g transform="translate(${120 + i * 30} ${80 + i * 60})"><rect width="420" height="70" rx="10" fill="${i === 2 ? '#3a1520' : '#16314f'}" stroke="${i === 2 ? '#ff5c6c' : '#2ad4ff'}" stroke-width="2"/><circle cx="36" cy="35" r="18" fill="${i === 2 ? '#ff5c6c' : '#2ad4ff'}" opacity="0.8"/><rect x="70" y="20" width="${200 + (i % 2) * 60}" height="10" rx="5" fill="#9fb3c8"/><rect x="70" y="40" width="${260 - (i % 3) * 30}" height="8" rx="4" fill="#4d6680"/></g>`).join('')}
      <g transform="translate(620 300)" fill="none" stroke="#ff5c6c" stroke-width="6"><circle r="56"/><line x1="40" y1="40" x2="90" y2="90"/></g>
      <text x="620" y="310" font-size="40" text-anchor="middle" fill="#ff5c6c" font-family="sans-serif">?</text>`,
    ),
};

const urlCache = new Map<string, string>();

export function artUrl(id: string): string {
  // Some illustrations carry labels, so the cache is per language.
  const key = `${getLang()}:${id}`;
  if (!urlCache.has(key)) {
    const svg = (ART[id] ?? ART.inbox)();
    urlCache.set(key, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  }
  return urlCache.get(key)!;
}

export const ART_SIZE = { w: W, h: H };
