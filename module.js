const steps = [
  {
    id: 1,
    title: "Chapitre 1",
    subtitle: "Introduction",
    text: "Découvrez les bases de l’éthique dans l’intelligence artificielle.",
    video: "https://www.youtube.com/embed/6XdafTA571I",
  },
  {
    id: 2,
    title: "Étape 2",
    subtitle: "Quiz",
    text: "Testez vos connaissances rapidement avec notre quiz.",
    video: null,
  },
  {
    id: 3,
    title: "Étape 3",
    subtitle: "Vidéos explicatives",
    text: "Regardez nos vidéos pour mieux comprendre les enjeux clés.",
    video: "https://www.youtube.com/embed/hJDcKGT6bdI",
  },
  {
    id: 4,
    title: "Étape 4",
    subtitle: "Conclusion",
    text: "Résumé des points clés et conseils pour continuer.",
    video: null,
  },
  {
    id: 5,
    title: "Étape 5",
    subtitle: "Mini-jeux",
    text: "Amusez-vous tout en apprenant grâce aux mini-jeux!",
    video: null,
  },
];

const learningModules = [
  {
    id: 1,
    title: "Comprendre l'écosystème médiatique",
    topics: [
      {
        title: "Histoires et bases des médias",
        resources: {
          video: "https://www.youtube.com/embed/example1",
          quizId: "quiz1",
        },
      },
      {
        title: "Nouvelle ère de l'information",
        resources: {
          video: "https://www.youtube.com/embed/example2",
          quizId: "quiz2",
        },
      },
      {
        title: "Impact des algorithmes",
        resources: {
          video: "https://www.youtube.com/embed/example3",
          quizId: "quiz3",
        },
      },
    ],
  },
  {
    id: 2,
    title: "Sécurité et éthique en ligne",
    topics: [
      {
        title: "Harcèlement et réponses non violentes",
        resources: {
          video: "https://www.youtube.com/embed/example4",
          quizId: "quiz4",
        },
      },
      // autres sous-thèmes
    ],
  },
  // autres modules...
];

let state = {
  activeStep: Number(localStorage.getItem("mil_active")) || 1,
  done: JSON.parse(localStorage.getItem("mil_done") || "[]"),
};

const timeline = document.getElementById("timeline");
const progressLabel = document.getElementById("progressLabel");
const markDoneBtn = document.getElementById("markDone");
const resetProgressBtn = document.getElementById("resetProgress");

const btnBack = document.getElementById("btnBack");

function renderTimeline() {
  timeline.innerHTML = "";
  steps.forEach((step) => {
    const div = document.createElement("div");
    div.className =
      "step p-3 mb-3 rounded shadow-sm cursor-pointer " +
      (state.done.includes(step.id) ? "bg-success text-white" : "bg-light") +
      (state.activeStep === step.id ? " border border-3 border-primary" : "");
    div.tabIndex = 0;
    div.setAttribute("role", "button");
    div.setAttribute("aria-pressed", state.activeStep === step.id);
    div.innerHTML = `<h5 class="mb-1">${step.title}</h5><small class="text-muted">${step.subtitle}</small>`;
    div.addEventListener("click", () => {
      state.activeStep = step.id;
      localStorage.setItem("mil_active", step.id);
      renderTimeline();
      renderContent();
    });
    timeline.appendChild(div);
  });
  updateProgress();
}

function updateProgress() {
  const pct = Math.round((state.done.length / steps.length) * 100);
  progressLabel.textContent = `${pct}%`;
}

markDoneBtn.addEventListener("click", () => {
  if (!state.done.includes(state.activeStep)) {
    state.done.push(state.activeStep);
  }
  localStorage.setItem("mil_done", JSON.stringify(state.done));
  renderTimeline();
});

resetProgressBtn.addEventListener("click", () => {
  state.done = [];
  localStorage.setItem("mil_done", "[]");
  renderTimeline();
  renderContent();
  progressLabel.textContent = "0%";
});

function renderContent() {
  const mod = steps.find((s) => s.id === state.activeStep);
  if (!mod) return;
  document.getElementById("moduleTitle").textContent = mod.title;
  document.getElementById("moduleSubtitle").textContent = mod.subtitle;
  document.getElementById("moduleText").textContent = mod.text;

  const videoContainer = document.getElementById("moduleVideo");
  const iframe = videoContainer.querySelector("iframe");

  if (mod.video) {
    iframe.src = mod.video;
    videoContainer.classList.remove("d-none");
  } else {
    iframe.src = "";
    videoContainer.classList.add("d-none");
  }
}
btnBack.addEventListener("click", () => {
  // Simple retour à la page des modules, ou back dans l'historique
  window.location.href = "https://djebou2015.github.io/mil-connect/quiz.html";

  // Ou, pour revenir à la page précédente dans l'historique : history.back();
});

renderTimeline();
renderContent();
