const softSkillsList = [
  "Comunicación efectiva (verbal y escrita)", "Resolución de problemas", "Negociación",
  "Persuasión", "Flexibilidad en adaptación", "Rápido aprendizaje", "Paciencia",
  "Buena gestión del tiempo", "Pensamiento crítico", "Atención al detalle",
  "Atención al cliente", "Escucha activa", "Resiliencia", "Orientación a resultados",
  "Creatividad", "Trabajo en equipo", "Autonomía", "Innovación", "Organización"
];

const hardSkillsCategories = [
  {
    title: "Creación de contenido, marketing y diseño",
    skills: ["Diseño gráfico", "Canva", "Redacción/copywriting", "Edición de video", "Creación de contenido", "Gestión de redes sociales", "Blogging", "SEO", "Branding", "Publicidad en línea (PPC)", "Email marketing", "Embudo de ventas", "Gestión de proyectos"]
  },
  {
    title: "Datos, finanzas, ventas y tecnología",
    skills: ["Análisis de datos", "Contabilidad", "Finanzas", "Auditoría", "Control de gastos", "Control de inventario", "Manejo de presupuestos", "Manejo de proveedores", "Control de calidad", "Ventas", "Programación", "QA Tester", "UX/UI Design"]
  },
  {
    title: "Operaciones, soporte, administración y RR. HH.",
    skills: ["Recursos humanos", "Psicología y terapia", "Tutoría", "Manejo de calendarios", "Gestión de correo electrónico", "CRM", "Soporte al cliente", "Soporte técnico", "Creación de informes", "Creación de presentaciones", "Organización de eventos", "Manejo de e-commerce", "Administración de empresas", "Community manager"]
  },
  {
    title: "Investigación, automatización y herramientas",
    skills: ["Periodismo y redacción de noticias", "Fotografía", "Investigación", "Traducción", "Manejo de herramientas de IA", "Automatizaciones (Zapier, ManyChat)", "Herramientas remotas (Trello, Asana, Monday, Slack, Google Workspace, Discord)", "Ingeniería", "Arquitectura", "Derecho y asesoría legal", "Idiomas extranjeros"]
  }
];

const totalSteps = 7;
let currentStep = 0;
let currentReport = null;
let userData = {
  passion: "",
  mission: "",
  softSkills: [],
  hardSkills: [],
  otherSkills: ""
};

const welcomeView = document.getElementById("welcome-view");
const quizView = document.getElementById("quiz-view");
const loadingView = document.getElementById("loading-view");
const resultsView = document.getElementById("results-view");
const progressIndicator = document.getElementById("progress-indicator");
const progressBar = document.getElementById("progress-bar");
const progressTrack = document.querySelector(".progress-track");
const currentStepNum = document.getElementById("current-step-num");
const questionContainer = document.getElementById("question-container");
const formError = document.getElementById("form-error");
const previousButton = document.getElementById("prev-btn");

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function showView(view) {
  welcomeView.hidden = view !== "welcome";
  quizView.hidden = view !== "quiz";
  loadingView.hidden = view !== "loading";
  resultsView.hidden = view !== "results";
  progressIndicator.hidden = view !== "quiz";
}

function showError(message) {
  formError.textContent = message;
  formError.hidden = !message;
}

function updateProgress() {
  currentStepNum.textContent = String(currentStep);
  progressBar.style.width = ((currentStep / totalSteps) * 100) + "%";
  progressTrack.setAttribute("aria-valuenow", String(currentStep));
}

function addStepIntro(stepTitle, question, prompt) {
  const kicker = makeElement("p", "step-kicker", "PASO " + currentStep + " DE " + totalSteps + " · " + stepTitle);
  const heading = makeElement("h2", "quiz-question", question);
  const description = makeElement("p", "quiz-prompt", prompt);
  questionContainer.append(kicker, heading, description);
}

function addTextQuestion(id, savedValue, placeholder, label) {
  const input = document.createElement("textarea");
  input.className = "text-entry";
  input.id = id;
  input.rows = 5;
  input.maxLength = 1500;
  input.placeholder = placeholder;
  input.setAttribute("aria-label", label);
  input.value = savedValue;
  questionContainer.appendChild(input);
}

function addSkillOptions(skills, selectedValues, className, maxCount) {
  const grid = makeElement("div", "skill-grid");
  skills.forEach(function (skill) {
    const label = makeElement("label", "skill-choice");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = skill;
    checkbox.checked = selectedValues.includes(skill);
    checkbox.className = className;
    const text = makeElement("span", "", skill);
    label.append(checkbox, text);
    checkbox.addEventListener("change", function () {
      if (maxCount && document.querySelectorAll("." + className + ":checked").length > maxCount) {
        checkbox.checked = false;
        showError("Elige hasta " + maxCount + " fortalezas personales.");
      } else {
        showError("");
      }
    });
    grid.appendChild(label);
  });
  questionContainer.appendChild(grid);
}

function renderStep() {
  updateProgress();
  showError("");
  previousButton.hidden = currentStep === 1;
  questionContainer.replaceChildren();

  if (currentStep === 1) {
    addStepIntro("INTERESES", "¿Qué actividades, temas o pasiones disfrutas en tu día a día?", "Piensa en lo que te motiva, investigas por gusto o disfrutas resolver.");
    addTextQuestion("input-passion", userData.passion, "Por ejemplo: organizar proyectos, escribir, analizar información o ayudar a otras personas...", "Tus intereses y pasiones");
    return;
  }

  if (currentStep === 2) {
    addStepIntro("MISIÓN E IMPACTO", "¿Qué necesidad te gustaría ayudar a resolver?", "Describe qué tipo de contribución te gustaría hacer en un equipo, una empresa o tu comunidad.");
    addTextQuestion("input-mission", userData.mission, "Por ejemplo: simplificar procesos, mejorar una experiencia o facilitar la colaboración...", "El impacto que te gustaría generar");
    return;
  }

  if (currentStep >= 3 && currentStep <= 6) {
    const category = hardSkillsCategories[currentStep - 3];
    addStepIntro("HABILIDADES TÉCNICAS · " + category.title, "¿Qué competencias técnicas puedes aportar?", "Selecciona las que has usado, conoces o puedes ejecutar. Puedes elegir más de una.");
    addSkillOptions(category.skills, userData.hardSkills, "hard-skill-choice");
    return;
  }

  addStepIntro("FORTALEZAS PERSONALES", "¿Cuáles son tus cinco fortalezas más claras?", "Selecciona hasta cinco habilidades personales y añade otras si lo deseas.");
  addSkillOptions(softSkillsList, userData.softSkills, "soft-skill-choice", 5);
  const otherLabel = makeElement("label", "other-skills-title", "Otras habilidades o herramientas (opcional)");
  otherLabel.htmlFor = "input-other";
  const otherInput = document.createElement("input");
  otherInput.className = "other-skills-input";
  otherInput.type = "text";
  otherInput.id = "input-other";
  otherInput.maxLength = 300;
  otherInput.placeholder = "Idiomas, certificaciones o herramientas adicionales...";
  otherInput.value = userData.otherSkills;
  questionContainer.append(otherLabel, otherInput);
}

function saveCurrentStepData() {
  if (currentStep === 1) {
    userData.passion = document.getElementById("input-passion").value.trim();
    return;
  }
  if (currentStep === 2) {
    userData.mission = document.getElementById("input-mission").value.trim();
    return;
  }
  if (currentStep >= 3 && currentStep <= 6) {
    const category = hardSkillsCategories[currentStep - 3];
    const categorySkills = new Set(category.skills);
    const selectedInCategory = Array.from(document.querySelectorAll(".hard-skill-choice:checked")).map(function (input) {
      return input.value;
    });
    userData.hardSkills = userData.hardSkills.filter(function (skill) {
      return !categorySkills.has(skill);
    }).concat(selectedInCategory);
    return;
  }
  userData.softSkills = Array.from(document.querySelectorAll(".soft-skill-choice:checked")).map(function (input) {
    return input.value;
  });
  userData.otherSkills = document.getElementById("input-other").value.trim();
}

function normalize(value) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function buildRoles() {
  const combined = normalize([
    userData.passion,
    userData.mission,
    userData.hardSkills.join(" "),
    userData.otherSkills
  ].join(" "));
  const roles = [];

  if (["escrib", "redacc", "contenido", "copy", "blog"].some(function (word) { return combined.includes(word); })) {
    roles.push({ title: "Content Coordinator", description: "Apoyo en calendarios editoriales, redacción y coordinación de contenido digital." });
  }
  if (["dato", "analiz", "numero", "informe", "reporte"].some(function (word) { return combined.includes(word); })) {
    roles.push({ title: "Reporting Assistant", description: "Organización de datos e informes para dar seguimiento a operaciones o resultados." });
  }
  if (["venta", "cliente", "servicio", "atencion", "customer"].some(function (word) { return combined.includes(word); })) {
    roles.push({ title: "Customer Success Specialist", description: "Acompañamiento a clientes y coordinación de respuestas en equipos digitales." });
  }
  if (["diseno", "creativ", "canva", "video"].some(function (word) { return combined.includes(word); })) {
    roles.push({ title: "Creative Operations Assistant", description: "Coordinación del trabajo creativo, producción de piezas y seguimiento de entregables." });
  }
  if (roles.length < 2) {
    roles.push({ title: "Operations Assistant", description: "Organización de tareas, documentación y seguimiento de procesos recurrentes." });
  }
  if (roles.length < 2) {
    roles.push({ title: "Project Coordinator", description: "Coordinación de calendarios, tareas y comunicación en proyectos con varias personas." });
  }
  return roles.slice(0, 4);
}

function buildReport() {
  const roles = buildRoles();
  const selectedSkills = userData.hardSkills.slice(0, 3);
  const keywords = selectedSkills.concat(["Remote Operations", "Project Coordination"]);
  const tasks = [
    "Organizar tareas, fechas límite y comunicación para que el trabajo llegue a cierre.",
    "Documentar un proceso recurrente y proponer una forma más clara de darle seguimiento.",
    "Preparar reportes sencillos que ayuden al equipo a entender avances y pendientes."
  ];
  if (userData.otherSkills) {
    tasks.push("Explorar cómo aplicar " + userData.otherSkills + " en una tarea concreta.");
  } else if (userData.hardSkills.length) {
    tasks.push("Buscar un proyecto pequeño donde puedas demostrar " + userData.hardSkills[0] + ".");
  }

  return {
    passion: userData.passion,
    mission: userData.mission,
    softSkills: userData.softSkills.slice(),
    hardSkills: userData.hardSkills.slice(),
    otherSkills: userData.otherSkills,
    roles: roles,
    tasks: tasks.slice(0, 4),
    keywords: Array.from(new Set(keywords)),
    match: [
      "Tus respuestas destacan " + (userData.mission || "un interés por aportar valor") + ".",
      "Las sugerencias de roles y tareas se generaron con reglas basadas en palabras y habilidades seleccionadas; revísalas junto a tus ejemplos y preferencias."
    ],
    strategy: [
      "Elige una dirección y busca tres vacantes reales para comparar requisitos.",
      "Prepara una evidencia breve que muestre una habilidad que ya utilizaste.",
      "Ajusta tu perfil con ejemplos concretos y vuelve a revisar tus opciones."
    ]
  };
}

function appendResultCard(container, title, description) {
  const card = makeElement("article", "result-card");
  card.append(makeElement("h4", "", title), makeElement("p", "", description));
  container.appendChild(card);
}

function populateResults() {
  currentReport = buildReport();
  document.getElementById("summary-passion").textContent = currentReport.passion || "No indicado";
  document.getElementById("summary-mission").textContent = currentReport.mission || "No indicada";
  document.getElementById("summary-soft").textContent = currentReport.softSkills.join(", ") || "No seleccionadas";
  const hardSkills = currentReport.hardSkills.slice();
  if (currentReport.otherSkills) hardSkills.push("Otras: " + currentReport.otherSkills);
  document.getElementById("summary-hard").textContent = hardSkills.join(", ") || "No seleccionadas";

  const rolesContainer = document.getElementById("results-roles");
  rolesContainer.replaceChildren();
  currentReport.roles.forEach(function (role, index) {
    appendResultCard(rolesContainer, String(index + 1).padStart(2, "0") + " · " + role.title, role.description);
  });

  const matchContainer = document.getElementById("results-match");
  matchContainer.replaceChildren();
  currentReport.match.forEach(function (text) {
    matchContainer.appendChild(makeElement("p", "", text));
  });

  const tasksContainer = document.getElementById("results-tasks");
  tasksContainer.replaceChildren();
  currentReport.tasks.forEach(function (task, index) {
    appendResultCard(tasksContainer, "Tarea " + String(index + 1).padStart(2, "0"), task);
  });

  const keywordContainer = document.getElementById("results-keywords");
  keywordContainer.replaceChildren();
  currentReport.keywords.forEach(function (keyword) {
    keywordContainer.appendChild(makeElement("span", "keyword-chip", keyword));
  });

  const strategy = document.createElement("ol");
  strategy.className = "strategy-list";
  currentReport.strategy.forEach(function (step) {
    strategy.appendChild(makeElement("li", "", step));
  });
  document.getElementById("results-strategy").replaceChildren(strategy);
}

function startAssessment() {
  currentStep = 1;
  showView("quiz");
  renderStep();
}

function nextStep() {
  saveCurrentStepData();
  if (currentStep === 1 && !userData.passion) {
    showError("Cuéntanos algo sobre lo que disfrutas antes de continuar.");
    return;
  }
  if (currentStep === 2 && !userData.mission) {
    showError("Describe brevemente el impacto que te gustaría generar.");
    return;
  }
  if (currentStep === 7 && userData.softSkills.length === 0) {
    showError("Selecciona al menos una fortaleza personal.");
    return;
  }
  showError("");
  if (currentStep < totalSteps) {
    currentStep += 1;
    renderStep();
    return;
  }
  showView("loading");
  window.setTimeout(function () {
    populateResults();
    showView("results");
  }, 650);
}

function previousStep() {
  saveCurrentStepData();
  if (currentStep > 1) {
    currentStep -= 1;
    renderStep();
  }
}

function resetAssessment() {
  currentStep = 0;
  currentReport = null;
  userData = { passion: "", mission: "", softSkills: [], hardSkills: [], otherSkills: "" };
  document.getElementById("email-form").reset();
  showView("welcome");
  showError("");
  document.getElementById("email-feedback").hidden = true;
  questionContainer.replaceChildren();
}

document.getElementById("start-assessment").addEventListener("click", startAssessment);
document.getElementById("next-btn").addEventListener("click", nextStep);
previousButton.addEventListener("click", previousStep);
document.getElementById("reset-assessment").addEventListener("click", resetAssessment);

document.getElementById("email-form").addEventListener("submit", async function (event) {
  event.preventDefault();
  if (!currentReport) return;

  const emailInput = document.getElementById("user-email-input");
  const feedback = document.getElementById("email-feedback");
  const sendButton = document.getElementById("send-email-btn");
  const email = emailInput.value.trim();
  const website = document.getElementById("website-field").value;

  feedback.hidden = false;
  feedback.className = "email-feedback";
  feedback.textContent = "Enviando tu reporte...";
  sendButton.disabled = true;

  try {
    const response = await fetch("/api/send-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email,
        website: website,
        userData: {
          passion: currentReport.passion,
          mission: currentReport.mission,
          softSkills: currentReport.softSkills,
          hardSkills: currentReport.hardSkills,
          otherSkills: currentReport.otherSkills
        },
        reportData: {
          roles: currentReport.roles.map(function (role) {
            return { title: role.title, desc: role.description };
          }),
          marketMatch: currentReport.match.join("\n"),
          tasks: currentReport.tasks,
          keywords: currentReport.keywords,
          strategy: currentReport.strategy
        }
      })
    });
    const result = await response.json().catch(function () { return {}; });
    if (!response.ok || result.success !== true) throw new Error(result.message || "No se pudo enviar el reporte. Inténtalo de nuevo más tarde.");
    feedback.classList.add("is-success");
    feedback.textContent = "Reporte enviado. Revisa tu bandeja de entrada.";
  } catch (error) {
    feedback.classList.add("is-error");
    feedback.textContent = error.message || "No se pudo enviar el reporte. Inténtalo de nuevo más tarde.";
  } finally {
    sendButton.disabled = false;
  }
});
