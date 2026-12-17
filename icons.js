// icons.js - Crisp Zero-Latency Inline SVG Icons for All 11 Fighters & Skill Types
const StickmanIcons = (() => {
  const uriCache = {};

  function svgToDataUri(svg) {
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  function getCharacterSvg(ch) {
    if (!ch) return "";
    const color = ch.color || "#ff7b00";
    const strokeCol = color === "#18181b" ? "#e2e8f0" : color;
    const fillCol = ch.hollowHead ? "#0f172a" : color;
    const accent = ch.secondaryColor || "#ffffff";
    const eyeCol = ch.whiteEyes ? "#ffffff" : (ch.eyeGlow || null);
    const crown = ch.hasCrown
      ? `<polygon points="18,13 21,5 26,11 32,4 38,11 43,5 46,13" fill="#facc15" stroke="#fef08a" stroke-width="1"/>`
      : "";
    const eyes = eyeCol
      ? `<rect x="24" y="21" width="5" height="3.2" rx="1" fill="${eyeCol}"/><rect x="35" y="21" width="5" height="3.2" rx="1" fill="${eyeCol}"/>`
      : "";
    const headStroke = ch.hollowHead
      ? `stroke="${strokeCol}" stroke-width="5.5" fill="${fillCol}"`
      : `fill="${fillCol}" stroke="${strokeCol === '#e2e8f0' ? '#e2e8f0' : 'rgba(255,255,255,0.28)'}" stroke-width="1.5"`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <defs>
        <radialGradient id="g_${ch.id}" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="#0b101d" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#g_${ch.id})"/>
      ${crown}
      <line x1="32" y1="35" x2="32" y2="54" stroke="${strokeCol}" stroke-width="5.5" stroke-linecap="round"/>
      <line x1="16" y1="44" x2="48" y2="41" stroke="${strokeCol}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="32" cy="23" r="11" ${headStroke}/>
      ${eyes}
    </svg>`;
  }

  function getCharacterDataUri(ch) {
    const key = "ch_" + (ch ? ch.id : "tsc");
    if (!uriCache[key]) {
      uriCache[key] = svgToDataUri(getCharacterSvg(ch));
    }
    return uriCache[key];
  }

  function getSkillSvg(type, color = "#ff9e2c") {
    const c = color;
    switch (type) {
      case "projectile":
        return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="15" cy="9" r="5" fill="${c}" fill-opacity="0.28"/>
          <path d="M3 21l7-7M5 15l4 4M2 18l3 3"/>
        </svg>`;
      case "beam":
        return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M2 12h15" stroke-width="4" stroke-opacity="0.35"/>
          <path d="M2 12h15"/>
          <path d="M17 6l5 6-5 6M19 4l1 3M19 20l1-3"/>
        </svg>`;
      case "rush":
        return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M13 5l7 7-7 7"/>
          <path d="M5 7l5 5-5 5" stroke-opacity="0.7"/>
          <path d="M2 12h17"/>
        </svg>`;
      case "air_dash":
        return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 17L19 5"/>
          <path d="M13 5h6v6"/>
          <path d="M3 12l5-4M7 20l5-4" stroke-opacity="0.6"/>
        </svg>`;
      case "nova":
        return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="4" fill="${c}" fill-opacity="0.35"/>
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.2 2.2M16.9 16.9l2.2 2.2M19.1 4.9l-2.2 2.2M7.1 16.9l-2.2 2.2"/>
        </svg>`;
      case "teleport":
        return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="7" cy="12" r="3" stroke-dasharray="2 2"/>
          <circle cx="17" cy="12" r="4" fill="${c}" fill-opacity="0.3"/>
          <path d="M10 12h3M12 9l3 3-3 3"/>
        </svg>`;
      case "heal":
        return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="9" fill="${c}" fill-opacity="0.18"/>
          <path d="M12 8v8M8 12h8"/>
        </svg>`;
      case "dash_melee":
      default:
        return `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14.5 3.5l6 6L9 21H3v-6L14.5 3.5z" fill="${c}" fill-opacity="0.22"/>
          <path d="M12 6l6 6"/>
        </svg>`;
    }
  }

  function getSkillDataUri(type, color) {
    const key = `sk_${type}_${color}`;
    if (!uriCache[key]) {
      const inner = getSkillSvg(type, color).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
      uriCache[key] = svgToDataUri(inner);
    }
    return uriCache[key];
  }

  function getActionSvg(kind) {
    switch (kind) {
      case "punch":
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12V8a2 2 0 0 1 4 0v2"/><path d="M10 10V7a2 2 0 0 1 4 0v3"/><path d="M14 10V8a2 2 0 0 1 4 0v5a6 6 0 0 1-6 6H9a5 5 0 0 1-5-5v-2a2 2 0 0 1 2-2z"/></svg>`;
      case "kick":
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 18l5-4 4 2 6-8"/><path d="M10 14L7 7"/><path d="M16 5l4 3-1 4"/></svg>`;
      case "block":
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;
      case "jump":
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>`;
      case "awaken":
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c1 4 5 6 5 11a5 5 0 1 1-10 0c0-3 2-5 2-7 1 2 2 2 3-4z"/></svg>`;
      default:
        return "";
    }
  }

  return {
    getCharacterSvg,
    getCharacterDataUri,
    getSkillSvg,
    getSkillDataUri,
    getActionSvg
  };
})();
