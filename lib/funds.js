// Finds the credit balance in a Discord message such as:
//   "Balance: 10,564 credits"   "Funds now 10564"   "+500 deposited, total 11,064"
// A number next to total/balance/funds/now or followed by "credits" wins; otherwise the LAST number.
export function readAmount(text) {
  if (!text) return null;
  const clean = String(text).replace(/<[@#&!]*\d+>/g, " "); // ignore Discord mentions like <@123456>
  const num = "(\\d{1,3}(?:[,\\s]\\d{3})+|\\d+)(?:\\.\\d+)?";
  const toInt = (s) => parseInt(s.replace(/[,\s]/g, ""), 10);

  const keyed = [
    new RegExp(`(?:total|balance|funds?|now)\\s*[:=\\-]?\\s*(?:is\\s*)?${num}`, "i"),
    new RegExp(`${num}\\s*(?:credits?|cr)\\b`, "i"),
  ];
  for (const re of keyed) {
    const m = clean.match(re);
    if (m) return toInt(m[1]);
  }
  const all = [...clean.matchAll(new RegExp(num, "g"))];
  return all.length ? toInt(all[all.length - 1][1]) : null;
}
