/**
 * ============================================================
 *  VIVEK & DIVYA — WEDDING CONFIGURATION
 * ============================================================
 */
window.WEDDING_CONFIG = {
  // Couple
  groom: {
    firstName: "Vivek",
    relation: "S/O Mr. Shankar & Mrs. Pramila More",
  },
  bride: {
    firstName: "Divya",
    relation: "D/O Mr. Nimba & Mrs. Shubhangi Borale",
  },

  // Main wedding details
  displayOrder: "groom-first", // "groom-first" or "bride-first"
  heroKicker: "TOGETHER WITH OUR FAMILIES",
  blessingLine: "With the blessings of the divine",
  inviteLine: "we request the honour of your presence at the wedding celebration of",
  weddingDateLong: "Sunday, 27 December 2026",
  weddingDateShort: "27th December 2026",
  weddingTime: "12:35 PM",
  venueName: "Shagun Lawns, Chalisgaon",
  venueMapUrl: "https://maps.app.goo.gl/HtSY8JAgMmKYtMN79",
  countdownISO: "2026-12-27T12:35:00+05:30",

  // Background music (already included right inside the project folder!)
  musicSrc: "Tum Prem Ho - Reprise.mp3",

  // Optional: Paste your deployed Google Apps Script Web App URL here
  // to save every guest's RSVP directly into your Google Sheet in real time.
  // Instructions are in google-apps-script.js inside this folder.
  rsvpWebhookUrl: "https://script.google.com/macros/s/AKfycbwcvkIyH2GLZfHMBo4Q8A0YfBXJWltZGQHarCq3UjWZCVFYFiOmZuFxTl_K9BnIn2SF/exec",

  // Events (3 ceremonies — Sangeet & Reception removed)
  events: [
    {
      name: "Mehendi",
      side: "left",
      date: "25TH DECEMBER 2026",
      time: "8:00 PM",
      venue: "Home, Chalisgaon",
      note: "Greens & florals encouraged",
      icon: "assets/images/event-mehendi.jpg",
      mapUrl: "https://maps.app.goo.gl/X6qVZbyqDWTdCnjs7",
    },
    {
      name: "Haldi",
      side: "right",
      date: "26TH DECEMBER 2026",
      time: "6:15 AM",
      venue: "Shagun Lawns, Chalisgaon",
      note: "Yellow & ivory tones · Dhule Road, near Bypass Point",
      icon: "assets/images/event-haldi.jpg",
      mapUrl: "https://maps.app.goo.gl/HtSY8JAgMmKYtMN79",
    },
    {
      name: "Shaadi",
      side: "left",
      date: "27TH DECEMBER 2026",
      time: "12:35 PM",
      venue: "Shagun Lawns, Chalisgaon",
      note: "Dhule Road, near Bypass Point, Chalisgaon, Dist. Jalgaon",
      icon: "assets/images/event-shaadi.jpg",
      mapUrl: "https://maps.app.goo.gl/HtSY8JAgMmKYtMN79",
    },
  ],

  // Gallery slides
  gallery: [
    { src: "assets/images/gallery-1.jpg", caption: "Hand in hand" },
    { src: "assets/images/gallery-2.jpg", caption: "The first dance" },
    { src: "assets/images/gallery-4.jpg", caption: "Golden hour" },
  ],

  // Wish lantern blessings
  wishes: [
    "May the tea be hot and the arguments short.",
    "To a lifetime of shared sunsets & laughter.",
    "May your home always smell of roses and cardamom.",
    "Wishing you endless joy, grace, and adventure.",
    "May every dance step feel like your first.",
    "Here is to forever, gently and wholeheartedly.",
  ],

  // Footer
  farewellLine1: "Come early. Stay late.",
  farewellLine2: "Dance badly with us.",
  signoffNote: "With all our love",
  familiesLine: "More Family, Kajgaon (Pimpri)",
  footerCredit: "#VivekwedsDivya",
};
