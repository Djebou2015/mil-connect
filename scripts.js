// --- UTIL ---
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

// --- YEAR ---
$("#year").textContent = new Date().getFullYear();

// --- MODULES / TIMELINE ---
const steps = [
  { id: 1, title: "Chapitre 1", subtitle: "Introduction" },
  { id: 2, title: "Étape 2", subtitle: "Quiz" },
  { id: 3, title: "Étape 3", subtitle: "Vidéos" },
  { id: 4, title: "Étape 4", subtitle: "Conclusion" },
  { id: 5, title: "Étape 5", subtitle: "Mini‑jeux" },
];

const state = {
  activeStep: Number(localStorage.getItem("mil_active")) || 1,
  done: JSON.parse(localStorage.getItem("mil_done") || "[]"),
  quiz: { solved: false, score: 0 },
};

function renderTimeline() {
  const tl = $("#timeline");
  tl.innerHTML = "";
  steps.forEach((s) => {
    const node = document.createElement("div");
    node.className =
      "step " +
      (state.done.includes(s.id) ? "done " : "") +
      (state.activeStep === s.id ? "active" : "");
    node.innerHTML = `<div class="fw-semibold">${s.title}</div><div class="text-muted">${s.subtitle}</div>`;
    node.tabIndex = 0;
    node.role = "button";
    node.addEventListener("click", () => {
      state.activeStep = s.id;
      localStorage.setItem("mil_active", s.id);
      renderTimeline();
    });
    tl.appendChild(node);
  });
  updateProgress();
}

function updateProgress() {
  const pct = Math.round((state.done.length / steps.length) * 100);
  $("#progressLabel").textContent = pct + "%";
}

$("#markDone").addEventListener("click", () => {
  if (!state.done.includes(state.activeStep)) state.done.push(state.activeStep);
  localStorage.setItem("mil_done", JSON.stringify(state.done));
  renderTimeline();
});

$("#resetProgress").addEventListener("click", () => {
  state.done = [];
  localStorage.setItem("mil_done", "[]");
  renderTimeline();
});

renderTimeline();

// --- QUIZ ---
const quiz = {
  question: {
    fr: "Quelle est l’éthique de l’intelligence artificielle ?",
    en: "What is the ethics of artificial intelligence?",
    bm: "AI ka cɛsiraw ka kɛ ni hakɛ ye?",
  },
  options: [
    {
      key: "A",
      fr: "Transparence",
      en: "Transparency",
      bm: "Dɛmɛ-nyɛ",
      correct: true,
    },
    {
      key: "B",
      fr: "Sécurité",
      en: "Security",
      bm: "Jatigiya",
      correct: false,
    },
    {
      key: "C",
      fr: "Compréhension",
      en: "Comprehension",
      bm: "Fahali",
      correct: false,
    },
  ],
};

function renderQuiz(lang = "fr") {
  $("#quizQuestion").textContent = quiz.question[lang] || quiz.question.fr;
  const box = $("#quizOptions");
  box.innerHTML = "";
  quiz.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.className = "btn btn-outline-secondary text-start option";
    btn.innerHTML = `<span class="me-2 fw-semibold">${idx + 1}.</span> ${
      opt[lang] || opt.fr
    }`;
    btn.addEventListener("click", () => chooseOption(opt, btn));
    box.appendChild(btn);
  });
  $("#quizFeedback").innerHTML = "";
  $("#quizScore").textContent =
    (state.quiz.solved ? state.quiz.score : 0) + "/1";
}

function chooseOption(opt, button) {
  if (state.quiz.solved) return;
  state.quiz.solved = true;
  if (opt.correct) {
    state.quiz.score = 1;
    button.classList.add("correct");
    $(
      "#quizFeedback"
    ).innerHTML = `<div class='alert alert-success mb-0'>✔ Excellent ! La <strong>transparence</strong> fait partie des principes clés de l’éthique de l’IA (avec équité, responsabilité, sécurité, etc.).</div>`;
  } else {
    state.quiz.score = 0;
    button.classList.add("wrong");
    $(
      "#quizFeedback"
    ).innerHTML = `<div class='alert alert-danger mb-0'>✖ Pas tout à fait. Réessaie : parmi les principes majeurs, on retrouve la <strong>transparence</strong>, l’équité, la responsabilité…</div>`;
  }
  $("#quizScore").textContent = state.quiz.score + "/1";
  // Marquer l'étape Quiz faite automatiquement
  state.activeStep = 2;
  if (!state.done.includes(2)) {
    state.done.push(2);
    localStorage.setItem("mil_done", JSON.stringify(state.done));
  }
  localStorage.setItem("mil_active", "2");
  renderTimeline();
}

renderQuiz();

// --- CHATBOT (démo locale, règles simples) ---
const chatbox = $("#chatbox");
function pushMsg(text, who = "bot") {
  const wrap = document.createElement("div");
  wrap.className = `chat-msg ${who}`;
  wrap.innerHTML = text;
  chatbox.appendChild(wrap);
  chatbox.scrollTop = chatbox.scrollHeight;
}
// message d'accueil
pushMsg(
  "Bonjour ! Je suis là pour t’aider. As‑tu besoin d’un conseil pour le cours ? 😊",
  "bot"
);

$("#chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const val = $("#chatInput").value.trim();
  if (!val) return;
  $("#chatInput").value = "";
  pushMsg(val, "user");
  // réponses simples
  const v = val.toLowerCase();
  let reply =
    "Je n’ai pas bien compris. Essaie avec : ‘Comment vérifier une info ?’ ou ‘Que veut dire pensée critique ?’";
  if (v.includes("vérifier") || v.includes("info")) {
    reply =
      "Étapes : 1) Identifier la source, 2) Chercher une confirmation sur un site fiable, 3) Lire au‑delà du titre, 4) Vérifier la date et l’auteur, 5) Demander l’avis d’un expert.";
  } else if (v.includes("pensée critique") || v.includes("critique")) {
    reply =
      "Penser de manière critique = analyser avant de croire/partager : poser des questions, comparer les sources, et décider par toi‑même.";
  } else if (v.includes("deepfake")) {
    reply =
      "Astuce anti‑deepfake : regarde les reflets/ombres incohérentes, les mouvements de bouche, et vérifie l’origine de la vidéo avec une recherche inversée.";
  }
  setTimeout(() => pushMsg(reply, "bot"), 500);
});

// --- FACTCHECK LAB MINI‑JEU ---
$("#btnReliable").addEventListener("click", () => {
  $(
    "#labFeedback"
  ).innerHTML = `<div class='alert alert-warning'>Ce titre est <strong>trompeur</strong> : aucun consensus scientifique. Cherche des sources médicales fiables (OMS, revues).<br><span class='kbd'>Astuce</span> : combine mots‑clés + "site:who.int".</div>`;
});
$("#btnMisleading").addEventListener("click", () => {
  $(
    "#labFeedback"
  ).innerHTML = `<div class='alert alert-success'>Bien vu ! C’est <strong>trompeur</strong>. Tu as identifié un signe de désinformation.</div>`;
});

// --- I18N très léger ---
const dict = {
  fr: {
    lang_name: "Français",
    login: "Connexion",
    hero_title:
      "Développe ton esprit critique, deviens citoyen numérique responsable",
    cta_start: "Commencer la formation",
    cta_explore: "Explorer la communauté",
    cta_lab: "FactCheck Lab",
    module_title: "Éthique de l’intelligence artificielle",
    reset: "Réinitialiser la progression",
    markdone: "Marquer l’étape comme faite",
    quiz_title: "Quiz",
    quiz_q: "Quelle est l’éthique de l’intelligence artificielle ?",
    community_title: "Parole aux jeunes",
    community_desc:
      "Un espace sécurisé pour débattre, collaborer et partager vos créations.",
    footer_privacy: "Respect de la vie privée",
    footer_multi: "Multilingue",
    footer_offline: "Accès partiel hors ligne",
    email: "Adresse e‑mail",
    password: "Mot de passe",
    signin: "Se connecter",
    lab_title: "FactCheck Lab — Mini‑jeu",
    lab_instr:
      "Titre vu sur un réseau social : « Boire du jus de citron guérit le diabète » — Fiable ou trompeur ?",
    reliable: "Fiable",
    misleading: "Trompeur",
  },
  en: {
    lang_name: "English",
    login: "Sign in",
    hero_title:
      "Grow your critical thinking, become a responsible digital citizen",
    cta_start: "Start learning",
    cta_explore: "Explore community",
    cta_lab: "FactCheck Lab",
    module_title: "AI Ethics",
    reset: "Reset progress",
    markdone: "Mark step as done",
    quiz_title: "Quiz",
    quiz_q: "What is the ethics of artificial intelligence?",
    community_title: "Youth Forum",
    community_desc:
      "A safe space to debate, collaborate and share your creations.",
    footer_privacy: "Privacy‑first",
    footer_multi: "Multilingual",
    footer_offline: "Partial offline access",
    email: "Email address",
    password: "Password",
    signin: "Sign in",
    lab_title: "FactCheck Lab — Mini‑game",
    lab_instr:
      "Headline seen on social media: “Drinking lemon juice cures diabetes” — Reliable or misleading?",
    reliable: "Reliable",
    misleading: "Misleading",
  },
  bm: {
    lang_name: "Bamanankan",
    login: "Sigiyɛ",
    hero_title: "I ka hakilijɔya bɔ, ka kɛ digi‑citoyen kelen",
    cta_start: "Ka kalan daminɛ",
    cta_explore: "Dɛmɛw ka baro",
    cta_lab: "FactCheck Lab",
    module_title: "AI ka cɛsiraw",
    reset: "Ka kalan tugu",
    markdone: "Ka jɔyɔrɔ don",
    quiz_title: "Sɛbɛn",
    quiz_q: "AI ka cɛsiraw ye min na?",
    community_title: "Denmisɛw ka baro",
    community_desc: "Baro kɛlasɛbɛn dɔ ni kɛlɛya yera.",
    footer_privacy: "Dɔɔnin-sira ladilan",
    footer_multi: "Dantigɛla kalan",
    footer_offline: "Offline kɔfɛ kelen",
    email: "Email",
    password: "Password",
    signin: "Sigiyɛ",
    lab_title: "FactCheck Lab — Mini‑je",
    lab_instr: "Sosomɛdia la: “Limɔŋ juusi bɛ diabetes kɛra” — Sɛbɛn wa? A tɛ!",
    reliable: "Sɛbɛn",
    misleading: "A tɛ!",
  },
};

function setLang(lang) {
  const map = dict[lang] || dict.fr;
  $$("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (map[key]) el.textContent = map[key];
  });
  $("#langSwitcher").querySelector("span").textContent = map.lang_name;
  renderQuiz(lang);
}

$$(".lang-pill").forEach((el) =>
  el.addEventListener("click", (e) => {
    e.preventDefault();
    setLang(el.dataset.lang);
  })
);

// init
setLang("fr");

// --- FAKE LOGIN ---
$("#loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#email").value.split("@")[0] || "Utilisateur";
  const modal = bootstrap.Modal.getInstance($("#loginModal"));
  modal.hide();
  pushMsg(
    `Bienvenue, <strong>${name}</strong> ! Prêt à poursuivre ta formation ?`,
    "bot"
  );
});
