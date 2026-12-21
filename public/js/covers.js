window.GameCovers = (() => {
  let customMap = {};

  async function init() {
    try {
      const res = await fetch('/api/covers');
      if (res.ok) customMap = await res.json();
    } catch (_) {}
  }

  const SVGS = {
    undercover: `
      <svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-uc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#EEF2FF"/>
            <stop offset="55%" stop-color="#FEF3C7"/>
            <stop offset="100%" stop-color="#FCE7F3"/>
          </linearGradient>
        </defs>
        <rect width="640" height="300" fill="url(#bg-uc)"/>
        <!-- Decorative dots -->
        <circle cx="70" cy="56" r="10" fill="#FDE68A" stroke="#1C1917" stroke-width="2.5"/>
        <circle cx="570" cy="64" r="13" fill="#BBF7D0" stroke="#1C1917" stroke-width="2.5"/>
        <circle cx="530" cy="242" r="8" fill="#BAE6FD" stroke="#1C1917" stroke-width="2.5"/>
        <circle cx="106" cy="238" r="7" fill="#FCA5A5" stroke="#1C1917" stroke-width="2.5"/>

        <!-- Left Civilian Card -->
        <g transform="translate(115, 58) rotate(-8)">
          <rect x="0" y="0" width="128" height="172" rx="18" fill="#FFFFFF" stroke="#1C1917" stroke-width="4"/>
          <rect x="14" y="16" width="100" height="94" rx="12" fill="#BAE6FD" stroke="#1C1917" stroke-width="2.5"/>
          <circle cx="64" cy="60" r="24" fill="#FFF" stroke="#1C1917" stroke-width="2.5"/>
          <circle cx="56" cy="57" r="3" fill="#1C1917"/>
          <circle cx="72" cy="57" r="3" fill="#1C1917"/>
          <path d="M55 68 Q64 76 73 68" fill="none" stroke="#1C1917" stroke-width="2.5" stroke-linecap="round"/>
          <rect x="22" y="126" width="84" height="12" rx="6" fill="#1C1917"/>
          <rect x="34" y="146" width="60" height="8" rx="4" fill="#CBD5E1"/>
        </g>

        <!-- Right Question Card -->
        <g transform="translate(405, 62) rotate(9)">
          <rect x="0" y="0" width="128" height="172" rx="18" fill="#FFFFFF" stroke="#1C1917" stroke-width="4"/>
          <rect x="14" y="16" width="100" height="94" rx="12" fill="#BBF7D0" stroke="#1C1917" stroke-width="2.5"/>
          <text x="64" y="82" text-anchor="middle" font-size="52" font-weight="900" fill="#1C1917">?</text>
          <rect x="22" y="126" width="84" height="12" rx="6" fill="#1C1917"/>
          <rect x="34" y="146" width="60" height="8" rx="4" fill="#CBD5E1"/>
        </g>

        <!-- Center Spy Card -->
        <g transform="translate(245, 36)">
          <rect x="6" y="8" width="150" height="205" rx="22" fill="#1C1917"/>
          <rect x="0" y="0" width="150" height="205" rx="22" fill="#FDE68A" stroke="#1C1917" stroke-width="4"/>
          <!-- Detective Hat -->
          <ellipse cx="75" cy="70" rx="52" ry="12" fill="#4338CA" stroke="#1C1917" stroke-width="3.5"/>
          <path d="M40 68 C44 30, 106 30, 110 68 Z" fill="#6366F1" stroke="#1C1917" stroke-width="3.5"/>
          <rect x="42" y="57" width="66" height="9" fill="#DF5A3B" stroke="#1C1917" stroke-width="2.5"/>
          <!-- Sunglasses -->
          <rect x="32" y="88" width="38" height="24" rx="8" fill="#1C1917"/>
          <rect x="80" y="88" width="38" height="24" rx="8" fill="#1C1917"/>
          <line x1="70" y1="98" x2="80" y2="98" stroke="#1C1917" stroke-width="4"/>
          <line x1="39" y1="95" x2="49" y2="95" stroke="#FFF" stroke-width="3" stroke-linecap="round"/>
          <line x1="87" y1="95" x2="97" y2="95" stroke="#FFF" stroke-width="3" stroke-linecap="round"/>
          <!-- Mustache -->
          <path d="M48 134 Q61 122 75 130 Q89 122 102 134 Q89 144 75 137 Q61 144 48 134 Z" fill="#1C1917"/>
          <!-- Badge -->
          <rect x="26" y="158" width="98" height="28" rx="14" fill="#FFFFFF" stroke="#1C1917" stroke-width="3"/>
          <text x="75" y="177" text-anchor="middle" font-size="14" font-weight="900" fill="#1C1917">SHHH...</text>
        </g>

        <!-- Magnifying Glass Accent -->
        <g transform="translate(490, 185) rotate(-25)">
          <circle cx="24" cy="24" r="22" fill="#FFFFFF" fill-opacity="0.7" stroke="#1C1917" stroke-width="4"/>
          <line x1="40" y1="40" x2="62" y2="62" stroke="#DF5A3B" stroke-width="10" stroke-linecap="round"/>
          <line x1="40" y1="40" x2="62" y2="62" stroke="#1C1917" stroke-width="3" stroke-linecap="round"/>
        </g>
      </svg>
    `,
    number_master: `
      <svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-nm" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ECFDF5"/>
            <stop offset="50%" stop-color="#FEF9C3"/>
            <stop offset="100%" stop-color="#FFEDD5"/>
          </linearGradient>
        </defs>
        <rect width="640" height="300" fill="url(#bg-nm)"/>
        <!-- Number Line Base -->
        <line x1="60" y1="228" x2="580" y2="228" stroke="#1C1917" stroke-width="5" stroke-linecap="round"/>
        <line x1="120" y1="216" x2="120" y2="240" stroke="#1C1917" stroke-width="4" stroke-linecap="round"/>
        <line x1="250" y1="216" x2="250" y2="240" stroke="#1C1917" stroke-width="4" stroke-linecap="round"/>
        <line x1="380" y1="216" x2="380" y2="240" stroke="#1C1917" stroke-width="4" stroke-linecap="round"/>
        <line x1="510" y1="216" x2="510" y2="240" stroke="#1C1917" stroke-width="4" stroke-linecap="round"/>

        <!-- Floating Guess Cards -->
        <g transform="translate(86, 108) rotate(-6)">
          <rect x="4" y="5" width="112" height="72" rx="14" fill="#1C1917"/>
          <rect width="112" height="72" rx="14" fill="#BAE6FD" stroke="#1C1917" stroke-width="3.5"/>
          <text x="56" y="47" text-anchor="middle" font-size="30" font-weight="900" fill="#1C1917">850</text>
        </g>

        <g transform="translate(242, 62)">
          <rect x="5" y="6" width="156" height="96" rx="18" fill="#1C1917"/>
          <rect width="156" height="96" rx="18" fill="#FFFFFF" stroke="#1C1917" stroke-width="4"/>
          <text x="78" y="62" text-anchor="middle" font-size="44" font-weight="900" fill="#DF5A3B">1,665</text>
          <!-- Bullseye Pill -->
          <rect x="34" y="-16" width="88" height="28" rx="14" fill="#BBF7D0" stroke="#1C1917" stroke-width="3"/>
          <text x="78" y="3" text-anchor="middle" font-size="13" font-weight="900" fill="#1C1917">EXACT!</text>
        </g>

        <g transform="translate(446, 104) rotate(7)">
          <rect x="4" y="5" width="112" height="72" rx="14" fill="#1C1917"/>
          <rect width="112" height="72" rx="14" fill="#FCE7F3" stroke="#1C1917" stroke-width="3.5"/>
          <text x="56" y="47" text-anchor="middle" font-size="30" font-weight="900" fill="#1C1917">2,400</text>
        </g>

        <!-- Target Pin on Number Line -->
        <g transform="translate(320, 174)">
          <path d="M0 52 C-18 28, -22 14, -22 4 A22 22 0 1 1 22 4 C22 14, 18 28, 0 52 Z" fill="#DF5A3B" stroke="#1C1917" stroke-width="3.5"/>
          <circle cx="0" cy="4" r="9" fill="#FFF" stroke="#1C1917" stroke-width="2.5"/>
        </g>

        <!-- Golden Betting Chips -->
        <g transform="translate(154, 42)">
          <circle cx="26" cy="26" r="24" fill="#FDE68A" stroke="#1C1917" stroke-width="3.5"/>
          <circle cx="26" cy="26" r="16" fill="none" stroke="#1C1917" stroke-width="2.5" stroke-dasharray="6 4"/>
          <text x="26" y="32" text-anchor="middle" font-size="16" font-weight="900" fill="#1C1917">+2</text>
        </g>
        <g transform="translate(492, 34)">
          <circle cx="24" cy="24" r="22" fill="#BBF7D0" stroke="#1C1917" stroke-width="3.5"/>
          <text x="24" y="30" text-anchor="middle" font-size="18" font-weight="900" fill="#1C1917">★</text>
        </g>
      </svg>
    `,
    word_bomb: `
      <svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-wb" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFF1F2"/>
            <stop offset="50%" stop-color="#FEF3C7"/>
            <stop offset="100%" stop-color="#E0F2FE"/>
          </linearGradient>
        </defs>
        <rect width="640" height="300" fill="url(#bg-wb)"/>

        <!-- Speech / Tile Left -->
        <g transform="translate(82, 80) rotate(-10)">
          <rect x="4" y="5" width="118" height="84" rx="18" fill="#1C1917"/>
          <rect width="118" height="84" rx="18" fill="#FFFFFF" stroke="#1C1917" stroke-width="3.5"/>
          <text x="59" y="54" text-anchor="middle" font-size="36" font-weight="900" fill="#1C1917">S J</text>
        </g>

        <!-- Speech / Tile Right -->
        <g transform="translate(445, 96) rotate(8)">
          <rect x="4" y="5" width="122" height="84" rx="18" fill="#1C1917"/>
          <rect width="122" height="84" rx="18" fill="#BBF7D0" stroke="#1C1917" stroke-width="3.5"/>
          <text x="61" y="52" text-anchor="middle" font-size="28" font-weight="900" fill="#1C1917">PASS!</text>
        </g>

        <!-- Cartoon Bomb Center -->
        <g transform="translate(242, 62)">
          <!-- Fuse -->
          <path d="M98 34 C118 8, 146 10, 152 30" fill="none" stroke="#1C1917" stroke-width="6" stroke-linecap="round"/>
          <!-- Spark Star -->
          <polygon points="154,10 160,24 176,22 164,33 170,48 155,39 142,48 147,33 135,23 150,24" fill="#FDE047" stroke="#1C1917" stroke-width="3"/>
          <!-- Cap -->
          <rect x="64" y="24" width="38" height="22" rx="6" fill="#64748B" stroke="#1C1917" stroke-width="4"/>
          <!-- Body -->
          <circle cx="83" cy="118" r="76" fill="#292524" stroke="#1C1917" stroke-width="5"/>
          <!-- Highlight -->
          <path d="M36 96 A52 52 0 0 1 68 62" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity="0.35"/>
          <!-- Cute Panic Eyes & Timer -->
          <rect x="38" y="96" width="90" height="44" rx="12" fill="#DF5A3B" stroke="#1C1917" stroke-width="3.5"/>
          <text x="83" y="127" text-anchor="middle" font-size="28" font-weight="900" fill="#FFFFFF" font-family="monospace">00:05</text>
        </g>

        <!-- Warning Pill Bottom -->
        <g transform="translate(220, 240)">
          <rect width="200" height="34" rx="17" fill="#FDE68A" stroke="#1C1917" stroke-width="3"/>
          <text x="100" y="22" text-anchor="middle" font-size="14" font-weight="900" fill="#1C1917">💣 WATCH THE TRAP!</text>
        </g>
      </svg>
    `,
    wavelength: `
      <svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-wl" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E0F2FE"/>
            <stop offset="50%" stop-color="#FEF3C7"/>
            <stop offset="100%" stop-color="#FCE7F3"/>
          </linearGradient>
        </defs>
        <rect width="640" height="300" fill="url(#bg-wl)"/>
        <!-- Semicircular Dial Base -->
        <g transform="translate(320, 230)">
          <!-- Outer shadow -->
          <path d="M -185 8 A 185 185 0 0 1 185 8 Z" fill="#1C1917"/>
          <!-- Main Cream Dial -->
          <path d="M -185 0 A 185 185 0 0 1 185 0 Z" fill="#FFFFFF" stroke="#1C1917" stroke-width="5"/>
          <!-- 2pt Yellow wedge (approx 48deg to 82deg) -->
          <path d="M 0 0 L -26 -183 A 185 185 0 0 1 124 -137 Z" fill="#FDE68A" stroke="#1C1917" stroke-width="2.5"/>
          <!-- 3pt Orange wedge -->
          <path d="M 0 0 L 14 -184 A 185 185 0 0 1 94 -159 Z" fill="#FDBA74" stroke="#1C1917" stroke-width="2.5"/>
          <!-- 4pt Bullseye Red wedge -->
          <path d="M 0 0 L 42 -180 A 185 185 0 0 1 68 -172 Z" fill="#DF5A3B" stroke="#1C1917" stroke-width="2.5"/>
          <!-- Score Labels -->
          <text x="53" y="-145" text-anchor="middle" font-size="18" font-weight="900" fill="#FFF">4</text>
          <text x="27" y="-148" text-anchor="middle" font-size="15" font-weight="900" fill="#1C1917">3</text>
          <text x="80" y="-138" text-anchor="middle" font-size="15" font-weight="900" fill="#1C1917">3</text>
          <text x="-3" y="-150" text-anchor="middle" font-size="14" font-weight="900" fill="#1C1917">2</text>
          <text x="103" y="-122" text-anchor="middle" font-size="14" font-weight="900" fill="#1C1917">2</text>

          <!-- Bold Needle -->
          <line x1="0" y1="0" x2="48" y2="-160" stroke="#1C1917" stroke-width="11" stroke-linecap="round"/>
          <line x1="0" y1="0" x2="48" y2="-160" stroke="#DF5A3B" stroke-width="5" stroke-linecap="round"/>
          <!-- Center Hub -->
          <circle cx="0" cy="0" r="24" fill="#DF5A3B" stroke="#1C1917" stroke-width="4.5"/>
          <circle cx="0" cy="0" r="9" fill="#FFFFFF" stroke="#1C1917" stroke-width="3"/>
        </g>

        <!-- Left & Right Spectrum Cards -->
        <g transform="translate(36, 206)">
          <rect x="3" y="4" width="136" height="44" rx="14" fill="#1C1917"/>
          <rect width="136" height="44" rx="14" fill="#BAE6FD" stroke="#1C1917" stroke-width="3"/>
          <text x="68" y="28" text-anchor="middle" font-size="16" font-weight="900" fill="#1C1917">← COLD</text>
        </g>
        <g transform="translate(468, 206)">
          <rect x="3" y="4" width="136" height="44" rx="14" fill="#1C1917"/>
          <rect width="136" height="44" rx="14" fill="#FCA5A5" stroke="#1C1917" stroke-width="3"/>
          <text x="68" y="28" text-anchor="middle" font-size="16" font-weight="900" fill="#1C1917">HOT →</text>
        </g>
        <!-- Signal Waves Top Left -->
        <circle cx="96" cy="70" r="14" fill="#BBF7D0" stroke="#1C1917" stroke-width="3"/>
        <circle cx="552" cy="72" r="16" fill="#FDE68A" stroke="#1C1917" stroke-width="3"/>
      </svg>
    `,
    quiz_show: `
      <svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-qs" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#EDE9FE"/>
            <stop offset="50%" stop-color="#FEF9C3"/>
            <stop offset="100%" stop-color="#DCFCE7"/>
          </linearGradient>
        </defs>
        <rect width="640" height="300" fill="url(#bg-qs)"/>

        <!-- Top Question Banner Card -->
        <g transform="translate(132, 34)">
          <rect x="5" y="6" width="376" height="80" rx="18" fill="#1C1917"/>
          <rect width="376" height="80" rx="18" fill="#FFFFFF" stroke="#1C1917" stroke-width="4"/>
          <text x="188" y="51" text-anchor="middle" font-size="30" font-weight="900" fill="#1C1917">QUIZ SHOW! ⚡</text>
        </g>

        <!-- 4 Tactile Option Buttons -->
        <g transform="translate(96, 138)">
          <rect x="4" y="5" width="212" height="54" rx="14" fill="#1C1917"/>
          <rect width="212" height="54" rx="14" fill="#BAE6FD" stroke="#1C1917" stroke-width="3.5"/>
          <circle cx="28" cy="27" r="15" fill="#FFF" stroke="#1C1917" stroke-width="2.5"/>
          <text x="28" y="33" text-anchor="middle" font-size="16" font-weight="900" fill="#1C1917">A</text>
          <rect x="54" y="21" width="120" height="12" rx="6" fill="#1C1917"/>
        </g>
        <g transform="translate(332, 138)">
          <rect x="4" y="5" width="212" height="54" rx="14" fill="#1C1917"/>
          <rect width="212" height="54" rx="14" fill="#BBF7D0" stroke="#1C1917" stroke-width="3.5"/>
          <circle cx="28" cy="27" r="15" fill="#FFF" stroke="#1C1917" stroke-width="2.5"/>
          <text x="28" y="33" text-anchor="middle" font-size="16" font-weight="900" fill="#1C1917">B</text>
          <rect x="54" y="21" width="110" height="12" rx="6" fill="#1C1917"/>
          <text x="186" y="34" text-anchor="middle" font-size="22" font-weight="900" fill="#15803D">✓</text>
        </g>
        <g transform="translate(96, 210)">
          <rect x="4" y="5" width="212" height="54" rx="14" fill="#1C1917"/>
          <rect width="212" height="54" rx="14" fill="#FDE68A" stroke="#1C1917" stroke-width="3.5"/>
          <circle cx="28" cy="27" r="15" fill="#FFF" stroke="#1C1917" stroke-width="2.5"/>
          <text x="28" y="33" text-anchor="middle" font-size="16" font-weight="900" fill="#1C1917">C</text>
          <rect x="54" y="21" width="102" height="12" rx="6" fill="#1C1917"/>
        </g>
        <g transform="translate(332, 210)">
          <rect x="4" y="5" width="212" height="54" rx="14" fill="#1C1917"/>
          <rect width="212" height="54" rx="14" fill="#FCE7F3" stroke="#1C1917" stroke-width="3.5"/>
          <circle cx="28" cy="27" r="15" fill="#FFF" stroke="#1C1917" stroke-width="2.5"/>
          <text x="28" y="33" text-anchor="middle" font-size="16" font-weight="900" fill="#1C1917">D</text>
          <rect x="54" y="21" width="126" height="12" rx="6" fill="#1C1917"/>
        </g>

        <!-- Floating x2 Double Card Badge -->
        <g transform="translate(526, 26) rotate(11)">
          <rect x="4" y="5" width="76" height="88" rx="14" fill="#1C1917"/>
          <rect width="76" height="88" rx="14" fill="#DF5A3B" stroke="#1C1917" stroke-width="3.5"/>
          <text x="38" y="42" text-anchor="middle" font-size="28" font-weight="900" fill="#FEF08A">×2</text>
          <text x="38" y="68" text-anchor="middle" font-size="11" font-weight="900" fill="#FFFFFF">BOOST</text>
        </g>
        <!-- Trophy Left -->
        <g transform="translate(34, 42) rotate(-10)">
          <circle cx="32" cy="32" r="28" fill="#FDE68A" stroke="#1C1917" stroke-width="3.5"/>
          <text x="32" y="42" text-anchor="middle" font-size="30">🏆</text>
        </g>
      </svg>
    `
  };

  function render(gameType) {
    if (customMap[gameType]) {
      return `<img src="${customMap[gameType]}" alt="${gameType}" />`;
    }
    return SVGS[gameType] || '';
  }

  return { init, render };
})();
