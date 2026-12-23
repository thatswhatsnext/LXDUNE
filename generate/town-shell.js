// Moodle page snippets that open the town's SCORM activity. Used by generate/index.html.
// Link text comes from the content file: UI-NAV-1 with the place name for a week, UI-TITLE otherwise.

// The place a teaching week opens (contracts section 6): the first place whose weekKeys hold the week.
export function townPlace(content, week) {
  return content.places.find(p => p.weekKeys.includes(String(week))) ?? null;
}

// raw: the UNE Moodle SCORM activity link. week: 1 to 11, or omitted for the town as the student left it.
export function townLaunch(raw, content, week) {
  const target = new URL(raw);
  const id = target.searchParams.get('id');
  if (target.origin !== 'https://mylearn.une.edu.au' || target.username || target.password ||
      target.pathname !== '/mod/scorm/view.php' || !/^[1-9]\d*$/.test(id)) {
    throw new Error('Enter the UNE Moodle SCORM activity link for the town.');
  }
  const place = week === undefined ? null : townPlace(content, week);
  if (week !== undefined && !place) throw new RangeError('Choose a week from 1 to 11.');
  const text = place ? content.interface['UI-NAV-1'].replace('{place}', place.name) : content.interface['UI-TITLE'];
  const label = text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  if (!place) return `<a href="/mod/scorm/view.php?id=${id}">${label}</a>`;
  // A same-tab hint for generate/town-sync/package/launch.js, as the Studio's launch links do.
  return `<a href="/mod/scorm/view.php?id=${id}">${label}</a>
<script>
document.currentScript.previousElementSibling.addEventListener('click', function () {
  try {
    const unit = document.body.className.match(/(?:^|\\s)course-(\\d+)(?:\\s|$)/)?.[1];
    const uid = window.M?.cfg?.userid || window.M?.cfg?.userId;
    if (unit && uid) sessionStorage.setItem('town-entry:'+unit+':'+uid+':${id}',
      JSON.stringify({week:${Number(week)}, until:Date.now()+120000}));
  } catch {}
});
</script>`;
}
