// Lógica da página pública: contacto, newsletter, informação legal e botão flutuante
// Validação inline e envio do formulário de contacto público para a API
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
      status.textContent =
        data.detail || "Pedido registado. A equipa do laboratório responde por email em dia útil.";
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

// Validação e envio da subscrição de newsletter para a API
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

// Conteúdo dinâmico do modal legal (Privacidade e Termos)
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

// Oculta o botão flutuante em mobile quando a secção inicial ou a de contactos está visível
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
    { threshold: 0.12 },
  );
  if (heroSection) observer.observe(heroSection);
  if (contactSection) observer.observe(contactSection);
  mobileCta.hidden = true;
}
