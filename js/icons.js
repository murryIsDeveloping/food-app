/* Drawn icons: one per dish type, plus the interface set. */
(function () {
  'use strict';
  const dish = {
    pasta: '<path d="M7 25h34c0 9-6 15-13 15h-8C13 40 7 34 7 25Z"/><path d="M11 25c0-5 4-7 7-4 1-6 9-7 11-1 4-3 8 0 8 5"/><path d="M17 25c1-3 5-4 7-1m0 1c1-3 5-4 7-1"/><path d="M33 18 38 6"/>',
    noodle: '<path d="M7 24h34c0 9-6 16-13 16h-8C13 40 7 33 7 24Z"/><path d="M14 24V11m5 13V9m5 15V8"/><path d="M9 13 40 6M9 17l31-5"/>',
    curry: '<path d="M8 24h32c0 10-6 15-13 15h-6C14 39 8 34 8 24Z"/><path d="M8 27H4m36 0h4"/><path d="M17 18c-3-3 3-5 0-9m7 9c-3-3 3-5 0-9m7 9c-3-3 3-5 0-9"/>',
    stirfry: '<path d="M5 24h30c-1 9-7 14-15 14S6 33 5 24Z"/><path d="M35 25 45 19"/><path d="M12 18c1-4 5-5 7-2m3-6c4-1 6 2 4 5m4 3c2-3 5-2 5 0"/>',
    rice: '<path d="M7 26h34c0 8-6 14-13 14h-8C13 40 7 34 7 26Z"/><path d="M11 26c0-9 6-15 13-15s13 6 13 15"/><path d="m19 20 2-1m5-2 2 1m-4 5 2-1m5 0 1 1"/>',
    soup: '<path d="M6 23h30c0 10-6 16-12 16h-6C12 39 6 33 6 23Z"/><path d="M27 23 38 7c2-2 5 0 4 3l-7 13"/><path d="M14 17c-2-3 2-4 0-7m7 7c-2-3 2-4 0-7"/>',
    salad: '<path d="M6 25h36c0 9-7 15-14 15h-8C13 40 6 34 6 25Z"/><path d="M12 25c-3-8 3-13 10-12 2 6 0 10-4 12"/><path d="M24 25c-1-8 4-15 13-15 3 7 0 13-6 15M31 17l-5 8"/>',
    stew: '<path d="M10 21h28v13a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6Z"/><path d="M7 21h34M10 27H5m33 0h5"/><path d="M12 21c1-5 6-8 12-8s11 3 12 8"/><path d="M21 9h6v4h-6Z"/>',
    bake: '<path d="M6 21h36l-3 16a3 3 0 0 1-3 2H12a3 3 0 0 1-3-2Z"/><path d="M9 21c2-6 6-3 8-6 3-4 6 0 8-2 4-3 5 2 8 2 4 0 5 3 6 6"/><path d="M15 28h18"/>',
    grill: '<path d="M6 19h36c0 8-7 13-18 13S6 27 6 19Z"/><path d="m15 31-5 11m23-11 5 11M24 32v7"/><path d="M14 13V9m7 4V7m7 6V9m7 4V7"/>',
    roast: '<path d="M27 32c-9 6-20 1-20-9C7 14 15 8 23 9c8 2 12 11 8 18l-4 5Z"/><path d="m31 28 7 6c3-1 5 2 3 4-1 1-1 1-1 2 0 3-5 3-5 0l-7-7"/><path d="M13 22c0-4 3-7 7-7"/>',
    fry: '<circle cx="19" cy="25" r="14"/><circle cx="19" cy="25" r="9"/><path d="m30 16 13-9"/><path d="M15 25c1-4 7-4 8 0-1 3-7 3-8 0Z"/>',
    bowl: '<path d="M6 24h36c0 9-7 16-14 16h-8C13 40 6 33 6 24Z"/><path d="M10 24c0-6 4-10 9-10v10m0-10c5-3 11 1 11 10m0-7c4-1 8 2 8 7"/><circle cx="25" cy="19" r="2"/>',
    burger: '<path d="M8 21c0-8 7-12 16-12s16 4 16 12Z"/><path d="M7 27c4-3 6 2 10 0s5 2 9 0 6 2 9 0 4 0 6 0"/><path d="M8 33h32c0 4-2 6-6 6H14c-4 0-6-2-6-6Z"/><path d="M18 15h1m6-1h1m5 2h1"/>',
    dumpling: '<path d="M5 32c0-11 8-18 19-18s19 7 19 18c0 4-38 4-38 0Z"/><path d="m24 14-2 8m-6-6 1 7m-8-1 4 5m19-11-1 7m8-1-4 5"/>',
    steam: '<path d="M7 25h34v12a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3Z"/><path d="M5 25h38M7 32h34"/><path d="M15 19c-3-3 3-6 0-10m9 10c-3-3 3-6 0-10m9 10c-3-3 3-6 0-10"/>',
    out: '<path d="M16 7v12m-5-12v8c0 6 10 6 10 0V7m-5 14v20"/><path d="M34 41V7c-6 3-8 10-7 19h7"/>',
    frozen: '<path d="M24 6v36M8 15l32 18M40 15 8 33"/><path d="m19 9 5 5 5-5M19 39l5-5 5 5M9 22l6-3-1-7m25 14-6 3 1 7M9 26l6 3-1 7m25-14-6-3 1-7"/>'
  };
  const ui = {
    week: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4m8-4v4"/>', shop: '<path d="M4 9h16l-1.6 9.2A2 2 0 0 1 16.4 20H7.6a2 2 0 0 1-2-1.8Z"/><path d="m8 9 3-5m5 5-3-5"/>',
    meals: '<path d="M4 12h16c0 4-3 7-6 7h-4c-3 0-6-3-6-7Z"/><path d="M9 8c-1-1 1-2 0-4m3 4c-1-1 1-2 0-4m3 4c-1-1 1-2 0-4"/>', freezer: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="m9.5 4.5 2.5 2 2.5-2m-5 15 2.5-2 2.5 2"/>',
    more: '<path d="M4 7h9m5 0h2M4 17h2m5 0h9"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="8.5" cy="17" r="2.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', back: '<path d="m14.5 5-7 7 7 7"/>', next: '<path d="m9.5 5 7 7-7 7"/>',
    heart: '<path d="M12 20S4 15 4 9.3C4 6.5 6 5 8 5c1.8 0 3.2 1 4 2.5C12.8 6 14.2 5 16 5c2 0 4 1.5 4 4.3C20 15 12 20 12 20Z"/>', star: '<path d="m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8Z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>', dots: '<path d="M5.5 12h.01M12 12h.01M18.5 12h.01" stroke-width="3.2"/>', swap: '<path d="M4 9h14l-4-4m6 10H6l4 4"/>', clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
    share: '<path d="M12 15V4m-4 3.5L12 4l4 3.5M6 11v7a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-7"/>', slow: '<path d="M5 10h14v6a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3ZM3.5 10h17M6 10c.5-3 3-4 6-4s5.5 1 6 4M12 6V4"/>', moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5 7.5 7.5 0 1 0 19 14.5Z"/>'
  };
  window.Icon = {
    dish: t => '<svg class="dish" viewBox="0 0 48 48" aria-hidden="true">' + (dish[t] || dish.bowl) + '</svg>',
    ui: (n, cls) => '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ui[n] + '</svg>'
  };
})();
