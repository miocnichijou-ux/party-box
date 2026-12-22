window.Avatars = (() => {
  const LIST = [
    { id: 'fox',     bg: '#FDE68A', emoji: '🦊' },
    { id: 'cat',     bg: '#FCE7F3', emoji: '🐱' },
    { id: 'shiba',   bg: '#FED7AA', emoji: '🐶' },
    { id: 'panda',   bg: '#E2E8F0', emoji: '🐼' },
    { id: 'frog',    bg: '#BBF7D0', emoji: '🐸' },
    { id: 'bunny',   bg: '#E0E7FF', emoji: '🐰' },
    { id: 'penguin', bg: '#BAE6FD', emoji: '🐧' },
    { id: 'bear',    bg: '#FDE68A', emoji: '🐻' },
    { id: 'octopus', bg: '#FECACA', emoji: '🐙' },
    { id: 'unicorn', bg: '#F3E8FF', emoji: '🦄' },
    { id: 'dino',    bg: '#D9F99D', emoji: '🦖' },
    { id: 'lion',    bg: '#FEF08A', emoji: '🦁' }
  ];

  const EMOJI_TO_ID = {};
  LIST.forEach(item => { EMOJI_TO_ID[item.emoji] = item.id; });

  const SVGS = {
    fox: `<svg viewBox="0 0 64 64" class="av-svg">
      <polygon points="14,28 18,9 30,22" fill="#F97316" stroke="#18181B" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="50,28 46,9 34,22" fill="#F97316" stroke="#18181B" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="18,24 20,14 26,22" fill="#FFF7ED"/>
      <polygon points="46,24 44,14 38,22" fill="#FFF7ED"/>
      <ellipse cx="32" cy="36" rx="20" ry="18" fill="#FB923C" stroke="#18181B" stroke-width="2.6"/>
      <path d="M13 38 Q22 33 32 42 Q42 33 51 38 Q48 54 32 54 Q16 54 13 38 Z" fill="#FFF7ED"/>
      <circle cx="24" cy="34" r="3" fill="#18181B"/><circle cx="25" cy="33" r="1" fill="#FFF"/>
      <circle cx="40" cy="34" r="3" fill="#18181B"/><circle cx="41" cy="33" r="1" fill="#FFF"/>
      <ellipse cx="19" cy="40" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.8"/>
      <ellipse cx="45" cy="40" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.8"/>
      <polygon points="29,40 35,40 32,44" fill="#18181B"/>
      <path d="M29 46 Q32 49 35 46" fill="none" stroke="#18181B" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,

    cat: `<svg viewBox="0 0 64 64" class="av-svg">
      <polygon points="15,28 16,11 29,21" fill="#F8FAFC" stroke="#18181B" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="49,28 48,11 35,21" fill="#F8FAFC" stroke="#18181B" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="18,24 19,15 26,21" fill="#F9A8D4"/>
      <polygon points="46,24 45,15 38,21" fill="#F9A8D4"/>
      <ellipse cx="32" cy="37" rx="20" ry="17" fill="#FFFFFF" stroke="#18181B" stroke-width="2.6"/>
      <path d="M28 21 L30 27 M32 20 L32 27 M36 21 L34 27" stroke="#CBD5E1" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="24" cy="35" r="3.1" fill="#18181B"/><circle cx="25" cy="34" r="1.1" fill="#FFF"/>
      <circle cx="40" cy="35" r="3.1" fill="#18181B"/><circle cx="41" cy="34" r="1.1" fill="#FFF"/>
      <ellipse cx="18" cy="40" rx="3.4" ry="2" fill="#F9A8D4" opacity="0.85"/>
      <ellipse cx="46" cy="40" rx="3.4" ry="2" fill="#F9A8D4" opacity="0.85"/>
      <polygon points="30,39 34,39 32,42" fill="#F472B6"/>
      <path d="M27 44 Q30 47 32 43 Q34 47 37 44" fill="none" stroke="#18181B" stroke-width="2.1" stroke-linecap="round"/>
    </svg>`,

    shiba: `<svg viewBox="0 0 64 64" class="av-svg">
      <polygon points="14,28 17,11 29,21" fill="#EAB308" stroke="#18181B" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="50,28 47,11 35,21" fill="#EAB308" stroke="#18181B" stroke-width="2.6" stroke-linejoin="round"/>
      <ellipse cx="32" cy="37" rx="20" ry="17.5" fill="#F59E0B" stroke="#18181B" stroke-width="2.6"/>
      <path d="M14 40 Q23 30 32 39 Q41 30 50 40 Q47 54 32 54 Q17 54 14 40 Z" fill="#FEFCE8"/>
      <ellipse cx="25" cy="29" rx="2.5" ry="1.5" fill="#FEFCE8"/>
      <ellipse cx="39" cy="29" rx="2.5" ry="1.5" fill="#FEFCE8"/>
      <circle cx="24" cy="35" r="2.8" fill="#18181B"/><circle cx="25" cy="34" r="1" fill="#FFF"/>
      <circle cx="40" cy="35" r="2.8" fill="#18181B"/><circle cx="41" cy="34" r="1" fill="#FFF"/>
      <ellipse cx="32" cy="41" rx="3.5" ry="2.5" fill="#18181B"/>
      <path d="M28 46 Q32 50 36 46" fill="none" stroke="#18181B" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,

    panda: `<svg viewBox="0 0 64 64" class="av-svg">
      <circle cx="17" cy="18" r="8" fill="#18181B"/>
      <circle cx="47" cy="18" r="8" fill="#18181B"/>
      <ellipse cx="32" cy="36" rx="20" ry="18" fill="#FFFFFF" stroke="#18181B" stroke-width="2.6"/>
      <ellipse cx="23" cy="35" rx="6.2" ry="7.4" transform="rotate(-14 23 35)" fill="#18181B"/>
      <ellipse cx="41" cy="35" rx="6.2" ry="7.4" transform="rotate(14 41 35)" fill="#18181B"/>
      <circle cx="24" cy="34" r="2.2" fill="#FFF"/><circle cx="24.5" cy="33.5" r="1" fill="#18181B"/>
      <circle cx="40" cy="34" r="2.2" fill="#FFF"/><circle cx="39.5" cy="33.5" r="1" fill="#18181B"/>
      <ellipse cx="17" cy="43" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.8"/>
      <ellipse cx="47" cy="43" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.8"/>
      <ellipse cx="32" cy="41" rx="3.2" ry="2.2" fill="#18181B"/>
      <path d="M28 46 Q32 49 36 46" fill="none" stroke="#18181B" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,

    frog: `<svg viewBox="0 0 64 64" class="av-svg">
      <circle cx="21" cy="21" r="9" fill="#4ADE80" stroke="#18181B" stroke-width="2.6"/>
      <circle cx="43" cy="21" r="9" fill="#4ADE80" stroke="#18181B" stroke-width="2.6"/>
      <ellipse cx="32" cy="39" rx="21" ry="16" fill="#4ADE80" stroke="#18181B" stroke-width="2.6"/>
      <circle cx="21" cy="21" r="5" fill="#FFF" stroke="#18181B" stroke-width="2"/>
      <circle cx="43" cy="21" r="5" fill="#FFF" stroke="#18181B" stroke-width="2"/>
      <circle cx="22" cy="21" r="2.5" fill="#18181B"/>
      <circle cx="42" cy="21" r="2.5" fill="#18181B"/>
      <ellipse cx="18" cy="41" rx="4" ry="2.2" fill="#FDA4AF" opacity="0.85"/>
      <ellipse cx="46" cy="41" rx="4" ry="2.2" fill="#FDA4AF" opacity="0.85"/>
      <path d="M23 41 Q32 48 41 41" fill="none" stroke="#18181B" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`,

    bunny: `<svg viewBox="0 0 64 64" class="av-svg">
      <ellipse cx="23" cy="18" rx="6" ry="14" transform="rotate(-10 23 18)" fill="#FFF" stroke="#18181B" stroke-width="2.5"/>
      <ellipse cx="41" cy="18" rx="6" ry="14" transform="rotate(10 41 18)" fill="#FFF" stroke="#18181B" stroke-width="2.5"/>
      <ellipse cx="23" cy="18" rx="3" ry="9" transform="rotate(-10 23 18)" fill="#F9A8D4"/>
      <ellipse cx="41" cy="18" rx="3" ry="9" transform="rotate(10 41 18)" fill="#F9A8D4"/>
      <ellipse cx="32" cy="41" rx="19" ry="15.5" fill="#FFFFFF" stroke="#18181B" stroke-width="2.6"/>
      <circle cx="24" cy="39" r="3" fill="#18181B"/><circle cx="25" cy="38" r="1" fill="#FFF"/>
      <circle cx="40" cy="39" r="3" fill="#18181B"/><circle cx="41" cy="38" r="1" fill="#FFF"/>
      <ellipse cx="18" cy="44" rx="3.4" ry="2" fill="#F9A8D4" opacity="0.85"/>
      <ellipse cx="46" cy="44" rx="3.4" ry="2" fill="#F9A8D4" opacity="0.85"/>
      <ellipse cx="32" cy="43" rx="2.4" ry="1.8" fill="#F472B6"/>
      <path d="M28 47 Q32 50 36 47" fill="none" stroke="#18181B" stroke-width="2.1" stroke-linecap="round"/>
    </svg>`,

    penguin: `<svg viewBox="0 0 64 64" class="av-svg">
      <ellipse cx="32" cy="36" rx="20" ry="20" fill="#334155" stroke="#18181B" stroke-width="2.6"/>
      <path d="M17 34 Q24 24 32 31 Q40 24 47 34 Q49 54 32 55 Q15 54 17 34 Z" fill="#FFFFFF"/>
      <circle cx="24" cy="34" r="3" fill="#18181B"/><circle cx="25" cy="33" r="1" fill="#FFF"/>
      <circle cx="40" cy="34" r="3" fill="#18181B"/><circle cx="41" cy="33" r="1" fill="#FFF"/>
      <ellipse cx="19" cy="40" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.8"/>
      <ellipse cx="45" cy="40" rx="3.2" ry="1.8" fill="#FDA4AF" opacity="0.8"/>
      <polygon points="27,39 37,39 32,46" fill="#F59E0B" stroke="#18181B" stroke-width="2.2" stroke-linejoin="round"/>
    </svg>`,

    bear: `<svg viewBox="0 0 64 64" class="av-svg">
      <circle cx="17" cy="19" r="8" fill="#B45309" stroke="#18181B" stroke-width="2.5"/>
      <circle cx="47" cy="19" r="8" fill="#B45309" stroke="#18181B" stroke-width="2.5"/>
      <circle cx="17" cy="19" r="4" fill="#FDE68A"/>
      <circle cx="47" cy="19" r="4" fill="#FDE68A"/>
      <ellipse cx="32" cy="37" rx="20" ry="18" fill="#D97706" stroke="#18181B" stroke-width="2.6"/>
      <ellipse cx="32" cy="43" rx="9" ry="7" fill="#FEF3C7"/>
      <circle cx="24" cy="33" r="2.9" fill="#18181B"/><circle cx="25" cy="32" r="1" fill="#FFF"/>
      <circle cx="40" cy="33" r="2.9" fill="#18181B"/><circle cx="41" cy="32" r="1" fill="#FFF"/>
      <ellipse cx="32" cy="40" rx="3.5" ry="2.4" fill="#18181B"/>
      <path d="M29 45 Q32 48 35 45" fill="none" stroke="#18181B" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,

    octopus: `<svg viewBox="0 0 64 64" class="av-svg">
      <path d="M16 44 Q13 55 20 55 Q24 55 24 47 Q28 56 32 55 Q36 56 40 47 Q40 55 44 55 Q51 55 48 44" fill="#FB7185" stroke="#18181B" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="32" cy="31" rx="19" ry="18" fill="#FB7185" stroke="#18181B" stroke-width="2.6"/>
      <circle cx="24" cy="31" r="3.4" fill="#18181B"/><circle cx="25" cy="30" r="1.2" fill="#FFF"/>
      <circle cx="40" cy="31" r="3.4" fill="#18181B"/><circle cx="41" cy="30" r="1.2" fill="#FFF"/>
      <ellipse cx="18" cy="36" rx="3" ry="1.8" fill="#FFE4E6" opacity="0.8"/>
      <ellipse cx="46" cy="36" rx="3" ry="1.8" fill="#FFE4E6" opacity="0.8"/>
      <circle cx="32" cy="38" r="3.2" fill="#9F1239"/>
    </svg>`,

    unicorn: `<svg viewBox="0 0 64 64" class="av-svg">
      <polygon points="32,5 26,23 38,23" fill="#FDE047" stroke="#18181B" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="15,29 17,15 26,24" fill="#FFF" stroke="#18181B" stroke-width="2.4" stroke-linejoin="round"/>
      <polygon points="49,29 47,15 38,24" fill="#FFF" stroke="#18181B" stroke-width="2.4" stroke-linejoin="round"/>
      <ellipse cx="32" cy="39" rx="19" ry="16" fill="#FFFFFF" stroke="#18181B" stroke-width="2.6"/>
      <path d="M21 25 Q27 19 32 25 Q37 19 43 25" fill="#C084FC" stroke="#18181B" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="24" cy="38" r="3" fill="#18181B"/><circle cx="25" cy="37" r="1" fill="#FFF"/>
      <circle cx="40" cy="38" r="3" fill="#18181B"/><circle cx="41" cy="37" r="1" fill="#FFF"/>
      <ellipse cx="18" cy="43" rx="3.4" ry="2" fill="#F9A8D4" opacity="0.85"/>
      <ellipse cx="46" cy="43" rx="3.4" ry="2" fill="#F9A8D4" opacity="0.85"/>
      <path d="M28 45 Q32 49 36 45" fill="none" stroke="#18181B" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,

    dino: `<svg viewBox="0 0 64 64" class="av-svg">
      <polygon points="22,15 27,10 31,18" fill="#F59E0B" stroke="#18181B" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="31,14 37,9 40,18" fill="#F59E0B" stroke="#18181B" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="32" cy="37" rx="20" ry="18" fill="#84CC16" stroke="#18181B" stroke-width="2.6"/>
      <ellipse cx="32" cy="47" rx="13" ry="7" fill="#ECFCCB"/>
      <circle cx="24" cy="33" r="3.2" fill="#18181B"/><circle cx="25" cy="32" r="1.1" fill="#FFF"/>
      <circle cx="40" cy="33" r="3.2" fill="#18181B"/><circle cx="41" cy="32" r="1.1" fill="#FFF"/>
      <path d="M23 41 Q32 47 41 41" fill="none" stroke="#18181B" stroke-width="2.4" stroke-linecap="round"/>
      <polygon points="26,43 29,43 27.5,46" fill="#FFF" stroke="#18181B" stroke-width="1.4"/>
      <polygon points="35,43 38,43 36.5,46" fill="#FFF" stroke="#18181B" stroke-width="1.4"/>
    </svg>`,

    lion: `<svg viewBox="0 0 64 64" class="av-svg">
      <circle cx="32" cy="34" r="24" fill="#EA580C" stroke="#18181B" stroke-width="2.6" stroke-dasharray="9 3"/>
      <circle cx="32" cy="34" r="22" fill="#EA580C" stroke="#18181B" stroke-width="2.4"/>
      <circle cx="19" cy="21" r="6" fill="#FBBF24" stroke="#18181B" stroke-width="2.2"/>
      <circle cx="45" cy="21" r="6" fill="#FBBF24" stroke="#18181B" stroke-width="2.2"/>
      <ellipse cx="32" cy="36" rx="16" ry="15" fill="#FCD34D" stroke="#18181B" stroke-width="2.4"/>
      <circle cx="25" cy="34" r="2.8" fill="#18181B"/><circle cx="26" cy="33" r="1" fill="#FFF"/>
      <circle cx="39" cy="34" r="2.8" fill="#18181B"/><circle cx="40" cy="33" r="1" fill="#FFF"/>
      <polygon points="29,39 35,39 32,43" fill="#9A3412"/>
      <path d="M27 45 Q32 48 37 45" fill="none" stroke="#18181B" stroke-width="2.1" stroke-linecap="round"/>
    </svg>`
  };

  function normalizeId(raw) {
    if (!raw) return 'fox';
    if (SVGS[raw]) return raw;
    if (EMOJI_TO_ID[raw]) return EMOJI_TO_ID[raw];
    return 'fox';
  }

  function render(raw, size = 34) {
    const id = normalizeId(raw);
    return `<span class="av-inner" style="width:${size}px;height:${size}px;">${SVGS[id]}</span>`;
  }

  function renderPlainEmoji(raw) {
    const id = normalizeId(raw);
    const found = LIST.find(x => x.id === id);
    return found ? found.emoji : '🦊';
  }

  function randomItem() {
    return LIST[Math.floor(Math.random() * LIST.length)];
  }

  function getRawSvg(raw) {
    const id = normalizeId(raw);
    const full = SVGS[id] || SVGS.fox;
    return full.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  }

  return { LIST, normalizeId, render, renderPlainEmoji, randomItem, getRawSvg };
})();
