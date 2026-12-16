// backgrounds.js - Konfigurasi Latar Belakang Arena Pertarungan
const BackgroundManager = (() => {
  const STORAGE_KEY = "ab_stickman_bg_cfg_v1";

  const STAGES = [
    {
      id: "desktop",
      name: "Animator's Desktop PC",
      subtitle: "Adobe Animate Stage & Windows Taskbar",
      image: "images/backgrounds/bg_desktop.png",
      floorColor: "#1e293b",
      accentColor: "#38bdf8",
      ambientDarkness: 0.12
    },
    {
      id: "nether",
      name: "Nether Command Throne",
      subtitle: "King Orange's Obsidian & Lava Arena",
      image: "images/backgrounds/bg_nether.png",
      floorColor: "#451a03",
      accentColor: "#fb923c",
      ambientDarkness: 0.18
    },
    {
      id: "viralair",
      name: "The Dark Lord's Vira-Lair",
      subtitle: "Crimson Cyber Grid & Vira-Core",
      image: "images/backgrounds/bg_viralair.png",
      floorColor: "#1f0810",
      accentColor: "#f43f5e",
      ambientDarkness: 0.22
    },
    {
      id: "minecraft",
      name: "Minecraft Overworld Plains",
      subtitle: "Animation vs. Minecraft Grass & Sky",
      image: "images/backgrounds/bg_minecraft.png",
      floorColor: "#4d7c0f",
      accentColor: "#84cc16",
      ambientDarkness: 0.08
    },
    {
      id: "thebox",
      name: "Victim's Animation Box",
      subtitle: "High-Contrast Shadow Fight Studio",
      image: "images/backgrounds/bg_thebox.png",
      floorColor: "#64748b",
      accentColor: "#cbd5e1",
      ambientDarkness: 0.10
    }
  ];

  let customBgUrl = localStorage.getItem(STORAGE_KEY) || "";
  let selectedStageId = "desktop";
  const imageCache = {};

  STAGES.forEach(st => {
    const img = new Image();
    img.src = st.image;
    imageCache[st.id] = img;
  });

  function getStages() {
    return STAGES;
  }

  function setSelectedStage(id) {
    if (STAGES.some(s => s.id === id)) {
      selectedStageId = id;
    }
  }

  function getSelectedStage() {
    return STAGES.find(s => s.id === selectedStageId) || STAGES[0];
  }

  function setCustomBackgroundUrl(url) {
    customBgUrl = (url || "").trim();
    localStorage.setItem(STORAGE_KEY, customBgUrl);
    if (customBgUrl) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = customBgUrl;
      imageCache["custom"] = img;
    }
  }

  function getCustomBackgroundUrl() {
    return customBgUrl;
  }

  function drawBackground(ctx, width, height, floorY, time) {
    const stage = getSelectedStage();
    const img = customBgUrl && imageCache["custom"] && imageCache["custom"].complete
      ? imageCache["custom"]
      : imageCache[stage.id];

    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, 0, 0, width, height);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, "#0f172a");
      grad.addColorStop(1, "#1e293b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    // Shadow Fight style dramatic floor shadow & atmospheric vignette
    ctx.fillStyle = `rgba(0, 0, 0, ${stage.ambientDarkness})`;
    ctx.fillRect(0, 0, width, height);

    // Subtle ground highlight line
    ctx.save();
    ctx.strokeStyle = stage.accentColor;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(width, floorY);
    ctx.stroke();

    // Floating ambient particles
    for (let i = 0; i < 14; i++) {
      const px = ((i * 97 + time * 22) % width);
      const py = floorY - 30 - ((i * 53 + Math.sin(time * 1.5 + i) * 35) % (floorY - 80));
      ctx.fillStyle = stage.accentColor;
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  return {
    getStages,
    setSelectedStage,
    getSelectedStage,
    setCustomBackgroundUrl,
    getCustomBackgroundUrl,
    drawBackground
  };
})();
