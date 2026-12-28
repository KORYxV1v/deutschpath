/* Inline SVG icons: the app must never depend on the phone's emoji font. */
(function () {
  const F = d => `<path d="${d}"/>`;
  const S = d => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const P = {
    hand: F("M12 2a2 2 0 0 1 2 2v6h1V5a2 2 0 1 1 4 0v9a7 7 0 0 1-7 7h-1a7 7 0 0 1-7-7V9a2 2 0 1 1 4 0v2h1V4a2 2 0 0 1 2-2z"),
    fire: F("M12 2c3 4 6 6.2 6 10a6 6 0 0 1-12 0c0-2.1 1-3.4 2-4.4 0 2 1 3.1 2 3.1s1-1 1-2c0-2.2-1-4 1-6.7z"),
    bolt: F("M13 2 4 14h6l-1 8 9-12h-6z"),
    star: F("M12 2.5l3 6.3 6.9.9-5 4.7 1.3 6.9-6.2-3.4-6.2 3.4 1.3-6.9-5-4.7 6.9-.9z"),
    starO: S("M12 3.6l2.5 5.2 5.7.8-4.1 3.9 1 5.6-5.1-2.8-5.1 2.8 1-5.6-4.1-3.9 5.7-.8z"),
    speaker: F("M4 9.5v5h3.5L12 18V6L7.5 9.5z") + S("M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"),
    slow: F("M4 15a6 6 0 0 1 12 0h4v2H4z") + `<circle cx="19" cy="13.5" r="1.4"/>` + S("M7 15.5c0-2.5 2-4.5 4.5-4.5"),
    mic: F("M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z") + S("M7 11a5 5 0 0 0 10 0M12 16v5M9 21h6"),
    stop: F("M6 6h12v12H6z"),
    play: F("M8 5v14l11-7z"),
    loop: S("M4 11a8 8 0 0 1 13.7-5.6L20 8M20 4v4h-4M20 13a8 8 0 0 1-13.7 5.6L4 16M4 20v-4h4"),
    clock: `<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/>` + S("M12 7v5l3.5 2"),
    target: `<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2"/>` + F("M12 10.4a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2z"),
    pen: F("M3 17.2V21h3.8L18 9.8l-3.8-3.8zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.7 3.7z"),
    chat: F("M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H8l-4 4z"),
    doc: F("M6 2h8l4 4v16H6z") + S("M14 2v5h4M9 12h6M9 16h6"),
    check: F("M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"),
    refresh: F("M12 5V2L8 6l4 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"),
    up: F("M12 4l7 7h-4v9h-6v-9H5z"),
    heart: F("M12 21s-8-5.1-8-10.3A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 8 3.7C20 15.9 12 21 12 21z"),
    heartO: S("M12 20s-7-4.6-7-9.3A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7 2.7C19 15.4 12 20 12 20z"),
    x: S("M6 6l12 12M18 6L6 18"),
    trophy: F("M7 4h10v4a5 5 0 0 1-10 0z") + S("M5 5H3v2a3 3 0 0 0 3 3M19 5h2v2a3 3 0 0 1-3 3M10 17h4M9 21h6"),
    medal: `<circle cx="12" cy="15" r="5" fill="none" stroke="currentColor" stroke-width="2"/>` + S("M8 3l4 6M16 3l-4 6"),
    stetho: S("M6 3v6a4 4 0 0 0 8 0V3M6 3h2M12 3h2M10 13v3a4 4 0 0 0 8 0v-2") + `<circle cx="18" cy="11" r="2" fill="none" stroke="currentColor" stroke-width="2"/>`,
    note: F("M8 3h8v14a3 3 0 1 1-3-3V6H8z"),
    flagDE: `<rect width="24" height="8" y="4" fill="#000"/><rect width="24" height="8" y="12" fill="#d00"/><rect width="24" height="8" y="20" fill="#ffce00"/>`,
    thumbsup: F("M2 10h3v10H2zM7 20h9a2 2 0 0 0 2-1.6l1.4-7A2 2 0 0 0 17.4 9H14V5a2 2 0 0 0-2-2l-3 6v11z"),
    lock: F("M6 10V8a6 6 0 0 1 12 0v2h1v12H5V10z"),
    arrow: S("M19 12H5M11 6l-6 6 6 6"),
    sparkle: F("M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z")
  };
  window.ico = function (n, cls) {
    return `<svg class="ic${cls ? " " + cls : ""}" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">${P[n] || ""}</svg>`;
  };
  window.ICO = P;
})();
