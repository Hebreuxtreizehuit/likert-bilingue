/* Likert bilingual + customizable (offline/localStorage) */

const STORAGE_KEY = "likert_app_v1";
const RESP_KEY = "likert_responses_v1";

const $ = (id) => document.getElementById(id);

const i18n = {
  en: {
    appTitle: "Likert Scale",
    appSubtitle: "Bilingual, customizable responses",
    takeSurveyTitle: "Survey",
    newResponseBtn: "New response",
    respondentLabel: "Respondent",
    dateLabel: "Date",
    saveBtn: "Save",
    resetBtn: "Reset",
    exportCsvBtn: "Export CSV",
    exportJsonBtn: "Export JSON",
    privacyHint: "Stored locally on this device (no server).",
    customTitle: "Customize",
    loadExamplesBtn: "Load examples",
    resetAllBtn: "Factory reset",
    surveyNameLabel: "Survey name",
    scalePointsLabel: "Scale points",
    labelsEnLabel: "Labels (English)",
    labelsFrLabel: "Labels (French)",
    questionsEnLabel: "Questions (English) — one per line",
    questionsFrLabel: "Questions (French) — one per line",
    saveSurveyBtn: "Save survey",
    duplicateSurveyBtn: "Duplicate",
    deleteSurveyBtn: "Delete",
    tipsSummary: "Tips",
    tips: [
      "Match the number of labels to the scale points (3–7).",
      "Questions can differ in EN/FR, but ideally keep same count.",
      "Exports include the language used and the numeric score."
    ],
    savedTitle: "Saved responses",
    clearResponsesBtn: "Clear saved",
    installBtn: "Install",
    confirmDeleteSurvey: "Delete this survey?",
    confirmResetAll: "Factory reset will delete surveys + saved responses. Continue?",
    confirmClearResponses: "Delete all saved responses?",
    missingQuestions: "Add at least 1 question.",
    labelsCountMismatch: "Number of labels must match scale points.",
    savedOk: "Saved.",
    chooseAnswer: "Please answer all questions (or remove unanswered ones).",
    noResponses: "No saved responses yet.",
    surveyDefaultName: "My survey"
  },
  fr: {
    appTitle: "Échelle de Likert",
    appSubtitle: "Bilingue, personnalisable",
    takeSurveyTitle: "Questionnaire",
    newResponseBtn: "Nouvelle réponse",
    respondentLabel: "Répondant",
    dateLabel: "Date",
    saveBtn: "Enregistrer",
    resetBtn: "Réinitialiser",
    exportCsvBtn: "Exporter CSV",
    exportJsonBtn: "Exporter JSON",
    privacyHint: "Stocké localement sur cet appareil (pas de serveur).",
    customTitle: "Personnaliser",
    loadExamplesBtn: "Charger des exemples",
    resetAllBtn: "Réglages d’usine",
    surveyNameLabel: "Nom du questionnaire",
    scalePointsLabel: "Nombre de points",
    labelsEnLabel: "Libellés (Anglais)",
    labelsFrLabel: "Libellés (Français)",
    questionsEnLabel: "Questions (Anglais) — une par ligne",
    questionsFrLabel: "Questions (Français) — une par ligne",
    saveSurveyBtn: "Enregistrer",
    duplicateSurveyBtn: "Dupliquer",
    deleteSurveyBtn: "Supprimer",
    tipsSummary: "Astuces",
    tips: [
      "Le nombre de libellés doit correspondre au nombre de points (3–7).",
      "Les questions peuvent différer EN/FR, mais idéalement même quantité.",
      "Les exports incluent la langue et le score numérique."
    ],
    savedTitle: "Réponses enregistrées",
    clearResponsesBtn: "Tout effacer",
    installBtn: "Installer",
    confirmDeleteSurvey: "Supprimer ce questionnaire ?",
    confirmResetAll: "Les réglages d’usine supprimeront questionnaires + réponses. Continuer ?",
    confirmClearResponses: "Supprimer toutes les réponses enregistrées ?",
    missingQuestions: "Ajoute au moins 1 question.",
    labelsCountMismatch: "Le nombre de libellés doit égaler le nombre de points.",
    savedOk: "Enregistré.",
    chooseAnswer: "Merci de répondre à toutes les questions (ou supprimer celles non répondues).",
    noResponses: "Aucune réponse enregistrée pour l’instant.",
    surveyDefaultName: "Mon questionnaire"
  }
};

function guessLang() {
  const nav = (navigator.language || "en").toLowerCase();
  return nav.startsWith("fr") ? "fr" : "en";
}

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

function nowStamp() {
  const d = new Date();
  return d.toISOString();
}

function prettyDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, { year:"numeric", month:"short", day:"2-digit", hour:"2-digit", minute:"2-digit" });
  } catch { return iso; }
}

const defaultData = () => ({
  lang: guessLang(),
  surveys: [
    {
      id: "default",
      name: { en: "Example: Satisfaction", fr: "Exemple : Satisfaction" },
      points: 5,
      labels: {
        en: ["Strongly disagree","Disagree","Neutral","Agree","Strongly agree"],
        fr: ["Tout à fait en désaccord","En désaccord","Neutre","D’accord","Tout à fait d’accord"]
      },
      questions: {
        en: [
          "The service met my expectations.",
          "I would recommend this to a friend.",
          "The instructions were easy to follow."
        ],
        fr: [
          "Le service a répondu à mes attentes.",
          "Je recommanderais cela à un(e) ami(e).",
          "Les instructions étaient faciles à suivre."
        ]
      }
    }
  ],
  activeSurveyId: "default"
});

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultData();
  try {
    const parsed = JSON.parse(raw);
    if (!parsed.surveys?.length) return defaultData();
    return parsed;
  } catch {
    return defaultData();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadResponses() {
  const raw = localStorage.getItem(RESP_KEY);
  if (!raw) return [];
  try { return JSON.parse(raw) || []; } catch { return []; }
}

function saveResponses(list) {
  localStorage.setItem(RESP_KEY, JSON.stringify(list));
}

let state = loadState();
let responses = loadResponses();

let currentAnswers = {}; // {qIndex: score}

function t(key) {
  const lang = state.lang;
  const pack = i18n[lang];
  return pack[key];
}

function applyI18n() {
  const lang = state.lang;
  document.documentElement.lang = lang;

  $("appTitle").textContent = t("appTitle");
  $("appSubtitle").textContent = t("appSubtitle");
  $("takeSurveyTitle").textContent = t("takeSurveyTitle");
  $("newResponseBtn").textContent = t("newResponseBtn");
  $("respondentLabel").textContent = t("respondentLabel");
  $("dateLabel").textContent = t("dateLabel");
  $("saveBtn").textContent = t("saveBtn");
  $("resetBtn").textContent = t("resetBtn");
  $("exportCsvBtn").textContent = t("exportCsvBtn");
  $("exportJsonBtn").textContent = t("exportJsonBtn");
  $("privacyHint").textContent = t("privacyHint");

  $("customTitle").textContent = t("customTitle");
  $("loadExamplesBtn").textContent = t("loadExamplesBtn");
  $("resetAllBtn").textContent = t("resetAllBtn");
  $("surveyNameLabel").textContent = t("surveyNameLabel");
  $("scalePointsLabel").textContent = t("scalePointsLabel");
  $("labelsEnLabel").textContent = t("labelsEnLabel");
  $("labelsFrLabel").textContent = t("labelsFrLabel");
  $("questionsEnLabel").textContent = t("questionsEnLabel");
  $("questionsFrLabel").textContent = t("questionsFrLabel");
  $("saveSurveyBtn").textContent = t("saveSurveyBtn");
  $("duplicateSurveyBtn").textContent = t("duplicateSurveyBtn");
  $("deleteSurveyBtn").textContent = t("deleteSurveyBtn");
  $("tipsSummary").textContent = t("tipsSummary");

  const tips = i18n[lang].tips;
  $("tipsList").innerHTML = tips.map(x => `<li>${escapeHtml(x)}</li>`).join("");

  $("savedTitle").textContent = t("savedTitle");
  $("clearResponsesBtn").textContent = t("clearResponsesBtn");

  $("langBtn").textContent = lang === "fr" ? "EN" : "FR";
  $("installBtn").textContent = t("installBtn");

  renderSurveyPicker();
  renderSurveyForm();
  renderCustomizeForm();
  renderResponses();
}

function escapeHtml(str) {
  return (str ?? "").replace(/[&<>"']/g, (c) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  })[c]);
}

function activeSurvey() {
  return state.surveys.find(s => s.id === state.activeSurveyId) || state.surveys[0];
}

function renderSurveyPicker() {
  const sel = $("surveyPicker");
  sel.innerHTML = "";
  for (const s of state.surveys) {
    const opt = document.createElement("option");
    opt.value = s.id;
    const nm = (state.lang === "fr" ? s.name.fr : s.name.en) || s.name.en || s.name.fr || t("surveyDefaultName");
    opt.textContent = nm;
    if (s.id === state.activeSurveyId) opt.selected = true;
    sel.appendChild(opt);
  }
}

function renderSurveyForm() {
  const s = activeSurvey();
  const lang = state.lang;

  $("now").textContent = new Date().toLocaleString();

  const qList = s.questions[lang] || [];
  const labels = s.labels[lang] || [];
  const points = s.points;

  const wrap = $("questionsWrap");
  wrap.innerHTML = "";

  qList.forEach((qText, idx) => {
    const card = document.createElement("div");
    card.className = "q";

    const chosen = currentAnswers[idx] ?? null;

    const head = document.createElement("div");
    head.className = "qhead";
    head.innerHTML = `
      <div>
        <div class="qtitle">${escapeHtml(qText)}</div>
        <div class="qsub">${escapeHtml((lang === "fr") ? "Choisis une option" : "Choose an option")}</div>
      </div>
      <div class="qsub">#${idx + 1}</div>
    `;

    const scale = document.createElement("div");
    scale.className = "scale";

    // Grid columns = points, but on narrow screens we keep 1 column
    scale.style.gridTemplateColumns = window.innerWidth >= 860 ? `repeat(${points}, 1fr)` : `1fr`;

    for (let score = 1; score <= points; score++) {
      const label = labels[score - 1] ?? `${score}`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "scaleBtn";
      btn.setAttribute("aria-pressed", chosen === score ? "true" : "false");
      btn.innerHTML = `<strong>${score}</strong> — ${escapeHtml(label)}`;
      btn.addEventListener("click", () => {
        currentAnswers[idx] = score;
        renderSurveyForm();
      });
      scale.appendChild(btn);
    }

    card.appendChild(head);
    card.appendChild(scale);
    wrap.appendChild(card);
  });
}

function renderCustomizeForm() {
  const s = activeSurvey();
  $("surveyName").value = (state.lang === "fr" ? s.name.fr : s.name.en) || "";
  $("scalePoints").value = String(s.points);

  $("labelsEn").value = (s.labels.en || []).join(", ");
  $("labelsFr").value = (s.labels.fr || []).join(", ");

  $("questionsEn").value = (s.questions.en || []).join("\n");
  $("questionsFr").value = (s.questions.fr || []).join("\n");
}

function renderResponses() {
  const box = $("responsesList");
  if (!responses.length) {
    box.innerHTML = `<div class="hint">${escapeHtml(t("noResponses"))}</div>`;
    return;
  }

  // newest first
  const list = [...responses].sort((a,b) => (b.savedAt || "").localeCompare(a.savedAt || ""));
  box.innerHTML = "";

  list.forEach(r => {
    const div = document.createElement("div");
    div.className = "r";
    const surveyName = r.surveyName || "";
    div.innerHTML = `
      <strong>${escapeHtml(surveyName)}</strong>
      <small>${escapeHtml(prettyDate(r.savedAt))} • ${escapeHtml(r.lang.toUpperCase())} • ${escapeHtml(r.respondent || "-")}</small>
      <div class="hint">${escapeHtml(summaryLine(r))}</div>
    `;

    const actions = document.createElement("div");
    actions.className = "row actions";
    actions.innerHTML = `
      <button class="btn ghost" type="button">View JSON</button>
      <button class="btn danger" type="button">Delete</button>
    `;

    actions.children[0].addEventListener("click", () => {
      alert(JSON.stringify(r, null, 2));
    });
    actions.children[1].addEventListener("click", () => {
      responses = responses.filter(x => x.id !== r.id);
      saveResponses(responses);
      renderResponses();
    });

    div.appendChild(actions);
    box.appendChild(div);
  });
}

function summaryLine(r) {
  // Simple: average score + answered count
  const scores = (r.answers || []).map(a => a.score).filter(n => typeof n === "number");
  if (!scores.length) return "";
  const avg = scores.reduce((a,b)=>a+b,0) / scores.length;
  const avgFixed = Math.round(avg * 100) / 100;
  const label = (state.lang === "fr") ? "Moyenne" : "Average";
  return `${label}: ${avgFixed} (${scores.length} items)`;
}

function parseLines(text) {
  return (text || "")
    .split("\n")
    .map(s => s.trim())
    .filter(Boolean);
}

function parseLabels(text) {
  return (text || "")
    .split(",")
    .map(s => s.trim())
    .filter(Boolean);
}

function validateSurveyDraft(points, labelsEn, labelsFr, qEn, qFr) {
  if (!qEn.length && !qFr.length) return t("missingQuestions");
  if (labelsEn.length !== points || labelsFr.length !== points) return t("labelsCountMismatch");
  return null;
}

function newBlankResponse() {
  currentAnswers = {};
  $("respondent").value = "";
  renderSurveyForm();
}

function saveResponse() {
  const s = activeSurvey();
  const lang = state.lang;
  const qList = s.questions[lang] || [];
  const labels = s.labels[lang] || [];

  // Ensure all questions answered
  for (let i = 0; i < qList.length; i++) {
    if (!currentAnswers[i]) {
      alert(t("chooseAnswer"));
      return;
    }
  }

  const ans = qList.map((q, i) => ({
    index: i + 1,
    question: q,
    score: currentAnswers[i],
    label: labels[(currentAnswers[i] - 1)] ?? String(currentAnswers[i])
  }));

  const surveyName = (lang === "fr" ? s.name.fr : s.name.en) || s.name.en || s.name.fr;

  const record = {
    id: uid(),
    savedAt: nowStamp(),
    lang,
    respondent: $("respondent").value.trim(),
    surveyId: s.id,
    surveyName,
    points: s.points,
    labels,
    answers: ans
  };

  responses.push(record);
  saveResponses(responses);
  alert(t("savedOk"));
  renderResponses();
}

function exportJSON() {
  const blob = new Blob([JSON.stringify(responses, null, 2)], { type: "application/json" });
  downloadBlob(blob, `likert-responses-${Date.now()}.json`);
}

function exportCSV() {
  // Flatten: one row per answer
  const rows = [];
  rows.push([
    "savedAt","lang","respondent","surveyId","surveyName","questionIndex","question","score","label"
  ]);

  for (const r of responses) {
    for (const a of (r.answers || [])) {
      rows.push([
        r.savedAt, r.lang, r.respondent || "", r.surveyId, r.surveyName,
        a.index, a.question, a.score, a.label
      ]);
    }
  }

  const csv = rows.map(cols => cols.map(csvEscape).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  downloadBlob(blob, `likert-responses-${Date.now()}.csv`);
}

function csvEscape(val) {
  const s = String(val ?? "");
  if (s.includes('"') || s.includes(",") || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function loadExamples() {
  // Replace surveys with 2 examples
  state.surveys = [
    {
      id: uid(),
      name: { en: "Example: Customer Satisfaction", fr: "Exemple : Satisfaction client" },
      points: 5,
      labels: {
        en: ["Strongly disagree","Disagree","Neutral","Agree","Strongly agree"],
        fr: ["Tout à fait en désaccord","En désaccord","Neutre","D’accord","Tout à fait d’accord"]
      },
      questions: {
        en: [
          "The service was fast.",
          "The staff was helpful.",
          "I would come back again."
        ],
        fr: [
          "Le service était rapide.",
          "Le personnel était serviable.",
          "Je reviendrais."
        ]
      }
    },
    {
      id: uid(),
      name: { en: "Example: Training Feedback", fr: "Exemple : Évaluation de formation" },
      points: 7,
      labels: {
        en: ["Very poor","Poor","Somewhat poor","Neutral","Somewhat good","Good","Excellent"],
        fr: ["Très mauvais","Mauvais","Plutôt mauvais","Neutre","Plutôt bon","Bon","Excellent"]
      },
      questions: {
        en: [
          "The objectives were clear.",
          "The pace was appropriate.",
          "I can apply what I learned."
        ],
        fr: [
          "Les objectifs étaient clairs.",
          "Le rythme était approprié.",
          "Je peux appliquer ce que j’ai appris."
        ]
      }
    }
  ];
  state.activeSurveyId = state.surveys[0].id;
  saveState();
  newBlankResponse();
  applyI18n();
}

function factoryReset() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(RESP_KEY);
  state = defaultData();
  responses = [];
  currentAnswers = {};
  applyI18n();
}

function saveSurveyFromCustomize() {
  const s = activeSurvey();

  const points = Number($("scalePoints").value);
  const labelsEn = parseLabels($("labelsEn").value);
  const labelsFr = parseLabels($("labelsFr").value);
  const qEn = parseLines($("questionsEn").value);
  const qFr = parseLines($("questionsFr").value);

  const err = validateSurveyDraft(points, labelsEn, labelsFr, qEn, qFr);
  if (err) { alert(err); return; }

  // Name: save both languages (use current field as current lang, keep other if existing)
  const nameValue = $("surveyName").value.trim();
  if (state.lang === "fr") s.name.fr = nameValue;
  else s.name.en = nameValue;

  s.points = points;
  s.labels.en = labelsEn;
  s.labels.fr = labelsFr;
  s.questions.en = qEn.length ? qEn : (s.questions.en || []);
  s.questions.fr = qFr.length ? qFr : (s.questions.fr || []);

  saveState();
  newBlankResponse();
  applyI18n();
}

function duplicateSurvey() {
  const s = activeSurvey();
  const copy = JSON.parse(JSON.stringify(s));
  copy.id = uid();
  copy.name.en = (copy.name.en || "Copy") + " (Copy)";
  copy.name.fr = (copy.name.fr || "Copie") + " (Copie)";
  state.surveys.unshift(copy);
  state.activeSurveyId = copy.id;
  saveState();
  newBlankResponse();
  applyI18n();
}

function deleteSurvey() {
  if (state.surveys.length <= 1) return;
  if (!confirm(t("confirmDeleteSurvey"))) return;
  const id = state.activeSurveyId;
  state.surveys = state.surveys.filter(s => s.id !== id);
  state.activeSurveyId = state.surveys[0].id;
  saveState();
  newBlankResponse();
  applyI18n();
}

function wireEvents() {
  $("langBtn").addEventListener("click", () => {
    state.lang = state.lang === "fr" ? "en" : "fr";
    saveState();
    applyI18n();
  });

  $("surveyPicker").addEventListener("change", (e) => {
    state.activeSurveyId = e.target.value;
    saveState();
    newBlankResponse();
    applyI18n();
  });

  $("newResponseBtn").addEventListener("click", newBlankResponse);

  $("saveBtn").addEventListener("click", saveResponse);

  $("resetBtn").addEventListener("click", () => {
    currentAnswers = {};
    renderSurveyForm();
  });

  $("exportCsvBtn").addEventListener("click", exportCSV);
  $("exportJsonBtn").addEventListener("click", exportJSON);

  $("saveSurveyBtn").addEventListener("click", saveSurveyFromCustomize);
  $("duplicateSurveyBtn").addEventListener("click", duplicateSurvey);
  $("deleteSurveyBtn").addEventListener("click", deleteSurvey);

  $("loadExamplesBtn").addEventListener("click", loadExamples);

  $("resetAllBtn").addEventListener("click", () => {
    if (!confirm(t("confirmResetAll"))) return;
    factoryReset();
  });

  $("clearResponsesBtn").addEventListener("click", () => {
    if (!confirm(t("confirmClearResponses"))) return;
    responses = [];
    saveResponses(responses);
    renderResponses();
  });

  // Responsive re-render for scale grid
  window.addEventListener("resize", () => renderSurveyForm());
}

/* --- PWA install + service worker --- */
let deferredPrompt = null;

function setupPWA() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(()=>{});
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    $("installBtn").hidden = false;
  });

  $("installBtn").addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch {}
    deferredPrompt = null;
    $("installBtn").hidden = true;
  });
}

/* --- init --- */
function init() {
  wireEvents();
  setupPWA();
  applyI18n();
  renderResponses();
}

init();