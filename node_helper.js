/* MMM-openHAB-QuickWatch – node_helper: beobachtet Items und meldet, welche auffällig sind */
const NodeHelper = require("node_helper");
const Log = require("logger");
const { OpenHABBridge, formatieren } = require("./openhab_bridge");
const { trifftZu } = require("./bedingung");

module.exports = NodeHelper.create({
  start () { this.instanzen = {}; },
  stop () { Object.values(this.instanzen).forEach((i) => i.bridge.stoppen()); },

  async socketNotificationReceived (notification, payload) {
    if (notification === "OH_START") await this.starten(payload.id, payload.config);
  },

  melden (id) {
    const i = this.instanzen[id];
    const treffer = Object.values(i.items).filter((x) => trifftZu(x.when, x.state))
      .map((x) => ({ name: x.name, label: x.label, text: x.text, icon: x.icon, message: x.message, state: x.state }));
    this.sendSocketNotification("OH_ALERTS", { id, alerts: treffer, total: Object.keys(i.items).length });
  },

  async starten (id, config) {
    if (this.instanzen[id]) return this.melden(id);
    const bridge = new OpenHABBridge(config, Log);
    const instanz = { bridge, items: {} };
    this.instanzen[id] = instanz;
    for (const w of config.watch || []) {
      const namen = w.group ? await bridge.mitglieder(w.group) : [w.item];
      for (const name of namen) {
        const i = await bridge.item(name);
        if (i.error) { Log.warn(`MMM-openHAB-QuickWatch: ${name}: ${i.error}`); continue; }
        const muster = w.format || i.pattern;
        instanz.items[name] = { name, label: i.label, when: w.when, icon: w.icon || "fa-triangle-exclamation",
          message: w.message || null, pattern: muster, state: i.state, text: formatieren(i.state, muster) };
      }
    }
    this.melden(id);
    bridge.beobachten(Object.keys(instanz.items), (name, wert) => {
      const x = instanz.items[name];
      x.state = wert;
      x.text = formatieren(wert, x.pattern);
      this.melden(id);
    }, (verbunden, text) => this.sendSocketNotification("OH_CONNECTION", { id, connected: verbunden, text }));
  }
});
