// The adjacent text is the accessible name. These inline marks never load an icon font.
const studioMarks = {
  Reason: '<path d="M3 5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v2M3 5v14a2 2 0 0 0 2 2h5M7 7h5m-5 4h2"/><circle cx="15.5" cy="14" r="5"/><path d="m19 17.5 3.5 4"/>',
  Plan: '<circle cx="12" cy="13.5" r="8.5"/><path d="M10 2h4m-2 0v3m6 2 2-2m-8 8.5 3-4"/>',
  Notebook: '<rect x="5" y="2.5" width="16" height="19" rx="2"/><path d="M3 7h4m-4 5h4m-4 5h4m4-9h6m-6 4h4"/>',
  Focus: '<path d="M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5"/><circle cx="12" cy="12" r="3"/>',
  Activate: '<path d="M9 17c0-4-3.5-4-3.5-9a6.5 6.5 0 1 1 13 0c0 5-3.5 5-3.5 9zM10 21h4m-2-4v-6m-2-2 2 2 2-2"/>',
  Investigate: '<circle cx="10" cy="10" r="7.5"/><path d="m15.5 15.5 6 6M6.5 10A3.5 3.5 0 0 1 10 6.5"/>',
  Reconsider: '<path d="M3 4v6h6m-6 0a9 9 0 1 1 2 8"/>',
  Documents: '<path d="M7 17V3h10l4 4v10zM16 3v5h5m-10 4h6M3 7v14h14"/>',
  Upload: '<path d="M12 16V3m-5 5 5-5 5 5M3 15v5h18v-5"/>',
  Weighting: '<path d="M12 2v10h10A10 10 0 1 1 12 2Z"/><path d="M16 2.8V8h5.2A10 10 0 0 0 16 2.8Z"/>',
  Intention: '<circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="5"/><path d="M11 13 21 3m-4-1v5h5"/>',
  Print: '<path d="M6 8V3h12v5M6 17H3v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7h-3m-12-3h12v7H6zM17 11h1"/>',
  Close: '<path d="m5 5 14 14M5 19 19 5"/>',
  Index: '<path d="M3 5h1m-1 7h1m-1 7h1M9 5h12M9 12h12M9 19h12"/>',
  Explore: '<circle cx="12" cy="12" r="9.5"/><path fill="var(--lav)" d="m16.7 7.3-2.8 6.6-6.6 2.8 2.8-6.6z"/><path d="m10.1 10.1 3.8 3.8"/>',
  Discuss: '<path fill="var(--lav)" d="M10 14v1a3 3 0 0 0 3 3h4l4 3v-5a3 3 0 0 0 1-2v-4a3 3 0 0 0-3-3h-3"/><path d="M5 3h8a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H8l-5 3v-4a3 3 0 0 1-1-2V6a3 3 0 0 1 3-3Z"/><path d="M6 8.5h6"/>',
  Connect: '<path d="m7.4 10.5 7.9-4M7.4 13.5l7.9 4M18 8v8"/><g fill="var(--lav)"><circle cx="5" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/></g>',
  Apply: '<path fill="var(--lav)" d="m3 17 13-13a3 3 0 0 1 4 4L7 21H3z"/><path d="m14 6 4 4M3 17l4 4m5 0h9"/>',
  Book: '<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14"/>',
  File: '<path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h5"/>',
  'Learning pathway': '<circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M7.5 5H17a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h9.5"/>',
  'Live Hub': '<circle cx="12" cy="12" r="2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4m8.4 0a6 6 0 0 0 0-8.4M5 5a10 10 0 0 0 0 14m14 0a10 10 0 0 0 0-14"/>',
  'Text and media area': '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h5m-5 4h3m-3 4h5m3-8 5 4-5 4Z"/>',
  Forum: '<path d="M5 3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H9l-6 4v-5a3 3 0 0 1-1-2V6a3 3 0 0 1 3-3ZM7 9h10M7 13h6"/>',
  Page: '<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M2 8h20M6 12h10M6 16h6"/>',
  Zoom: '<rect x="2" y="6" width="13" height="12" rx="2"/><path d="m15 10 7-4v12l-7-4Z"/>',
  Recording: '<circle cx="12" cy="12" r="9.5"/><path d="m10 8 6 4-6 4Z"/>',
  'Assessment Portal': '<rect x="4" y="4" width="16" height="18" rx="2"/><rect x="8" y="2" width="8" height="5" rx="1" fill="var(--paper)"/><path d="m8 14 3 3 5-6"/>',
  Folder: '<path d="M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 10h20"/>',
  Download: '<path d="M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5"/>',
  Slides: '<path d="M2 4h20M4 4v12h16V4m-8 12v4m-4 1 4-2 4 2M8 8h8m-8 4h4"/>',
  'From the study schedule': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h3"/>',
  'Link to be confirmed': '<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
  Quiz: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 2.8Q12 12 12 14m0 3v.1"/>',
  Link: '<path d="m10 13 4-4m-5 1-4 4a4 4 0 0 0 6 6l4-4m-6-8 4-4a4 4 0 0 1 6 6l-4 4"/>',
};

// Reuse the same marks when a destination appears in another workspace.
const iconAliases = {
  PDF: 'File', DOC: 'File', DOCX: 'File', Learn: 'Book', Assess: 'Assessment Portal',
  Calendar: 'From the study schedule', Time: 'Link to be confirmed', Journey: 'Learning pathway',
};

export function studioIcon(label) {
  const key = Object.hasOwn(iconAliases, label) ? iconAliases[label] : label;
  const paths = Object.hasOwn(studioMarks, key) ? studioMarks[key] : studioMarks.Link;
  return `<svg class="studio-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

// Studio illustrations. Scope paint servers and fragment references per mounted instance.
function specimen(week){
  const atoms = Array.from({length:6},(_,i)=>`<g transform="translate(${17+34*i} ${i%2?37:16})"><circle r="10" fill="#c3d6a9"/><circle cx="10" cy="-5" r="7" fill="#9067ae"/></g>`).join('');
  const wheel = '<circle cx="60" cy="41" r="8" fill="#694488"/><circle cx="113" cy="41" r="8" fill="#694488"/>';
  const pictures={
    1:'<path fill="#d3dfb6" d="M8 47L42 8l35 39zm60 0 29-25 26 25Z"/><path d="M128 26h72m-12-9 12 9-12 9" stroke-width="3"/>',
    2:`<path d="M5 49h200M38 21h90v16H38z" fill="#d3dfb6"/>${wheel}<path d="M130 27h68l-12-8m12 8-12 8" stroke-width="3"/>`,
    3:atoms, 4:'<g transform="translate(-5 12.0) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(-5 40.0) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(4 13.8) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(4 41.8) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(13 15.5) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(13 43.5) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(22 17.0) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(22 45.0) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(31 18.2) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(31 46.2) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(40 18.8) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(40 46.8) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(49 19.0) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(49 47.0) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(58 18.6) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(58 46.6) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(67 17.7) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(67 45.7) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(76 16.4) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(76 44.4) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(85 14.8) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(85 42.8) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(94 13.0) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(94 41.0) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(103 11.3) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(103 39.3) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(112 9.7) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(112 37.7) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(121 8.3) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(121 36.3) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(130 7.4) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(130 35.4) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(139 7.0) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(139 35.0) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(148 7.1) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(148 35.1) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(157 7.8) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(157 35.8) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(166 8.9) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(166 36.9) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(175 10.4) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(175 38.4) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(184 12.1) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(184 40.1) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(193 13.9) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(193 41.9) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(202 15.6) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(202 43.6) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(211 17.1) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(211 45.1) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(220 18.2) scale(1 1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g transform="translate(220 46.2) scale(1 -1)"><path d="M-1.6 2v5l-1.6 2v4 M1.6 2v10"/><circle r="3.35" fill="#bed0b6"/></g><g fill="#806091" stroke="#533964"><path id="pore" d="M43 11q12 -6 11 6v32q-2 9-12 3c-7-6 2-11 0-20s-9-15 1-21Z"/><use href="#pore" transform="translate(113 0) scale(-1 1)"/><use href="#pore" transform="translate(94 -11)"/><use href="#pore" transform="translate(207 -11) scale(-1 1)"/></g>', 5:atoms,
    6:'<path d="M0 26h31l6-9 5 16 6-7h10l5-20 9 43 6-28 7 14 7-23 9 32 7-24 6 9 6-12 6 17 5-8h25l6-6 8 10 5-4h35" stroke="#694488" stroke-width="3"/>',
    7:'<rect x="86" y="10" width="38" height="37" fill="#d3dfb6"/><path d="M86 28H10l10-8m-10 8 10 8m104-8h76l-10-8m10 8-10 8" stroke-width="3"/>',
    8:'<path fill="#e0d1ef" d="M16 4h179v47H16z"/><path d="M16 20h179M16 35h179M64 4v47M122 4v47"/><path d="M75 28l6 4 24-10m34 22 8 4 28-11" stroke-width="3"/>'
  };
  return `<g stroke="#365342" stroke-width="1.1" fill="none">${pictures[week]??''}</g>`;
}
export function artwork(kind,value,prefix){
  let svg;
  if(kind==='reason'||kind==='strip'){
    const drawing=specimen(value);
    svg=kind==='strip'?`<svg aria-hidden="true" viewBox="0 0 210 55">${drawing}</svg>`:`<svg class="plate" aria-hidden="true" viewBox="0 0 240 186" fill="none" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="metal" x2="1" y2=".3"><stop stop-color="#405048"/><stop offset=".35" stop-color="#faf8df"/><stop offset=".6" stop-color="#94a38e"/><stop offset="1" stop-color="#243c33"/></linearGradient>
 <linearGradient id="page"><stop stop-color="#e8e3cf"/><stop offset=".3" stop-color="#fffef3"/><stop offset=".9" stop-color="#f6f3e7"/><stop offset="1" stop-color="#d7d5c7"/></linearGradient>
 <pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 12V0H12" stroke="#99afa3" stroke-width=".65"/></pattern>
 <filter id="shade" x="-30%" y="-30%" width="165%" height="175%"><feDropShadow dx="1" dy="4" stdDeviation="3" flood-color="#1a2e25" flood-opacity=".22"/></filter>
 </defs><g transform="rotate(-7 120 94)" filter="url(#shade)"><path fill="#dacee8" d="M22 20H211V159H22z" transform="rotate(12 120 95)"/><rect x="19" y="21" width="194" height="138" fill="#fdfaf0" stroke="#c8cbb9"/><rect x="19" y="21" width="194" height="138" fill="url(#grid)"/>
 <g id="specimen" transform="translate(29 58) scale(.81 1.12)">${drawing}</g><path stroke="#694584" stroke-width="2" d="M35 36h23m-23 6h41m90 96h30"/><path d="M110 13h60v19h-60z" fill="#c4d589" opacity=".8" transform="rotate(9 140 22)"/>
 </g><g filter="url(#shade)"><path d="M165 110l50 51" stroke="#253c33" stroke-width="9"/><path d="M181 126l38 38" stroke="#192f29" stroke-linecap="round" stroke-width="17"/><path d="M182 126l36 36" stroke="#557065" stroke-width="3" stroke-linecap="round"/><path d="M173 130l10 -10" stroke="url(#metal)" stroke-width="5"/>
 <circle cx="136" cy="82" r="53" fill="#f9f8e9"/><clipPath id="lens"><circle cx="136" cy="82" r="50"/></clipPath><g clip-path="url(#lens)"><rect width="240" height="170" fill="url(#grid)"/><use href="#specimen" transform="translate(136 82) rotate(-7) scale(1.65) translate(-136 -87)"/><path d="M80 93l75 -70h22L85 112Z" fill="white" opacity=".28"/></g>
 <circle cx="136" cy="82" r="52" stroke="#1b332b" stroke-width="8"/><circle cx="136" cy="82" r="53" stroke="url(#metal)" stroke-width="3"/><path d="M95 68q7-23 32-28" stroke="white" stroke-width="4" stroke-linecap="round"/></g></svg>`;
  }else if(kind==='assess'){
    const date=new Date(value);
    const month=date.toLocaleString('en-AU',{month:'long',year:'numeric',timeZone:'UTC'}).toUpperCase();
    const day=date.getUTCDate();
    svg=`<svg class="plate" aria-hidden="true" viewBox="0 0 240 186" fill="none" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="metal" x2="1" y2=".3"><stop stop-color="#405048"/><stop offset=".35" stop-color="#faf8df"/><stop offset=".6" stop-color="#94a38e"/><stop offset="1" stop-color="#243c33"/></linearGradient>
 <linearGradient id="page"><stop stop-color="#e8e3cf"/><stop offset=".3" stop-color="#fffef3"/><stop offset=".9" stop-color="#f6f3e7"/><stop offset="1" stop-color="#d7d5c7"/></linearGradient>
 <pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 12V0H12" stroke="#99afa3" stroke-width=".65"/></pattern>
 <filter id="shade" x="-30%" y="-30%" width="165%" height="175%"><feDropShadow dx="1" dy="4" stdDeviation="3" flood-color="#1a2e25" flood-opacity=".22"/></filter>
 </defs><g transform="rotate(6 120 90)" filter="url(#shade)">
 <rect x="41" y="29" width="164" height="143" fill="#b4c89c" transform="rotate(-12 120 90)"/>
 <rect x="38" y="26" width="164" height="142" fill="#dabfee" transform="rotate(-5 120 90)"/>
 <rect x="38" y="23" width="164" height="137" fill="url(#page)" stroke="#b9bfab"/>
 <path fill="#213c32" d="M38 23h164v43H38z"/><g transform="translate(65 0)"><circle cy="36" r="5" fill="#17241c"/><rect x="-3" y="11" width="6" height="28" rx="3" fill="url(#metal)" stroke="#384d44"/></g><g transform="translate(87 0)"><circle cy="36" r="5" fill="#17241c"/><rect x="-3" y="11" width="6" height="28" rx="3" fill="url(#metal)" stroke="#384d44"/></g><g transform="translate(109 0)"><circle cy="36" r="5" fill="#17241c"/><rect x="-3" y="11" width="6" height="28" rx="3" fill="url(#metal)" stroke="#384d44"/></g><g transform="translate(131 0)"><circle cy="36" r="5" fill="#17241c"/><rect x="-3" y="11" width="6" height="28" rx="3" fill="url(#metal)" stroke="#384d44"/></g><g transform="translate(153 0)"><circle cy="36" r="5" fill="#17241c"/><rect x="-3" y="11" width="6" height="28" rx="3" fill="url(#metal)" stroke="#384d44"/></g><g transform="translate(175 0)"><circle cy="36" r="5" fill="#17241c"/><rect x="-3" y="11" width="6" height="28" rx="3" fill="url(#metal)" stroke="#384d44"/></g><text x="120" y="57" fill="#d5eb89" font-family="Helvetica Neue,Arial" font-size="12" font-weight="bold" letter-spacing="1.2" text-anchor="middle" >${month}</text>
 <text x="120" y="141" font-family="Helvetica Neue,Arial" font-size="85" letter-spacing="-3" font-weight="bold" fill="#192f29" text-anchor="middle" >${day}</text>
 <path d="M69 96C86 62 190 61 192 107S90 172 58 133C31 100 105 67 155 75" stroke="#8051ac" stroke-width="3" stroke-linecap="round"/></g></svg>`;
  }else if(kind==='plan'){
    const minutes=Number(value)||0;
    svg=`<svg class="plate" aria-hidden="true" viewBox="0 0 240 186" fill="none" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="metal" x2="1" y2=".3"><stop stop-color="#405048"/><stop offset=".35" stop-color="#faf8df"/><stop offset=".6" stop-color="#94a38e"/><stop offset="1" stop-color="#243c33"/></linearGradient>
 <linearGradient id="page"><stop stop-color="#e8e3cf"/><stop offset=".3" stop-color="#fffef3"/><stop offset=".9" stop-color="#f6f3e7"/><stop offset="1" stop-color="#d7d5c7"/></linearGradient>
 <pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 12V0H12" stroke="#99afa3" stroke-width=".65"/></pattern>
 <filter id="shade" x="-30%" y="-30%" width="165%" height="175%"><feDropShadow dx="1" dy="4" stdDeviation="3" flood-color="#1a2e25" flood-opacity=".22"/></filter>
 </defs><g filter="url(#shade)"><circle cx="120" cy="99" r="76" fill="#202f26"/><rect x="113" y="9" width="14" height="20" fill="url(#metal)"/><rect x="104" y="5" width="32" height="11" rx="3" fill="url(#metal)" stroke="#374a3d"/>
 <g transform="rotate(44 120 99)"><rect x="111" y="14" width="18" height="18" rx="3" fill="#674883"/><rect x="107" y="12" width="26" height="8" rx="3" fill="#dcc7ed" stroke="#694982"/></g>
 <circle cx="120" cy="99" r="74" fill="#192f29" stroke="url(#metal)" stroke-width="4"/><circle cx="120" cy="99" r="68" fill="#f7f5e7"/>
 <circle cx="120" cy="99" r="34" stroke="#ddd1f2" stroke-width="68" stroke-dasharray="${minutes*3.561} 214" transform="rotate(-90 120 99)" id="sector"/><path d="M120 33v10" transform="rotate(0 120 99)" stroke="#344e42" stroke-width="2.4"/><path d="M120 33v4" transform="rotate(6 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(12 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(18 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(24 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v10" transform="rotate(30 120 99)" stroke="#344e42" stroke-width="2.4"/><path d="M120 33v4" transform="rotate(36 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(42 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(48 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(54 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v10" transform="rotate(60 120 99)" stroke="#344e42" stroke-width="2.4"/><path d="M120 33v4" transform="rotate(66 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(72 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(78 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(84 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v10" transform="rotate(90 120 99)" stroke="#344e42" stroke-width="2.4"/><path d="M120 33v4" transform="rotate(96 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(102 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(108 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(114 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v10" transform="rotate(120 120 99)" stroke="#344e42" stroke-width="2.4"/><path d="M120 33v4" transform="rotate(126 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(132 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(138 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(144 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v10" transform="rotate(150 120 99)" stroke="#344e42" stroke-width="2.4"/><path d="M120 33v4" transform="rotate(156 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(162 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(168 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(174 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v10" transform="rotate(180 120 99)" stroke="#344e42" stroke-width="2.4"/><path d="M120 33v4" transform="rotate(186 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(192 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(198 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(204 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v10" transform="rotate(210 120 99)" stroke="#344e42" stroke-width="2.4"/><path d="M120 33v4" transform="rotate(216 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(222 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(228 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(234 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v10" transform="rotate(240 120 99)" stroke="#344e42" stroke-width="2.4"/><path d="M120 33v4" transform="rotate(246 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(252 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(258 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(264 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v10" transform="rotate(270 120 99)" stroke="#344e42" stroke-width="2.4"/><path d="M120 33v4" transform="rotate(276 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(282 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(288 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(294 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v10" transform="rotate(300 120 99)" stroke="#344e42" stroke-width="2.4"/><path d="M120 33v4" transform="rotate(306 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(312 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(318 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(324 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v10" transform="rotate(330 120 99)" stroke="#344e42" stroke-width="2.4"/><path d="M120 33v4" transform="rotate(336 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(342 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(348 120 99)" stroke="#344e42" stroke-width="1"/><path d="M120 33v4" transform="rotate(354 120 99)" stroke="#344e42" stroke-width="1"/>
 <g text-anchor="middle" font-size="12" fill="#192f29" font-weight="bold" font-family="Helvetica Neue,Arial"><text x="120" y="57">60</text><text x="166" y="103">15</text><text x="120" y="149">30</text><text x="74" y="103">45</text></g>
 <path opacity="${value==="flexible"?0:1}" d="M120 110V64" stroke="#694488" stroke-width="3" transform="rotate(${minutes*6} 120 99)" stroke-linecap="round"/><circle cx="120" cy="99" r="7" fill="#233e30"/><circle cx="120" cy="99" r="4" fill="#d5eb89"/></g></svg>`;
  }else svg=`<svg class="plate" aria-hidden="true" viewBox="0 0 240 186" fill="none" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="metal" x2="1" y2=".3"><stop stop-color="#405048"/><stop offset=".35" stop-color="#faf8df"/><stop offset=".6" stop-color="#94a38e"/><stop offset="1" stop-color="#243c33"/></linearGradient>
 <linearGradient id="page"><stop stop-color="#e8e3cf"/><stop offset=".3" stop-color="#fffef3"/><stop offset=".9" stop-color="#f6f3e7"/><stop offset="1" stop-color="#d7d5c7"/></linearGradient>
 <pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 12V0H12" stroke="#99afa3" stroke-width=".65"/></pattern>
 <filter id="shade" x="-30%" y="-30%" width="165%" height="175%"><feDropShadow dx="1" dy="4" stdDeviation="3" flood-color="#1a2e25" flood-opacity=".22"/></filter>
 </defs><g transform="rotate(-8 120 93)" filter="url(#shade)"><path fill="#263f34" d="M11 43Q61 27 119 47Q176 28 228 43V163Q171 149 121 168Q65 149 11 163Z"/>
 <path fill="#c6b1de" d="M14 40Q61 23 119 42Q176 23 224 40V157Q171 143 121 162Q65 143 14 157Z"/>
 <path fill="url(#page)" d="M18 32Q68 17 120 40V157Q68 136 18 151Z"/><path fill="url(#page)" d="M120 40Q174 17 220 32V151Q170 136 120 157Z"/><path d="M29 61q40 -8 79 0" stroke="#9db0a6" stroke-width=".85"/><path d="M29 72q40 -8 79 0" stroke="#9db0a6" stroke-width=".85"/><path d="M29 83q40 -8 79 0" stroke="#9db0a6" stroke-width=".85"/><path d="M29 94q40 -8 79 0" stroke="#9db0a6" stroke-width=".85"/><path d="M29 105q40 -8 79 0" stroke="#9db0a6" stroke-width=".85"/><path d="M29 116q40 -8 79 0" stroke="#9db0a6" stroke-width=".85"/><path d="M29 127q40 -8 79 0" stroke="#9db0a6" stroke-width=".85"/><path d="M29 138q40 -8 79 0" stroke="#9db0a6" stroke-width=".85"/><path d="M132 61q38 -8 77 0" stroke="#9db0a6" stroke-width=".85"/><path d="M132 72q38 -8 77 0" stroke="#9db0a6" stroke-width=".85"/><path d="M132 83q38 -8 77 0" stroke="#9db0a6" stroke-width=".85"/><path d="M132 94q38 -8 77 0" stroke="#9db0a6" stroke-width=".85"/><path d="M132 105q38 -8 77 0" stroke="#9db0a6" stroke-width=".85"/><path d="M132 116q38 -8 77 0" stroke="#9db0a6" stroke-width=".85"/><path d="M132 127q38 -8 77 0" stroke="#9db0a6" stroke-width=".85"/><path d="M132 138q38 -8 77 0" stroke="#9db0a6" stroke-width=".85"/>
 <path d="M28 44q30-9 54-2" stroke="#664884" stroke-width="5"/><path d="M30 72q11-10 9-2t14-6q-8 7 8 4t21-1m-54 16q13-8 16-5t7-2q-3 9 14 2t32 0" stroke="#425c4b" stroke-width="1.6"/>
 <path d="M132 36l13-4v139l-7-6-6 8z" fill="#7d51a1"/>
 <g transform="rotate(39 184 92)"><path fill="#d5eb89" stroke="#344432" d="M178 20h13v116l-6.5 20-6.5-20Z"/><path d="M178 136h13l-6.5 20Z" fill="#ead6af"/><path d="M182 148h5l-2.5 8Z" fill="#1b3026"/><path stroke="#95b254" stroke-width="4" d="M188 31v105"/><rect x="178" y="19" width="13" height="12" fill="#b897d0"/><path d="M178 34h13" stroke="url(#metal)" stroke-width="7"/></g></g></svg>`;
  return svg.replace(/(id="|href="#|url\(#)([a-z]+)/g,(_,attr,key)=>attr+prefix+'-'+key);
}


export const CSS_TEXT = `
/* Moodle controls the available width. The Studio grows with its content. */
:host(:not([hidden])) {
  display:block;
  min-width:0;
  height:auto !important;
  max-height:none !important;
  overflow:visible !important;
}
.sts {
  /* Reset inherited theme typography too, including tracking and casing. */
  all:initial;
  color-scheme:light;
  -webkit-text-fill-color:currentColor;
  :focus, [tabindex="-1"] { scroll-margin-block-start:80px; }



& {
  --canvas: #EDEDE6;
  --paper: #FBFBF7;
  --ink: #343E35;
  --muted: #586259;
  --sage: #D6DFD0;
  --sage-ink: #344C39;
  --purple: #60496D;
  --purple-hover: #493553;
  --line: #C8CEC1;
  --rule: #8D998C;
  --strip-muted: #D6DED4;
  --document: #F5F5ED;
  --white: #FFFFFF;
  --sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
  --serif: Georgia, 'Times New Roman', serif;
  --inset: 28px;
  --gap: 24px;
  --max: 1080px;
}
*, *::before, *::after { box-sizing: border-box; }

& { font: 15px/1.5 var(--sans); color: var(--ink); }
button, select, textarea, input { font: inherit; color: inherit; }
a { color: var(--purple); text-underline-offset: 3px; text-decoration-thickness: 1px; overflow-wrap: anywhere; }
a:hover { color: var(--purple-hover); text-decoration-thickness: 2px; }
:focus-visible { outline: 2px solid var(--purple); outline-offset: 3px; }
button, summary, select { cursor: pointer; }
button, .action { border: 1px solid var(--purple); background: var(--purple); color: var(--white); padding: 10px 15px; min-height: 42px; border-radius: 2px; font-weight: 600; }
.action { display: inline-flex; align-items: center; text-decoration: none; }
.action:hover, button:hover { background: var(--purple-hover); color: var(--white); }
button:disabled { opacity: .6; cursor: not-allowed; }
h1,h2,h3,p,figure,dl,dd { margin: 0; }
h1,h2,h3 { overflow-wrap: break-word; min-width: 0; }
h1,h2 { font-family: var(--serif); font-weight: 400; }
small, .small, .meta { color: var(--muted); font-size: 12px; line-height: 1.45; }
.studio { width: 100%; max-width: var(--max); margin: 0 auto; background: var(--paper); container: studio / inline-size; }
.masthead { background: var(--canvas); }
.imprint { padding: 12px var(--inset) 10px; display: flex; justify-content: space-between; align-items: end; gap: 12px; }
.brand { font-size: 20px; font-weight: 650; letter-spacing: -.035em; line-height: 1.15; }
.unit { font-size: 12px; color: var(--muted); margin-top: 4px; }
.utility { font-size: 12px; padding: 6px 0; white-space: nowrap; }
.utility[aria-current] { font-weight: 700; text-decoration-thickness: 2px; }
.chronology { background: var(--ink); color: var(--paper); padding: 9px var(--inset) 9px; display: grid; grid-template-columns: minmax(0,1fr) auto; gap: 5px 15px; }
.chronology-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; grid-column: 1/-1; }
.chronology-title { color: var(--strip-muted); font-size: 12px; white-space: nowrap; }
.weeks { display: flex; padding: 0; margin: 0; list-style: none; gap: 4px; align-items: center; }
.weeks li { min-width: 25px; min-height: 25px; display: grid; place-items: center; font-variant-numeric: tabular-nums; font-size: 12px; color: var(--strip-muted); border-bottom: 1px solid var(--rule); }
.weeks [aria-current] { color: var(--ink); font-weight: 700; background: var(--sage); border-bottom-color: var(--sage); }
.chronology-bottom { display: flex; align-items: baseline; justify-content: space-between; gap: 9px; font-size: 12px; }
.chronology-bottom span { color: var(--strip-muted); }
.chronology a, .chronology summary { color: var(--paper); }
.chronology :focus-visible { outline-color: var(--sage); }
.journey { font-size: 12px; }
.journey summary { min-height: 23px; padding: 2px 0; }
.journey[open] { grid-column: 1/-1; }
.journey ol { margin: 8px 0 3px; padding-left: 23px; }
.journey li { padding-block: 3px; }
.workspace-nav { display: flex; padding-inline: var(--inset); gap: 24px; background: var(--paper); border-bottom: 1px solid var(--line); }
.workspace-nav .sts-tab { display: flex; align-items: center; min-height: 45px; padding: 0 2px; border-bottom: 3px solid transparent; text-decoration: none; color: var(--muted); font-size: 14px; font-weight: 550; }
.workspace-nav .sts-tab[aria-current] { border-color: var(--purple); color: var(--purple); font-weight: 700; }
.workspace-nav .sts-tab:hover { color: var(--purple); }
.content { padding: 20px var(--inset) 32px; }
.module-line { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; color: var(--muted); font-size: 12px; padding-bottom: 9px; border-bottom: 1px solid var(--line); }
.module-line strong { color: var(--ink); font-weight: 650; }
.learn-grid { margin-top: 22px; display: grid; grid-template-columns: minmax(0, 1.42fr) minmax(0, 1fr); column-gap: var(--gap); align-items: start; }
.question-block { grid-column: 1; grid-row: 1; padding: 5px 0 14px; min-width: 0; }
.question { font-size: 45px; line-height: 1.10; letter-spacing: -.044em; text-wrap: pretty; max-width: 11em; }
.deck { margin-top: 17px; color: var(--muted); font-size: 15px; line-height: 1.57; max-width: 34em; }
.reading-link { margin-top: 23px; display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
.reading-link .small { max-width: 18ch; }
.casefolio { grid-column: 2; grid-row: 1; min-width: 0; padding: 13px 13px 14px; border-top: 3px solid var(--sage-ink); background: var(--sage); }
.case-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 11px; font-weight: 650; color: var(--sage-ink); padding-bottom: 10px; }
.case-title { font-size: 20px; line-height: 1.2; letter-spacing: -.023em; }
.case-context { color: var(--sage-ink); font-size: 12px; margin-top: 6px; }
.working-paper { background: var(--paper); border: 1px solid var(--line); padding: 10px; margin: 11px 0 9px; }
.paper-title { font-family: var(--serif); font-size: 15px; line-height: 1.25; }
.paper-header { padding-bottom: 7px; border-bottom: 1px solid var(--rule); }
.paper-header .small { margin-top: 3px; font-size: 10px; }
.record { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 11px; line-height: 1.35; text-align: left; }
.record caption { text-align: left; font-size: 11px; color: var(--muted); padding: 7px 0; }
.record th,.record td { border-bottom: 1px solid var(--line); padding: 6px 4px; vertical-align: top; overflow-wrap: anywhere; font-weight: 400; }
.record thead th { color: var(--muted); font-size: 10px; font-weight: 650; }
.record th:first-child { width: 15%; padding-left: 0; }
.record td:last-child,.record th:last-child { padding-right: 0; }
.record .evidence { width: 32%; }
.working-paper .record caption { font-size: 10px; }
.working-paper .record th,.working-paper .record td { padding-top: 5px; padding-bottom: 5px; }
.working-paper .record th:first-child { width: 19%; }
.paper-note { font-size: 10px; color: var(--muted); margin-top: 8px; }
.case-action { font-size: 13px; font-weight: 650; display: inline-block; padding: 4px 0; }
.casefolio .disclaimer { font-size: 11px; color: var(--sage-ink); }
.resource-index { grid-column: 1/-1; grid-row: 2; margin-top: 24px; border-top: 2px solid var(--ink); }
.index-heading { display: flex; justify-content: space-between; gap: 14px; align-items: baseline; padding: 12px 0 14px; }
.index-heading h2 { font-size: 25px; letter-spacing: -.035em; line-height: 1.1; }
.index-heading p { max-width: 27ch; text-align: right; }
.stage-row { display: grid; grid-template-columns: 34px minmax(0, 1fr) minmax(0, 2.25fr); column-gap: 12px; padding: 13px 0 14px; border-top: 1px solid var(--line); align-items: baseline; }
.stage-number { color: var(--muted); font: 20px/1 var(--serif); font-variant-numeric: lining-nums; }
.stage-name h3 { font-size: 16px; line-height: 1.25; font-weight: 650; }
.stage-name p { margin-top: 3px; }
.links { list-style: none; padding: 0; margin: 0; }
.links li { font-size: 13px; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 10px; align-items: baseline; padding: 0 0 7px; }
.links li:last-child { padding-bottom: 0; }
.links li a { font-weight: 550; }
.links .type { color: var(--muted); font-size: 10px; text-align: right; max-width: 10ch; }
.links .description { grid-column: 1/-1; font-size: 12px; color: var(--muted); }
.further { margin-top: 8px; font-size: 12px; }
.further summary { color: var(--purple); padding: 5px 0; min-height: 28px; }
.further ul { margin-top: 7px; }
.carry { margin-top: 23px; background: var(--canvas); border-left: 3px solid var(--rule); padding: 16px 17px; }
.carry h2 { font-size: 19px; line-height: 1.25; }
.carry p { margin-top: 5px; font-size: 13px; }
.footer { border-top: 1px solid var(--line); padding: 13px var(--inset); color: var(--muted); display: flex; justify-content: space-between; align-items: baseline; gap: 10px; background: var(--canvas); font-size: 11px; }


.workspace-heading { margin: 20px 0 22px; }
.workspace-heading h1 { font-size: 34px; line-height: 1.12; letter-spacing: -.035em; }
.workspace-heading p { margin-top: 10px; max-width: 55ch; color: var(--muted); }
.section-rule { border-top: 2px solid var(--ink); padding-top: 14px; margin-top: 24px; }
.section-rule > h2 { font-size: 23px; }
.stage-nav { display: flex; flex-wrap: wrap; gap: 8px 20px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); margin-bottom: 20px; }
.stage-nav a { padding: 10px 0; font-size: 13px; font-weight: 650; }
.source-sheet { background: var(--document); padding: 16px; border-top: 3px solid var(--sage-ink); }
.source-sheet .record { font-size: 13px; }
.source-sheet .record thead th { font-size: 11px; }
.source-sheet .record th,.source-sheet .record td { padding: 9px 7px; }
.source-sheet h2 { font-size: 24px; line-height: 1.2; }
.split-work { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); gap: var(--gap); margin-top: 18px; }
fieldset { border: 0; padding: 0; margin: 0 0 16px; min-width: 0; }
legend, .writing-label { font-size: 14px; font-weight: 650; margin-bottom: 8px; display: block; }
.choice { display: flex; align-items: baseline; gap: 8px; padding: 7px 0; font-size: 13px; }
input[type='radio'], input[type='checkbox'] { accent-color: var(--purple); flex: none; }
textarea { width: 100%; border: 1px solid var(--rule); background: var(--paper); padding: 10px; resize: vertical; min-height: 112px; border-radius: 0; }
.assessment { border-top: 1px solid var(--line); }
.assessment > summary { list-style: none; display: grid; grid-template-columns: minmax(0, 1fr) 90px 45px; gap: 10px; align-items: baseline; padding: 14px 0; font-size: 14px; }
.assessment > summary::marker { content: ''; }
.assessment > summary strong::before { content: '+ '; color: var(--purple); }
.assessment[open] > summary strong::before { content: '− '; }
.assessment[open] > summary { color: var(--purple); }
.assessment .weight { text-align: right; }
.assessment-brief { background: var(--document); padding: 18px; margin-bottom: 18px; }
.assessment-brief .split-work { margin-top: 0; }
.assessment-brief h2 { font-size: 25px; line-height: 1.15; }
.assessment-brief p { margin-top: 8px; }
.asset-list { padding: 0; list-style: none; margin: 12px 0 0; }
.asset-list li { padding: 8px 0; border-top: 1px solid var(--line); font-size: 14px; }
.assessment-brief details { margin-top: 14px; font-size: 13px; }
.session-sheet { background: var(--document); border-top: 3px solid var(--sage-ink); padding: 16px; align-self: start; }
.session-sheet h2 { font-size: 24px; }
.session-sheet ol { margin: 14px 0 0; padding-left: 25px; }
.session-sheet li { border-top: 1px solid var(--line); padding: 10px 0 10px 4px; }
.folio { margin-top: 20px; border-top: 2px solid var(--ink); }
.folio h2 { font-size: 25px; margin-top: 13px; }
.folio dl { margin-top: 20px; }
.folio dl > div { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2.1fr); gap: 16px; border-top: 1px solid var(--line); padding: 18px 0; }
.folio dt { font-size: 13px; font-weight: 650; }
.folio dd { font-family: var(--serif); font-size: 17px; color: var(--muted); }
.note { font-size: 12px; margin-top: 10px; color: var(--muted); }

@container studio (max-width: 680px) {
  .imprint,.chronology,.workspace-nav,.content,.footer { --inset: 23px; }
  .learn-grid { grid-template-columns: minmax(0, 1fr); gap: 0; margin-top: 20px; }
  .question-block { grid-column: 1; grid-row: 1; padding: 0 0 8px; }
  .question { font-size: 39px; max-width: 15em; }
  .resource-index { grid-column: 1; grid-row: 2; margin-top: 24px; }
  .casefolio { grid-column: 1; grid-row: 3; margin-top: 24px; }
  .casefolio .working-paper { padding: 14px; }
  .casefolio .record { font-size: 13px; }
  .casefolio .record th:first-child { width: 14%; }
}
@container studio (max-width: 420px) {
  .imprint,.chronology,.workspace-nav,.content,.footer { --inset: 15px; }
  .imprint { align-items: start; padding-block: 15px 12px; }
  .brand { font-size: 18px; max-width: 15ch; }
  .utility { padding-top: 0; }
  .chronology-top { align-items: flex-start; flex-direction: column; gap: 6px; }
  .chronology { grid-template-columns: minmax(0, 1fr) auto; }
  .weeks { width: 100%; justify-content: space-between; gap: 3px; }
  .weeks li { min-width: 24px; }
  .chronology-bottom { grid-column: 1/-1; flex-wrap: wrap; align-items: start; gap: 1px 8px; margin-top: 3px; }
  .chronology .journey { grid-column: 1/-1; }
  .workspace-nav { justify-content: space-between; gap: 8px; }
  .workspace-nav .sts-tab { font-size: 13px; min-height: 43px; }
  .content { padding-top: 20px; }
  .module-line { display: block; font-size: 11px; }
  .module-line strong { display: block; }
  .learn-grid { margin-top: 19px; }
  .question { font-size: 32px; line-height: 1.14; letter-spacing: -.035em; }
  .deck { margin-top: 13px; font-size: 14px; }
  .reading-link { margin-top: 17px; gap: 8px; }
  .reading-link .small { max-width: none; }
  .resource-index { margin-top: 21px; }
  .index-heading { align-items: flex-start; flex-direction: column; gap: 6px; }
  .index-heading h2 { font-size: 24px; }
  .index-heading p { text-align: left; max-width: none; }
  .stage-row { grid-template-columns: 25px minmax(0, 1fr); gap: 8px; }
  .stage-content { grid-column: 2; }
  .links li { grid-template-columns: minmax(0, 1fr); gap: 1px; padding-bottom: 9px; }
  .links .type { text-align: left; max-width: none; }
  .casefolio { padding: 12px; }
  .casefolio .working-paper { padding: 9px; }
  .casefolio .record { font-size: 11px; }
  .casefolio .record th:first-child { width: 18%; }
  .workspace-heading h1 { font-size: 29px; }
  .split-work { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .source-sheet,.assessment-brief,.session-sheet { padding: 12px; }
  .source-sheet .record { font-size: 11px; }
  .source-sheet .record th:first-child { width: 19%; }
  .source-sheet .record .evidence { width: 36%; }
  .source-sheet .record thead th { font-size: 10px; }
  .source-sheet .record th,.source-sheet .record td { padding: 7px 3px; }
  .assessment > summary { grid-template-columns: minmax(0, 1fr) 67px 40px; gap: 6px; font-size: 12px; }
  .folio dl > div { grid-template-columns: minmax(0, 1fr); gap: 7px; }
  .footer { flex-direction: column; gap: 4px; }
}


.learn-v02 {
  --inset: 25px;
  --gap: 23px;
  --purple: #75499B;
  --purple-hover: #583474;
  --rail-sage: #748B70;
  --rail-marker: #617861;
  --rail-lavender: #E1D5ED;
  --paper-tint: #F2F1E9;
  --under-sheet: #DAE2D4;
  --ink-sage: #485F49;
}
.learn-v02 .sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; border:0; }
.learn-v02 .masthead { background:var(--paper); padding:0 var(--inset); }
.learn-v02 .imprint { padding:10px 0 9px; border-bottom:1px solid var(--rule); align-items:center; }
.learn-v02 .brand { font:400 27px/1.15 var(--serif); letter-spacing:-.035em; }
.learn-v02 .unit { text-align:right; font-size:11px; line-height:1.43; color:var(--ink-sage); margin:0; }
.learn-v02 .chronology { margin-top:13px; padding:11px 18px 13px; border-radius:3px; grid-template-columns: minmax(0,1fr) auto auto; gap:8px 12px; }
.learn-v02 .phase-rail { grid-column:1/-1; min-width:0; }
.learn-v02 .phase-labels { display:grid; grid-template-columns:1fr 1fr auto; color:var(--strip-muted); font-size:10.5px; font-weight:550; margin-bottom:2px; }
.learn-v02 .weeks { position:relative; justify-content:space-between; gap:0; padding:1px 0; min-height:31px; }
.learn-v02 .weeks::before { content:""; height:1px; background:var(--rail-sage); position:absolute; top:50%; left:8px; right:8px; }
.learn-v02 .weeks li { position:relative; display:grid; place-items:center; min-width:17px; min-height:17px; width:17px; height:17px; border-radius:50%; background:var(--rail-marker); color:var(--white); border:0; font-size:10px; font-weight:650; }
.learn-v02 .weeks li[aria-current] { width:27px; height:27px; background:var(--rail-lavender); color:var(--ink); font-size:12px; }
.learn-v02 .weeks li.end-week { background:var(--ink); border:1px solid var(--rail-sage); color:var(--strip-muted); font-size:9px; }
.learn-v02 .selected-week,.learn-v02 .milestone { align-self:center; font-size:12px; font-weight:500; line-height:1.4; }
.learn-v02 .selected-week strong { font-weight:650; }
.learn-v02 .milestone { color:var(--rail-lavender); text-align:right; white-space:nowrap; }
.learn-v02 .milestone a { color:inherit; text-decoration:none; }
.learn-v02 .milestone a:hover { text-decoration:underline; }
.learn-v02 .milestone .weight { white-space:nowrap; }
.learn-v02 .journey { align-self:center; font-size:11px; }
.learn-v02 .journey summary { min-height:22px; padding:2px 0; color:var(--strip-muted); white-space:nowrap; }
.learn-v02 .journey[open] { grid-column:1/-1; border-top:1px solid var(--rail-sage); padding-top:8px; }
.learn-v02 .journey[open] > summary { font-weight:650; }
.learn-v02 .journey:not([open]) .journey-phase { display:none; }
.learn-v02 .journey-phase { padding:11px 0 8px; }
.learn-v02 .journey-phase + .journey-phase { border-top:1px solid var(--rail-sage); }
.learn-v02 .journey-phase h2 { font:400 20px/1.25 var(--serif); color:var(--paper); }
.learn-v02 .journey-phase ol { margin-top:9px; }
.learn-v02 .journey-phase li { padding:6px 0; color:var(--paper); font-size:13px; }
.learn-v02 .journey-phase li[aria-current] { color:var(--rail-lavender); }
.learn-v02 .journey-phase time { color:var(--strip-muted); font-size:11px; margin-left:5px; }
.learn-v02 .journey-module { display:block; color:var(--strip-muted); font-size:12px; }
.learn-v02 .journey-phase p,.learn-v02 .journey-phase a { font-size:12px; }
.learn-v02 .workspace-bar { display:flex; justify-content:space-between; align-items:stretch; gap:10px; border-bottom:1px solid var(--line); }
.learn-v02 .workspace-nav { border:0; padding:0; gap:25px; }
.learn-v02 .workspace-nav .sts-tab { min-height:42px; padding:0 6px; font-size:14px; color:var(--ink-sage); }
.learn-v02 .workspace-nav .sts-tab:first-child { padding-left:0; padding-right:13px; }
.learn-v02 .workspace-nav .sts-tab[aria-current] { color:var(--purple); }
.learn-v02 .utilities { display:flex; align-items:center; gap:19px; }
.learn-v02 .utility { display:inline-flex; align-items:center; min-height:36px; font-size:12px; text-decoration:none; padding:0; color:var(--ink-sage); }
.learn-v02 .utility:hover { text-decoration:underline; }
.learn-v02 .focus-toggle { background:none; border:0; border-radius:0; font-weight:400; cursor:pointer; }
.learn-v02 .focus-toggle[aria-pressed=true] { color:var(--purple); font-weight:650; text-decoration:underline; }
.learn-v02 [hidden] { display:none !important; }
.learn-v02[data-focus-mode] .phase-rail,.learn-v02[data-focus-mode] .journey { display:none; }
.learn-v02[data-focus-mode] .milestone { grid-column:2/-1; }
.learn-v02 .content { padding:17px var(--inset) 30px; }
.learn-v02 .learn-grid { margin:0; display:grid; grid-template-columns:minmax(0,2.15fr) minmax(0,1fr); gap:19px var(--gap); align-items:start; }
.learn-v02 .question-block { padding:0; grid-area:1/1; }
.learn-v02 .module-line { display:block; border:0; padding:0; margin-bottom:14px; color:var(--ink-sage); font-size:11px; line-height:1.45; }
.learn-v02 .module-line strong { display:block; font-size:15px; line-height:1.4; font-weight:540; color:var(--ink); margin-top:3px; }
.learn-v02 .theme-title { color:var(--purple); font-size:13px; font-weight:700; letter-spacing:.005em; margin-bottom:3px; }
.learn-v02 .question { font-size:39px; line-height:1.12; letter-spacing:-.036em; max-width:12.5em; text-wrap:balance; }
.learn-v02 .deck { max-width:44ch; margin-top:6px; color:var(--ink-sage); font-size:15px; line-height:1.43; }
.learn-v02 .reading-link { gap:9px 16px; margin-top:9px; align-items:baseline; }
.learn-v02 .reading-link a { font-size:14px; font-weight:550; display:inline-block; padding:2px 0 4px; }
.learn-v02 .reading-link .index-jump { color:var(--muted); font-size:12px; }
.learn-v02 .case-column { grid-column:2; grid-row:1; border-left:1px solid var(--line); padding-left:22px; margin:7px 0 0; min-width:0; }
.learn-v02 .casefolio { background:none; padding:0; border:0; margin:0; }
.learn-v02 .case-origin { font-size:11px; line-height:1.4; color:var(--ink-sage); margin-bottom:12px; }
.learn-v02 .working-paper { position:relative; isolation:isolate; margin:0 0 10px; background:var(--paper-tint); border:1px solid var(--line); border-top:3px solid var(--ink-sage); padding:9px 11px 7px; }
.learn-v02 .working-paper::before { content:""; position:absolute; z-index:-1; inset:0; background:var(--paper-tint); }
.learn-v02 .working-paper::after { content:""; position:absolute; z-index:-2; height:12px; bottom:-7px; left:9px; right:4px; transform:rotate(-2deg); background:var(--under-sheet); }
.learn-v02 .paper-header { padding-bottom:4px; border-color:var(--rule); }
.learn-v02 .paper-header p.small { margin:0 0 2px; font-size:10px; line-height:1.2; color:var(--ink-sage); }
.learn-v02 .paper-title { font-size:18px; line-height:1.15; }
.learn-v02 .working-paper .record { font-size:10.5px; line-height:1.27; table-layout:fixed; }
.learn-v02 .working-paper .record th,.learn-v02 .working-paper .record td { padding:3px 2px; border-color:var(--line); }
.learn-v02 .working-paper .record th:first-child { width:23%; padding-left:0; text-align:left; }
.learn-v02 .working-paper thead th:first-child { white-space:nowrap; overflow-wrap:normal; }
.learn-v02 .working-paper .record td { padding-right:0; letter-spacing:-.015em; font-size:10px; }
.learn-v02 .working-paper thead th { font-size:10px; color:var(--ink-sage); font-weight:550; }
.learn-v02 .working-paper tbody tr:last-child > * { border-bottom:0; }
.learn-v02 .paper-note { color:var(--ink-sage); font-size:10px; line-height:1.28; margin-top:5px; }
.learn-v02 .case-title { font-size:18px; letter-spacing:-.02em; line-height:1.25; }
.learn-v02 .case-context { margin-top:2px; font-size:10.5px; line-height:1.45; color:var(--ink-sage); }
.learn-v02 .case-action { padding:4px 0; font-size:13px; line-height:1.4; }
.learn-v02 .case-consider { color:var(--muted); font-size:12px; line-height:1.4; margin-top:2px; }
.learn-v02 .case-consider summary { color:var(--purple); font-size:12px; padding:4px 0; }
.learn-v02 .case-consider p { margin-top:8px; }
.learn-v02 .resource-index { grid-column:1/-1; grid-row:2; margin:0; border-top:1.5px solid var(--ink); }
.learn-v02 .index-heading { padding:7px 0 8px; }
.learn-v02 .index-heading h2 { font-size:27px; letter-spacing:-.032em; line-height:1.18; }
.learn-v02 .index-heading p { color:var(--ink-sage); font-size:11px; text-align:right; }
.learn-v02 .completion-note { color:var(--muted); font-size:12px; margin:0 0 8px; }
.learn-v02 .stage-row { grid-template-columns:24px minmax(0,.82fr) minmax(0,1fr); gap:0 10px; align-items:baseline; padding:11px 0 12px; }
.learn-v02 .stage-number { font:600 12px/1.2 var(--sans); color:var(--ink-sage); font-variant-numeric:tabular-nums; }
.learn-v02 .stage-name h3 { font:400 21px/1.18 var(--serif); letter-spacing:-.025em; }
.learn-v02 .stage-name p { font-size:12px; color:var(--ink-sage); margin-top:4px; }
.learn-v02 .links li { font-size:15px; line-height:1.42; gap:3px 10px; padding-bottom:7px; }
.learn-v02 .links li a { font-weight:500; }
.learn-v02 .links .type { font-size:12px; max-width:12ch; line-height:1.4; }
.learn-v02 .links .description { font-size:13px; line-height:1.45; }
.learn-v02 .further { margin-top:7px; font-size:13px; }
.learn-v02 .further summary { font-weight:550; padding-block:5px; }
.learn-v02 .carry { padding:13px 0 0; background:none; border:0; border-top:1px solid var(--line); }
.learn-v02 .carry h2 { font-size:20px; }
.learn-v02 .carry p { font-size:14px; }
.learn-v02 .footer { padding-inline:var(--inset); }

@container studio (max-width:680px) {
  .learn-v02 .masthead,.learn-v02 .content,.learn-v02 .footer { --inset:23px; }
  .learn-v02 .chronology { grid-template-columns:minmax(0,1fr) auto; padding:8px 12px 9px; gap:3px 12px; }
  .learn-v02 .phase-rail { display:none; }
  .learn-v02 .selected-week { grid-column:1; grid-row:1; }
  .learn-v02 .milestone { grid-column:1/-1; grid-row:2; text-align:left; }
  .learn-v02 .journey { grid-column:2; grid-row:1; }
  .learn-v02 .journey[open] { grid-row:3; grid-column:1/-1; }
  .learn-v02[data-focus-mode] .milestone { grid-column:1/-1; }
  .learn-v02 .workspace-nav { gap:16px; }
  .learn-v02 .utilities { gap:13px; }
  .learn-v02 .learn-grid { grid-template-columns:minmax(0,1fr); gap:18px; }
  .learn-v02 .question { font-size:38px; max-width:16em; text-wrap:pretty; }
  .learn-v02 .resource-index { grid-column:1; grid-row:2; }
  .learn-v02 .case-column { grid-column:1; grid-row:3; border:0; border-top:1px solid var(--line); padding:15px 0 0; margin:0; }
  .learn-v02 .casefolio { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:3px 19px; align-items:start; }
  .learn-v02 .case-origin { grid-column:1/-1; }
  .learn-v02 .working-paper { grid-column:1; grid-row:2; margin-bottom:6px; }
  .learn-v02 .case-copy { grid-column:2; grid-row:2; }
  .learn-v02 .case-title { font-size:23px; }
  .learn-v02 .working-paper .record { font-size:12px; }
  .learn-v02 .working-paper .record td { font-size:inherit; }
  .learn-v02 .stage-row { grid-template-columns:24px minmax(0,.58fr) minmax(0,1fr); }
}
@container studio (max-width:420px) {
  .learn-v02 .masthead,.learn-v02 .content,.learn-v02 .footer { --inset:14px; }
  .learn-v02 .imprint { padding:11px 0 9px; gap:9px; align-items:start; }
  .learn-v02 .brand { font-size:22px; max-width:9.8em; line-height:1.07; }
  .learn-v02 .unit { font-size:10px; white-space:nowrap; }
  .learn-v02 .chronology { margin-top:10px; gap:1px 8px; }
  .learn-v02 .milestone { font-size:11px; white-space:normal; }
  .learn-v02 .milestone-prefix { display:none; }
  .learn-v02 .workspace-bar { flex-direction:column; gap:0; }
  .learn-v02 .workspace-nav { width:100%; justify-content:space-between; gap:8px; }
  .learn-v02 .workspace-nav .sts-tab { min-height:39px; font-size:14px; padding-inline:3px; }
  .learn-v02 .workspace-nav .sts-tab:first-child { padding-right:8px; }
  .learn-v02 .utilities { justify-content:flex-end; gap:17px; border-top:1px solid var(--line); }
  .learn-v02 .utility { min-height:28px; font-size:12px; }
  .learn-v02 .content { padding-top:14px; }
  .learn-v02 .module-line { margin-bottom:8px; font-size:11px; }
  .learn-v02 .module-line strong { font-size:14px; margin-top:2px; }
  .learn-v02 .theme-title { font-size:12px; margin-bottom:4px; }
  .learn-v02 .question { font-size:32px; line-height:1.13; letter-spacing:-.034em; max-width:none; }
  .learn-v02 .deck { font-size:15px; margin-top:8px; }
  .learn-v02 .reading-link { margin-top:8px; gap:7px 12px; }
  .learn-v02 .reading-link a { font-size:14px; padding-block:5px; }
  .learn-v02 .reading-link .index-jump { font-size:12px; }
  .learn-v02 .index-heading { flex-direction:column; gap:2px; align-items:start; }
  .learn-v02 .index-heading h2 { font-size:25px; }
  .learn-v02 .index-heading p { text-align:left; }
  .learn-v02 .stage-row { grid-template-columns:23px minmax(0,1fr); gap:5px 9px; padding:11px 0 14px; }
  .learn-v02 .stage-content { grid-column:1/-1; }
  .learn-v02 .stage-name h3 { font-size:21px; }
  .learn-v02 .stage-name p { font-size:12px; }
  .learn-v02 .links li { font-size:15px; line-height:1.48; grid-template-columns:minmax(0,1fr); padding:3px 0 7px; gap:1px; }
  .learn-v02 .links .type { max-width:none; text-align:left; font-size:12px; }
  .learn-v02 .casefolio { display:block; }
  .learn-v02 .working-paper { padding:12px; margin-bottom:14px; }
  .learn-v02 .working-paper .record { font-size:13px; }
  .learn-v02 .working-paper .record th,.learn-v02 .working-paper .record td { padding-block:5px; }
  .learn-v02 .case-title { font-size:22px; }
  .learn-v02 .case-context { font-size:12px; }
  .learn-v02 .case-action,.learn-v02 .case-consider summary { font-size:14px; }
}


[hidden]{display:none!important}
.learn-v02 .focus-toggle:hover{color:var(--purple)}
.learn-v02 .workspace-bar{align-items:stretch}
.learn-v02 .chronology{border-radius:0}
.learn-v02 .content{padding-top:24px}
.learn-v02 .learn-grid{grid-template-columns:minmax(0,1fr) 226px;gap:30px 24px}
.learn-v02 .case-column{margin:0;padding-left:17px}
.learn-v02 .case-context{font-size:11.5px;text-wrap:balance}
.learn-v02 .case-origin,.learn-v02 .theme-title,.learn-v02 .index-heading p,.learn-v02 .module-line span{font-size:10.5px;text-transform:uppercase;letter-spacing:.105em;font-weight:650;line-height:1.5}
.learn-v02 .case-origin{font-size:9.5px;letter-spacing:.085em}
.learn-v02 .module-line strong{font-size:16px;font-weight:500}
.learn-v02 .theme-title{margin-bottom:8px}
.learn-v02 .deck{line-height:1.5;max-width:43ch;margin-top:16px;text-wrap:pretty}
.learn-v02 .reading-link{margin-top:16px;gap:8px 20px}
.learn-v02 .reading-link a:first-child{font-weight:650}
.learn-v02 .reading-link a:first-child:after{content:" ↗"}
.learn-v02 .reading-link .index-jump:after{content:" ↓"}
.learn-v02 a{text-decoration-color:color-mix(in srgb,currentColor 52%,transparent)}
.learn-v02 a:hover{text-decoration-color:currentColor}
.learn-v02 .case-action{margin-top:5px}
.learn-v02 .case-consider summary,.learn-v02 .further summary{min-height:26px}
.learn-v02 .working-paper .record td{font-size:11px}
.learn-v02 .working-paper .record th:first-child{width:40px}
.learn-v02 .index-heading{padding:15px 0 6px}
.learn-v02 .index-heading h2{font-size:31px}
.learn-v02 .completion-note{margin-bottom:15px;font-size:13px}
.learn-v02 .stage-row{grid-template-columns:26px minmax(0,.46fr) minmax(0,1fr);gap:8px;padding:20px 0}
.learn-v02 .stage-name h3{font-size:24px}
.learn-v02 .links li{padding-bottom:10px}
.learn-v02 .links li:last-child{padding-bottom:0}
.learn-v02 .links .type{max-width:15ch}
.learn-v02 .carry{margin-top:16px;padding-top:20px;border-color:var(--ink)}
.learn-v02 .carry p{max-width:63ch;line-height:1.55}
@container studio (max-width:680px){
 .learn-v02 .learn-grid{grid-template-columns:minmax(0,1fr)}
 .learn-v02 .case-column{padding:23px 0 0}
 .learn-v02 .casefolio{gap:8px 28px}
 .learn-v02 .case-context{font-size:13px}
 .learn-v02 .stage-row{grid-template-columns:24px minmax(0,.43fr) minmax(0,1fr)}
 .learn-v02 .links .type{max-width:11ch}
}
@container studio (max-width:530px){
 .learn-v02 .workspace-bar{flex-direction:column;gap:0}
 .learn-v02 .workspace-nav{justify-content:space-between;gap:4px}
 .learn-v02 .utilities{justify-content:end;border-top:1px solid var(--line)}
 .learn-v02 .milestone{white-space:normal}
 .learn-v02 .casefolio{display:block}
 .learn-v02 .stage-row{grid-template-columns:26px minmax(0,1fr);gap:11px}
 .learn-v02 .stage-content{grid-column:1/-1}
 .learn-v02 .links li{grid-template-columns:minmax(0,1fr);gap:2px}
 .learn-v02 .links .type{text-align:left;max-width:none}
 .learn-v02 .reading-link{gap:6px 15px}
 .learn-v02 .index-heading{flex-direction:column;align-items:start;gap:6px}
 .learn-v02 .index-heading h2{font-size:27px}
 .learn-v02 .index-heading p{order:-1}
 .learn-v02 .working-paper .record td{font-size:12px}
 .learn-v02 .case-origin{font-size:10.5px}
 .learn-v02 .content{padding-top:18px}
}
.learn-v02{color:var(--ink)}
.learn-v02 .links li a{text-wrap:pretty}
.learn-v02 .case-consider p{font-size:14px;line-height:1.5}
.learn-v02 .case-consider p:last-child{font-family:var(--serif);font-size:17px;color:var(--ink)}
.learn-v02 .stage-name p{text-wrap:balance}
.learn-v02 .carry p{text-wrap:balance}
@container studio (min-width:531px) and (max-width:680px){
 .learn-v02 .case-title{font-size:26px;text-wrap:balance}
 .learn-v02 .case-context{margin-block:10px}
 .learn-v02 .case-consider summary,.learn-v02 .case-action{font-size:15px}
}

.learn-v02{--ink:#192f29;--paper:#f8f8ee;--purple:#684291;--rail-lavender:#dfccfc;--line:#bdc8b9;--lime:#d5eb89;--sans:"Helvetica Neue",Arial,sans-serif;--display:Baskerville,"Times New Roman",serif;font-family:var(--sans)}
.learn-v02 .imprint{border:0;padding-block:14px}
.learn-v02 .brand{font:700 29px/1 var(--sans);letter-spacing:-.06em}
.learn-v02 .brand i{font:italic 1.21em/.9 var(--display);letter-spacing:-.04em}
.learn-v02 .unit{font-weight:550}
.learn-v02 .chronology{margin:0 calc(-1 * var(--inset));padding-inline:var(--inset)}
.learn-v02 .weeks li[aria-current]{background:var(--lime);font-size:14px}
.learn-v02 .workspace-bar{border-color:var(--ink)}
.learn-v02 .learn-grid{grid-template-columns:minmax(0,1fr) 31%;gap:34px 12px}
.learn-v02 .module-line{display:flex;gap:5px 14px;align-items:baseline;flex-wrap:wrap;margin-bottom:23px}
.learn-v02 .module-line strong{margin:0;font-size:14px;letter-spacing:-.02em}
.learn-v02 .theme-title{display:flex;align-items:center;gap:9px}
.learn-v02 .theme-title:before{content:"";width:28px;height:2px;background:currentColor}
.learn-v02 .question{font:600 7.25cqw/.98 var(--sans);letter-spacing:-.064em;text-wrap:initial;margin-left:-.045em}
.learn-v02 .question span,.learn-v02 .question em{display:block}
.learn-v02 .question em{font:italic 1.34em/.99 var(--display);letter-spacing:-.055em;color:var(--purple);padding-left:12%}
.learn-v02 .deck{font-size:16px;max-width:42ch}
.learn-v02 .reading-link a:first-child{background:var(--ink);color:var(--paper);padding:10px 14px;text-decoration:none}
.learn-v02 .reading-link a:first-child:hover{background:var(--purple)}
.learn-v02 .reading-link a:first-child:after{color:var(--lime);padding-left:6px}
.learn-v02 .case-column{border:0;padding:0;margin-top:48px}
.learn-v02 .case-origin{margin-bottom:30px}
.learn-v02 .folder{position:relative;margin:0 8px 30px 0}
.learn-v02 .folder:before,.learn-v02 .folder:after{content:"";position:absolute;inset:0 -3px -8px -5px;transform:rotate(4deg);background:#c0cea8;box-shadow:0 5px 10px #162f231a}
.learn-v02 .folder:after{inset:-5px 0 -5px -1px;background:#dfd0ef;transform:rotate(1deg)}
.learn-v02 .working-paper{margin:0;padding:16px 12px 10px;transform:rotate(-3deg);z-index:1;border:1px solid #d1ceba;box-shadow:1px 3px 6px #22382426,0 12px 14px -9px #3445244d}
.learn-v02 .working-paper:before{background:linear-gradient(105deg,#eeecda,#fffdf3 23%,#f3f1e4 83%,#faf9ef)}
.learn-v02 .working-paper:after{inset:-10px 13px auto auto;width:12px;height:34px;border:2px solid #858781;border-bottom-color:#686962;box-shadow:1px 1px 1px #2f342c48,inset 1px 1px 1px #30352c33;border-radius:12px;background:none;transform:rotate(10deg);z-index:2}
.learn-v02 .paper-title{font-size:19px;letter-spacing:-.04em;padding-top:3px}
.learn-v02 .paper-header svg{display:block;width:100%;margin-block:7px}
.learn-v02 .working-paper .record :is(td,th){padding-block:4px}
.learn-v02 .paper-note{font-style:italic}
.learn-v02 .case-title{font:600 20px/1.05 var(--sans);letter-spacing:-.045em}
.learn-v02 .case-context{margin-top:6px}
.learn-v02 .resource-index{border:0}
.learn-v02 .index-heading{background:var(--ink);margin-inline:calc(-1 * var(--inset));padding:15px var(--inset);color:var(--paper);align-items:center}
.learn-v02 .index-heading h2{font:600 34px/1.1 var(--sans);letter-spacing:-.055em}
.learn-v02 .index-heading p{color:var(--lime)}
.learn-v02 .completion-note{margin:12px 0}
.learn-v02 .stage-row{grid-template-columns:58px minmax(0,.45fr) minmax(0,1fr);border-color:var(--rule);padding-block:23px;align-items:start}
.learn-v02 .stage-number{font:italic 46px/.9 var(--display);letter-spacing:-.075em;color:var(--purple)}
.learn-v02 .stage-name h3{font:600 26px/1.05 var(--sans);letter-spacing:-.05em}
.learn-v02 .links li{padding:7px 0;border-bottom:1px solid var(--line)}
.learn-v02 .links li:first-child{padding-top:0}
.learn-v02 .links li:last-child{border:0;padding-bottom:0}
.learn-v02 .links li a{font-weight:550}
.learn-v02 .carry{padding:24px var(--inset);margin:10px calc(-1 * var(--inset)) -30px;background:#e3d9ef;border:0}
.learn-v02 .carry h2{font:650 12px var(--sans);letter-spacing:.06em;text-transform:uppercase}
.learn-v02 .carry p{font:italic 28px/1.13 var(--display);letter-spacing:-.02em;max-width:44ch}
@container studio (max-width:680px){
 .learn-v02 .learn-grid{grid-template-columns:minmax(0,1fr)}
 .learn-v02 .question{font-size:8.6cqw}
 .learn-v02 .question span:nth-last-child(2),.learn-v02 .question span:last-child{display:inline}
 .learn-v02 .deck{max-width:48ch}
 .learn-v02 .case-column{margin:0;padding:18px 0 0;border-top:1px solid var(--rule)}
 .learn-v02 .case-copy{padding-top:15px}
 .learn-v02 .stage-row{grid-template-columns:44px minmax(0,.42fr) minmax(0,1fr)}
 .learn-v02 .stage-number{font-size:37px}
 .learn-v02 .stage-name h3{font-size:22px}
}
@container studio (max-width:530px){
 .learn-v02 .brand{font-size:22px}
 .learn-v02 .index-heading{align-items:start}
 .learn-v02 .index-heading h2{font-size:28px}
 .learn-v02 .stage-row{grid-template-columns:45px 1fr;gap:14px 8px}
 .learn-v02 .question{font-size:10.65cqw}
 .learn-v02 .question span:nth-last-child(2),.learn-v02 .question span:last-child{display:block}
 .learn-v02 .folder{margin:0 auto 16px;width:90%;max-width:290px}
 .learn-v02 .module-line{margin-bottom:15px}
 .learn-v02 .carry p{font-size:24px}
}
.learn-v02 .question{letter-spacing:-.046em}
.learn-v02 .brand,.learn-v02 .index-heading h2,.learn-v02 .stage-name h3,.learn-v02 .case-title{letter-spacing:-.039em}
.learn-v02 .index-heading p{max-width:none}
.learn-v02 .folder{width:92%}
.learn-v02 .case-title{font-size:19px}
@container studio (max-width:530px){
 .learn-v02 .folder{width:86%}
 .learn-v02 .case-title{font-size:22px}
}
@container studio (max-width:420px){.learn-v02 .chronology{--inset:14px}}




.reason-v01 .reason-intro { margin-bottom:15px; }
.reason-v01 .reason-context { display:flex; justify-content:space-between; align-items:baseline; gap:12px; margin-bottom:11px; }
.reason-v01 .micro-label { font-size:11.5px; color:var(--ink-sage); line-height:1.45; }
.reason-v01 .reason-context a { font-size:13px; flex:none; }
.reason-v01 .reason-intro .theme-title { margin-bottom:5px; }
.reason-v01 .theme-title span { color:var(--muted); font-weight:400; }
.reason-v01 h1 { font:400 34px/1.12 var(--serif); letter-spacing:-.037em; max-width:none; text-wrap:pretty; }
.reason-v01 .case-provenance { color:var(--ink-sage); font-size:12px; margin-top:7px; }
.reason-v01 .reason-stages { display:grid; grid-template-columns:1fr 1fr 1fr; border-top:1px solid var(--rule); border-bottom:1px solid var(--line); margin-bottom:20px; }
.reason-v01 .reason-stages .text-btn { display:flex; gap:8px; align-items:center; padding:8px 12px 6px; min-height:46px; text-decoration:none; font-size:15px; font-weight:550; color:var(--ink-sage); border-bottom:3px solid transparent; }
.reason-v01 .reason-stages .text-btn + a { border-left:1px solid var(--line); }
.reason-v01 .reason-stages .text-btn[aria-current] { border-bottom-color:var(--purple); color:var(--purple); background:var(--paper-tint); font-weight:700; }
.reason-v01 .stage-ordinal { font-size:11px; font-weight:550; font-variant-numeric:tabular-nums; }
.reason-v01 .reason-stages .text-btn:hover { text-decoration:underline; }
.reason-v01 .reason-stage:focus { outline:none; }
.reason-v01 .section-intro { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; margin-bottom:12px; }
.reason-v01 .section-intro > div { min-width:0; }
.reason-v01 .section-intro .micro-label { display:none; }
.reason-v01 .section-intro h2 { font:400 25px/1.18 var(--serif); letter-spacing:-.025em; }
.reason-v01 #reconsider .section-intro h2 { font-size:31px; max-width:24ch; line-height:1.13; }
.reason-v01 .stage-aside { max-width:20ch; font-size:11.5px; color:var(--ink-sage); text-align:right; flex:none; }
.reason-v01 #activate .stage-aside { display:none; }
.reason-v01 .situation { max-width:69ch; font-size:15px; line-height:1.52; margin:0 0 17px; }


.reason-v01 .source-folio { position:relative; isolation:isolate; margin:0 0 16px; padding:18px 20px 15px; background:var(--paper-tint); border:1px solid var(--line); border-top:3px solid var(--ink-sage); min-width:0; }
.reason-v01 .source-folio::before { content:""; position:absolute; z-index:-1; inset:0; background:var(--paper-tint); }
.reason-v01 .source-folio::after { content:""; position:absolute; z-index:-2; height:11px; bottom:-6px; left:12px; right:6px; background:var(--under-sheet); transform:rotate(-.5deg); }
.reason-v01 .source-heading { display:flex; align-items:flex-start; justify-content:space-between; gap:18px; border-bottom:1px solid var(--rule); padding-bottom:11px; }
.reason-v01 .source-heading > div { min-width:0; }
.reason-v01 .source-heading h3 { font:400 27px/1.12 var(--serif); letter-spacing:-.035em; margin:4px 0 5px; }
.reason-v01 .document-subtitle { font-size:13px; color:var(--ink-sage); }
.reason-v01 .source-stamp { font-size:11px; text-align:right; color:var(--ink-sage); line-height:1.42; flex:none; }
.reason-v01 .source-record { border-collapse:collapse; width:100%; table-layout:fixed; text-align:left; font-size:15px; line-height:1.4; }
.reason-v01 .source-record th,.reason-v01 .source-record td { padding:11px 9px 11px 0; border-bottom:1px solid var(--line); font-weight:400; vertical-align:top; overflow-wrap:break-word; }
.reason-v01 .source-record tr > :last-child { padding-right:0; }
.reason-v01 .source-record thead th { font-size:12px; color:var(--ink-sage); font-weight:650; padding-block:8px; }
.reason-v01 .source-record tbody th { font-variant-numeric:tabular-nums; }
.reason-v01 .three-field th:first-child { width:11%; }
.reason-v01 .three-field thead th:nth-child(2) { width:55%; }
.reason-v01 .three-field thead th:nth-child(3) { width:34%; }
.reason-v01 .two-field thead th:first-child { width:65%; }
.reason-v01 .source-record .field-label { display:none; }
.reason-v01 .source-record .field-value { display:block; }
.reason-v01 .source-folio figcaption { font-size:12px; color:var(--ink-sage); margin-top:11px; }
.reason-v01 .response-records { margin-top:3px; }
.reason-v01 .response-row { display:grid; grid-template-columns:31px minmax(0,1fr); gap:12px; align-items:start; padding:13px 0; border-bottom:1px solid var(--line); }
.reason-v01 .response-letter { font:400 19px/1.3 var(--serif); }
.reason-v01 .response-row p { font-size:15px; line-height:1.45; }
.reason-v01 .disclosure { border-top:1px solid var(--line); }
.reason-v01 .disclosure summary { color:var(--purple); font-size:14px; font-weight:550; padding:10px 0; min-height:42px; }
.reason-v01 .disclosure summary:hover { text-decoration:underline; }
.reason-v01 .disclosure:not([open]) > :not(summary) { display:none; }
.reason-v01 .source-folio .full-record { margin-top:10px; }
.reason-v01 .document-meta { font-size:12px; color:var(--ink-sage); margin-bottom:8px; }
.reason-v01 .observations { margin:0 0 20px; border-bottom:1px solid var(--line); }
.reason-v01 .observation-list { padding-bottom:9px; }
.reason-v01 .observation-list > div { display:grid; grid-template-columns:minmax(0,.65fr) minmax(0,1.6fr); gap:11px; padding:10px 0; border-top:1px solid var(--line); }
.reason-v01 .observation-list dt { color:var(--ink-sage); font-size:13px; font-weight:650; }
.reason-v01 .observation-list dd { font-size:14px; margin:0; }


.reason-v01 .judgement-workspace,.reason-v01 .reflection-leaf { border-top:1.5px solid var(--ink); }
.reason-v01 .working-heading { display:flex; gap:12px; justify-content:space-between; align-items:baseline; margin:0 0 16px; padding-top:10px; }
.reason-v01 .working-heading h2 { font:400 25px/1.2 var(--serif); letter-spacing:-.025em; }
.reason-v01 .working-heading p { font-size:12px; color:var(--ink-sage); }
.reason-v01 .working-grid { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.22fr); gap:23px; align-items:start; }
.reason-v01 .lens-column { min-width:0; }
.reason-v01 fieldset { padding:0; margin:0; border:0; min-width:0; }
.reason-v01 fieldset legend { font:400 19px/1.25 var(--serif); padding:0 0 9px; margin:0; color:var(--ink); }
.reason-v01 .reason-choice { display:flex; min-height:42px; align-items:baseline; gap:10px; padding:8px 0; font-size:14px; line-height:1.45; border-top:1px solid var(--line); cursor:pointer; }
.reason-v01 .reason-choice input { margin:0; accent-color:var(--purple); flex:none; }
.reason-v01 .reason-choice span { min-width:0; }
.reason-v01 .reason-choice:has(input:checked) { font-weight:650; color:var(--purple); }
.reason-v01 .lens-prompt { color:var(--ink-sage); margin-top:11px; padding:10px 12px; font-size:14px; line-height:1.5; border-left:2px solid var(--rail-marker); background:var(--paper-tint); }
.reason-v01 .writing-column { border-left:1px solid var(--line); padding-left:21px; min-width:0; }
.reason-v01 .writing-column label { font-size:15px; font-weight:650; display:block; margin-bottom:8px; }
.reason-v01 .optional { font:400 12px/1.3 var(--sans); color:var(--muted); }
.reason-v01 textarea { display:block; border:1px solid var(--rule); min-height:156px; background:var(--paper); padding:11px; font:400 15px/1.5 var(--sans); border-radius:0; }
.reason-v01 .privacy { color:var(--muted); font-size:12px; margin-top:8px; line-height:1.45; }
.reason-v01 .stage-footer { display:flex; justify-content:space-between; align-items:baseline; gap:15px; border-top:1px solid var(--line); margin-top:24px; padding-top:11px; }
.reason-v01 .stage-footer a { color:var(--purple); font-size:14px; font-weight:600; padding:7px 0; }


.reason-v01 .evidence-spread { display:grid; grid-template-columns:minmax(0,1.66fr) minmax(0,1fr); gap:23px; align-items:start; }
.reason-v01 .evidence-spread > div { min-width:0; }
.reason-v01 .evidence-folio { margin-bottom:24px; }
.reason-v01 .evidence-folio .source-heading h3 { font-size:25px; }
.reason-v01 .additional-record { border-top:0; }
.reason-v01 .additional-record summary { min-height:43px; padding-block:13px; }
.reason-v01 .evidence-text { border-top:1px solid var(--line); padding-top:12px; }
.reason-v01 .evidence-text p { font:400 18px/1.45 var(--serif); }
.reason-v01 .notes-margin { border-left:1px solid var(--line); padding-left:20px; min-width:0; }
.reason-v01 .margin-heading h3 { font:400 22px/1.2 var(--serif); margin-top:3px; }
.reason-v01 .recorded-notes { margin:13px 0 15px; }
.reason-v01 .recorded-notes > div { padding:10px 0; border-top:1px solid var(--line); }
.reason-v01 .recorded-notes dt { font-size:12px; color:var(--ink-sage); font-weight:650; margin-bottom:5px; }
.reason-v01 .recorded-notes dd { margin:0; }
.reason-v01 .recorded-text { white-space:pre-wrap; overflow-wrap:anywhere; font:400 17px/1.45 var(--serif); color:var(--ink); }
.reason-v01 .recorded-text[data-empty=true] { color:var(--muted); font-style:italic; font-size:15px; }
.reason-v01 .notes-margin > a,.reason-v01 .initial-folio a { font-size:13px; }
.reason-v01 .resource-connection { border-top:1px solid var(--rule); padding-top:12px; }
.reason-v01 .resource-connection h3 { font:400 20px/1.25 var(--serif); margin-bottom:5px; }
.reason-v01 .resource-connection p { font-size:12px; color:var(--ink-sage); margin-bottom:8px; }
.reason-v01 .resource-connection a { font-size:14px; font-weight:550; }


.reason-v01 .reconsider-spread { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.2fr); gap:23px; align-items:start; margin:19px 0 25px; }
.reason-v01 .initial-folio { background:var(--paper-tint); border-top:3px solid var(--ink-sage); padding:13px 15px 15px; min-width:0; }
.reason-v01 .initial-folio h3 { font:400 23px/1.2 var(--serif); margin-top:2px; }
.reason-v01 .earlier-evidence { margin-top:5px; }
.reason-v01 .current-judgement { min-width:0; }
.reason-v01 .current-judgement legend { font-size:23px; padding-top:5px; }
.reason-v01 .reflection-leaf { margin-top:10px; }
.reason-v01 .reflection-leaf textarea { min-height:170px; }
.reason-v01 .journal-handoff { display:flex; justify-content:space-between; align-items:center; gap:16px; border-top:1px solid var(--line); margin-top:21px; padding-top:13px; }
.reason-v01 .journal-handoff h3 { font:400 20px/1.2 var(--serif); margin-bottom:5px; }
.reason-v01 .journal-handoff p { font-size:12px; color:var(--muted); max-width:52ch; }
.reason-v01 .journal-handoff a { min-width:fit-content; font-size:14px; font-weight:550; }

@container studio (max-width:680px) {
  .reason-v01 h1 { font-size:32px; }
  .reason-v01 .source-folio { padding:15px 16px 13px; }
  .reason-v01 .source-record { font-size:14.5px; }
  .reason-v01 .source-record th,.reason-v01 .source-record td { padding:10px 6px 10px 0; }
  .reason-v01 .working-grid,.reason-v01 .evidence-spread,.reason-v01 .reconsider-spread { gap:18px; }
  .reason-v01 .writing-column,.reason-v01 .notes-margin { padding-left:16px; }
  .reason-v01 .evidence-folio .source-heading h3 { font-size:23px; }
  .reason-v01 .source-stamp { font-size:10.5px; }
}
@container studio (max-width:500px) {
  .reason-v01 .reason-context { gap:7px; flex-wrap:wrap; margin-bottom:7px; }
  .reason-v01 .reason-context a { font-size:12px; }
  .reason-v01 .reason-context .back-learn { display:none; }
  .reason-v01 .theme-context { display:none; }
  .reason-v01 h1 { font-size:30px; line-height:1.12; max-width:none; }
  .reason-v01 .case-provenance { font-size:12px; }
  .reason-v01 .reason-stages { margin-bottom:16px; }
  .reason-v01 .reason-stages .text-btn { gap:3px; flex-direction:column; justify-content:center; align-items:start; padding:6px 7px; font-size:13px; line-height:1.25; min-height:46px; }
  .reason-v01 .stage-ordinal { font-size:10px; }
  .reason-v01 .section-intro { flex-direction:column; align-items:start; gap:3px; }
  .reason-v01 .section-intro h2 { font-size:23px; }
  .reason-v01 #reconsider .section-intro h2 { font-size:26px; max-width:none; }
  .reason-v01 .stage-aside { display:none; }
  .reason-v01 .situation { font-size:14.5px; line-height:1.47; margin-bottom:15px; }
  .reason-v01 .source-folio { padding:13px 13px 12px; }
  .reason-v01 .source-heading { gap:9px; }
  .reason-v01 .source-heading h3 { font-size:25px; }
  .reason-v01 .source-heading .micro-label { font-size:10px; }
  .reason-v01 .source-stamp { display:none; }
  .reason-v01 .document-subtitle { font-size:12px; }
  .reason-v01 .source-record { display:block; table-layout:auto; font-size:15px; }
  .reason-v01 .source-record thead { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
  .reason-v01 .source-record tbody { display:block; }
  .reason-v01 .source-record tbody tr { display:block; border-bottom:1px solid var(--rule); padding:12px 0 10px; }
  .reason-v01 .source-record tbody th,.reason-v01 .source-record tbody td { display:block; width:auto; border:0; padding:0; }
  .reason-v01 .source-record .field-label { display:block; color:var(--ink-sage); font-size:11px; font-weight:650; margin:6px 0 2px; }
  .reason-v01 .source-record .field-value { line-height:1.42; }
  .reason-v01 .three-field tbody th { display:flex; align-items:baseline; gap:6px; width:100%; border-bottom:0; padding:0 0 3px; margin-bottom:5px; }
  .reason-v01 .three-field tbody th .field-label { font-size:13px; margin:0; }
  .reason-v01 .three-field tbody th .field-value { font-weight:650; font-size:13px; color:var(--ink-sage); }
  .reason-v01 .response-row { grid-template-columns:21px minmax(0,1fr); gap:8px; }
  .reason-v01 .observations { margin-bottom:19px; }
  .reason-v01 .observation-list > div { grid-template-columns:1fr; gap:4px; }
  .reason-v01 .working-heading { flex-direction:column; align-items:start; gap:4px; margin-bottom:12px; }
  .reason-v01 .working-heading h2 { font-size:24px; }
  .reason-v01 .working-grid,.reason-v01 .evidence-spread,.reason-v01 .reconsider-spread { grid-template-columns:minmax(0,1fr); gap:20px; }
  .reason-v01 .writing-column,.reason-v01 .notes-margin { padding:14px 0 0; border-left:0; border-top:1px solid var(--line); }
  .reason-v01 fieldset legend { font-size:20px; }
  .reason-v01 .reason-choice { min-height:44px; font-size:15px; }
  .reason-v01 .current-judgement legend { font-size:22px; }
  .reason-v01 .journal-handoff { flex-direction:column; align-items:start; gap:8px; }
  .reason-v01 .stage-footer { margin-top:18px; }
}





.assess-v01 .assess-intro { margin-bottom:17px; }
.assess-v01 .assess-context { display:flex; gap:12px; justify-content:space-between; align-items:baseline; margin-bottom:10px; }
.assess-v01 .micro-label { color:var(--ink-sage); font-size:11.5px; line-height:1.45; }
.assess-v01 .assess-context a { font-size:13px; white-space:nowrap; }
.assess-v01 .assess-intro .theme-title { margin-bottom:4px; }
.assess-v01 h1 { font:400 36px/1.12 var(--serif); letter-spacing:-.035em; }
.assess-v01 .assess-deck { display:flex; align-items:baseline; justify-content:space-between; gap:8px 15px; font-size:15px; line-height:1.45; color:var(--ink-sage); margin-top:6px; }
.assess-v01 .assess-deck a { font-size:13px; font-weight:550; white-space:nowrap; }


.assess-v01 .task-schedule { border-top:1.5px solid var(--ink); margin-bottom:20px; }
.assess-v01 .schedule-heading { display:flex; align-items:baseline; justify-content:space-between; gap:12px; padding:9px 0 11px; }
.assess-v01 .schedule-heading h2 { font:400 25px/1.2 var(--serif); letter-spacing:-.026em; }
.assess-v01 .schedule-heading p { color:var(--ink-sage); font-size:11.5px; }
.assess-v01 .schedule-columns,.assess-v01 .schedule-row { display:grid; grid-template-columns:minmax(0,1fr) 118px 74px; gap:12px; align-items:center; }
.assess-v01 .schedule-columns { padding:0 13px 7px 0; color:var(--ink-sage); font-size:12px; font-weight:550; border-bottom:1px solid var(--rule); }
.assess-v01 .schedule-columns span:last-child { text-align:right; }
.assess-v01 .schedule-row { padding:11px 13px 11px 0; min-height:49px; border-bottom:1px solid var(--line); color:var(--ink); text-decoration:none; font-size:15px; line-height:1.32; position:relative; }
.assess-v01 .schedule-row:hover { color:var(--purple); background:var(--paper-tint); }
.assess-v01 .schedule-row[aria-current=true] { background:var(--paper-tint); color:var(--purple); padding-left:13px; }
.assess-v01 .schedule-row[aria-current=true]::before { content:""; position:absolute; top:0; bottom:0; left:0; width:3px; background:var(--purple); }
.assess-v01 .task-index-code strong { font-size:15px; font-weight:650; }
.assess-v01 .milestone-label { display:inline-block; color:var(--ink-sage); font-size:11px; margin-left:9px; line-height:1.4; }
.assess-v01 .schedule-row time { font-variant-numeric:tabular-nums; white-space:nowrap; font-size:14px; }
.assess-v01 .task-weight { text-align:right; font-variant-numeric:tabular-nums; font-size:15px; font-weight:650; }
.assess-v01 .task-workbench { min-width:0; }
.assess-v01 .task-brief { min-width:0; }
.assess-v01 .task-brief:focus { outline:none; }


.assess-v01 .brief-folio { position:relative; isolation:isolate; background:var(--paper-tint); border:1px solid var(--line); border-top:3px solid var(--ink-sage); padding:18px 20px 16px; }
.assess-v01 .brief-folio::before { content:""; position:absolute; z-index:-1; inset:0; background:var(--paper-tint); }
.assess-v01 .brief-folio::after { content:""; position:absolute; z-index:-2; height:10px; bottom:-6px; left:12px; right:6px; transform:rotate(-.4deg); background:var(--under-sheet); }
.assess-v01 .brief-spread { display:grid; grid-template-columns:minmax(0,1.75fr) minmax(0,1fr); gap:20px; align-items:start; }
.assess-v01 .brief-spread > div { min-width:0; }
.assess-v01 .brief-spread h2 { font:400 30px/1.13 var(--serif); letter-spacing:-.032em; margin:6px 0 8px; text-wrap:pretty; }
.assess-v01 .formal-title { color:var(--ink-sage); font-size:14px; line-height:1.47; max-width:46ch; }
.assess-v01 .brief-meta { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:11px; border-left:1px solid var(--line); padding-left:17px; }
.assess-v01 .brief-meta > div + div { border-left:1px solid var(--line); padding-left:10px; }
.assess-v01 .brief-meta dt { color:var(--ink-sage); font-size:11.5px; font-weight:550; margin-bottom:2px; }
.assess-v01 .brief-meta dd { font:400 19px/1.2 var(--serif); letter-spacing:-.02em; font-variant-numeric:tabular-nums; }
.assess-v01 .brief-meta dd span { display:block; color:var(--ink-sage); font:400 12px/1.4 var(--sans); margin-top:3px; }
.assess-v01 .mandatory { border-top:1px solid var(--rule); margin-top:15px; padding:12px 0 0; }
.assess-v01 .mandatory h3 { font-size:14px; font-weight:650; color:var(--ink); margin-bottom:4px; }
.assess-v01 .mandatory p { font-size:14px; line-height:1.48; }


.assess-v01 .official-index { margin-top:21px; border-top:1.5px solid var(--ink); }
.assess-v01 .official-heading { display:flex; align-items:baseline; justify-content:space-between; gap:15px; padding:9px 0 11px; }
.assess-v01 .official-heading h3 { font:400 25px/1.2 var(--serif); letter-spacing:-.025em; }
.assess-v01 .official-heading p { color:var(--ink-sage); font-size:11.5px; flex:none; }
.assess-v01 .document-spread { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:23px; align-items:start; }
.assess-v01 .document-group { min-width:0; }
.assess-v01 .document-group h4 { font-size:12.5px; color:var(--ink-sage); font-weight:650; margin:0 0 7px; }
.assess-v01 .action-group { border-left:1px solid var(--line); padding-left:20px; }
.assess-v01 .support-index { margin-top:19px; border-top:1px solid var(--rule); }
.assess-v01 .task-disclosure { border-bottom:1px solid var(--line); }
.assess-v01 .task-disclosure summary { color:var(--purple); font-size:14px; font-weight:550; min-height:43px; padding:11px 0; }
.assess-v01 .task-disclosure summary:hover { text-decoration:underline; }
.assess-v01 .task-disclosure:not([open]) > :not(summary) { display:none; }
.assess-v01 .task-disclosure ul { margin:0 0 13px; padding-left:20px; }
.assess-v01 .task-disclosure li { font-size:14px; line-height:1.5; margin:5px 0; }
.assess-v01 .connection-note { color:var(--muted); font-size:12px; margin:0 0 14px; }
.assess-v01 .task-footer { display:flex; justify-content:space-between; align-items:baseline; gap:15px; margin-top:16px; }
.assess-v01 .task-footer a { font-size:13.5px; font-weight:550; }
.assess-v01 .task-footer p { font-size:12px; color:var(--muted); text-align:right; }

@container studio (max-width:680px) {
  .assess-v01 h1 { font-size:34px; }
  .assess-v01 .schedule-columns,.assess-v01 .schedule-row { grid-template-columns:minmax(0,1fr) 100px 64px; }
  .assess-v01 .brief-folio { padding:15px 16px 14px; }
  .assess-v01 .brief-spread { gap:11px; grid-template-columns:minmax(0,1fr); }
  .assess-v01 .brief-spread h2 { font-size:28px; }
  .assess-v01 .brief-meta { grid-template-columns:minmax(0,1fr) minmax(0,.6fr); border-top:1px solid var(--line); border-left:0; padding:10px 0 0; gap:10px; }
  .assess-v01 .brief-meta > div + div { padding-left:12px; }
  .assess-v01 .brief-meta dd { font-size:19px; }
  .assess-v01 .document-spread { gap:18px; }
  .assess-v01 .action-group { padding-left:15px; }
}
@container studio (max-width:500px) {
  .assess-v01 .assess-intro { margin-bottom:16px; }
  .assess-v01 .assess-context { margin-bottom:8px; }
  .assess-v01 .back-learn { display:none; }
  .assess-v01 h1 { font-size:30px; line-height:1.13; }
  .assess-v01 .assess-deck { font-size:14px; flex-wrap:wrap; gap:5px; }
  .assess-v01 .schedule-heading { gap:5px; align-items:baseline; }
  .assess-v01 .schedule-heading h2 { font-size:23px; }
  .assess-v01 .schedule-heading p { font-size:10.5px; text-align:right; white-space:nowrap; }
  .assess-v01 .schedule-columns,.assess-v01 .schedule-row { grid-template-columns:minmax(0,1fr) 66px 44px; gap:7px; padding-right:6px; }
  .assess-v01 .schedule-columns { font-size:11px; }
  .assess-v01 .schedule-row { min-height:47px; padding-block:9px; }
  .assess-v01 .schedule-row[aria-current=true] { padding-left:8px; }
  .assess-v01 .task-index-code strong { font-size:14px; }
  .assess-v01 .milestone-label { font-size:10.5px; display:block; margin:3px 0 0; }
  .assess-v01 .schedule-row time,.assess-v01 .task-weight { font-size:13px; }
  .assess-v01 .task-schedule { margin-bottom:20px; }
  .assess-v01 .brief-folio { padding:13px 13px 12px; }
  .assess-v01 .brief-spread { grid-template-columns:minmax(0,1fr); gap:13px; }
  .assess-v01 .brief-spread h2 { font-size:27px; line-height:1.13; }
  .assess-v01 .formal-title { font-size:14px; }
  .assess-v01 .brief-meta { display:grid; grid-template-columns:minmax(0,1.5fr) minmax(0,1fr); gap:12px; border-left:0; border-top:1px solid var(--line); padding:11px 0 0; }
  .assess-v01 .brief-meta > div + div { border-top:0; border-left:1px solid var(--line); padding:0 0 0 12px; margin:0; }
  .assess-v01 .brief-meta dd { font-size:18px; }
  .assess-v01 .brief-meta dd span { font-size:11.5px; }
  .assess-v01 .mandatory { margin-top:13px; }
  .assess-v01 .mandatory p { font-size:14px; }
  .assess-v01 .official-index { margin-top:21px; }
  .assess-v01 .official-heading { flex-direction:column; align-items:start; gap:3px; }
  .assess-v01 .official-heading h3 { font-size:24px; }
  .assess-v01 .document-spread { grid-template-columns:minmax(0,1fr); gap:13px; }
  .assess-v01 .action-group { border-left:0; padding-left:0; }
  .assess-v01 .task-footer { flex-direction:column; align-items:start; gap:6px; }
  .assess-v01 .task-footer p { text-align:left; }
}





.plan-v01 h1 {font:400 38px/1.12 var(--serif);letter-spacing:-.04em;margin:4px 0 7px}
.plan-v01 .plan-intro {margin-bottom:23px}
.plan-v01 .plan-intro > p:not(.folio-label) {font-size:15px;line-height:1.46;color:var(--ink-sage);max-width:63ch}
.plan-v01 .folio-label {font-size:11.5px;color:var(--ink-sage);line-height:1.42}
.plan-v01 .plan-intro .example-note {margin-top:7px;font-size:11.5px!important;color:var(--muted)!important}
.plan-v01 .planning-spread {display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.9fr);gap:23px;align-items:start}
.plan-v01 .plan-controls {border-top:1px solid var(--ink);padding-top:11px}
.plan-v01 .plan-controls h2 {font:400 24px/1.2 var(--serif);letter-spacing:-.025em;margin-bottom:16px}
.plan-v01 fieldset {min-width:0;border:0;padding:0;margin:0 0 17px}
.plan-v01 legend {font-size:13px;font-weight:650;padding:0 0 6px;color:var(--ink)}
.plan-v01 legend span {font-size:11px;font-weight:500;color:var(--ink-sage);padding-right:5px}
.plan-v01 .intention-options {border-top:1px solid var(--line)}
.plan-v01 .plan-choice {position:relative;display:flex;min-height:42px;gap:7px;align-items:center;padding:6px 5px;font-size:13px;line-height:1.3;border-bottom:1px solid var(--line);cursor:pointer}
.plan-v01 .plan-choice input {margin:0;flex:none;accent-color:var(--purple)}
.plan-v01 .plan-choice:has(input:checked) {background:var(--paper-tint);color:var(--purple);font-weight:650}
.plan-v01 .plan-choice:has(input:focus-visible) {outline:2px solid var(--purple);outline-offset:-2px}
.plan-v01 .time-options {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
.plan-v01 .time-options .plan-choice {border:1px solid var(--line);padding-inline:6px}
.plan-v01 .plan-note {color:var(--muted);font-size:12px;line-height:1.45}
.plan-v01 .session-folio {position:relative;z-index:0;background:var(--paper-tint);border:1px solid var(--line);border-top:3px solid var(--ink-sage);padding:16px 18px 14px;min-width:0}
.plan-v01 .session-folio::after {content:"";position:absolute;left:9px;right:6px;bottom:-6px;height:5px;z-index:-1;background:var(--under-sheet);transform:rotate(-.35deg)}
.plan-v01 .session-head {padding-bottom:12px;border-bottom:1px solid var(--rule)}
.plan-v01 .session-head h2 {font:400 29px/1.14 var(--serif);letter-spacing:-.03em;margin:4px 0 0}
.plan-v01 .session-meta {font-size:13px;font-weight:650;color:var(--ink-sage);margin-top:7px}
.plan-v01 .session-empty {padding:21px 0 24px;max-width:35ch}
.plan-v01 .session-empty h3 {font:400 21px/1.2 var(--serif);margin-bottom:7px}
.plan-v01 .session-empty p {font-size:14px;color:var(--muted)}
.plan-v01 .session-sequence {list-style:none;margin:0;padding:0}
.plan-v01 .session-sequence > li {display:grid;grid-template-columns:32px minmax(0,1fr);gap:10px;padding:12px 0;border-bottom:1px solid var(--line)}
.plan-v01 .action-number {font:400 22px/1.2 var(--serif);color:var(--ink-sage);font-variant-numeric:tabular-nums}
.plan-v01 .action-links {display:flex;flex-wrap:wrap;column-gap:13px;row-gap:4px;margin-top:4px;font-size:13px;line-height:1.45}
.plan-v01 .personal-tick {display:inline-flex;align-items:center;gap:6px;color:var(--ink-sage);font-size:12px;min-height:28px;margin-top:3px;cursor:pointer}
.plan-v01 .personal-tick input {margin:0;accent-color:var(--purple)}
.plan-v01 .session-foot {padding-top:10px}
.plan-v01 .session-foot p,.plan-v01 .preview-notice {color:var(--muted);font-size:12px;line-height:1.42}
.plan-v01 .preview-notice {padding:10px 0;border-bottom:1px solid var(--line)}
.plan-v01 .session-buttons {display:flex;flex-wrap:wrap;gap:6px 13px;margin-top:6px}
.plan-v01 button[data-command] {background:var(--purple);color:var(--paper);border:1px solid var(--purple);border-radius:0;font:650 12.5px/1.4 system-ui,sans-serif;padding:5px 8px;min-height:36px;cursor:pointer}
.plan-v01 button[data-command]:hover {background:var(--purple-hover)}
.plan-v01 button.plan-quiet {background:transparent;color:var(--purple);border:0;padding-inline:0;text-decoration:underline;text-underline-offset:2px}
.plan-v01 button.plan-quiet:hover {background:transparent;color:var(--purple-hover)}
.plan-v01 .confirm-strip {margin-top:11px;border-top:2px solid var(--purple);padding:9px 0 0}
.plan-v01 .confirm-strip p {font-size:13px;margin-bottom:7px}
.plan-v01 .confirm-strip button {margin-right:9px}
.plan-v01 .retained-folio,.plan-v01 .context-notes {margin-top:21px;border-top:1px solid var(--rule);border-bottom:1px solid var(--line)}
.plan-v01 .retained-folio summary,.plan-v01 .context-notes summary {font-weight:650;font-size:14px;color:var(--purple);padding:12px 0;min-height:44px;cursor:pointer}
.plan-v01 .retained-folio summary span {font-size:12px;color:var(--ink-sage);font-weight:400;margin-left:9px}
.plan-v01 .retained-meta,.plan-v01 .retained-folio li {font-size:13px;line-height:1.5}
.plan-v01 .retained-folio li span {color:var(--ink-sage);font-size:12px}
.plan-v01 .context-notes section {padding:12px 0;border-top:1px solid var(--line)}
.plan-v01 .context-notes h3 {font:400 21px/1.2 var(--serif);margin:0 0 6px}
.plan-v01 .context-notes p,.plan-v01 .context-notes dd,.plan-v01 .context-notes dt {font-size:14px;line-height:1.5}
.plan-v01 .context-notes dt {font-weight:650;margin-top:6px}
.plan-v01 .context-notes dd {margin:0 0 6px}
.plan-v01 .sr-only {position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
@container studio (max-width:680px){
 .plan-v01 h1 {font-size:34px}
 .plan-v01 .planning-spread {grid-template-columns:minmax(0,1fr) minmax(0,1.72fr);gap:18px}
 .plan-v01 .session-folio {padding:14px 14px 12px}
 .plan-v01 .session-head h2 {font-size:26px}
 .plan-v01 .session-sequence > li {grid-template-columns:25px minmax(0,1fr);gap:8px}
}
@container studio (max-width:500px){
 .plan-v01 h1 {font-size:30px}
 .plan-v01 .plan-intro {margin-bottom:18px}
 .plan-v01 .planning-spread {grid-template-columns:minmax(0,1fr);gap:18px}
 .plan-v01 .plan-controls h2 {font-size:23px;margin-bottom:12px}
 .plan-v01 .intention-options {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:8px}
 .plan-v01 .intention-options .plan-choice {min-height:52px}
 .plan-v01 .time-options {grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
 .plan-v01 .time-options .plan-choice {gap:3px;padding-inline:3px;font-size:11.5px;white-space:nowrap}
 .plan-v01 fieldset {margin-bottom:12px}
 .plan-v01 .session-sequence > li {padding:11px 0}
 .plan-v01 .session-head h2 {font-size:26px}
}





.notebook-v01 .utility[aria-current="page"] {color:var(--purple);text-decoration:underline;text-underline-offset:3px;font-weight:650}
.notebook-v01 .journal-heading {margin-bottom:18px}
.notebook-v01 .journal-kicker {color:var(--ink-sage);font-size:11.5px;line-height:1.4}
.notebook-v01 h1 {font:400 37px/1.12 var(--serif);letter-spacing:-.035em;margin:4px 0 7px}
.notebook-v01 .journal-heading > p:last-child {color:var(--ink-sage);font-size:15px;line-height:1.45}
.notebook-v01 .journal-toolbar {display:flex;align-items:center;justify-content:space-between;gap:8px 14px;flex-wrap:wrap;padding:6px 0;border-block:1px solid var(--line);margin-bottom:23px}
.notebook-v01 .journal-toolbar p {font-size:12px;color:var(--ink-sage)}
.notebook-v01 .journal-toolbar > div {display:flex;gap:5px 14px;flex-wrap:wrap}
.notebook-v01 .journal-toolbar button {border:0;border-radius:0;background:transparent;color:var(--purple);font:600 12.5px/1.3 system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px;padding:5px 0;min-height:36px;cursor:pointer}
.notebook-v01 .journal-toolbar button:hover {color:var(--purple-hover)}
.notebook-v01 .journal-spread {display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.65fr);gap:23px;align-items:start}
.notebook-v01 .journal-index {border-top:1px solid var(--ink);padding-top:11px;min-width:0}
.notebook-v01 .journal-index h2 {font:400 22px/1.2 var(--serif);margin-bottom:10px}
.notebook-v01 .journal-index ol {list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}
.notebook-v01 .journal-index li {border-bottom:1px solid var(--line)}
.notebook-v01 .journal-index .text-btn {position:relative;display:grid;grid-template-columns:20px minmax(0,1fr);gap:6px;align-content:center;padding:8px 6px;min-height:40px;text-decoration:none;color:var(--ink);font-size:12.5px;line-height:1.32}
.notebook-v01 .journal-index .text-btn:hover {color:var(--purple);text-decoration:underline}
.notebook-v01 .journal-index .text-btn[aria-current="true"] {background:var(--paper-tint);color:var(--purple);font-weight:650}
.notebook-v01 .journal-index .text-btn[aria-current="true"]::before {content:"";position:absolute;inset:0 auto 0 0;width:2px;background:var(--purple)}
.notebook-v01 .week-number {font-variant-numeric:tabular-nums;font-size:11px;color:var(--ink-sage);padding-top:1px}
.notebook-v01 .small-index {display:none}
.notebook-v01 .journal-folio {position:relative;z-index:0;min-width:0;background:var(--paper-tint);border:1px solid var(--line);border-top:3px solid var(--ink-sage);padding:17px 20px 14px}
.notebook-v01 .journal-folio::after {content:"";position:absolute;left:9px;right:6px;bottom:-6px;height:5px;z-index:-1;background:var(--under-sheet);transform:rotate(-.35deg)}
.notebook-v01 .folio-heading {border-bottom:1px solid var(--rule);padding-bottom:12px}
.notebook-v01 .folio-heading h2 {font:400 29px/1.15 var(--serif);letter-spacing:-.028em;margin:4px 0 6px}
.notebook-v01 .case-name {font-size:14px;line-height:1.42}
.notebook-v01 .case-context {font-size:11.5px;color:var(--ink-sage);margin-top:4px}
.notebook-v01 .journal-fields {margin:0}
.notebook-v01 .journal-field {display:grid;grid-template-columns:111px minmax(0,1fr);gap:12px;border-bottom:1px solid var(--line);padding:13px 0}
.notebook-v01 .journal-field dt {color:var(--ink-sage);font-size:12px;line-height:1.4;font-weight:650;margin-top:2px}
.notebook-v01 .journal-field dd {margin:0;min-width:0}
.notebook-v01 .field-prompt {font-size:12px;line-height:1.4;color:var(--muted);margin-bottom:5px}
.notebook-v01 .entry-text {font:400 16.5px/1.48 var(--serif);white-space:pre-wrap;overflow-wrap:anywhere}
.notebook-v01 .entry-missing {font-size:13px;color:var(--muted)}
.notebook-v01 .journal-empty {padding:22px 0 21px;max-width:35ch}
.notebook-v01 .journal-empty h3 {font:400 21px/1.2 var(--serif);margin-bottom:7px}
.notebook-v01 .journal-empty p {font-size:14px;line-height:1.45;color:var(--muted)}
.notebook-v01 .folio-footer {padding-top:10px;font-size:13px}
.notebook-v01 .journal-empty + .folio-footer {border-top:1px solid var(--line)}
.notebook-v01 .journal-note {font-size:12px;line-height:1.48;color:var(--muted);margin-top:23px;max-width:79ch}
.notebook-v01 .sr-only {position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.print-journal {display:none}
@container studio (max-width:680px) {
  .notebook-v01 h1 {font-size:33px}
  .notebook-v01 .journal-spread {grid-template-columns:minmax(0,1fr) minmax(0,2.55fr);gap:18px}
  .notebook-v01 .journal-folio {padding:13px 14px}
  .notebook-v01 .folio-heading h2 {font-size:26px}
  .notebook-v01 .journal-field {grid-template-columns:94px minmax(0,1fr);gap:10px}
}
@container studio (max-width:500px) {
  .notebook-v01 h1 {font-size:30px}
  .notebook-v01 .journal-index {display:none}
  .notebook-v01 .small-index {display:grid;gap:5px;color:var(--ink-sage);font-size:13px;font-weight:650}
  .notebook-v01 .small-index select {width:100%;min-width:0;min-height:44px;box-sizing:border-box;border:1px solid var(--rule);border-radius:0;background:var(--paper);color:var(--ink);font:400 14px/1.4 system-ui,sans-serif;padding:6px}
  .notebook-v01 .journal-spread {grid-template-columns:minmax(0,1fr);gap:14px}
  .notebook-v01 .journal-toolbar {margin-bottom:16px}
  .notebook-v01 .journal-field {grid-template-columns:minmax(0,1fr);gap:5px;padding:12px 0}
  .notebook-v01 .entry-text {font-size:16px}
}
.learn-v02{color:var(--ink);--paper-tint:#f2efe2;--lav:#e3d9ef}
.learn-v02 .brand{letter-spacing:-.039em}
.learn-v02 .chronology{border-radius:0}
.learn-v02 .focus-toggle:hover{color:var(--purple)}
.learn-v02 .content{padding-top:24px}
.learn-v02 .title-art{position:relative}
.learn-v02 .plate{position:absolute;width:31%;right:0;top:50%;transform:translateY(-50%);pointer-events:none;overflow:visible}
.learn-v02 .title-art h1{font:700 7.1cqw/.99 var(--sans);letter-spacing:-.054em;margin:0;max-width:72%;text-wrap:balance}
.learn-v02 .title-art h1 em{display:block;font:italic 1.24em/.99 var(--display);letter-spacing:-.046em;color:var(--purple)}
.learn-v02 .content :is(.reason-context .micro-label,.assess-context .micro-label,.folio-label,.journal-kicker,.theme-title){font:650 10.5px/1.5 var(--sans);letter-spacing:.095em;text-transform:uppercase}
.learn-v02 .content :is(.reason-context,.assess-context,.plan-intro>.folio-label){margin-bottom:21px}
.learn-v02 .content :is(.reason-intro,.plan-intro,.assess-intro,.journal-heading){margin-bottom:26px}
.learn-v02 .content :is(.section-intro h2,.schedule-heading h2,.official-heading h3,.plan-controls h2,.session-head h2,.journal-index h2,.working-heading h2){font:650 clamp(23px,3.6cqw,30px)/1.09 var(--sans);letter-spacing:-.042em}
.learn-v02 .content a{text-underline-offset:3px}
.learn-v02 .content :is(a,button):focus-visible{outline:2px solid #9066c4;outline-offset:2px}
.learn-v02 .content :is(button.sts-btn,.action){border-radius:0;background:var(--ink);color:var(--paper);border:0}
.learn-v02 .content :is(button.sts-btn,.action):hover{background:var(--purple)}
@container studio (max-width:530px){
 .learn-v02 .workspace-bar{flex-direction:column;gap:0}
 .learn-v02 .workspace-nav{justify-content:space-between;gap:4px}
 .learn-v02 .utilities{justify-content:end;border-top:1px solid var(--line)}
 .learn-v02 .milestone{white-space:normal}
 .learn-v02 .brand{font-size:22px}
 .learn-v02 .content{padding-top:17px}
 .learn-v02 .content :is(.reason-context,.assess-context,.plan-intro>.folio-label){margin-bottom:15px}
 .learn-v02 .title-art h1{font-size:8.9cqw}
 .learn-v02 .plate{width:30%}
}
@container studio (max-width:420px){.learn-v02 .chronology{--inset:14px}}
.reason-v01 .theme-title{color:var(--purple);margin-bottom:10px}
.reason-v01 .title-art h1{font-size:6.42cqw}
.reason-v01 .title-art h1 em{font-size:1.21em}
.reason-v01 .case-provenance{font-size:13px;margin-top:13px}
.reason-v01 .reason-stages{margin:0 calc(-1 * var(--inset)) 26px;background:var(--ink);border:none}
.reason-v01 .reason-stages .text-btn{padding:9px 0;justify-content:center;color:var(--paper);border:none;font-size:17px}
.reason-v01 .reason-stages .text-btn+a{border-color:#546a60}
.reason-v01 .reason-stages .text-btn[aria-current]{background:var(--lime);color:var(--ink)}
.reason-v01 .stage-ordinal{font:italic 30px/1 var(--display);color:var(--rail-lavender);letter-spacing:-.04em}
.reason-v01 [aria-current] .stage-ordinal{color:var(--ink)}
.reason-v01 .situation{font:400 16px/1.5 var(--sans);max-width:70ch}
.reason-v01 .source-folio{margin:24px 4px 28px;padding:20px;background:#fffdf4;border:1px solid #cecfc2;box-shadow:1px 4px 9px #21372a23,6px 7px #c2cea9,-5px 11px #e2d7ee}
.reason-v01 .source-folio:before{background:linear-gradient(100deg,#f2efdf,#fffcf2 32%,#f8f5e9)}
.reason-v01 .source-folio:after{inset:-9px 18px auto auto;width:12px;height:34px;border:2px solid #8c8f83;border-radius:8px;background:none;transform:rotate(7deg);box-shadow:1px 2px 2px #0003;z-index:2}
.reason-v01 .source-heading h3{font:italic clamp(27px,4.6cqw,37px)/1.1 var(--display);letter-spacing:-.035em}
.reason-v01 .source-stamp{transform:rotate(-5deg);border:2px double #8863a3;padding:6px 10px;color:#674289;font-weight:600;margin:5px 16px 3px 0}
.reason-v01 .source-record thead th{background:#e3e7d7;color:var(--ink);padding:9px}
.reason-v01 .source-record tbody th .field-value{font:italic 25px/1 var(--display);color:var(--purple)}
.reason-v01 .content :is(.notes-margin,.initial-folio){background:var(--lav);border:0;padding:18px}
.reason-v01 .content .working-heading{padding-top:16px}
.reason-v01 .reason-choice:has(:checked){background:var(--lav)}
.reason-v01 .content textarea{background:repeating-linear-gradient(white 0 26px,#e7e7e1 26px 27px);line-height:27px;padding:6px 10px 10px;border-radius:0}
@container studio (max-width:530px){
 .reason-v01 .reason-stages .text-btn{flex-direction:column;gap:2px;font-size:13px}
 .reason-v01 .stage-ordinal{font-size:22px}
 .reason-v01 .source-folio{padding:14px 11px}
 .reason-v01 .situation{font-size:15px}
 .reason-v01 .title-art h1{font-size:8.2cqw}
 .reason-v01 .source-stamp{margin:4px 0;transform:none}
 .reason-v01 .case-provenance{font-size:12px}
}
.reason-v01 .reason-stages .text-btn{align-items:center}
.reason-v01 .reason-intro .plate{top:47%;width:30%}
.reason-v01 .content .theme-title{max-width:71%}
@container studio (max-width:530px){
 .reason-v01 .content .theme-title{max-width:100%}
}
@container studio (min-width:501px){
 .reason-v01 .source-record.three-field thead th:first-child{width:62px;white-space:nowrap;overflow-wrap:normal}
 .reason-v01 .source-record.three-field thead th:nth-child(2){width:auto}
 .reason-v01 .source-record.three-field tbody th{padding-left:10px}
}
.assess-v01 .title-art h1 em{margin-left:12%}
.assess-v01 .plate{width:29%;right:2%;top:57%}
.assess-v01 .assess-deck{margin-top:14px;justify-content:start;max-width:71%;flex-wrap:wrap}
.assess-v01 .schedule-columns{border-color:var(--ink)}
.assess-v01 .schedule-heading{padding:16px 0}
.assess-v01 .schedule-row{padding-inline:12px}
.assess-v01 .schedule-row[aria-current=true]{background:var(--lav);color:var(--ink)}
.assess-v01 .schedule-row[aria-current=true]::before{width:5px}
.assess-v01 .task-weight{font:italic 26px/1 var(--display);letter-spacing:-.035em}
.assess-v01 .schedule-row[aria-current=true] .task-weight{color:var(--purple)}
.assess-v01 .milestone-label{color:#4c3269}
.assess-v01 .brief-folio{background:var(--ink);color:var(--paper);border:0;padding:23px;box-shadow:0 5px #c6d0b7,0 8px 8px #16271616}
.assess-v01 .brief-folio:before,.assess-v01 .brief-folio:after{display:none}
.assess-v01 .brief-spread{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);align-items:center}
.assess-v01 .brief-folio :is(.micro-label,dt){color:var(--rail-lavender);font:650 10.5px/1.4 var(--sans);text-transform:uppercase;letter-spacing:.075em}
.assess-v01 .brief-folio :is(.formal-title,dd span,.mandatory p,.mandatory h3){color:#dce5d7}
.assess-v01 .brief-spread h2{font:650 32px/1.06 var(--sans);letter-spacing:-.04em;margin-block:11px}
.assess-v01 .brief-meta{border-color:#92a597;border-style:none none none dashed;border-width:1px;padding:8px 0 8px 16px}
.assess-v01 .brief-meta dd{font:italic 30px/1.1 var(--display);color:var(--lime);letter-spacing:-.03em}
.assess-v01 .brief-meta>div+div{border:0;padding:0}
.assess-v01 .brief-meta>div+div dd{font-size:41px}
.assess-v01 .official-index{margin-top:34px}
.assess-v01 .official-heading{padding:17px 0}
.assess-v01 .document-group h4{font:italic 24px/1.2 var(--display);letter-spacing:-.023em}
@container studio (max-width:680px){
 .assess-v01 .brief-spread{grid-template-columns:1fr}
 .assess-v01 .brief-meta{border-style:dashed none none;padding:15px 0 0}
 .assess-v01 .brief-meta>div+div dd{font-size:32px}
 .assess-v01 .assess-deck{max-width:65%}
}
@container studio (max-width:530px){
 .assess-v01 .assess-deck{max-width:none}
 .assess-v01 .brief-folio{padding:17px}
 .assess-v01 .brief-spread h2{font-size:26px}
 .assess-v01 .brief-meta dd{font-size:24px}
 .assess-v01 .schedule-row{padding-inline:5px}
 .assess-v01 .task-weight{font-size:19px}
 .assess-v01 .schedule-heading h2{font-size:21px}
 .assess-v01 .official-heading h3{font-size:23px}
}
@container studio (min-width:560px){
 .assess-v01 .content{position:relative}
 .assess-v01 .title-art{position:static}
 .assess-v01 .title-art h1{max-width:none;font-size:6.95cqw}
 .assess-v01 .title-art h1 em{display:inline;margin:0}
 .assess-v01 .assess-deck{max-width:none;justify-content:space-between}
 .assess-v01 .task-schedule{position:relative;padding-left:31%;margin-bottom:25px}
 .assess-v01 .task-schedule .plate{left:-1.5%;top:52%;width:31%}
 .assess-v01 .schedule-columns,.assess-v01 .schedule-row{grid-template-columns:minmax(0,1fr) 15% 14%;gap:7px;padding-inline:10px}
 .assess-v01 .milestone-label{display:block;margin-left:0}
 .assess-v01 .schedule-heading h2{font-size:3.5cqw}
 .assess-v01 .schedule-row{padding-block:7px;min-height:45px}
}
@container studio (max-width:559px){
 .assess-v01 .task-schedule .plate{display:none}
 .assess-v01 .assess-deck{max-width:none}
}
.plan-v01 .title-art h1 em{margin-left:14%}
.plan-v01 .plan-intro>p:not(.folio-label){margin-top:14px;max-width:64%;text-wrap:pretty}
.plan-v01 .plate{width:32%;top:65%}
.plan-v01 .planning-spread{grid-template-columns:minmax(0,1fr) minmax(0,1.67fr);gap:25px}
.plan-v01 .plan-controls{padding-top:16px}
.plan-v01 legend span,.plan-v01 .action-number{font:italic 28px/1.1 var(--display);letter-spacing:-.04em;color:var(--purple)}
.plan-v01 legend{font-size:15px}
.plan-v01 .plan-choice{font-size:14px;min-height:46px;padding-inline:7px}
.plan-v01 .plan-choice:has(input:checked){background:var(--lav);color:var(--ink)}
.plan-v01 .time-options .plan-choice:has(input:checked){background:var(--ink);color:var(--lime)}
.plan-v01 .time-options input:checked{accent-color:var(--lime)}
.plan-v01 .session-folio{border:0;background:#fffef7;box-shadow:0 2px 8px #132d201a,0 5px #dddac9,0 6px #a4ae96,0 10px #d2daba;padding:0 20px 20px}
.plan-v01 .session-folio:after{display:none}
.plan-v01 .session-head{position:relative;background:var(--ink);color:var(--paper);padding:29px 20px 19px;border:0;margin:0 -20px}
.plan-v01 .session-head:before{content:'';position:absolute;top:8px;left:12px;right:12px;height:9px;background:radial-gradient(circle,#f9f9ed 3px,transparent 3.5px) 0 0 / 22px 9px repeat-x}
.plan-v01 .session-head .folio-label{color:var(--lime)}
.plan-v01 .session-head .session-meta{color:var(--rail-lavender);font-weight:500}
.plan-v01 .session-head h2{margin-block:8px}
.plan-v01 .session-empty{min-height:265px;padding:30px 0 0;background:repeating-linear-gradient(transparent 0 30px,#e2e5dc 30px 31px)}
.plan-v01 .session-empty h3{font:italic 29px/1.1 var(--display);letter-spacing:-.03em;margin:0;padding-bottom:10px;background:#fffef7}
.plan-v01 .session-empty p{background:#fffef7;margin:0;padding-bottom:18px}
.plan-v01 .session-sequence > li{padding-block:18px}
.plan-v01 .session-sequence > li:has(:checked){background:#edf4d7}
.plan-v01 .personal-tick input{accent-color:var(--ink)}
@container studio (max-width:560px){
 .plan-v01 .planning-spread{grid-template-columns:minmax(0,1fr)}
 .plan-v01 .plan-intro>p:not(.folio-label){max-width:none}
 .plan-v01 .plate{top:46%}
 .plan-v01 .plan-choice{font-size:13px}
 .plan-v01 .time-options .plan-choice{padding-inline:3px;font-size:12px;gap:3px}
 .plan-v01 .session-empty{min-height:190px}
}
.notebook-v01 .journal-heading{padding-top:6px}
.notebook-v01 .title-art h1{font-size:5.96cqw;max-width:69%;letter-spacing:-.052em}
.notebook-v01 .title-art h1 em{font-size:1.77em;margin-left:20%}
.notebook-v01 .plate{width:31%;top:62%}
.notebook-v01 .journal-heading>p:last-child{margin-top:15px;max-width:65%;text-wrap:pretty}
.notebook-v01 .journal-toolbar{margin-inline:calc(-1 * var(--inset));padding:9px var(--inset);background:var(--ink);border:0;gap:3px 12px}
.notebook-v01 .journal-toolbar p{color:var(--paper)}
.notebook-v01 .journal-toolbar a{color:var(--lime);font-size:13px}
.notebook-v01 .journal-toolbar button{color:var(--rail-lavender);font-size:13px}
.notebook-v01 .journal-toolbar button:hover{color:var(--lime)}
.notebook-v01 .journal-spread{grid-template-columns:minmax(0,1fr) minmax(0,2.4fr)}
.notebook-v01 .journal-index{border:0}
.notebook-v01 .journal-index .text-btn{grid-template-columns:26px 1fr;padding:13px 7px;font-size:13px}
.notebook-v01 .week-number{font:italic 22px/1 var(--display);letter-spacing:-.05em;color:var(--purple)}
.notebook-v01 .journal-index .text-btn[aria-current="true"]{background:var(--lav);color:var(--ink)}
.notebook-v01 .journal-folio{border:1px solid #c8c6b5;background:linear-gradient(90deg,#ece8d6,#fffdf5 6%,#fffef6);padding:24px 22px 20px 32px;box-shadow:2px 3px #f5f1dc,3px 4px #cdcabb,5px 7px #d3dfbb,6px 9px #243e33,6px 13px 14px #2130221c}
.notebook-v01 .journal-folio:before{content:"";position:absolute;top:-4px;right:22px;width:20px;height:52px;background:#744c96;clip-path:polygon(0 0,100% 0,100% 100%,50% 80%,0 100%)}
.notebook-v01 .journal-folio:after{content:"";position:absolute;inset:12px auto 12px -7px;width:19px;height:auto;transform:none;background:linear-gradient(#738079,#f6f6e7,#42544a) 0 8px/17px 4px repeat-y;z-index:1;mask:repeating-linear-gradient(black 0 4px,transparent 4px 24px)}
.notebook-v01 .folio-heading h2{font:italic 38px/1.04 var(--display);letter-spacing:-.03em;margin:10px 0}
.notebook-v01 .journal-field{display:block;padding:17px 0}
.notebook-v01 .journal-field dt{font:650 11px/1.4 var(--sans);text-transform:uppercase;letter-spacing:.09em;color:var(--purple);margin-bottom:8px}
.notebook-v01 .entry-text{font:400 17px/1.52 var(--serif);letter-spacing:-.01em}
.notebook-v01 .journal-empty{background:repeating-linear-gradient(transparent 0 29px,#e3e6da 29px 30px);min-height:220px}
.notebook-v01 .journal-empty h3{font:italic 28px/1.2 var(--display)}
.notebook-v01 .journal-note{margin-top:25px}
@container studio (max-width:620px){
 .notebook-v01 .journal-spread{grid-template-columns:minmax(0,1fr)}
 .notebook-v01 .journal-index{display:none}
 .notebook-v01 .small-index{display:grid;gap:6px}
 .notebook-v01 .small-index select{min-width:0;width:100%;max-width:100%;font-size:14px}
 .notebook-v01 .journal-folio{margin-inline:6px 9px;padding:18px 14px 17px 23px}
 .notebook-v01 .folio-heading h2{font-size:31px}
}
@container studio (max-width:530px){
 .notebook-v01 .title-art h1{font-size:8.75cqw}
 .notebook-v01 .title-art h1 em{margin-left:0;font-size:1.44em}
 .notebook-v01 .journal-heading>p:last-child{max-width:none}
 .notebook-v01 .plate{width:40%;top:47%}
 .notebook-v01 .journal-toolbar{gap:9px}
 .notebook-v01 .journal-toolbar button{font-size:12px}
}
.notebook-v01 .journal-folio:before{height:43px}
.notebook-v01 .journal-folio:after{background:repeating-linear-gradient(to bottom,#586960 0,#f6f6e7 1px,#42544a 4px,transparent 4px 24px);mask:none}
@container studio (min-width:531px){
 .notebook-v01 .journal-heading{padding:8px 0 0 32%;position:relative}
 .notebook-v01 .title-art{position:static}
 .notebook-v01 .plate{top:52%;left:-1%;width:31%}
 .notebook-v01 .title-art h1{max-width:none;font-size:5.7cqw}
 .notebook-v01 .title-art h1 em{margin-left:0}
 .notebook-v01 .journal-heading>p:last-child{max-width:46ch}
}
@container studio (max-width:530px){
 .notebook-v01 .journal-toolbar button{min-height:30px}
 .notebook-v01 .journal-toolbar>div{width:100%;justify-content:space-between}
 .notebook-v01 .title-art h1 em{margin-left:7%}
}
.notebook-v01 .small-index select{min-height:42px;padding:7px;background:#fffef6;border:1px solid var(--rule);border-radius:0}

& {display:block;overflow-wrap:anywhere}
[hidden]{display:none!important}
.studio{line-height:1.5;text-align:left}
.sts-sr{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}
.studio .text-btn,.studio .sts-disc{background:none;border:0;min-height:0;color:var(--purple);font-size:inherit;text-decoration:underline;text-underline-offset:3px;padding:0;border-radius:0;text-align:left}
.studio .text-btn:hover,.studio .sts-disc:hover{text-decoration-thickness:2px}
.studio .text-btn:focus-visible,.studio .sts-disc:focus-visible{outline:2px solid #8055ab;outline-offset:2px}
.studio .chronology .text-btn{color:inherit;text-decoration:none;font-size:inherit;font-weight:inherit}
.studio .chronology .text-btn:focus-visible{outline-color:var(--lime)}
.studio .chronology .text-btn:hover{text-decoration:underline}
.studio .chronology .weeks button{display:grid;place-items:center;width:26px;height:26px;position:absolute;text-align:center}
.studio .chronology .weeks li{position:relative}
.studio .selected-week .text-btn{font-size:20px;width:20px;text-align:center;line-height:1}
.selected-week{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
.studio .chronology .journey{font-size:11px}
.studio .chronology .atlas{grid-column:1/-1;grid-row:auto;border-top:1px solid #789283;padding-top:10px}
.atlas h3{font:italic 22px var(--display);color:var(--rail-lavender);margin:12px 0 6px}
.studio .atlas .text-btn{width:100%;display:grid;gap:4px;line-height:1.4;font-size:14px;border-bottom:1px solid #54695e;padding:8px 0}
.atlas .text-btn[aria-pressed=true] b,.atlas small{color:var(--lime)}
.atlas span,.atlas p{font-size:13px;color:var(--strip-muted)}
.studio .workspace-nav .sts-tab{border:0;border-bottom:3px solid transparent;text-decoration:none;color:var(--ink-sage);display:flex;align-items:center;font-size:14px;min-height:42px;padding:0 6px}
.studio .workspace-nav .sts-tab[aria-current]{color:var(--purple);border-color:var(--purple)}
.studio .utilities .utility{color:var(--ink-sage);font-size:12px;min-height:32px;text-decoration:none;font-weight:500}
.studio .utilities .utility[aria-pressed=true]{color:var(--purple);text-decoration:underline;font-weight:bold}
.studio .workspace-nav .sts-tab:hover,.studio .utilities .utility:hover{color:var(--purple)}
.studio .unit .text-btn{font-size:11px}
.studio .content :where(.text-btn),.studio .content .sts-disc{background:transparent;color:var(--purple)}
.studio .content :where(.text-btn):hover,.studio .content .sts-disc:hover{background:transparent;color:var(--purple-hover)}
.studio .content .case-action{font-size:13px}
.studio .content .sts-disc{font:550 13px/1.4 var(--sans);min-height:29px;text-decoration:none;display:block}
.studio .content .jump,.studio .back-learn{font-size:13px;white-space:nowrap}
.studio .reading-link .jump{color:var(--muted);font-size:12px}
.studio .excerpt{border-bottom:1px solid var(--line);padding:6px 0;font-size:12px;line-height:1.32}
.studio .content .question{font:600 7.25cqw/.98 var(--sans);letter-spacing:-.046em}
.studio .question em{padding-left:6%;font-size:1.24em}
.studio .question span,.studio .question em{text-wrap:balance}
.studio .content .reason-stages .text-btn{font-size:17px;color:var(--paper);text-decoration:none;min-height:54px}
.studio .content .reason-stages .text-btn[aria-current]{background:var(--lime);color:var(--ink)}
.studio .reason-stages .text-btn+.text-btn{border-left:1px solid #546a60}
.studio .notes-margin p,.studio .response-line,.studio .source-folio p{margin-block:6px}
.studio .source-record caption{caption-side:bottom;padding-top:10px;text-align:left;font-size:12px}
.studio .reason-choice{display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:10px 4px;font-size:14px;cursor:pointer}
.studio .reason-choice input{flex:none;accent-color:var(--purple)}
.studio .reason-choice:has(input:checked){background:var(--lav)}
.studio fieldset{min-width:0;padding:0;border:0;margin:0}
.studio .reason-stage legend{font:400 20px Georgia,serif;margin-bottom:12px}
.studio .reason-stage textarea{width:100%;border:1px solid var(--rule)}
.studio .reason-stage details{margin-block:10px}
.studio .sts-fine,.studio .notice,.studio .sts-warn,.studio .prompt{font-size:13px;line-height:1.5;margin-block:10px}
.studio .notice,.studio .prompt{background:var(--lav);padding:12px}
.studio .notice button{margin-inline:6px}
.studio .sts-pre{white-space:pre-wrap;overflow-wrap:anywhere}
.studio .content .schedule-row{display:grid;width:100%;text-decoration:none;font-size:15px;min-height:46px;color:var(--ink);border-bottom:1px solid var(--line);padding:8px 10px;font-weight:400}
.studio .content .schedule-row[aria-current]{background:var(--lav);color:var(--ink)}
.studio .content .schedule-row:hover{background:#ebe4f5;color:var(--ink)}
.studio .support-index .sts-disc{border-top:1px solid var(--line);width:100%;min-height:44px;text-align:left}
.studio .support-index .text-btn{display:block;margin-bottom:10px}
.studio .content .schedule-row time{white-space:normal}
.studio .plan-controls fieldset{margin-bottom:18px}
.studio .sts-actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:8px;font-size:14px}
.studio .sts-actions .personal-tick{flex-basis:100%;font-size:13px}
.studio .session-folio+.session-folio{margin-top:28px}
.studio .content .journal-toolbar button{color:var(--rail-lavender);font-size:13px;min-height:32px}
.studio .content .journal-toolbar button:hover{color:var(--lime)}
.studio .content .journal-index .text-btn{width:100%;font-size:13px;padding:12px 5px;color:var(--ink);text-decoration:none}
.studio .content .journal-index .text-btn[aria-current]{background:var(--lav)}
.studio .journal-heading .title-art{position:static}
.studio .journal-heading{position:relative}
.studio .sts-orient,.studio .sts-choose{background:var(--lav);padding:22px;margin-bottom:22px}
.studio .sts-orient h3,.studio .sts-choose h4{font:italic 30px var(--display);margin:0 0 12px}
.studio .sts-choose ol{list-style:none;margin:0;padding:0}
.studio .sts-choose button{display:block;background:none;color:var(--ink);border:0;border-top:1px solid var(--rule);width:100%;text-align:left}
.studio .sts-choose-n{font:italic 23px var(--display);padding-right:12px}
@container studio (min-width:560px){.assess-v01 .title-art .plate{display:none}}
@container studio (max-width:680px){
.studio .content .question{font-size:8.6cqw}
.studio .chronology .milestone{white-space:normal}
}
@container studio (max-width:530px){
.studio .content .question{font-size:10.25cqw}
.studio .content .reason-stages .text-btn{font-size:13px}
.studio .content .schedule-row{padding-inline:5px}
.studio .journal-heading .title-art{position:relative}
.studio .workspace-nav .sts-tab{padding-inline:3px}
.studio .content .back-learn{display:none}
.studio .content .journal-toolbar button{font-size:12px}
.studio .case-column .folder{margin-top:24px}
}

.studio .content .reason-stages .text-btn:hover{color:var(--lime);text-decoration:underline}
.studio .content .reason-stages .text-btn[aria-current]:hover{color:var(--ink)}
.studio .content .journal-toolbar .text-btn{color:var(--rail-lavender)}
.studio .content .journal-toolbar .text-btn:hover{color:var(--lime)}
.studio .content .sts-disc:hover{text-decoration:underline}
.studio .content .journal-index .text-btn:not([aria-current]){font-weight:400}
.studio .content .title-art h1:focus,.studio .content h1.question:focus{outline:none}
.studio .reading-link a:first-child{display:inline-block;max-width:100%}
.studio .question em{padding-left:8%}
.studio .reading-link{flex-wrap:wrap}
.studio .sts-choose .sts-link{color:var(--ink);background:none}
.studio .chronology .weeks .end-week[aria-current]{color:var(--ink)}
.studio .support-index .sts-disc{padding-inline:5px}
.studio .case-consider p{margin:8px 0}
.studio .content .reason-stage small{font:12px var(--sans)}
.studio .content .reason-stage .notes-margin h3{font:italic 25px var(--display)}
.studio .content .reason-stage .writing-column{min-width:0}
.studio .plan-controls .plan-choice{cursor:pointer}
.studio .session-sequence .sts-pact-b{min-width:0}
.studio .content .session-buttons{gap:14px}
.studio .content .session-buttons button{font-size:14px}
.studio .content .journal-heading .title-art h1{letter-spacing:-.052em}
.studio .content .journal-heading .title-art h1 em{margin-left:5%}
.studio .title-art h1 em{overflow-wrap:normal}
.studio .links .type{overflow-wrap:normal}
.studio .reason-intro .title-art h1 em{font-size:1.15em}
.studio .reason-intro .title-art h1{max-width:68%}
.studio .case-origin{margin-bottom:26px}
.studio .content .jump{padding-block:7px}
.studio .text-btn{cursor:pointer}
.studio .text-btn:disabled{opacity:.45;cursor:default}
.studio .action-number{white-space:nowrap;font-variant-numeric:tabular-nums}
.studio .source-record .field-value{overflow-wrap:break-word}
.studio .session-sequence > li{grid-template-columns:33px minmax(0,1fr);gap:8px}
.studio .session-sequence .action-number{font-size:26px}
.studio .journal-empty{max-width:none}
.studio .journal-empty p,.studio .journal-empty h3{background:#fffef6;padding:4px 0;margin:0}
.studio .content .reason-intro .title-art h1{font-size:6.35cqw;line-height:1.03}
.studio .case-column{min-width:0}
.studio .links .type{overflow-wrap:anywhere}
@container studio (max-width:500px){
 .studio .source-record caption{display:block;width:100%;padding:0 0 8px}
 .studio .source-record.three-field tbody th{width:100%}
 .studio .source-record thead{clip-path:inset(50%);overflow:hidden}
 .studio .source-record thead th{padding:0;width:1px;font-size:1px}
 .studio .content .reason-intro .title-art h1{font-size:8cqw}
 .studio .reason-intro .title-art h1 em{font-size:1.12em}
 .studio .session-folio{padding-inline:14px}
 .studio .session-head{margin-inline:-14px}
 .studio .reason-stage .source-folio{margin-top:19px}
}
.studio .sts-orient{background:var(--ink);color:var(--paper);padding:clamp(16px,4cqw,34px);margin-inline:calc(-1 * var(--inset))}
.studio .sts-orient h3{font:italic clamp(34px,6cqw,52px)/1.05 var(--display);letter-spacing:-.035em;color:var(--lime);text-wrap:balance}
.studio .sts-orient p{max-width:62ch;text-wrap:pretty}
.studio .sts-choose{background:none;padding:0}
.studio .sts-choose h4{font:700 clamp(25px,4cqw,34px)/1.1 var(--sans);letter-spacing:-.04em}
.studio .sts-choose .sts-link{padding:12px 0;font-weight:550;display:flex;align-items:center;gap:13px}
.studio .sts-choose .sts-link:hover{color:var(--purple);background:var(--lav)}
.studio .sts-choose .sts-choose-n{color:var(--purple);font-size:29px;min-width:38px}
.studio .source-record caption{line-height:1.4}
.studio .content .source-record thead th{overflow-wrap:normal}
.studio .title-art h1 em{overflow-wrap:break-word}
.studio .content .case-consider{line-height:1.5}
.studio .content .reading-link .jump{color:#47564b}
.studio .content .journal-toolbar button:focus-visible,.studio .content .reason-stages button:focus-visible{outline:2px solid white;outline-offset:-4px}
.studio .content .reason-stages button[aria-current]:focus-visible{outline-color:var(--purple)}
@container studio (min-width:681px){
 .studio .chronology .selected-week{font-size:11.5px}
 .studio .chronology .milestone{white-space:normal}
}

/* Learning stages and resource formats */
.studio .stage-name h3{display:flex;align-items:center;gap:8px}
.studio .studio-icon{display:block;flex:none}
.studio .stage-name .studio-icon{
  width:1em;height:1em;color:var(--purple)
}
.studio .links .type,.studio .official-list .doc-type{
  display:inline-flex;align-items:center;justify-self:end;gap:7px;
  max-width:15ch;color:var(--ink-sage);overflow-wrap:normal;text-wrap:balance
}
.studio .type .studio-icon,.studio .doc-type .studio-icon{width:16px;height:16px}
@container studio (max-width:680px){
  .studio .stage-name h3{gap:6px}
}
@container studio (max-width:530px){
  .studio .links .type{max-width:100%;justify-self:start;flex-direction:row-reverse;gap:5px}
}

/* Workspace navigation and shared inline marks */
.studio .workspace-bar button{gap:5px;white-space:nowrap}
.studio .workspace-bar .studio-icon{width:17px;height:17px}
.studio .utilities .studio-icon{width:15px;height:15px}
.studio .content :is(.plan-controls legend,.journal-index h2,.small-index span) .studio-icon{
  display:inline-block;vertical-align:-.15em;margin-left:7px;color:var(--purple);width:19px;height:19px
}
.studio .content :is(.brief-meta dt,.journal-toolbar button,.stage-footer button) .studio-icon{
  display:inline-block;vertical-align:-.2em;margin-right:6px;width:16px;height:16px
}
.studio .reason-stages .studio-icon{color:var(--rail-lavender);width:20px;height:20px}
.studio .reason-stages [aria-current] .studio-icon{color:inherit}
.studio .reason-stages .stage-ordinal{display:inline-flex;align-items:center;gap:7px}
.studio .journal-toolbar button{white-space:nowrap}
@container studio (min-width:531px) and (max-width:680px){
  .studio .workspace-nav{gap:clamp(4px,calc(10cqw - 50px),16px)}
  .studio .workspace-nav .sts-tab{padding-inline:3px}
  .studio .workspace-bar{gap:5px}
  .studio .utilities{gap:9px}
}
@container studio (max-width:530px){
  .studio .reason-stages .studio-icon{width:17px;height:17px}
  .studio .journal-toolbar>div{display:grid;grid-template-columns:auto auto;justify-content:start;gap:2px 18px}
  .studio .journal-toolbar button{text-align:left}
}
@container studio (max-width:400px){
  .studio .workspace-nav .sts-tab{flex-direction:column;justify-content:center;gap:3px;min-height:56px;flex:1;padding-inline:0}
  .studio .journal-toolbar>div{gap:2px 10px}
}

/* Shared workspace headings and points. The heading and its icon share a single link. */
.studio .weekly-resources{padding:0;margin:0;list-style:none}
.studio .resource-part{padding:12px 0 13px;border-bottom:1px solid var(--line)}
.studio .resource-part:first-child{padding-top:0}
.studio .resource-part:last-child{border-bottom:0;padding-bottom:0}
.studio .resource-part .resource-heading,.studio .content button.resource-heading{
  display:flex;align-items:center;justify-content:space-between;gap:10px;color:var(--ink);
  font:650 18px/1.35 var(--sans);letter-spacing:-.025em;text-decoration:none
}
.studio .resource-part a.resource-heading,.studio .content button.resource-heading{color:var(--purple)}
.studio .resource-heading .studio-icon{width:22px;height:22px;color:var(--ink-sage)}
.studio :is(a,button).resource-heading span:first-child{
  text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px;text-decoration-color:#b69ac8
}
.studio :is(a,button).resource-heading:is(:focus-visible,:hover) span:first-child{text-decoration-color:currentColor}
.studio :is(a,button).resource-heading:is(:focus-visible,:hover) .studio-icon{color:var(--purple)}
.studio .content .study-points{margin:6px 0 0;padding:0 0 0 16px;list-style:disc}
.studio .content .study-points li{font:400 14px/1.48 var(--sans);color:var(--ink-sage);padding:0 0 0 1px;text-wrap:pretty}
.studio .content .study-points li::marker{color:var(--purple);font-size:.82em}
.studio .resource-extra .resource-heading{font-size:15px;letter-spacing:-.01em;min-height:24px}
.studio .resource-extra .studio-icon{width:17px;height:17px}
.studio .weekly-resources + .further{border-top:1px solid var(--line);margin-top:13px;padding-top:12px}
.studio .further .weekly-resources{margin-top:10px}

.studio .content button.resource-heading{width:100%;padding:0;min-height:28px;text-align:left}
.studio .content .marked-title{display:flex;align-items:center;justify-content:space-between;gap:10px}
.studio .content .marked-title .studio-icon{color:var(--ink-sage);width:21px;height:21px}
.studio .content .stage-title{font:650 clamp(23px,3.6cqw,30px)/1.09 var(--sans);letter-spacing:-.042em;margin-bottom:12px}
.studio .reason-stage > .study-points{margin-bottom:18px;max-width:69ch}
.studio .reason-stage > .study-points li{font-size:15px;line-height:1.5;color:var(--ink)}
.studio .reason-stage > .study-points li+li,.studio .source-folio .study-points li+li{margin-top:5px}
.studio .content .reason-stage .writing-column label.marked-title{font-size:16px}
.studio .notes-margin .study-points{margin-bottom:10px}
.studio .notes-margin .study-points li{color:var(--ink)}
.studio .case-resource-spread{display:grid;grid-template-columns:minmax(0,.58fr) minmax(0,1fr);gap:18px;align-items:start;border-top:1px solid var(--rule);margin-top:24px;padding-top:12px}
.studio .content .case-resources-title{margin:8px 0 4px}
.studio .case-resources+.case-resources{border-top:1px solid var(--line)}
@container studio (max-width:530px){
  .studio .case-resource-spread{grid-template-columns:minmax(0,1fr);gap:6px}
}
.studio .case-resources summary{color:var(--purple);padding:10px 0;font-size:16px;font-weight:650}
.studio .case-resources summary .marked-title{display:inline-flex;width:calc(100% - 24px);vertical-align:middle}
.studio .case-resources .weekly-resources{margin:2px 0 18px 18px}
.studio .case-resources .resource-part .resource-heading{font-size:16px}
.studio .case-resources .resource-part .studio-icon{width:18px;height:18px}
.studio .official-list{border-top:1px solid var(--line);padding-top:12px}
.studio .official-list .resource-heading{font-size:17px}
.studio .official-list .study-points{margin-top:4px}
.studio .session-empty{max-width:none}
.studio .session-empty>div,.studio .journal-empty>div{background:#fffef7;padding:0 0 18px}
.studio .session-empty .study-points li+li,.studio .journal-empty .study-points li+li{margin-top:4px}
.studio .session-sequence .action-number{line-height:1}
.studio .session-sequence .sts-actions{margin-top:6px;gap:4px}
.studio .journal-field dt.marked-title{font:650 17px/1.35 var(--sans);letter-spacing:-.025em;text-transform:none;color:var(--ink);margin:0}
.studio .journal-field .entry-text{margin:7px 0 0}
.studio .journal-folio .folio-footer{padding-top:14px}
.studio .journal-empty{padding:16px 0 0;min-height:182px}
.studio .journal-empty>div{background:#fffef6}
.studio .journal-empty .study-points{margin-top:5px}
}

/* Use the available Moodle column width, including when side drawers change. */
@container studio (width > 770px) {
  :host .sts {
    .studio .masthead, .studio .content { --inset:clamp(25px, 6cqw - 21px, 44px); }
    .studio .brand { font-size:clamp(29px, 2cqw + 14px, 36px); }
    .studio .imprint { padding-block:clamp(14px, 2cqw - 1px, 21px); }
    .studio .workspace-nav { gap:clamp(18px, 4cqw - 12px, 32px); }
    .studio .content { padding-top:clamp(24px, 4cqw - 7px, 36px); }
    .studio .content .title-art h1 { font-size:min(7.1cqw,66px); }
    .studio .content .plate { max-width:254px; }
    .studio .content .study-points li { font-size:clamp(14px, .4cqw + 11px, 15px); }

    /* Learn. Keep the question and department paper on the same spread. */
    .studio .learn-grid { grid-template-columns:minmax(0,1fr) 30%; gap:40px 3cqw; }
    .studio .content .question { font-size:min(7.25cqw,67px); }
    .studio .deck { font-size:clamp(16px, 1cqw + 8px, 19px); max-width:49ch; }
    .studio .case-column { margin-top:46px; }
    .studio .case-title { font-size:clamp(20px,2.3cqw,24px); }
    .studio .working-paper { padding:2cqw 1.7cqw 1.4cqw; }
    .studio .paper-title { font-size:clamp(19px,2.2cqw,24px); }
    .studio .working-paper :is(.excerpt,.record td,.record th) { font-size:clamp(11px,1.25cqw,13px); }
    .studio .working-paper .record th:first-child { width:25%; padding-right:6px; }
    .studio .index-heading h2 { font-size:min(4.4cqw,40px); }
    .studio .stage-row { grid-template-columns:6.5cqw 21% minmax(0,1fr); gap:1.5cqw; padding-block:2.6cqw; }
    .studio .carry p { max-width:48ch; font-size:clamp(28px,3.2cqw,34px); }

    /* Reason. Cap the illustration and preserve a readable writing measure. */
    .studio .content .reason-intro .title-art h1 { font-size:min(6.35cqw,60px); }
    .studio .reason-intro .plate { right:1.5%; }
    .studio :is(.evidence-spread,.reconsider-spread,.working-grid,.case-resource-spread) { gap:3.6cqw; }
    .studio .writing-column textarea { font-size:16px; line-height:1.5; }

    /* Assess. Give the dates room without stretching the calendar artwork. */
    .studio .content .assess-intro .title-art h1 { font-size:min(6.95cqw,66px); }
    .studio .task-schedule { padding-left:30%; }
    .studio .task-schedule .plate { width:28%; left:0; }
    .studio .brief-folio { padding:3cqw; }
    .studio .brief-spread h2 { font-size:min(4cqw,39px); max-width:23ch; text-wrap:balance; }
    .studio .document-spread { gap:4cqw; }

    /* Plan. Align the session paper with the end of the settings column. */
    .studio .planning-spread { grid-template-columns:34% minmax(0,1fr); gap:4cqw; }
    .studio .plan-intro .plate { right:3%; top:58%; }
    .studio .plan-intro>p:not(.folio-label) { max-width:min(57ch,64%); }
    .studio .plan-choice { font-size:15px; min-height:50px; }
    .studio .session-folio { padding-inline:3cqw; }
    .studio .session-head { margin-inline:-3cqw; padding-inline:3cqw; }

    /* Notebook. Use the same left edge for the heading and the bound page. */
    .studio .journal-spread { grid-template-columns:28% minmax(0,1fr); gap:4%; }
    .studio .content .journal-heading .title-art h1 { font-size:min(5.7cqw,54px); }
    .studio .journal-heading .plate { width:28%; left:0; }
    .studio .journal-folio { padding:3cqw 3cqw 2.6cqw 4cqw; }
    .studio .journal-field .entry-text { max-width:65ch; font-size:18px; }
  }
}

@container studio (min-width:940px) {
  :host .sts {
    .studio .chronology { padding-block:14px; }
    .studio .workspace-nav .sts-tab { font-size:16px; }
    .studio :is(.unit,.selected-week,.milestone,.journey,.utilities .utility) { font-size:13px; }
    .studio .workspace-bar { padding-block:3px 0; }
    .studio .module-line { margin-bottom:30px; }
    .studio .module-line strong { font-size:16px; }
    .studio .deck { margin-top:22px; }
    .studio .reading-link { margin-top:22px; }
    .studio .reading-link a:first-child { font-size:16px; padding:12px 18px; }
    .studio .stage-number { font-size:52px; }
    .studio .stage-name h3 { font-size:29px; }
    .studio .content .stage-name p { font-size:13px; }
    .studio .stage-content > .weekly-resources > .resource-part:has(.study-points) {
      position:relative; display:grid; grid-template-columns:31% minmax(0,1fr);
      align-items:start; gap:2cqw; padding-right:36px;
    }
    .studio .stage-content > .weekly-resources > .resource-part:has(.study-points) .studio-icon {
      position:absolute; right:0;
    }
    .studio .stage-content > .weekly-resources > .resource-part > .study-points { margin-top:1px; }
    .studio .carry { display:grid; grid-template-columns:calc(21% + 9.5cqw) 1fr; padding-block:34px; }
    .studio .carry h2 { margin-top:8px; }
    .studio .carry p { margin:0; }
    .studio .reason-stage:has(> .judgement-workspace) {
      display:grid; grid-template-columns:minmax(0,1fr) 59%;
      grid-template-rows:max-content max-content 1fr; gap:0 4cqw; align-items:start;
    }
    .studio .reason-stage > .source-folio { grid-area:1/2/4/3; margin-top:6px; }
    .studio .reason-stage > .judgement-workspace { grid-column:1/-1; }
    .studio .reason-stage > [data-act="doc"] + div {
      grid-column:1/-1; margin-block:24px; min-width:0; overflow-wrap:anywhere;
    }
    .studio .reason-stage > [data-act="doc"] + div:not([hidden]):has(table) {
      display:grid; grid-template-columns:55% minmax(0,1fr); gap:3cqw; align-items:start;
    }
    .studio .reason-stage > [data-act="doc"] + div:not([hidden]):has(table) .observation-list { margin:0; }
    .studio .reason-stage > .sts-disc { justify-self:start; }
    .studio .reason-stage > .study-points li { font-size:16px; }
    .studio .reason-stages .text-btn { padding-block:13px; }
    .studio .brief-meta { padding-left:28px; }
    .studio .schedule-row { min-height:52px; font-size:16px; }
    .studio .official-list .resource-heading { font-size:19px; }
    .studio .planning-spread .session-empty { min-height:320px; }
    .studio .content .journal-index .text-btn { font-size:15px; padding-block:16px; }
    .studio .folio-heading h2 { font-size:43px; }
    .studio .journal-toolbar { padding-block:13px; }
    .studio .sts-choose ol { display:grid; grid-template-columns:1fr 1fr; gap:0 3cqw; }
  }
}

/* A narrow Moodle column can be smaller than the device viewport. */
@container studio (max-width:300px) {
  :host .sts .studio .journal-toolbar>div { grid-template-columns:minmax(0,1fr); }
}
`;
