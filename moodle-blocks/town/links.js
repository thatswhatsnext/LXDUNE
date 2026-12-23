// Each place's Moodle links, taken from the unit config as they are. Contracts section 8.
// Never builds or guesses an address.

// kind → the field in config/units/<unit>.json weeks[n].links (learning-journey.js shows `materials` as the readings)
const FIELDS = { readings: 'materials', lecture: 'lecture', forum: 'forum', liveHub: 'liveHub' };
const LABELS = { readings: 'UI-LINK-1', lecture: 'UI-LINK-2', forum: 'UI-LINK-3', liveHub: 'UI-LINK-4' };
// Known faults (same list as scripts/validate-town.js). Each stays out until Steve supplies a new address.
const KNOWN_FAULTY = [
  'https://mylearn.une.edu.au/course/section.php?id=477946#module-3517882', // Week 4 Live Hub: may be the T1 2026 site
  'https:/https://mylearn.une.edu.au/course/section.php?id=493805#module-3538621/echo360.net.au/media/fb30dee2-fc9e-40dd-9a5a-00b268b4984b/public?autoplay=false&automute=false', // Week 8 lecture: malformed
];

const wellFormed = url => {
  if (typeof url !== 'string' || !/^https:\/\/[^/]/.test(url) || /.https?:\/?\/?/i.test(url.slice(1))) return false;
  try { return new URL(url).hostname.includes('.'); } catch { return false; }
};

export function townLinks(unitConfig, content) {
  const out = {};
  for (const place of content.places) {
    const list = [];
    for (const week of place.weekKeys ?? []) {
      const links = unitConfig?.weeks?.[week]?.links ?? {};
      for (const [kind, field] of Object.entries(FIELDS)) {
        const url = links[field];
        if (!wellFormed(url) || KNOWN_FAULTY.includes(url) || list.some(l => l.url === url)) continue;
        list.push({ kind, label: content.interface[LABELS[kind]], url });
      }
    }
    out[place.id] = list;
  }
  return out;
}
