/* MMM-openHAB-QuickWatch
 * Zeigt nur, was Aufmerksamkeit braucht: offene Fenster, laufende Geräte,
 * zu hohe Werte. Ist alles in Ordnung, bleibt der Spiegel ruhig.
 */
Module.register("MMM-openHAB-QuickWatch", {
  defaults: {
    url: "http://localhost:8080",
    token: "",
    watch: [],                 // { item | group, when: "OPEN" | "ON" | "> 25" …, message?, icon? }
    showAllClear: true,        // "Alles in Ordnung" anzeigen
    hideWhenEmpty: false       // ganzes Modul ausblenden, wenn nichts auffällt
  },

  getStyles () { return ["MMM-openHAB-QuickWatch.css", "font-awesome.css"]; },
  getTranslations () { return { de: "translations/de.json", en: "translations/en.json" }; },

  start () {
    this.meldungen = [];
    this.geladen = false;
    this.verbunden = true;
    this.sendSocketNotification("OH_START", { id: this.identifier, config: this.config });
  },

  socketNotificationReceived (notification, p) {
    if (!p || p.id !== this.identifier) return;
    if (notification === "OH_ALERTS") {
      this.meldungen = p.alerts;
      this.geladen = true;
      if (this.config.hideWhenEmpty) {
        if (this.meldungen.length) this.show(300, () => {}, { lockString: this.identifier });
        else this.hide(300, () => {}, { lockString: this.identifier });
      }
      this.updateDom(300);
    }
    if (notification === "OH_CONNECTION" && p.connected !== this.verbunden) {
      this.verbunden = p.connected;
      this.updateDom(0);
    }
  },

  text (m) {
    if (!m.message) return `${m.label}: ${m.text}`;
    return m.message.replace(/%label%/g, m.label).replace(/%state%/g, m.text);
  },

  getDom () {
    const huelle = document.createElement("div");
    huelle.className = "oh-quickwatch";
    if (!this.geladen) {
      huelle.innerHTML = `<span class="dimmed light small">${this.translate("LOADING")}</span>`;
      return huelle;
    }
    if (!this.verbunden) {
      const h = document.createElement("div");
      h.className = "oh-qw-offline small";
      h.textContent = this.translate("OFFLINE");
      huelle.appendChild(h);
    }
    if (!this.meldungen.length) {
      if (this.config.showAllClear) {
        huelle.innerHTML += `<div class="oh-qw-ok small"><span class="fa fa-check"></span> ${this.translate("ALL_CLEAR")}</div>`;
      }
      return huelle;
    }
    const liste = document.createElement("ul");
    liste.className = "small";
    this.meldungen.forEach((m) => {
      const li = document.createElement("li");
      li.dataset.item = m.name;
      li.innerHTML = `<span class="fa fa-fw ${m.icon}"></span> `;
      li.appendChild(document.createTextNode(this.text(m)));
      liste.appendChild(li);
    });
    huelle.appendChild(liste);
    return huelle;
  }
});
