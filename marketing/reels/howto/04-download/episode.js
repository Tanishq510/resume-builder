window.EPISODE = {
  "part": 4, "of": 5,
  "title": "Download<br/><span class=\"accent\">&amp; back up</span>",
  "intro_vo": "How to use create free resume dot com. Part four: downloading and backing up.",
  "steps": [
    { "title": "Download<br/><span class=\"hl\">a PDF</span>",
      "vo": "Hit Download, then Download PDF. You get a clean, A T S friendly P D F, with no watermark.",
      "shots": [ { "img": "menu.png", "focus": ["dl", "menu"], "minW": 520, "click": "pdfItem", "row": "pdfItem" },
                 { "img": "pdf.png", "crop": [390, 20, 660, 600], "ding": true, "w": 1.4 } ] },
    { "title": "Or as<br/><span class=\"hl\">Markdown</span>",
      "vo": "Need plain text? Download Markdown instead.",
      "shots": [ { "img": "menu2.png", "focus": ["dl", "menu"], "minW": 520, "click": "mdItem", "row": "mdItem" },
                 { "img": "markdown.png", "crop": [330, 20, 780, 620] } ] },
    { "title": "Save to<br/><span class=\"hl\">Google Drive</span>",
      "vo": "Or save it straight to your Google Drive. Name the file, hit save, and it's backed up.",
      "shots": [ { "img": "drive_menu.png", "focus": "driveItem2", "minW": 560, "click": "driveItem2", "row": "driveItem2" },
                 { "img": "drive_prompt.png", "focus": "dialog", "minW": 560, "click": "saveBtn" },
                 { "img": "drive_saving.png", "crop": [450, 250, 540, 400] },
                 { "img": "drive_done.png", "crop": [450, 250, 540, 400], "ding": true } ] },
    { "title": "Saved<br/><span class=\"hl\">automatically</span>",
      "vo": "And you never lose work. Every change saves automatically, privately, in your browser. Refresh, and it's all still there.",
      "shots": [ { "img": "autosave.png", "focus": "saved", "minW": 560, "row": "saved" },
                 { "flip": "job", "focus": "job", "minW": 520, "w": 1.3 },
                 { "img": "reloaded.png", "focus": "job2", "minW": 520, "ding": true } ] }
  ],
  "outro_vo": "Next up, part five: working from any computer. Follow, so you don't miss it.",
  "next": "Part 5:<br/>Work from any computer"
};
