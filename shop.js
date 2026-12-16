// shop.js - Stickman Store, Cosmetics Store & Character Info Encyclopedia
const StickmanShop = (() => {
  const COSMETICS = [
    { id: "none", name: "Classic Stickman", price: 0, desc: "Tampilan murni khas animasi Alan Becker." },
    { id: "gold_aura", name: "Golden Animator Aura", price: 450, desc: "Aura cahaya emas menyelimuti seluruh tubuh stickman." },
    { id: "diamond_crown", name: "Diamond Pixel Crown", price: 650, desc: "Mahkota berlian Minecraft di atas kepala stickman." },
    { id: "vira_eyes", name: "Vira-Red Glowing Eyes", price: 550, desc: "Mata merah menyala penuh energi virus The Dark Lord." },
    { id: "scarf", name: "Outernet Cyber Scarf", price: 400, desc: "Syal biru berkibar dinamis saat berlari dan melompat." },
    { id: "lightning_aura", name: "Herobrine Lightning Aura", price: 800, desc: "Aura petir biru elektrik di sekitar tubuh." }
  ];

  function renderShopUI() {
    const user = GameData.getCurrentUser();
    const unlocked = user ? user.unlockedCharacters : ["tsc", "red", "blue"];
    const ownedCos = user ? user.ownedCosmetics : ["none"];
    const equippedCos = user ? user.equippedCosmetic : "none";

    // 1. Stickman Store Grid
    const charStoreGrid = document.getElementById("shopCharactersGrid");
    if (charStoreGrid) {
      charStoreGrid.innerHTML = CHARACTER_LIST.map((ch) => {
        const stats = DamageSystem.getCharacterStats(ch.id);
        const isOwned = unlocked.includes(ch.id);
        return `
          <div class="glass-card shop-item-card">
            <div class="shop-item-header">
              <span class="char-dot" style="background:${ch.color}; box-shadow:0 0 12px ${ch.color}"></span>
              <div>
                <h4>${ch.name}</h4>
                <small>${ch.title}</small>
              </div>
            </div>
            <p class="shop-desc">${ch.description}</p>
            <div class="stat-pills">
              <span>❤️ HP: ${stats.hp}</span>
              <span>⚡ SPD: ${stats.speed}</span>
            </div>
            <div class="shop-actions">
              <button class="glass-btn secondary sm" onclick="StickmanShop.openCharacterInfo('${ch.id}')">Info Skill</button>
              ${
                isOwned
                  ? `<button class="glass-btn success sm" disabled>✓ Unlocked</button>`
                  : `<button class="glass-btn primary sm" onclick="StickmanShop.handleBuyCharacter('${ch.id}', ${ch.price})">Beli (${ch.price} 💰)</button>`
              }
            </div>
          </div>
        `;
      }).join("");
    }

    // 2. Cosmetics Store Grid
    const cosStoreGrid = document.getElementById("shopCosmeticsGrid");
    if (cosStoreGrid) {
      cosStoreGrid.innerHTML = COSMETICS.map((cos) => {
        const isOwned = ownedCos.includes(cos.id);
        const isEquipped = equippedCos === cos.id;
        return `
          <div class="glass-card shop-item-card">
            <h4>✨ ${cos.name}</h4>
            <p class="shop-desc">${cos.desc}</p>
            <div class="shop-actions">
              ${
                isEquipped
                  ? `<button class="glass-btn success sm" disabled>★ Equipped</button>`
                  : isOwned
                  ? `<button class="glass-btn secondary sm" onclick="StickmanShop.handleCosmetic('${cos.id}', 0)">Pasang</button>`
                  : `<button class="glass-btn primary sm" onclick="StickmanShop.handleCosmetic('${cos.id}', ${cos.price})">Beli (${cos.price} 💰)</button>`
              }
            </div>
          </div>
        `;
      }).join("");
    }
  }

  function handleBuyCharacter(charId, price) {
    const res = GameData.unlockCharacter(charId, price);
    alert(res.message);
    if (res.ok && window.refreshLobbyUI) {
      window.refreshLobbyUI();
    }
  }

  function handleCosmetic(cosmeticId, price) {
    const res = GameData.buyOrEquipCosmetic(cosmeticId, price);
    alert(res.message);
    if (res.ok && window.refreshLobbyUI) {
      window.refreshLobbyUI();
    }
  }

  function openCharacterInfo(charId) {
    const ch = CHARACTERS[charId];
    if (!ch) return;
    const stats = DamageSystem.getCharacterStats(charId);
    const basicStats = DamageSystem.getSkillStats(ch.basicSkill.id);

    const skillsHtml = ch.skills.map((s, idx) => {
      const st = DamageSystem.getSkillStats(s.id);
      return `
        <div class="info-skill-row">
          <img src="${s.icon}" alt="${s.name}" />
          <div>
            <strong>Skill ${idx + 1}: ${s.name}</strong>
            <p>${s.desc}</p>
            <small>DMG: ${st.damage} | Cooldown: ${st.cooldown}s</small>
          </div>
        </div>
      `;
    }).join("");

    const box = document.getElementById("charInfoDetailBox");
    if (box) {
      box.innerHTML = `
        <div class="info-header">
          <span class="char-dot lg" style="background:${ch.color}; box-shadow:0 0 16px ${ch.color}"></span>
          <div>
            <h3>${ch.name}</h3>
            <p>${ch.title} • ❤️ HP ${stats.hp} • 🔥 Awakening: <strong>${ch.awakeningName}</strong></p>
          </div>
        </div>
        <p class="info-bio">${ch.description}</p>
        <div class="info-skill-row">
          <img src="${ch.basicSkill.icon}" alt="${ch.basicSkill.name}" />
          <div>
            <strong>Basic Skill: ${ch.basicSkill.name}</strong>
            <p>Serangan dasar cepat untuk kombo tanpa boros cooldown.</p>
            <small>DMG: ${basicStats.damage} | Cooldown: ${basicStats.cooldown}s</small>
          </div>
        </div>
        ${skillsHtml}
      `;
    }
  }

  return {
    COSMETICS,
    renderShopUI,
    handleBuyCharacter,
    handleCosmetic,
    openCharacterInfo
  };
})();
