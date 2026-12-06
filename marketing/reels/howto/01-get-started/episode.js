window.EPISODE = {
  "part": 1, "of": 5,
  "title": "Get started<br/><span class=\"accent\">in 30 seconds</span>",
  "intro_vo": "How to use create free resume dot com. Part one: getting started.",
  "steps": [
    { "title": "Open the site.<br/><span class=\"hl\">No sign-up.</span>",
      "vo": "Just open the site. No sign-up, no email. You can start right away.",
      "shots": [ { "img": "welcome.png", "crop": [480, 260, 480, 380] } ] },
    { "title": "Take the<br/><span class=\"hl\">quick tour</span>",
      "vo": "New here? Take the quick tour, and it'll show you around.",
      "shots": [ { "img": "welcome.png", "crop": [480, 260, 480, 380], "click": "takeTour", "row": "takeTour" },
                 { "img": "tour1.png", "crop": [180, 560, 520, 330], "click": "tourNext" } ] },
    { "title": "Upload your<br/><span class=\"hl\">old resume</span>",
      "vo": "Already have a resume? Upload a PDF, Word, or text file, and the form fills itself in. Your LinkedIn PDF works too.",
      "shots": [ { "img": "more_open.png", "crop": [1000, 0, 440, 260], "click": "mUpload", "row": "mUpload" },
                 { "img": "import_confirm.png", "crop": [510, 340, 420, 220], "click": "importBtn", "row": "importBtn" },
                 { "img": "imported.png", "crop": [30, 110, 600, 360], "w": 1.2 },
                 { "img": "imported.png", "crop": [740, 40, 640, 380], "ding": true, "w": 1.2 } ] },
    { "title": "Sample data or a<br/><span class=\"hl\">fresh start</span>",
      "vo": "Want to see an example? Load the sample data. Or hit clear all, and start fresh.",
      "shots": [ { "img": "more_open2.png", "crop": [1000, 0, 440, 260], "click": "mSample", "row": "mSample" },
                 { "img": "sample.png", "crop": [740, 40, 640, 380] },
                 { "img": "more_open2.png", "crop": [1000, 0, 440, 260], "click": "mClear", "row": "mClear" },
                 { "img": "clear_confirm.png", "crop": [510, 340, 420, 200], "click": "clearConfirm", "row": "clearConfirm" },
                 { "img": "cleared.png", "crop": [30, 110, 600, 360] } ] }
  ],
  "outro_vo": "Next up, part two: filling in your resume. Follow, so you don't miss it.",
  "next": "Part 2:<br/>Fill in your resume"
};
