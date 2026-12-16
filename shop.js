// shop.js - Toko Stickman, Cosmetics & Ensiklopedia Informasi Stickman
const ShopManager = (() => {
  const COSMETICS_CATALOG = [
    { id: "aura_awakened", name: "Awakened Emerald Aura", price: 600, icon: "images/cosmetics/aura_awakened.png", desc: "Aura energi hijau berdenyut di sekitar tubuh stickman." },
    { id: "crown_flame", name: "Chosen One Flame Crown", price: 750, icon: "images/cosmetics/crown_flame.png", desc: "Mahkota api legendaris di atas kepala stickman." },
    { id: "virabands", name: "Dark Lord ViraBands", price: 850, icon: "images/cosmetics/virabands.png", desc: "Gelang teknologi virus merah di pergelangan tangan." },
    { id: "halo_command", name: "Command Block Halo", price: 950, icon: "images/cosmetics/halo_command.png", desc: "Cincin kubus Command Block melayang di atas kepala." },
    { id: "sword_diamond", name: "Enchanted Diamond Sword", price: 700, icon: "images/cosmetics/sword_diamond.png", desc: "Pedang berlian bercahaya di genggaman tangan." },
    { id: "wings_elytra", name: "Purple's Elytra Wings", price: 800, icon: "images/cosmetics/wings_elytra.png", desc: "Sayap Elytra ungu di punggung saat bertarung." },
    { id: "headphones_green", name: "Green's Note Aura", price: 500, icon: "images/cosmetics/headphones_green.png", desc: "Gelombang ritme musik hijau." },
    { id: "visor_redstone", name: "Yellow's Redstone Visor", price: 550, icon: "images/cosmetics/visor_redstone.png", desc: "Kacamata taktis Redstone menyala merah." },
    { id: "cape_alchemist", name: "Blue's Alchemist Emblem", price: 500, icon: "images/cosmetics/cape_alchemist.png", desc: "Simbol alkimia biru murni." },
    { id: "mist_shadow", name: "Shadow Fight Dark Mist", price: 900, icon: "images/cosmetics/mist_shadow.png", desc: "Kabut bayangan gelap ala Shadow Fight." }
  ];

  function buyCharacter(charId) {
    const user = DataManager.getCurrentUser();
    const char = CHARACTER_ROSTER[charId];
    if (!user || !char) return { ok: false, message: "Data tidak valid." };
    if (user.unlockedCharacters.includes(charId)) {
      return { ok: false, message: "Karakter ini sudah kamu miliki!" };
    }
    if (user.money < char.price) {
      return { ok: false, message: "Koin tidak cukup! Butuh " + char.price + " koin." };
    }
    DataManager.updateCurrentUser(u => {
      u.money -= char.price;
      u.unlockedCharacters.push(charId);
      u.equippedCharacter = charId;
    });
    return { ok: true, message: "Berhasil membeli " + char.name + "!" };
  }

  function buyOrEquipCosmetic(cosmeticId) {
    const user = DataManager.getCurrentUser();
    const item = COSMETICS_CATALOG.find(c => c.id === cosmeticId);
    if (!user || !item) return { ok: false, message: "Cosmetic tidak ditemukan." };

    if (user.ownedCosmetics.includes(cosmeticId)) {
      DataManager.updateCurrentUser(u => {
        u.equippedCosmetic = u.equippedCosmetic === cosmeticId ? null : cosmeticId;
      });
      return { ok: true, message: "Status cosmetic diperbarui!" };
    }

    if (user.money < item.price) {
      return { ok: false, message: "Koin tidak cukup! Butuh " + item.price + " koin." };
    }

    DataManager.updateCurrentUser(u => {
      u.money -= item.price;
      u.ownedCosmetics.push(cosmeticId);
      u.equippedCosmetic = cosmeticId;
    });
    return { ok: true, message: "Berhasil membeli & memakai " + item.name + "!" };
  }

  function renderShopAndInfo(onRefresh) {
    const user = DataManager.getCurrentUser();
    if (!user) return;

    // 1. Render Toko Karakter Stickman
    const charGrid = document.getElementById("shop-characters-grid");
    if (charGrid) {
      charGrid.innerHTML = Object.values(CHARACTER_ROSTER).map(ch => {
        const owned = user.unlockedCharacters.includes(ch.id);
        const equipped = user.equippedCharacter === ch.id;
        return `
          <div class="shop-card ${owned ? "owned" : ""}">
            <img src="${ch.portrait}" alt="${ch.name}" class="card-portrait">
            <h4 style="color:${ch.color === '#1e222b' ? '#cbd5e1' : ch.color}">${ch.name}</h4>
            <p class="card-sub">${ch.title}</p>
            <div class="skill-tags">${ch.allSkillsList.slice(0, 4).map(s => `<span>${s}</span>`).join("")}</div>
            ${owned
              ? `<button class="btn-secondary small" data-equip-char="${ch.id}">${equipped ? "DIPAKAI ✓" : "PAKAI"}</button>`
              : `<button class="btn-primary small" data-buy-char="${ch.id}">BELI (${ch.price} 🪙)</button>`
            }
          </div>
        `;
      }).join("");

      charGrid.querySelectorAll("[data-buy-char]").forEach(btn => {
        btn.onclick = () => {
          const res = buyCharacter(btn.getAttribute("data-buy-char"));
          alert(res.message);
          if (onRefresh) onRefresh();
        };
      });

      charGrid.querySelectorAll("[data-equip-char]").forEach(btn => {
        btn.onclick = () => {
          const cid = btn.getAttribute("data-equip-char");
          DataManager.updateCurrentUser(u => { u.equippedCharacter = cid; });
          if (onRefresh) onRefresh();
        };
      });
    }

    // 2. Render Toko Cosmetics
    const cosGrid = document.getElementById("shop-cosmetics-grid");
    if (cosGrid) {
      cosGrid.innerHTML = COSMETICS_CATALOG.map(item => {
        const owned = user.ownedCosmetics.includes(item.id);
        const equipped = user.equippedCosmetic === item.id;
        return `
          <div class="shop-card ${owned ? "owned" : ""}">
            <img src="${item.icon}" alt="${item.name}" class="card-portrait small">
            <h4>${item.name}</h4>
            <p class="card-sub">${item.desc}</p>
            <button class="${owned ? "btn-secondary" : "btn-primary"} small" data-cosmetic="${item.id}">
              ${owned ? (equipped ? "LEPAS (TERPASANG)" : "PASANG") : `BELI (${item.price} 🪙)`}
            </button>
          </div>
        `;
      }).join("");

      cosGrid.querySelectorAll("[data-cosmetic]").forEach(btn => {
        btn.onclick = () => {
          const res = buyOrEquipCosmetic(btn.getAttribute("data-cosmetic"));
          alert(res.message);
          if (onRefresh) onRefresh();
        };
      });
    }

    // 3. Render Informasi / Ensiklopedia Stickman
    const infoGrid = document.getElementById("info-stickman-grid");
    if (infoGrid) {
      infoGrid.innerHTML = Object.values(CHARACTER_ROSTER).map(ch => {
        const st = DamageManager.getStats(ch.id);
        return `
          <div class="info-card">
            <div class="info-header">
              <img src="${ch.portrait}" alt="${ch.name}">
              <div>
                <h3>${ch.name}</h3>
                <p class="muted">${ch.title} • Archetype: <b>${ch.archetype.toUpperCase()}</b></p>
                <div class="stat-pills">
                  <span>❤️ HP: ${st.hp}</span>
                  <span>⚡ Energy: ${st.maxEnergy}</span>
                  <span>🛡️ Def: ${Math.round(st.defense * 100)}%</span>
                  <span>💨 Speed: ${st.speed}</span>
                </div>
              </div>
            </div>
            <p class="info-desc">${ch.description}</p>
            <div class="info-skills">
              <b>Daftar Lengkap Kekuatan & Skill:</b>
              <ul>
                ${ch.skills.map(sk => `<li><b>${sk.name}</b> (DMG: ${st.skills[sk.key].damage} | EN: ${st.skills[sk.key].energy}) — ${sk.desc}</li>`).join("")}
              </ul>
              <p class="passive-line"><b>Pasif:</b> ${ch.passiveTraits.join(" • ")}</p>
            </div>
          </div>
        `;
      }).join("");
    }
  }

  return {
    COSMETICS_CATALOG,
    buyCharacter,
    buyOrEquipCosmetic,
    renderShopAndInfo
  };
})();
