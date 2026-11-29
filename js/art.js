// Simple, original SVG illustrations for each product category, tinted to the
// product's colorway. No brand artwork is used.

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (s) => {
    const v = (n >> s) & 255;
    const out = amt < 0 ? v * (1 + amt) : v + (255 - v) * amt;
    return Math.round(Math.min(255, Math.max(0, out)));
  };
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0")}`;
}

const LABEL = "#e9a73a"; // generic gold label patch, deliberately logo-free

function stitch(d) {
  return `<path d="${d}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.2" stroke-dasharray="3 3"/>`;
}

const drawings = {
  jacket: (c, d) => `
    <path d="M60 52 L35 72 L26 158 L46 160 L58 96 Z" fill="${d}"/>
    <path d="M140 52 L165 72 L174 158 L154 160 L142 96 Z" fill="${d}"/>
    <path d="M60 50 L82 38 L118 38 L140 50 L146 168 L54 168 Z" fill="${c}"/>
    <path d="M54 154 L146 154 L146 168 L54 168 Z" fill="${d}"/>
    <path d="M82 38 L100 62 L118 38 L116 28 L84 28 Z" fill="${shade(c, -0.45)}"/>
    <path d="M100 62 L100 168" stroke="${shade(c, -0.5)}" stroke-width="2.5"/>
    <rect x="64" y="104" width="24" height="26" rx="3" fill="${d}"/>
    <rect x="112" y="104" width="24" height="26" rx="3" fill="${d}"/>
    ${stitch("M58 150 L142 150")}
    <rect x="114" y="84" width="14" height="9" rx="1.5" fill="${LABEL}"/>`,

  coat: (c, d) => `
    <path d="M60 52 L35 72 L26 162 L46 164 L58 96 Z" fill="${d}"/>
    <path d="M140 52 L165 72 L174 162 L154 164 L142 96 Z" fill="${d}"/>
    <path d="M60 50 L82 38 L118 38 L140 50 L148 182 L52 182 Z" fill="${c}"/>
    <path d="M82 38 L100 62 L118 38 L116 28 L84 28 Z" fill="${shade(c, -0.45)}"/>
    <path d="M100 62 L100 182" stroke="${shade(c, -0.4)}" stroke-width="1.5"/>
    ${[78, 100, 122, 144, 166].map((y) => `<circle cx="104" cy="${y}" r="3" fill="${shade(c, -0.55)}"/>`).join("")}
    <rect x="62" y="78" width="22" height="20" rx="3" fill="${d}"/>
    <rect x="116" y="78" width="22" height="20" rx="3" fill="${d}"/>
    <rect x="60" y="130" width="26" height="28" rx="3" fill="${d}"/>
    <rect x="114" y="130" width="26" height="28" rx="3" fill="${d}"/>
    ${stitch("M56 176 L144 176")}`,

  vest: (c, d) => `
    <path d="M66 44 L86 34 L114 34 L134 44 Q124 76 140 88 L148 172 L52 172 L60 88 Q76 76 66 44 Z" fill="${c}"/>
    <path d="M86 34 L114 34 L114 24 L86 24 Z" fill="${shade(c, -0.35)}"/>
    <path d="M100 24 L100 172" stroke="${shade(c, -0.5)}" stroke-width="2.5"/>
    <rect x="64" y="118" width="24" height="28" rx="3" fill="${d}"/>
    <rect x="112" y="118" width="24" height="28" rx="3" fill="${d}"/>
    ${stitch("M58 164 L142 164")}
    <rect x="114" y="62" width="14" height="9" rx="1.5" fill="${LABEL}"/>`,

  hoodie: (c, d) => `
    <path d="M62 56 L38 76 L28 160 L48 162 L58 100 Z" fill="${d}"/>
    <path d="M138 56 L162 76 L172 160 L152 162 L142 100 Z" fill="${d}"/>
    <path d="M70 40 Q70 14 100 14 Q130 14 130 40 L128 58 L72 58 Z" fill="${d}"/>
    <path d="M62 54 L80 44 Q100 64 120 44 L138 54 L144 170 L56 170 Z" fill="${c}"/>
    <path d="M80 44 Q100 30 120 44 Q100 64 80 44 Z" fill="${shade(c, -0.5)}"/>
    <path d="M56 158 L144 158 L144 170 L56 170 Z" fill="${d}"/>
    <path d="M70 118 L130 118 L138 150 L62 150 Z" fill="${d}"/>
    <path d="M93 56 L91 84 M107 56 L109 84" stroke="${shade(c, 0.5)}" stroke-width="2" stroke-linecap="round"/>
    <rect x="93" y="126" width="14" height="9" rx="1.5" fill="${LABEL}"/>`,

  tee: (c, d) => `
    <path d="M58 46 L84 34 Q100 50 116 34 L142 46 L170 76 L150 94 L140 82 L140 172 L60 172 L60 82 L50 94 L30 76 Z" fill="${c}"/>
    <path d="M84 34 Q100 50 116 34 L112 32 Q100 44 88 32 Z" fill="${shade(c, -0.35)}"/>
    <path d="M30 76 L50 94 L54 90 L34 72 Z M170 76 L150 94 L146 90 L166 72 Z" fill="${d}"/>
    <rect x="110" y="68" width="22" height="24" rx="2" fill="${d}"/>
    <rect x="114" y="74" width="14" height="9" rx="1.5" fill="${LABEL}"/>
    ${stitch("M62 164 L138 164")}`,

  longsleeve: (c, d) => `
    <path d="M60 46 L38 70 L28 158 L46 162 L60 96 Z" fill="${d}"/>
    <path d="M140 46 L162 70 L172 158 L154 162 L140 96 Z" fill="${d}"/>
    <path d="M60 46 L84 34 Q100 50 116 34 L140 46 L142 172 L58 172 Z" fill="${c}"/>
    <path d="M84 34 Q100 50 116 34 L112 32 Q100 44 88 32 Z" fill="${shade(c, -0.35)}"/>
    <path d="M28 150 L46 154 L46 162 L27 158 Z M172 150 L154 154 L154 162 L173 158 Z" fill="${shade(c, -0.35)}"/>
    <path d="M58 160 L142 160 L142 172 L58 172 Z" fill="${shade(c, -0.15)}"/>
    <rect x="110" y="66" width="22" height="24" rx="2" fill="${d}"/>
    <rect x="114" y="72" width="14" height="9" rx="1.5" fill="${LABEL}"/>`,

  flannel: (c, d) => `
    <defs>
      <pattern id="plaid" width="24" height="24" patternUnits="userSpaceOnUse">
        <rect width="24" height="24" fill="${c}"/>
        <rect width="24" height="8" fill="${shade(c, -0.4)}" opacity=".7"/>
        <rect width="8" height="24" fill="${shade(c, -0.4)}" opacity=".7"/>
        <rect x="14" width="2" height="24" fill="${shade(c, 0.55)}" opacity=".6"/>
        <rect y="14" width="24" height="2" fill="${shade(c, 0.55)}" opacity=".6"/>
      </pattern>
    </defs>
    <path d="M60 46 L38 70 L28 158 L46 162 L60 96 Z" fill="url(#plaid)"/>
    <path d="M140 46 L162 70 L172 158 L154 162 L140 96 Z" fill="url(#plaid)"/>
    <path d="M60 46 L82 36 L118 36 L140 46 L142 174 L58 174 Z" fill="url(#plaid)"/>
    <path d="M82 36 L100 58 L86 64 L76 42 Z M118 36 L100 58 L114 64 L124 42 Z" fill="${shade(c, -0.25)}"/>
    <path d="M100 58 L100 174" stroke="${shade(c, -0.6)}" stroke-width="1.5"/>
    ${[78, 102, 126, 150].map((y) => `<circle cx="100" cy="${y}" r="2.5" fill="#efe6d4"/>`).join("")}
    <rect x="68" y="76" width="22" height="22" rx="2" fill="${d}" opacity=".85"/>
    <rect x="110" y="76" width="22" height="22" rx="2" fill="${d}" opacity=".85"/>
    <path d="M68 76 L90 76 L90 84 L79 88 L68 84 Z M110 76 L132 76 L132 84 L121 88 L110 84 Z" fill="${shade(c, -0.3)}"/>`,

  pants: (c, d) => `
    <path d="M60 28 L140 28 L150 178 L110 178 L100 76 L90 178 L50 178 Z" fill="${c}"/>
    <path d="M60 28 L140 28 L140 40 L60 40 Z" fill="${d}"/>
    <path d="M100 40 L100 76" stroke="${shade(c, -0.5)}" stroke-width="2"/>
    <path d="M66 40 Q72 58 88 56 M134 40 Q128 58 112 56" fill="none" stroke="${shade(c, -0.4)}" stroke-width="2"/>
    ${stitch("M56 168 L88 168 M112 168 L146 168")}
    <rect x="126" y="96" width="12" height="34" rx="2" fill="${d}"/>
    <rect x="62" y="31" width="10" height="6" rx="1" fill="${LABEL}"/>`,

  "pants-double": (c, d) => `
    <path d="M60 28 L140 28 L150 178 L110 178 L100 76 L90 178 L50 178 Z" fill="${c}"/>
    <path d="M56 96 L94 96 L91 160 L52 160 Z M106 96 L144 96 L148 160 L109 160 Z" fill="${d}"/>
    <path d="M60 28 L140 28 L140 40 L60 40 Z" fill="${d}"/>
    <path d="M100 40 L100 76" stroke="${shade(c, -0.5)}" stroke-width="2"/>
    <path d="M66 40 Q72 58 88 56 M134 40 Q128 58 112 56" fill="none" stroke="${shade(c, -0.4)}" stroke-width="2"/>
    ${stitch("M58 100 L92 100 M108 100 L142 100")}
    <rect x="62" y="31" width="10" height="6" rx="1" fill="${LABEL}"/>`,

  shorts: (c, d) => `
    <path d="M56 54 L144 54 L154 146 L108 146 L100 100 L92 146 L46 146 Z" fill="${c}"/>
    <path d="M56 54 L144 54 L144 66 L56 66 Z" fill="${d}"/>
    <path d="M100 66 L100 100" stroke="${shade(c, -0.5)}" stroke-width="2"/>
    <path d="M62 66 Q68 82 86 80 M138 66 Q132 82 114 80" fill="none" stroke="${shade(c, -0.4)}" stroke-width="2"/>
    ${stitch("M50 138 L92 138 M108 138 L150 138")}
    <rect x="128" y="96" width="12" height="30" rx="2" fill="${d}"/>
    <rect x="60" y="57" width="10" height="6" rx="1" fill="${LABEL}"/>`,

  bib: (c, d) => `
    <path d="M78 42 L66 8 M122 42 L134 8" stroke="${d}" stroke-width="9" stroke-linecap="round"/>
    <path d="M74 38 L126 38 L128 86 L72 86 Z" fill="${c}"/>
    <path d="M58 84 L142 84 L150 190 L110 190 L100 124 L90 190 L50 190 Z" fill="${c}"/>
    <rect x="84" y="48" width="32" height="28" rx="3" fill="${d}"/>
    <rect x="93" y="54" width="14" height="9" rx="1.5" fill="${LABEL}"/>
    <circle cx="78" cy="44" r="4" fill="#d8c9a8"/><circle cx="122" cy="44" r="4" fill="#d8c9a8"/>
    <path d="M100 96 L100 124" stroke="${shade(c, -0.5)}" stroke-width="2"/>
    <path d="M56 130 L94 130 L91 176 L52 176 Z M106 130 L144 130 L148 176 L109 176 Z" fill="${d}" opacity=".7"/>`,

  coverall: (c, d) => `
    <path d="M62 34 L42 54 L30 124 L48 128 L60 80 Z" fill="${d}"/>
    <path d="M138 34 L158 54 L170 124 L152 128 L140 80 Z" fill="${d}"/>
    <path d="M62 32 L84 22 L116 22 L138 32 L140 98 L150 190 L110 190 L100 122 L90 190 L50 190 L60 98 Z" fill="${c}"/>
    <path d="M84 22 L100 40 L116 22 L114 14 L86 14 Z" fill="${shade(c, -0.45)}"/>
    <path d="M100 40 L100 122" stroke="${shade(c, -0.5)}" stroke-width="2.5"/>
    <path d="M60 96 L140 96" stroke="${shade(c, -0.35)}" stroke-width="3"/>
    <rect x="66" y="50" width="22" height="22" rx="3" fill="${d}"/>
    <rect x="112" y="50" width="22" height="22" rx="3" fill="${d}"/>
    <path d="M56 140 L93 140 L91 166 L53 166 Z M107 140 L144 140 L147 166 L109 166 Z" fill="${d}" opacity=".8"/>
    <rect x="114" y="34" width="14" height="9" rx="1.5" fill="${LABEL}"/>`,

  beanie: (c, d) => `
    <path d="M48 122 Q48 42 100 40 Q152 42 152 122 Z" fill="${c}"/>
    ${[64, 76, 88, 100, 112, 124, 136].map((x) => `<path d="M${x} ${x === 100 ? 42 : 56} L${x} 118" stroke="${shade(c, -0.25)}" stroke-width="2"/>`).join("")}
    <rect x="42" y="110" width="116" height="44" rx="8" fill="${d}"/>
    ${[52, 62, 72, 82, 118, 128, 138, 148].map((x) => `<path d="M${x} 114 L${x} 150" stroke="${shade(c, -0.4)}" stroke-width="2"/>`).join("")}
    <rect x="86" y="120" width="28" height="22" rx="2" fill="${LABEL}"/>
    <path d="M90 126 L110 126 M90 132 L106 132" stroke="${shade(LABEL, -0.45)}" stroke-width="2"/>`,

  cap: (c, d) => `
    <path d="M46 122 Q46 56 100 54 Q154 56 154 122 Z" fill="${c}"/>
    <path d="M118 58 Q150 66 154 122 L118 122 Z" fill="#e8e0cf" opacity=".85"/>
    <path d="M118 58 Q150 66 154 122" fill="none" stroke="${d}" stroke-width="2"/>
    ${[126, 134, 142, 150].map((x) => `<path d="M${x} 72 L${x} 120" stroke="${shade(c, -0.1)}" stroke-width="1" opacity=".6"/>`).join("")}
    <path d="M100 54 L100 122" stroke="${shade(c, -0.35)}" stroke-width="1.5"/>
    <circle cx="100" cy="56" r="4" fill="${d}"/>
    <path d="M34 120 Q96 104 166 122 Q182 138 152 144 Q96 132 34 134 Q24 128 34 120 Z" fill="${d}"/>
    <rect x="66" y="84" width="26" height="18" rx="2" fill="${LABEL}"/>`,

  backpack: (c, d) => `
    <path d="M84 34 Q100 14 116 34" fill="none" stroke="${d}" stroke-width="7" stroke-linecap="round"/>
    <rect x="52" y="34" width="96" height="144" rx="22" fill="${c}"/>
    <path d="M60 70 Q100 52 140 70" fill="none" stroke="${shade(c, -0.5)}" stroke-width="2.5"/>
    <rect x="64" y="104" width="72" height="62" rx="12" fill="${d}"/>
    <path d="M72 116 L128 116" stroke="${shade(c, -0.55)}" stroke-width="2.5"/>
    <rect x="86" y="128" width="28" height="18" rx="2" fill="${LABEL}"/>
    ${stitch("M60 46 Q100 36 140 46")}`,

  gloves: (c, d) => `
    <rect x="66" y="32" width="15" height="60" rx="7.5" fill="${c}"/>
    <rect x="83" y="22" width="15" height="70" rx="7.5" fill="${c}"/>
    <rect x="100" y="26" width="15" height="66" rx="7.5" fill="${c}"/>
    <rect x="117" y="38" width="15" height="54" rx="7.5" fill="${c}"/>
    <rect x="38" y="84" width="16" height="50" rx="8" fill="${c}" transform="rotate(-38 46 109)"/>
    <rect x="62" y="76" width="72" height="68" rx="14" fill="${c}"/>
    <path d="M62 100 Q98 110 134 100 L134 136 Q98 148 62 136 Z" fill="${shade(c, -0.3)}" opacity=".7"/>
    <rect x="66" y="138" width="64" height="44" rx="6" fill="${d}"/>
    ${[74, 84, 94, 104, 114, 124].map((x) => `<path d="M${x} 142 L${x} 178" stroke="${shade(c, -0.45)}" stroke-width="2"/>`).join("")}
    <rect x="90" y="84" width="16" height="10" rx="1.5" fill="${LABEL}"/>`,

  socks: (c, d) => `
    <path d="M78 26 L122 26 L122 116 Q122 136 142 142 L164 148 Q182 154 176 170 Q170 184 146 182 L100 176 Q76 172 78 140 Z" fill="${c}"/>
    <rect x="76" y="22" width="48" height="24" rx="4" fill="${d}"/>
    ${[84, 92, 100, 108, 116].map((x) => `<path d="M${x} 26 L${x} 44" stroke="${shade(c, -0.45)}" stroke-width="2"/>`).join("")}
    <path d="M78 140 Q76 172 100 176 L104 150 Q86 150 78 140 Z" fill="${d}"/>
    <path d="M156 146 L164 148 Q182 154 176 170 Q170 184 146 182 Q154 166 156 146 Z" fill="${d}"/>
    <path d="M78 62 L122 62 M78 70 L122 70" stroke="${shade(c, -0.35)}" stroke-width="3"/>
    <rect x="93" y="84" width="14" height="9" rx="1.5" fill="${LABEL}"/>`,

  boot: (c, d) => `
    <path d="M66 34 L122 34 L124 116 L164 134 Q178 144 176 162 L58 162 L62 116 Z" fill="${c}"/>
    <path d="M66 34 L122 34 L122 46 L66 46 Z" fill="${d}"/>
    <path d="M124 116 L164 134 Q178 144 176 162 L140 162 Q146 134 124 124 Z" fill="${d}"/>
    ${[60, 74, 88, 102].map((y) => `<path d="M98 ${y} L118 ${y + 8} M118 ${y} L98 ${y + 8}" stroke="#d8c9a8" stroke-width="2.2"/>`).join("")}
    <path d="M96 50 L96 116" stroke="${shade(c, -0.45)}" stroke-width="2"/>
    <rect x="54" y="158" width="126" height="18" rx="5" fill="#d3a35c"/>
    <path d="M54 170 L180 170" stroke="#a87a3a" stroke-width="2"/>
    ${stitch("M62 152 L172 152")}
    <rect x="70" y="56" width="16" height="10" rx="1.5" fill="${LABEL}"/>`,
};

export function illustration(art, hex) {
  const draw = drawings[art] ?? drawings.tee;
  const body = draw(hex, shade(hex, -0.22));
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">${body}</svg>`;
}

export const ART_KEYS = Object.keys(drawings);
