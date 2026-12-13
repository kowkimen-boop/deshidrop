/* Jumu'ah mosques — built-in starter list (used until the database list has rows, and in demo mode).
   Add / correct mosques and times in Dashboard -> Jumu'ah (no code needed).
   sessions: [{ t: "12:30" (24h), label: "English" }, ...]  in order: 1st, 2nd, 3rd Jumu'ah.
   Only times that a mosque itself published are filled in; empty sessions show "times not added yet". */
window.__JUMA_SEED = [
  { id: 's1', name: 'American Moslem Society (Masjid Dearborn)', address: '9945 W Vernor Hwy', city: 'Dearborn', zip: '48120',
    sessions: [{ t: '12:00', label: 'Arabic khutbah' }, { t: '13:00', label: 'English khutbah' }], note: 'Times from amsdearborn.org on 11 Dec 2026.' },
  { id: 's2', name: 'Islamic Center of America', address: '19500 Ford Rd', city: 'Dearborn', zip: '48128',
    sessions: [{ t: '12:55', label: 'at Duhur' }], note: "From icofa.com (weekly Friday Sermon & Prayer, 12:55–1:15 PM), Dec 2026." },
  { id: 's3', name: 'Masjid Al-Salaam', address: '3900 Schaefer Rd', city: 'Dearborn', zip: '48126',
    sessions: [{ t: '12:00', label: 'Arabic' }, { t: '13:10', label: 'English' }], note: 'Unconfirmed: older community article — please call the mosque to confirm.' },
  { id: 's4', name: 'Islamic Center of Hamtramck', address: '11347 Joseph Campau St', city: 'Hamtramck', zip: '48212', sessions: [], note: '' },
  { id: 's5', name: 'IONA Masjid', address: '28630 Ryan Rd', city: 'Warren', zip: '48092', sessions: [{ t: '12:10', label: '' }, { t: '13:20', label: '' }], note: 'From ionamasjid.org, Dec 2026.' }
];
