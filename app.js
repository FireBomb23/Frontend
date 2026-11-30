const API_URL = (window.LABCD_API_URL || "http://127.0.0.1:8000/api").replace(/\/$/, "");

const menuButton = document.querySelector("[data-menu]");
const nav = document.querySelector("#site-nav");
const loginModal = document.querySelector('[data-modal="login"]');
const legalModal = document.querySelector('[data-modal="legal"]');
const loginForm = document.querySelector("#login-form");
const loginError = document.querySelector("#login-error");
const loginInfo = document.querySelector("#login-info");
const authTabs = document.querySelector(".auth-tabs");
const loginSubmitButton = document.querySelector("#login-submit");

let authMode = "email";
let recoverStep = 1;
let recoverEmailValue = "";

async function postPublicJson(path, body) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const firstVal = Object.values(data).find((v) => v);
    const errMsg = data.detail || (Array.isArray(firstVal) ? firstVal[0] : firstVal) || "Não foi possível concluir o pedido.";
    throw new Error(errMsg);
  }
  return data;
}

function setMenuOpen(open) {
  nav.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Fechar menu de navegação" : "Abrir menu de navegação");
  const icon = menuButton.querySelector("[data-menu-icon]");
  if (icon) {
    icon.innerHTML = open
      ? '<path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
      : '<path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>';
  }
}

menuButton.addEventListener("click", () => {
  setMenuOpen(!nav.classList.contains("is-open"));
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

// Accordions (processo & FAQ)
document.querySelectorAll("[data-accordion-trigger]").forEach((button) => {
  button.addEventListener("click", () => {
    const panelId = button.getAttribute("aria-controls");
    const panel = panelId ? document.getElementById(panelId) : button.nextElementSibling;
    if (!panel) return;
    const isOpen = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!isOpen));
    panel.hidden = isOpen;
  });
});

// Subject pre-selection from hero CTA
document.querySelectorAll("[data-select-subject]").forEach((link) => {
  link.addEventListener("click", () => {
    const select = document.querySelector("#contact-subject");
    if (select) select.value = link.dataset.selectSubject;
  });
});

// Modal controls
function openModal(modal) {
  if (!modal) return;
  [loginModal, legalModal].forEach((m) => {
    if (m && m !== modal) m.hidden = true;
  });
  modal.hidden = false;
  document.body.classList.add("is-locked");
  setMenuOpen(false);
}

function closeModals() {
  [loginModal, legalModal].forEach((m) => {
    if (m) m.hidden = true;
  });
  document.body.classList.remove("is-locked");
  if (authMode === "recover") {
    recoverStep = 1;
    setAuthMode("email");
  }
  loginError.textContent = "";
  if (loginInfo) loginInfo.hidden = true;
}

document.querySelectorAll("[data-open-login]").forEach((button) => {
  button.addEventListener("click", () => {
    openModal(loginModal);
    const input =
      authMode === "omd"
        ? document.querySelector("#login-omd")
        : authMode === "recover"
          ? document.querySelector("#recover-email")
          : document.querySelector("#login-email");
    if (input) input.focus();
  });
});

document.querySelectorAll("[data-close-modal]").forEach((button) => {
  button.addEventListener("click", closeModals);
});

[loginModal, legalModal].forEach((modal) => {
  if (!modal) return;
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModals();
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModals();
    setMenuOpen(false);
  }
});

// Auth tabs (Email / Cédula OMD / Recuperação)
function syncRecoverView() {
  const step1 = document.querySelector("#recover-step-1");
  const step2 = document.querySelector("#recover-step-2");
  const intro = document.querySelector("#recover-intro");
  if (step1) step1.hidden = recoverStep !== 1;
  if (step2) step2.hidden = recoverStep !== 2;
  if (intro) {
    intro.textContent =
      recoverStep === 2
        ? `Introduza o código enviado para ${recoverEmailValue} e defina a nova palavra-passe.`
        : "Indique o email registado para receber um código de recuperação de acesso.";
  }
}

function submitLabelForMode() {
  if (authMode === "recover") {
    return recoverStep === 2 ? "Alterar palavra-passe" : "Enviar código";
  }
  return "Entrar no portal";
}

function setAuthMode(mode, preserveInfo = false) {
  authMode = mode;
  loginError.textContent = "";
  if (!preserveInfo && loginInfo) {
    loginInfo.hidden = true;
    loginInfo.textContent = "";
  }
  if (authTabs) authTabs.hidden = mode === "recover";
  document.querySelectorAll("[data-auth-mode]").forEach((tab) => {
    const active = tab.dataset.authMode === mode;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  document.querySelectorAll("[data-auth-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.authPanel !== mode;
  });
  if (mode === "recover") syncRecoverView();
  if (loginSubmitButton) loginSubmitButton.textContent = submitLabelForMode();
}

document.querySelectorAll("[data-auth-mode]").forEach((tab) => {
  tab.addEventListener("click", () => setAuthMode(tab.dataset.authMode));
});

const openRecoverBtn = document.querySelector("#open-recover-btn");
if (openRecoverBtn) {
  openRecoverBtn.addEventListener("click", () => {
    recoverStep = 1;
    const currentEmail = document.querySelector("#login-email")?.value.trim() || "";
    const recoverEmailInput = document.querySelector("#recover-email");
    if (recoverEmailInput && currentEmail) recoverEmailInput.value = currentEmail;
    setAuthMode("recover");
    recoverEmailInput?.focus();
  });
}

const backToLoginBtn = document.querySelector("#back-to-login-btn");
if (backToLoginBtn) {
  backToLoginBtn.addEventListener("click", () => {
    recoverStep = 1;
    setAuthMode("email");
    document.querySelector("#login-email")?.focus();
  });
}

const togglePasswordButton = document.querySelector("[data-toggle-password]");
if (togglePasswordButton) {
  togglePasswordButton.addEventListener("click", () => {
    const input = document.querySelector("#login-password");
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    togglePasswordButton.textContent = show ? "Ocultar" : "Mostrar";
    togglePasswordButton.setAttribute("aria-label", show ? "Ocultar palavra-passe" : "Mostrar palavra-passe");
  });
}

// Demo credential quick-fill buttons
const DEMO_USERS = {
  "clinica@demo.pt": { utilizadorId: "cli-1", papel: "clinica", nome: "Clínica Sorriso do Atlântico" },
  "admin@demo.pt": { utilizadorId: "col-1", papel: "admin", nome: "Catarina Domingos" },
  "tecnico@demo.pt": { utilizadorId: "col-2", papel: "tecnico", nome: "Rui Martins" },
};

document.querySelectorAll("[data-fill-email]").forEach((btn) => {
  btn.addEventListener("click", () => {
    setAuthMode("email");
    document.querySelector("#login-email").value = btn.dataset.fillEmail;
    document.querySelector("#login-password").value = btn.dataset.fillPass;
  });
});

document.querySelectorAll("[data-fill-omd]").forEach((btn) => {
  btn.addEventListener("click", () => {
    setAuthMode("omd");
    document.querySelector("#login-omd").value = btn.dataset.fillOmd;
    document.querySelector("#login-pin").value = btn.dataset.fillPin;
  });
});

const demoLocalBtn = document.querySelector("#demo-local-btn");
if (demoLocalBtn) {
  demoLocalBtn.addEventListener("click", () => {
    const emailVal = document.querySelector("#login-email").value.trim().toLowerCase();
    const fallbackUser =
      authMode === "omd"
        ? { utilizadorId: "cli-1", papel: "clinica", nome: "Clínica Sorriso do Atlântico", medicoId: "med-1" }
        : DEMO_USERS[emailVal] || DEMO_USERS["clinica@demo.pt"];
    localStorage.setItem("labcd-token", "demo-local");
    localStorage.setItem("labcd-user", JSON.stringify(fallbackUser));
    window.location.href = "portal.html";
  });
}

// Login & recovery submission
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginError.textContent = "";
  if (loginInfo) {
    loginInfo.hidden = true;
    loginInfo.textContent = "";
  }

  if (authMode === "recover") {
    loginSubmitButton.disabled = true;
    loginSubmitButton.textContent = recoverStep === 2 ? "A atualizar..." : "A enviar código...";
    try {
      if (recoverStep === 1) {
        const emailInput = document.querySelector("#recover-email");
        const email = emailInput.value.trim();
        if (!email || !email.includes("@")) {
          loginError.textContent = "Introduza um endereço de email válido.";
          emailInput.focus();
          return;
        }
        const data = await postPublicJson("/auth/password-reset/request/", { email });
        recoverEmailValue = email;
        recoverStep = 2;
        syncRecoverView();
        if (loginInfo) {
          loginInfo.classList.remove("is-error");
          loginInfo.textContent = data.detail || "Se o email existir na plataforma, foi enviado um código de recuperação.";
          loginInfo.hidden = false;
        }
        document.querySelector("#recover-code")?.focus();
      } else {
        const code = document.querySelector("#recover-code").value.trim();
        const password = document.querySelector("#recover-new-password").value;
        if (!code) {
          loginError.textContent = "Indique o código de recuperação.";
          return;
        }
        if (password.length < 8) {
          loginError.textContent = "A palavra-passe deve ter pelo menos 8 caracteres.";
          return;
        }
        const data = await postPublicJson("/auth/password-reset/confirm/", {
          email: recoverEmailValue,
          codigo: code,
          password,
        });
        document.querySelector("#recover-code").value = "";
        document.querySelector("#recover-new-password").value = "";
        document.querySelector("#login-email").value = recoverEmailValue;
        recoverStep = 1;
        setAuthMode("email", true);
        if (loginInfo) {
          loginInfo.classList.remove("is-error");
          loginInfo.textContent = data.detail || "Palavra-passe alterada com sucesso.";
          loginInfo.hidden = false;
        }
        document.querySelector("#login-password")?.focus();
      }
    } catch (err) {
      loginError.textContent =
        err instanceof TypeError
          ? "Não foi possível ligar ao servidor do laboratório. Confirme se a API está ativa."
          : err.message;
    } finally {
      loginSubmitButton.disabled = false;
      loginSubmitButton.textContent = submitLabelForMode();
    }
    return;
  }

  const endpoint = authMode === "omd" ? "/auth/omd-login/" : "/auth/login/";
  const payload =
    authMode === "omd"
      ? {
          omd: document.querySelector("#login-omd").value.trim(),
          pin: document.querySelector("#login-pin").value.trim(),
        }
      : {
          email: document.querySelector("#login-email").value.trim(),
          password: document.querySelector("#login-password").value,
        };

  if (authMode === "email" && (!payload.email || !payload.password)) {
    loginError.textContent = "Indique o email e a palavra-passe para entrar.";
    return;
  }
  if (authMode === "omd" && (!payload.omd || !payload.pin)) {
    loginError.textContent = "Indique a cédula OMD e o PIN de 4 dígitos.";
    return;
  }

  loginSubmitButton.disabled = true;
  loginSubmitButton.textContent = "A validar acesso...";

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.detail || "Credenciais inválidas. Verifique os dados introduzidos.");
    }
    localStorage.setItem("labcd-token", data.token);
    localStorage.setItem("labcd-user", JSON.stringify(data.user || {}));
    window.location.href = "portal.html";
  } catch (err) {
    loginError.textContent =
      err instanceof TypeError
        ? "Não foi possível ligar ao servidor do laboratório. Confirme se a API está ativa."
        : err.message;
  } finally {
    loginSubmitButton.disabled = false;
    loginSubmitButton.textContent = submitLabelForMode();
  }
});

// Contact form inline validation & API persistence
const contactForm = document.querySelector("#contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const nameInput = document.querySelector("#contact-name");
    const emailInput = document.querySelector("#contact-email");
    const subjectInput = document.querySelector("#contact-subject");
    const msgInput = document.querySelector("#contact-message");
    const status = document.querySelector("#contact-status");
    const submitBtn = contactForm.querySelector('button[type="submit"]');

    const nameErr = document.querySelector("#contact-name-err");
    const emailErr = document.querySelector("#contact-email-err");
    const msgErr = document.querySelector("#contact-message-err");

    nameErr.textContent = "";
    emailErr.textContent = "";
    msgErr.textContent = "";
    status.hidden = true;
    status.classList.remove("is-error");

    let valid = true;
    if (!nameInput.value.trim()) {
      nameErr.textContent = "Indique o seu nome ou o nome da clínica.";
      valid = false;
    }
    if (!emailInput.value.trim() || !emailInput.checkValidity()) {
      emailErr.textContent = "Indique um endereço de email válido.";
      valid = false;
    }
    if (!msgInput.value.trim()) {
      msgErr.textContent = "Descreva brevemente o trabalho ou pedido.";
      valid = false;
    }

    if (!valid) return;

    const originalLabel = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "A enviar...";
    try {
      const data = await postPublicJson("/public/contact/", {
        nome: nameInput.value.trim(),
        email: emailInput.value.trim(),
        assunto: subjectInput ? subjectInput.value : "Outro",
        mensagem: msgInput.value.trim(),
      });
      status.textContent = data.detail || "Pedido registado. A equipa do laboratório responde por email em dia útil.";
      status.hidden = false;
      contactForm.reset();
    } catch (err) {
      status.classList.add("is-error");
      status.textContent =
        err instanceof TypeError
          ? "Não foi possível ligar ao servidor do laboratório. Confirme se a API está ativa."
          : err.message;
      status.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });
}

// Newsletter inline feedback & API persistence
const newsletterForm = document.querySelector("#newsletter-form");
if (newsletterForm) {
  newsletterForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.querySelector("#newsletter-email");
    const consent = document.querySelector("#newsletter-consent");
    const status = document.querySelector("#newsletter-status");
    const submitBtn = newsletterForm.querySelector('button[type="submit"]');
    status.hidden = true;
    status.classList.remove("is-error");

    if (!email.value.trim() || !email.checkValidity()) {
      status.classList.add("is-error");
      status.textContent = "Introduza um email válido para subscrever.";
      status.hidden = false;
      email.focus();
      return;
    }
    if (!consent.checked) {
      status.classList.add("is-error");
      status.textContent = "Confirme a autorização de comunicações antes de subscrever.";
      status.hidden = false;
      consent.focus();
      return;
    }

    const originalLabel = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "A registar...";
    try {
      const data = await postPublicJson("/public/newsletter/", {
        email: email.value.trim(),
        consentimento: true,
      });
      status.textContent = data.detail || "Subscrição registada com sucesso.";
      status.hidden = false;
      newsletterForm.reset();
    } catch (err) {
      status.classList.add("is-error");
      status.textContent =
        err instanceof TypeError
          ? "Não foi possível ligar ao servidor do laboratório. Confirme se a API está ativa."
          : err.message;
      status.hidden = false;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });
}

// Legal modal content
const LEGAL_COPY = {
  privacy: {
    title: "Política de Privacidade e RGPD",
    sections: [
      {
        heading: "Responsável pelo tratamento",
        body: "A LAB Catarina Domingos trata os dados fornecidos apenas para responder a pedidos de contacto, gerir a relação com clínicas parceiras e executar trabalhos protéticos.",
      },
      {
        heading: "Dados clínicos e confidencialidade",
        body: "Os registos submetidos na Área do Cliente destinam-se exclusivamente ao fabrico dos dispositivos prescritos. Utilize apenas iniciais ou códigos para identificar pacientes e partilhe os ficheiros estritamente necessários.",
      },
      {
        heading: "Direitos do titular",
        body: "Pode solicitar acesso, retificação ou eliminação dos seus dados através do endereço geral@laboratoriocatarinadomingos.pt.",
      },
    ],
  },
  terms: {
    title: "Termos de Utilização",
    sections: [
      {
        heading: "Acesso à Área do Cliente",
        body: "O portal destina-se a clínicas parceiras, médicos prescritores e colaboradores autorizados do laboratório. Cada utilizador é responsável pela confidencialidade das suas credenciais.",
      },
      {
        heading: "Prazos e provas clínicas",
        body: "Os prazos apresentados são indicativos e alinhados com a data da próxima consulta indicada na prescrição. Casos complexos ou pendentes de confirmação clínica podem requerer reajuste de data.",
      },
      {
        heading: "Ficheiros STL e prescrições",
        body: "Os ficheiros STL, pacotes ZIP e fotografias clínicas carregados no portal são tratados como documentação confidencial do caso clínico.",
      },
    ],
  },
};

document.querySelectorAll("[data-legal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const doc = LEGAL_COPY[btn.dataset.legal];
    if (!doc) return;
    document.querySelector("#legal-title").textContent = doc.title;
    document.querySelector("#legal-body").innerHTML = doc.sections
      .map((s) => `<div><h3>${s.heading}</h3><p>${s.body}</p></div>`)
      .join("");
    openModal(legalModal);
  });
});

// Hide floating mobile CTA when hero or contact section is visible
const mobileCta = document.querySelector("[data-mobile-cta]");
const heroSection = document.querySelector("#inicio");
const contactSection = document.querySelector("#contactos");
if (mobileCta && (heroSection || contactSection) && "IntersectionObserver" in window) {
  const visibleSections = new Set();
  const syncCta = () => {
    mobileCta.hidden = visibleSections.size > 0;
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visibleSections.add(entry.target.id);
        else visibleSections.delete(entry.target.id);
      }
      syncCta();
    },
    { threshold: 0.12 }
  );
  if (heroSection) observer.observe(heroSection);
  if (contactSection) observer.observe(contactSection);
  mobileCta.hidden = true;
}
