// devpanel.js - Developer Panel (Username: Mrfarid | Password: farid@255)
const DevPanelManager = (() => {
  let unlocked = false;

  function verifyCredentials(user, pass) {
    if ((user || "").trim() === "Mrfarid" && (pass || "").trim() === "farid@255") {
      unlocked = true;
      return true;
    }
    return false;
  }

  function isUnlocked() {
    return unlocked || DataManager.isDeveloper();
  }

  function openPanel(onDataChanged) {
    const modal = document.getElementById("dev-modal");
    if (!modal) return;
    modal.classList.remove("hidden");

    const authBox = document.getElementById("dev-auth-box");
    const contentBox = document.getElementById("dev-content-box");

    if (isUnlocked()) {
      authBox.classList.add("hidden");
      contentBox.classList.remove("hidden");
      renderAllTabs(onDataChanged);
    } else {
      authBox.classList.remove("hidden");
      contentBox.classList.add("hidden");
    }
  }

  function renderAllTabs(onDataChanged) {
    renderStatsEditor();
    renderBackgroundEditor();
    renderAccountsEditor(onDataChanged);
  }

  function renderStatsEditor() {
    const select = document.getElementById("dev-char-select");
    const form = document.getElementById("dev-stats-form");
    if (!select || !form) return;

    if (select.options.length === 0) {
      Object.values(CHARACTER_ROSTER).forEach(ch => {
        const opt = document.createElement("option");
        opt.value = ch.id;
        opt.textContent = ch.name;
        select.appendChild(opt);
      });
      select.onchange = () => renderStatsFormFor(select.value);
    }
    renderStatsFormFor(select.value || "tsc");
  }

  function renderStatsFormFor(charId) {
    const form = document.getElementById("dev-stats-form");
    const st = DamageManager.getStats(charId);
    const ch = CHARACTER_ROSTER[charId];
    if (!form || !st) return;

    form.innerHTML = `
      <div class="dev-grid-2">
        <label>Nyawa / Max HP <input type="number" id="dev-hp" value="${st.hp}"></label>
        <label>Max Energy <input type="number" id="dev-energy" value="${st.maxEnergy}"></label>
        <label>Speed <input type="number" step="0.1" id="dev-speed" value="${st.speed}"></label>
        <label>Defense (0 - 0.8) <input type="number" step="0.02" id="dev-def" value="${st.defense}"></label>
        <label>Basic Attack DMG <input type="number" id="dev-basic" value="${st.basicDamage}"></label>
        <label>Heavy Attack DMG <input type="number" id="dev-heavy" value="${st.heavyDamage}"></label>
      </div>
      <h4>Damage & Cooldown Skill (${ch.name})</h4>
      <div class="dev-skills-list">
        ${["s1", "s2", "s3", "s4", "ult"].map(k => `
          <div class="dev-skill-row">
            <span><b>${k.toUpperCase()}</b>: ${st.skills[k].name}</span>
            <label>DMG <input type="number" id="dev-sk-dmg-${k}" value="${st.skills[k].damage}"></label>
            <label>EN <input type="number" id="dev-sk-en-${k}" value="${st.skills[k].energy}"></label>
            <label>CD(s) <input type="number" step="0.1" id="dev-sk-cd-${k}" value="${st.skills[k].cooldown}"></label>
          </div>
        `).join("")}
      </div>
      <div class="dev-actions">
        <button class="btn-primary" id="dev-save-stats">Simpan Pengaturan Karakter</button>
        <button class="btn-danger" id="dev-reset-stats">Reset Default Semua</button>
      </div>
    `;

    document.getElementById("dev-save-stats").onclick = () => {
      const updated = {
        hp: Number(document.getElementById("dev-hp").value) || 1000,
        maxEnergy: Number(document.getElementById("dev-energy").value) || 100,
        speed: Number(document.getElementById("dev-speed").value) || 6,
        defense: Math.min(0.85, Math.max(0, Number(document.getElementById("dev-def").value) || 0)),
        basicDamage: Number(document.getElementById("dev-basic").value) || 30,
        heavyDamage: Number(document.getElementById("dev-heavy").value) || 60,
        skills: {}
      };
      ["s1", "s2", "s3", "s4", "ult"].forEach(k => {
        updated.skills[k] = {
          damage: Number(document.getElementById(`dev-sk-dmg-${k}`).value) || 50,
          energy: Number(document.getElementById(`dev-sk-en-${k}`).value) || 20,
          cooldown: Number(document.getElementById(`dev-sk-cd-${k}`).value) || 2
        };
      });
      DamageManager.updateCharacterStats(charId, updated);
      alert("Damage & stats " + ch.name + " berhasil disimpan!");
    };

    document.getElementById("dev-reset-stats").onclick = () => {
      DamageManager.resetToDefault();
      renderStatsFormFor(charId);
      alert("Semua damage & stats dikembalikan ke default!");
    };
  }

  function renderBackgroundEditor() {
    const list = document.getElementById("dev-bg-list");
    const customInput = document.getElementById("dev-custom-bg-url");
    if (!list) return;

    const current = BackgroundManager.getSelectedStage();
    list.innerHTML = BackgroundManager.getStages().map(st => `
      <div class="bg-option ${st.id === current.id ? "active" : ""}" data-dev-bg="${st.id}">
        <img src="${st.image}" alt="${st.name}">
        <div><b>${st.name}</b><br><small>${st.subtitle}</small></div>
      </div>
    `).join("");

    list.querySelectorAll("[data-dev-bg]").forEach(el => {
      el.onclick = () => {
        BackgroundManager.setSelectedStage(el.getAttribute("data-dev-bg"));
        renderBackgroundEditor();
      };
    });

    if (customInput) {
      customInput.value = BackgroundManager.getCustomBackgroundUrl();
      document.getElementById("dev-save-bg").onclick = () => {
        BackgroundManager.setCustomBackgroundUrl(customInput.value);
        alert("Background arena diperbarui!");
      };
    }
  }

  function renderAccountsEditor(onDataChanged) {
    const container = document.getElementById("dev-accounts-list");
    if (!container) return;
    const db = DataManager.getDB();

    container.innerHTML = Object.values(db).map(u => `
      <div class="dev-account-row">
        <div>
          <b>${u.username}</b> <span class="badge">${u.role}</span><br>
          <small>Pass: <code>${u.password}</code> | Unlock: ${u.unlockedCharacters.length}/11</small>
        </div>
        <div class="dev-acc-controls">
          <label>Lvl <input type="number" id="acc-lvl-${u.username}" value="${u.level}" style="width:62px"></label>
          <label>Money <input type="number" id="acc-mon-${u.username}" value="${u.money}" style="width:92px"></label>
          <button class="btn-secondary small" data-acc-save="${u.username}">Simpan</button>
          <button class="btn-primary small" data-acc-unlock="${u.username}">Unlock All</button>
          ${u.username !== "Mrfarid" ? `<button class="btn-danger small" data-acc-del="${u.username}">Hapus</button>` : ""}
        </div>
      </div>
    `).join("");

    container.querySelectorAll("[data-acc-save]").forEach(btn => {
      btn.onclick = () => {
        const uname = btn.getAttribute("data-acc-save");
        const lvl = Number(document.getElementById(`acc-lvl-${uname}`).value) || 1;
        const mon = Number(document.getElementById(`acc-mon-${uname}`).value) || 0;
        DataManager.adminUpdateUser(uname, { level: lvl, money: mon });
        if (onDataChanged) onDataChanged();
        alert("Data akun " + uname + " disimpan!");
      };
    });

    container.querySelectorAll("[data-acc-unlock]").forEach(btn => {
      btn.onclick = () => {
        const uname = btn.getAttribute("data-acc-unlock");
        DataManager.adminUpdateUser(uname, { unlockedCharacters: Object.keys(CHARACTER_ROSTER) });
        renderAccountsEditor(onDataChanged);
        if (onDataChanged) onDataChanged();
        alert("Semua 11 karakter dibuka untuk " + uname + "!");
      };
    });

    container.querySelectorAll("[data-acc-del]").forEach(btn => {
      btn.onclick = () => {
        const uname = btn.getAttribute("data-acc-del");
        if (confirm("Hapus akun " + uname + "?")) {
          DataManager.adminDeleteUser(uname);
          renderAccountsEditor(onDataChanged);
        }
      };
    });
  }

  return {
    verifyCredentials,
    isUnlocked,
    openPanel
  };
})();
