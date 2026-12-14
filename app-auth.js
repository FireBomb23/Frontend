/*
 * O que é: Lógica JavaScript da página pública (index.html).
 * Para a defesa: Gere a navegação mobile, os acordeões de processo e FAQ, os modais
 * de autenticação (email, cédula OMD, recuperação de palavra-passe e modo demo local),
 * a submissão dos formulários públicos (contacto e newsletter) para a API Django
 * e o botão flutuante em ecrãs móveis.
 */

// Endereço base da API lido de config.js (com fallback local)
const API_URL = (window.LABCD_API_URL || "http://127.0.0.1:8000/api").replace(/\/$/, "");

// Referências principais ao DOM para menu, modais e formulário de autenticação
const menuButton = document.querySelector("[data-menu]");
const nav = document.querySelector("#site-nav");
const loginModal = document.querySelector('[data-modal="login"]');
const legalModal = document.querySelector('[data-modal="legal"]');
const loginForm = document.querySelector("#login-form");
const loginError = document.querySelector("#login-error");
const loginInfo = document.querySelector("#login-info");
const authTabs = document.querySelector(".auth-tabs");
const loginSubmitButton = document.querySelector("#login-submit");

// Estado atual do modal de autenticação (separador ativo e passo da recuperação)
let authMode = "email";
let recoverStep = 1;
let recoverEmailValue = "";

// Envia pedidos POST em JSON para endpoints públicos da API e extrai mensagens de erro legíveis
async function postPublicJson(path, body) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const firstVal = Object.values(data).find((v) => v);
    const errMsg =
      data.detail ||
      (Array.isArray(firstVal) ? firstVal[0] : firstVal) ||
      "Não foi possível concluir o pedido.";
    throw new Error(errMsg);
  }
  return data;
}

// Abre ou fecha o menu de navegação em mobile, atualizando os atributos ARIA e o ícone SVG
function setMenuOpen(open) {
  nav.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute(
    "aria-label",
    open ? "Fechar menu de navegação" : "Abrir menu de navegação",
  );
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

// Acordeões (fluxo do processo e perguntas frequentes)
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

// Pré-seleciona o assunto no formulário de contacto ao clicar nos botões de destaque do hero
document.querySelectorAll("[data-select-subject]").forEach((link) => {
  link.addEventListener("click", () => {
    const select = document.querySelector("#contact-subject");
    if (select) select.value = link.dataset.selectSubject;
  });
});

// Controlo de abertura e fecho dos modais (login e informação legal)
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

// Separadores de autenticação (Email / Cédula OMD / Recuperação de palavra-passe)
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

// Alterna a visibilidade da palavra-passe no campo de login
const togglePasswordButton = document.querySelector("[data-toggle-password]");
if (togglePasswordButton) {
  togglePasswordButton.addEventListener("click", () => {
    const input = document.querySelector("#login-password");
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    togglePasswordButton.textContent = show ? "Ocultar" : "Mostrar";
    togglePasswordButton.setAttribute(
      "aria-label",
      show ? "Ocultar palavra-passe" : "Mostrar palavra-passe",
    );
  });
}

// Botões de preenchimento rápido para perfis de demonstração e acesso offline ao portal
const DEMO_USERS = {
  "clinica@demo.pt": {
    utilizadorId: "cli-1",
    papel: "clinica",
    nome: "Clínica Sorriso do Atlântico",
  },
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
        ? {
            utilizadorId: "cli-1",
            papel: "clinica",
            nome: "Clínica Sorriso do Atlântico",
            medicoId: "med-1",
          }
        : DEMO_USERS[emailVal] || DEMO_USERS["clinica@demo.pt"];
    localStorage.setItem("labcd-token", "demo-local");
    localStorage.setItem("labcd-user", JSON.stringify(fallbackUser));
    window.location.href = "portal.html";
  });
}

// Submissão do formulário de login e do fluxo de recuperação de palavra-passe (2 passos)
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
          loginInfo.textContent =
            data.detail ||
            "Se o email existir na plataforma, foi enviado um código de recuperação.";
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

