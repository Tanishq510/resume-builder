window.EPISODE = {
  "part": 5, "of": 5,
  "title": "Work from<br/><span class=\"accent\">any computer</span>",
  "intro_vo": "How to use create free resume dot com. Part five: working from any computer.",
  "steps": [
    { "title": "Sign in<br/><span class=\"hl\">with Google</span>",
      "vo": "Want your resumes everywhere? Hit Sign in, and continue with Google. It's still free.",
      "shots": [ { "img": "signed_out.png", "focus": ["signIn", "saveAcct"], "minW": 560, "click": "signIn", "row": "signIn" },
                 { "img": "login.png", "focus": ["loginCard", "google"], "minW": 560, "click": "google", "row": "google" } ] },
    { "title": "Save to<br/><span class=\"hl\">your account</span>",
      "vo": "Then hit Save to account. From now on, every change syncs to the cloud on its own.",
      "shots": [ { "img": "signed_in.png", "focus": ["saveAcct2", "user"], "minW": 560, "click": "saveAcct2", "row": "saveAcct2" },
                 { "img": "saved_cloud.png", "focus": "status", "minW": 360, "aspect": 0.5, "row": "status", "ding": true },
                 { "img": "saving.png", "focus": "status", "minW": 360, "aspect": 0.5 },
                 { "img": "synced.png", "focus": "status", "minW": 360, "aspect": 0.5 } ] },
    { "title": "All your<br/><span class=\"hl\">resumes</span>",
      "vo": "Your dashboard keeps every resume. Make a new one, preview it, rename it, or delete it.",
      "shots": [ { "img": "dashboard.png", "crop": [555, 0, 670, 340], "click": "newBtn", "row": "newBtn" },
                 { "img": "preview_modal.png", "crop": [440, 330, 620, 500], "click": "editBtn" },
                 { "img": "actions_menu.png", "focus": ["actions", "deleteItem"], "minW": 560, "click": "actions", "row": "renameItem" } ] },
    { "title": "Pick up on<br/><span class=\"hl\">any computer</span>",
      "vo": "Sign in on any other computer, and pick up exactly where you left off.",
      "shots": [ { "img": "other_dashboard.png", "crop": [210, 0, 700, 380], "click": "card1b", "row": "card1b" },
                 { "img": "other_editor.png", "crop": [40, 0, 660, 440], "row": "job3", "ding": true } ] }
  ],
  "outro_vo": "That's everything. Build yours free, at create free resume dot com.",
  "next": "Free. Private.<br/>No sign-up needed."
};
