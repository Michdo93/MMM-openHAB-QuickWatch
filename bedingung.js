/* Bedingungen für MMM-openHAB-QuickWatch: "OPEN", "ON", "> 25", "<= 10", "!= Aus" */
function trifftZu (bedingung, zustand) {
  if (zustand === null || zustand === undefined || zustand === "NULL" || zustand === "UNDEF") return false;
  const b = String(bedingung).trim();
  const m = b.match(/^(>=|<=|!=|>|<|=)\s*(.+)$/);
  if (!m) return String(zustand) === b;
  const [, op, sollText] = m;
  const ist = parseFloat(zustand);
  const soll = parseFloat(sollText);
  if (["<", ">", "<=", ">="].includes(op)) {
    if (Number.isNaN(ist) || Number.isNaN(soll)) return false;
    return { "<": ist < soll, ">": ist > soll, "<=": ist <= soll, ">=": ist >= soll }[op];
  }
  const gleich = !Number.isNaN(ist) && !Number.isNaN(soll) ? ist === soll : String(zustand) === sollText.trim();
  return op === "=" ? gleich : !gleich;
}

if (typeof module !== "undefined") module.exports = { trifftZu };
