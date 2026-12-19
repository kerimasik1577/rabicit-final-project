const paths = {
  pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  bookmark:'<path d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4-7 4Z"/>',
  external:'<path d="M6 18 18 6M6 6h12v12"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
  tune:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.6"/><circle cx="15" cy="17" r="2.6"/>',
  reset:'<path d="M3 5v6h6M3 11a9 9 0 1 1 2 7"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  timer:'<circle cx="12" cy="14" r="8"/><path d="M10 2h4m-2 0v4m6 2 2-2m-8 8 3-4"/>',
  castle:'<path d="M3 3v6l2 2v10h5v-4a2 2 0 0 1 4 0v4h5V11l2-2V3m-18 3h5m0-3v6h8V3m0 3h5M5 11h3m8 0h3"/>',
  sign:'<path d="M12 2v2m0 5v4m0 5v4M3 4h15l3 2.5L18 9H3zM21 13H6l-3 2.5L6 18h15z"/>',
  route:'<circle cx="5" cy="6" r="3"/><circle cx="19" cy="18" r="3"/><path d="M8 6h10a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h10"/>',
  walk:'<circle cx="14" cy="4" r="1.7"/><path d="m6 22 4-5 2-9-5 3-1 3m6-6 4 5 3 1m-8 0 5 3 1 5"/>',
  bus:'<rect x="4" y="3" width="16" height="16" rx="3"/><path d="M4 7h16M4 13h16M7 19v2m10-2v2m-9-5h.3m7.4 0h.3M12 7v6"/>',
  car:'<path d="M3 12h18l-3-7H6l-3 7v7h18v-7M6 15.5h2m8 0h2M5 19v2m14-2v2"/>',
  short:'<path d="m3 12 18-9-8 18-2-7-8-2Z"/>',
  quiet:'<path d="M5 18C-1 5 14 7 20 3c2 12-4 20-15 15ZM3 21l12-10"/>',
  museum:'<path d="m2 8 10-5 10 5H2ZM5 11v7m5-7v7m4-7v7m5-7v7M2 21h20"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-5m0-3h.01"/>'
};
export const icon = key => '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths[key] + '</svg>';
