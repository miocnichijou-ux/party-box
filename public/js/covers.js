window.GameCovers = (() => {
  let customMap = {};

  async function init() {
    try {
      const res = await fetch('/api/covers');
      if (res.ok) customMap = await res.json();
    } catch (_) {}
  }

  const SVGS = {
    quiz_show: `
      <svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-qs" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#EDE9FE"/>
            <stop offset="52%" stop-color="#FEF3C7"/>
            <stop offset="100%" stop-color="#D1FAE5"/>
          </linearGradient>
          <pattern id="dots-qs" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.4" fill="#18181B" opacity="0.06"/>
          </pattern>
        </defs>
        <rect width="640" height="300" fill="url(#bg-qs)"/>
        <rect width="640" height="300" fill="url(#dots-qs)"/>
        <!-- Soft studio glow circles -->
        <circle cx="95" cy="250" r="95" fill="#A5B4FC" opacity="0.24"/>
        <circle cx="560" cy="45" r="85" fill="#FCD34D" opacity="0.32"/>

        <!-- Spotlight beams -->
        <polygon points="180,0 265,0 320,300 120,300" fill="#FFFFFF" opacity="0.22"/>
        <polygon points="395,0 470,0 530,300 330,300" fill="#FFFFFF" opacity="0.18"/>

        <!-- Top Question Stage Card -->
        <g transform="translate(124, 30)">
          <rect x="6" y="7" width="392" height="82" rx="20" fill="#18181B"/>
          <rect width="392" height="82" rx="20" fill="#FFFFFF" stroke="#18181B" stroke-width="4"/>
          <rect x="14" y="12" width="110" height="22" rx="11" fill="#FDE68A" stroke="#18181B" stroke-width="2.2"/>
          <text x="69" y="27" text-anchor="middle" font-size="11" font-weight="900" fill="#18181B">9 TOPICS</text>
          <text x="196" y="61" text-anchor="middle" font-size="29" font-weight="900" fill="#18181B" letter-spacing="1">QUIZ SHOW</text>
          <!-- Mini sparkle -->
          <path d="M356 22 L360 31 L369 35 L360 39 L356 48 L352 39 L343 35 L352 31 Z" fill="#E54D2E"/>
        </g>

        <!-- 4 Tactile Buzzer Cards -->
        <g transform="translate(94, 134)">
          <rect x="4" y="5" width="216" height="56" rx="16" fill="#18181B"/>
          <rect width="216" height="56" rx="16" fill="#BAE6FD" stroke="#18181B" stroke-width="3.5"/>
          <circle cx="30" cy="28" r="15" fill="#FFF" stroke="#18181B" stroke-width="2.5"/>
          <text x="30" y="34" text-anchor="middle" font-size="16" font-weight="900" fill="#18181B">A</text>
          <rect x="56" y="22" width="118" height="12" rx="6" fill="#18181B" opacity="0.85"/>
        </g>
        <g transform="translate(330, 134)">
          <rect x="4" y="5" width="216" height="56" rx="16" fill="#18181B"/>
          <rect width="216" height="56" rx="16" fill="#6EE7B7" stroke="#18181B" stroke-width="3.5"/>
          <circle cx="30" cy="28" r="15" fill="#FFF" stroke="#18181B" stroke-width="2.5"/>
          <text x="30" y="34" text-anchor="middle" font-size="16" font-weight="900" fill="#18181B">B</text>
          <rect x="56" y="22" width="104" height="12" rx="6" fill="#18181B" opacity="0.85"/>
          <circle cx="186" cy="28" r="13" fill="#15803D" stroke="#18181B" stroke-width="2.4"/>
          <path d="M180 28 L184.5 32.5 L192.5 23.5" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
        <g transform="translate(94, 208)">
          <rect x="4" y="5" width="216" height="56" rx="16" fill="#18181B"/>
          <rect width="216" height="56" rx="16" fill="#FDE68A" stroke="#18181B" stroke-width="3.5"/>
          <circle cx="30" cy="28" r="15" fill="#FFF" stroke="#18181B" stroke-width="2.5"/>
          <text x="30" y="34" text-anchor="middle" font-size="16" font-weight="900" fill="#18181B">C</text>
          <rect x="56" y="22" width="102" height="12" rx="6" fill="#18181B" opacity="0.85"/>
        </g>
        <g transform="translate(330, 208)">
          <rect x="4" y="5" width="216" height="56" rx="16" fill="#18181B"/>
          <rect width="216" height="56" rx="16" fill="#FBCFE8" stroke="#18181B" stroke-width="3.5"/>
          <circle cx="30" cy="28" r="15" fill="#FFF" stroke="#18181B" stroke-width="2.5"/>
          <text x="30" y="34" text-anchor="middle" font-size="16" font-weight="900" fill="#18181B">D</text>
          <rect x="56" y="22" width="128" height="12" rx="6" fill="#18181B" opacity="0.85"/>
        </g>

        <!-- Tilted x2 Boost Card -->
        <g transform="translate(528, 28) rotate(11)">
          <rect x="4" y="5" width="76" height="90" rx="16" fill="#18181B"/>
          <rect width="76" height="90" rx="16" fill="#E54D2E" stroke="#18181B" stroke-width="3.5"/>
          <rect x="7" y="7" width="62" height="76" rx="11" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="2"/>
          <text x="38" y="45" text-anchor="middle" font-size="30" font-weight="900" fill="#FEF08A">×2</text>
          <text x="38" y="70" text-anchor="middle" font-size="11" font-weight="900" fill="#FFFFFF" letter-spacing="1">BOOST</text>
        </g>

        <!-- Left Gold Trophy Medallion -->
        <g transform="translate(30, 40) rotate(-10)">
          <circle cx="35" cy="37" r="30" fill="#18181B"/>
          <circle cx="32" cy="33" r="30" fill="#FCD34D" stroke="#18181B" stroke-width="3.5"/>
          <path d="M22 22 H42 V31 C42 37 37.5 41 32 41 C26.5 41 22 37 22 31 Z" fill="#FFFFFF" stroke="#18181B" stroke-width="2.6"/>
          <line x1="32" y1="41" x2="32" y2="48" stroke="#18181B" stroke-width="3"/>
          <line x1="24" y1="48" x2="40" y2="48" stroke="#18181B" stroke-width="3.2" stroke-linecap="round"/>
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
          <pattern id="dots-wl" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.4" fill="#18181B" opacity="0.06"/>
          </pattern>
        </defs>
        <rect width="640" height="300" fill="url(#bg-wl)"/>
        <rect width="640" height="300" fill="url(#dots-wl)"/>

        <!-- Concentric radio signal rings -->
        <g transform="translate(320, 234)" opacity="0.22">
          <path d="M -228 0 A 228 228 0 0 1 228 0" fill="none" stroke="#6366F1" stroke-width="3" stroke-dasharray="10 8"/>
          <path d="M -262 0 A 262 262 0 0 1 262 0" fill="none" stroke="#E54D2E" stroke-width="2.5" stroke-dasharray="6 10"/>
        </g>

        <!-- Semicircular Tabletop Dial -->
        <g transform="translate(320, 234)">
          <path d="M -188 9 A 188 188 0 0 1 188 9 Z" fill="#18181B"/>
          <path d="M -188 0 A 188 188 0 0 1 188 0 Z" fill="#FFFFFF" stroke="#18181B" stroke-width="4.5"/>
          <!-- Scored target wedges -->
          <path d="M 0 0 L -26 -186 A 188 188 0 0 1 126 -139 Z" fill="#FDE68A" stroke="#18181B" stroke-width="2.5"/>
          <path d="M 0 0 L 14 -187 A 188 188 0 0 1 95 -162 Z" fill="#FDBA74" stroke="#18181B" stroke-width="2.5"/>
          <path d="M 0 0 L 42 -183 A 188 188 0 0 1 68 -175 Z" fill="#E54D2E" stroke="#18181B" stroke-width="2.5"/>
          <!-- Score labels -->
          <text x="53" y="-148" text-anchor="middle" font-size="18" font-weight="900" fill="#FFF">4</text>
          <text x="27" y="-151" text-anchor="middle" font-size="15" font-weight="900" fill="#18181B">3</text>
          <text x="81" y="-140" text-anchor="middle" font-size="15" font-weight="900" fill="#18181B">3</text>
          <text x="-3" y="-152" text-anchor="middle" font-size="14" font-weight="900" fill="#18181B">2</text>
          <text x="104" y="-124" text-anchor="middle" font-size="14" font-weight="900" fill="#18181B">2</text>
          <!-- Outer rim re-stroke -->
          <path d="M -188 0 A 188 188 0 0 1 188 0 Z" fill="none" stroke="#18181B" stroke-width="4.5"/>
          <!-- Crisp Needle -->
          <line x1="0" y1="0" x2="49" y2="-164" stroke="#18181B" stroke-width="12" stroke-linecap="round"/>
          <line x1="0" y1="0" x2="49" y2="-164" stroke="#E54D2E" stroke-width="5.5" stroke-linecap="round"/>
          <circle cx="49" cy="-164" r="11" fill="#FDE68A" stroke="#18181B" stroke-width="3.2"/>
          <!-- Center Hub -->
          <circle cx="0" cy="0" r="24" fill="#E54D2E" stroke="#18181B" stroke-width="4.5"/>
          <circle cx="0" cy="0" r="9" fill="#FFFFFF" stroke="#18181B" stroke-width="3"/>
        </g>

        <!-- Endpoint cards -->
        <g transform="translate(32, 206)">
          <rect x="4" y="5" width="138" height="46" rx="15" fill="#18181B"/>
          <rect width="138" height="46" rx="15" fill="#BAE6FD" stroke="#18181B" stroke-width="3.2"/>
          <text x="69" y="29" text-anchor="middle" font-size="15" font-weight="900" fill="#18181B">← NICHE</text>
        </g>
        <g transform="translate(470, 206)">
          <rect x="4" y="5" width="138" height="46" rx="15" fill="#18181B"/>
          <rect width="138" height="46" rx="15" fill="#FCA5A5" stroke="#18181B" stroke-width="3.2"/>
          <text x="69" y="29" text-anchor="middle" font-size="15" font-weight="900" fill="#18181B">VIRAL →</text>
        </g>
        <!-- Decorative sparkles -->
        <path d="M96 58 L101 70 L113 75 L101 80 L96 92 L91 80 L79 75 L91 70 Z" fill="#6EE7B7" stroke="#18181B" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="552" cy="70" r="15" fill="#FDE68A" stroke="#18181B" stroke-width="3"/>
      </svg>
    `,

    number_master: `
      <svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-nm" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ECFDF5"/>
            <stop offset="52%" stop-color="#FEF9C3"/>
            <stop offset="100%" stop-color="#FFEDD5"/>
          </linearGradient>
          <pattern id="dots-nm" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.4" fill="#18181B" opacity="0.06"/>
          </pattern>
        </defs>
        <rect width="640" height="300" fill="url(#bg-nm)"/>
        <rect width="640" height="300" fill="url(#dots-nm)"/>
        <circle cx="540" cy="235" r="90" fill="#FDBA74" opacity="0.25"/>
        <circle cx="95" cy="65" r="78" fill="#6EE7B7" opacity="0.25"/>

        <!-- Number Line Base -->
        <line x1="58" y1="232" x2="582" y2="232" stroke="#18181B" stroke-width="5.5" stroke-linecap="round"/>
        <line x1="120" y1="220" x2="120" y2="244" stroke="#18181B" stroke-width="4" stroke-linecap="round"/>
        <line x1="250" y1="220" x2="250" y2="244" stroke="#18181B" stroke-width="4" stroke-linecap="round"/>
        <line x1="380" y1="220" x2="380" y2="244" stroke="#18181B" stroke-width="4" stroke-linecap="round"/>
        <line x1="510" y1="220" x2="510" y2="244" stroke="#18181B" stroke-width="4" stroke-linecap="round"/>

        <!-- Floating Guess Cards -->
        <g transform="translate(82, 108) rotate(-6)">
          <rect x="5" y="6" width="116" height="74" rx="16" fill="#18181B"/>
          <rect width="116" height="74" rx="16" fill="#BAE6FD" stroke="#18181B" stroke-width="3.5"/>
          <text x="58" y="48" text-anchor="middle" font-size="30" font-weight="900" fill="#18181B">850</text>
        </g>

        <g transform="translate(238, 60)">
          <rect x="6" y="7" width="164" height="98" rx="20" fill="#18181B"/>
          <rect width="164" height="98" rx="20" fill="#FFFFFF" stroke="#18181B" stroke-width="4"/>
          <text x="82" y="64" text-anchor="middle" font-size="44" font-weight="900" fill="#E54D2E">1,665</text>
          <rect x="34" y="-17" width="96" height="30" rx="15" fill="#6EE7B7" stroke="#18181B" stroke-width="3"/>
          <text x="82" y="3" text-anchor="middle" font-size="13" font-weight="900" fill="#18181B">BULLSEYE</text>
        </g>

        <g transform="translate(446, 104) rotate(7)">
          <rect x="5" y="6" width="116" height="74" rx="16" fill="#18181B"/>
          <rect width="116" height="74" rx="16" fill="#FBCFE8" stroke="#18181B" stroke-width="3.5"/>
          <text x="58" y="48" text-anchor="middle" font-size="30" font-weight="900" fill="#18181B">2,400</text>
        </g>

        <!-- Target Pin -->
        <g transform="translate(320, 178)">
          <path d="M0 52 C-18 28, -22 14, -22 4 A22 22 0 1 1 22 4 C22 14, 18 28, 0 52 Z" fill="#E54D2E" stroke="#18181B" stroke-width="3.5"/>
          <circle cx="0" cy="4" r="9" fill="#FFF" stroke="#18181B" stroke-width="2.5"/>
        </g>

        <!-- Poker Betting Chip -->
        <g transform="translate(148, 36) rotate(-8)">
          <circle cx="29" cy="30" r="25" fill="#18181B"/>
          <circle cx="26" cy="26" r="25" fill="#FCD34D" stroke="#18181B" stroke-width="3.5"/>
          <circle cx="26" cy="26" r="17" fill="none" stroke="#18181B" stroke-width="2.4" stroke-dasharray="6 4"/>
          <text x="26" y="32" text-anchor="middle" font-size="16" font-weight="900" fill="#18181B">+2</text>
        </g>
        <g transform="translate(492, 32)">
          <circle cx="26" cy="28" r="22" fill="#18181B"/>
          <circle cx="24" cy="24" r="22" fill="#6EE7B7" stroke="#18181B" stroke-width="3.5"/>
          <text x="24" y="31" text-anchor="middle" font-size="20" font-weight="900" fill="#18181B">★</text>
        </g>
      </svg>
    `,

    undercover: `
      <svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-uc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E0E7FF"/>
            <stop offset="55%" stop-color="#FEF3C7"/>
            <stop offset="100%" stop-color="#FCE7F3"/>
          </linearGradient>
          <pattern id="dots-uc" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.4" fill="#18181B" opacity="0.06"/>
          </pattern>
        </defs>
        <rect width="640" height="300" fill="url(#bg-uc)"/>
        <rect width="640" height="300" fill="url(#dots-uc)"/>

        <circle cx="72" cy="56" r="12" fill="#FCD34D" stroke="#18181B" stroke-width="2.6"/>
        <circle cx="570" cy="64" r="14" fill="#6EE7B7" stroke="#18181B" stroke-width="2.6"/>
        <circle cx="104" cy="240" r="8" fill="#FCA5A5" stroke="#18181B" stroke-width="2.5"/>

        <!-- Left Civilian Card -->
        <g transform="translate(110, 56) rotate(-9)">
          <rect x="5" y="6" width="130" height="174" rx="20" fill="#18181B"/>
          <rect width="130" height="174" rx="20" fill="#FFFFFF" stroke="#18181B" stroke-width="3.8"/>
          <rect x="14" y="16" width="102" height="94" rx="14" fill="#BAE6FD" stroke="#18181B" stroke-width="2.6"/>
          <circle cx="65" cy="62" r="24" fill="#FFF" stroke="#18181B" stroke-width="2.6"/>
          <circle cx="57" cy="59" r="3" fill="#18181B"/>
          <circle cx="73" cy="59" r="3" fill="#18181B"/>
          <path d="M56 70 Q65 78 74 70" fill="none" stroke="#18181B" stroke-width="2.6" stroke-linecap="round"/>
          <rect x="24" y="126" width="82" height="12" rx="6" fill="#18181B"/>
          <rect x="36" y="146" width="58" height="8" rx="4" fill="#CBD5E1"/>
        </g>

        <!-- Right Mr. White Mystery Card -->
        <g transform="translate(404, 62) rotate(9)">
          <rect x="5" y="6" width="130" height="174" rx="20" fill="#18181B"/>
          <rect width="130" height="174" rx="20" fill="#FFFFFF" stroke="#18181B" stroke-width="3.8"/>
          <rect x="14" y="16" width="102" height="94" rx="14" fill="#6EE7B7" stroke="#18181B" stroke-width="2.6"/>
          <text x="65" y="83" text-anchor="middle" font-size="54" font-weight="900" fill="#18181B">?</text>
          <rect x="24" y="126" width="82" height="12" rx="6" fill="#18181B"/>
          <rect x="36" y="146" width="58" height="8" rx="4" fill="#CBD5E1"/>
        </g>

        <!-- Center Spy Card -->
        <g transform="translate(243, 34)">
          <rect x="7" y="9" width="154" height="210" rx="24" fill="#18181B"/>
          <rect width="154" height="210" rx="24" fill="#FDE68A" stroke="#18181B" stroke-width="4.2"/>
          <rect x="10" y="10" width="134" height="190" rx="16" fill="none" stroke="#FFF" stroke-opacity="0.45" stroke-width="2"/>
          <!-- Detective Hat -->
          <ellipse cx="77" cy="70" rx="54" ry="12" fill="#4338CA" stroke="#18181B" stroke-width="3.5"/>
          <path d="M41 68 C45 28, 109 28, 113 68 Z" fill="#6366F1" stroke="#18181B" stroke-width="3.5"/>
          <rect x="43" y="57" width="68" height="9" fill="#E54D2E" stroke="#18181B" stroke-width="2.5"/>
          <!-- Sunglasses -->
          <rect x="33" y="88" width="40" height="25" rx="9" fill="#18181B"/>
          <rect x="81" y="88" width="40" height="25" rx="9" fill="#18181B"/>
          <line x1="73" y1="98" x2="81" y2="98" stroke="#18181B" stroke-width="4"/>
          <line x1="41" y1="95" x2="51" y2="95" stroke="#FFF" stroke-width="3" stroke-linecap="round"/>
          <line x1="89" y1="95" x2="99" y2="95" stroke="#FFF" stroke-width="3" stroke-linecap="round"/>
          <!-- Mustache -->
          <path d="M50 135 Q63 123 77 131 Q91 123 104 135 Q91 146 77 138 Q63 146 50 135 Z" fill="#18181B"/>
          <!-- Pill -->
          <rect x="26" y="160" width="102" height="30" rx="15" fill="#FFFFFF" stroke="#18181B" stroke-width="3"/>
          <text x="77" y="180" text-anchor="middle" font-size="14" font-weight="900" fill="#18181B">SHHH...</text>
        </g>

        <!-- Magnifying Glass -->
        <g transform="translate(494, 186) rotate(-25)">
          <circle cx="24" cy="24" r="22" fill="#FFFFFF" fill-opacity="0.8" stroke="#18181B" stroke-width="4"/>
          <line x1="40" y1="40" x2="62" y2="62" stroke="#E54D2E" stroke-width="10" stroke-linecap="round"/>
          <line x1="40" y1="40" x2="62" y2="62" stroke="#18181B" stroke-width="3" stroke-linecap="round"/>
        </g>
      </svg>
    `,

    word_bomb: `
      <svg viewBox="0 0 640 300" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-wb" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFE4E6"/>
            <stop offset="50%" stop-color="#FEF3C7"/>
            <stop offset="100%" stop-color="#E0F2FE"/>
          </linearGradient>
          <pattern id="dots-wb" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.4" fill="#18181B" opacity="0.06"/>
          </pattern>
        </defs>
        <rect width="640" height="300" fill="url(#bg-wb)"/>
        <rect width="640" height="300" fill="url(#dots-wb)"/>

        <!-- Left Pinyin/Kana Tile -->
        <g transform="translate(76, 78) rotate(-10)">
          <rect x="5" y="6" width="122" height="86" rx="20" fill="#18181B"/>
          <rect width="122" height="86" rx="20" fill="#FFFFFF" stroke="#18181B" stroke-width="3.8"/>
          <text x="61" y="55" text-anchor="middle" font-size="36" font-weight="900" fill="#18181B">あ · S J</text>
        </g>

        <!-- Right PASS Tile -->
        <g transform="translate(446, 94) rotate(8)">
          <rect x="5" y="6" width="126" height="86" rx="20" fill="#18181B"/>
          <rect width="126" height="86" rx="20" fill="#6EE7B7" stroke="#18181B" stroke-width="3.8"/>
          <text x="63" y="53" text-anchor="middle" font-size="28" font-weight="900" fill="#18181B">PASS!</text>
        </g>

        <!-- Cartoon Bomb Center -->
        <g transform="translate(240, 56)">
          <path d="M98 34 C118 8, 148 10, 154 30" fill="none" stroke="#18181B" stroke-width="6.5" stroke-linecap="round"/>
          <polygon points="156,9 162,24 178,22 166,33 172,49 157,39 144,49 149,33 137,23 152,24" fill="#FDE047" stroke="#18181B" stroke-width="3"/>
          <rect x="64" y="24" width="38" height="22" rx="7" fill="#64748B" stroke="#18181B" stroke-width="4"/>
          <circle cx="88" cy="124" r="76" fill="#18181B" opacity="0.25"/>
          <circle cx="83" cy="118" r="76" fill="#27272A" stroke="#18181B" stroke-width="5"/>
          <path d="M36 96 A52 52 0 0 1 68 62" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity="0.32"/>
          <rect x="36" y="96" width="94" height="46" rx="13" fill="#E54D2E" stroke="#18181B" stroke-width="3.5"/>
          <text x="83" y="128" text-anchor="middle" font-size="28" font-weight="900" fill="#FFFFFF" font-family="monospace">00:05</text>
        </g>

        <!-- Warning Pill -->
        <g transform="translate(216, 240)">
          <rect x="3" y="4" width="208" height="36" rx="18" fill="#18181B"/>
          <rect width="208" height="36" rx="18" fill="#FCD34D" stroke="#18181B" stroke-width="3.2"/>
          <text x="104" y="23" text-anchor="middle" font-size="14" font-weight="900" fill="#18181B">WATCH THE TRAP!</text>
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
