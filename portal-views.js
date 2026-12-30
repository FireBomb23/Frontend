// Renderizadores de vistas do portal (odontograma, resumo, trabalhos, pedidos, solicitações, mensagens, notificações, STL, clínicas e catálogo)
// Silhueta anatómica realista (vista vestibular com brilho de esmalte) para cada dente FDI (1..8)
function renderToothSvg(code, isLower) {
  const s = String(code);
  const quad = Number(s[0]);
  const pos = Number(s[1]);
  const mirrorX = quad === 2 || quad === 3;
  // 8 contornos anatómicos distintos (viewBox 0 0 40 52, coroa em baixo p/ superior e invertida p/ inferior)
  const shapes = {
    // 1: Incisivo central (coroa larga retangular arredondada + raiz cónica suave)
    1: {
      root: "M13 22 C13 13 15 4 20 3 C25 4 27 13 27 22 Z",
      crown: "M10 22 C10 19 14 18 20 18 C26 18 30 19 30 22 L29 44 C29 47 26 48 20 48 C14 48 11 47 11 44 Z",
      shine: "M14 24 C14 22 16 21 18 21 L17 42 C15 42 14 41 14 39 Z",
      w: 32,
    },
    // 2: Incisivo lateral (mais estreito e delicado)
    2: {
      root: "M14 22 C14 13 16 5 20 4 C24 5 26 13 26 22 Z",
      crown: "M12 22 C12 19 15 18 20 18 C25 18 28 19 28 22 L27 43 C27 46 24 47 20 47 C16 47 13 46 13 43 Z",
      shine: "M15 24 C15 22 17 21 18 21 L18 41 C16 41 15 40 15 38 Z",
      w: 28,
    },
    // 3: Canino (raiz longa + cúspide pontiaguda elegante)
    3: {
      root: "M13 22 C14 12 16 2 20 1 C24 2 26 12 27 22 Z",
      crown: "M11 22 C11 19 15 18 20 18 C25 18 29 19 29 22 L28 38 C27 43 23 47 20 49 C17 47 13 43 12 38 Z",
      shine: "M15 24 C15 22 17 21 19 21 L18 43 C16 41 15 38 15 35 Z",
      w: 30,
    },
    // 4: 1.º Pré-molar (coroa bicúspide compacta)
    4: {
      root: "M13 23 C13 13 16 5 20 4 C24 5 27 13 27 23 Z",
      crown: "M9 23 C9 19 14 18 20 18 C26 18 31 19 31 23 L30 40 C29 45 25 47 20 47 C15 47 11 45 10 40 Z",
      shine: "M13 25 C13 23 15 22 17 22 L17 41 C15 41 13 39 13 37 Z",
      w: 31,
    },
    // 5: 2.º Pré-molar (ligeiramente mais arredondado)
    5: {
      root: "M13 23 C13 14 16 6 20 5 C24 6 27 14 27 23 Z",
      crown: "M9 23 C9 19 14 18 20 18 C26 18 31 19 31 23 L30 41 C29 45 25 47 20 47 C15 47 11 45 10 41 Z",
      shine: "M13 25 C13 23 15 22 17 22 L17 41 C15 41 13 39 13 37 Z",
      w: 31,
    },
    // 6: 1.º Molar (largo, 2 raízes suaves + 2 cúspides vestibulares)
    6: {
      root: "M9 24 C8 14 10 5 14 4 C17 5 18 12 20 16 C22 12 23 5 26 4 C30 5 32 14 31 24 Z",
      crown: "M5 24 C5 19 11 18 20 18 C29 18 35 19 35 24 L34 40 C34 45 29 48 24 47 C22 47 21 45 20 44 C19 45 18 47 16 47 C11 48 6 45 6 40 Z",
      shine: "M10 25 C10 23 12 22 15 22 L14 41 C11 41 10 39 10 37 Z",
      w: 38,
    },
    // 7: 2.º Molar (ligeiramente menor que o 1.º molar)
    7: {
      root: "M10 24 C9 15 11 6 15 5 C18 6 19 13 20 16 C21 13 22 6 25 5 C29 6 31 15 30 24 Z",
      crown: "M6 24 C6 19 11 18 20 18 C29 18 34 19 34 24 L33 40 C33 45 28 47 24 47 C22 46 21 45 20 44 C19 45 18 46 16 47 C12 47 7 45 7 40 Z",
      shine: "M11 25 C11 23 13 22 15 22 L15 41 C12 41 11 39 11 37 Z",
      w: 36,
    },
    // 8: 3.º Molar / Siso (mais compacto e arredondado)
    8: {
      root: "M12 24 C11 15 14 7 17 6 C19 7 20 13 20 16 C20 13 21 7 23 6 C26 7 29 15 28 24 Z",
      crown: "M7 24 C7 20 12 19 20 19 C28 19 33 20 33 24 L32 39 C31 44 27 46 23 46 C21 46 20 44 20 44 C20 44 19 46 17 46 C13 46 9 44 8 39 Z",
      shine: "M12 25 C12 23 14 22 16 22 L15 40 C13 40 12 38 12 36 Z",
      w: 34,
    },
  };

  const sh = shapes[pos] || shapes[1];
  const transforms = [];
  if (isLower) transforms.push("translate(0 52) scale(1 -1)");
  if (mirrorX) transforms.push("translate(40 0) scale(-1 1)");
  const tf = transforms.length ? ` transform="${transforms.join(" ")}"` : "";

  return `<svg class="tooth-svg" style="width:${sh.w}px" viewBox="0 0 40 52" aria-hidden="true">
    <g${tf}>
      <path class="tooth-root" d="${sh.root}"/>
      <path class="tooth-crown" d="${sh.crown}"/>
      <path class="tooth-shine" d="${sh.shine}"/>
    </g>
  </svg>`;
}

// Gera o HTML do odontograma FDI anatómico com curvatura suave de arcada
function renderOdontogram(selected, interactive = false) {
  const set = new Set((selected || []).map(String));
  // Curvatura subtil de arcada (incisivos ligeiramente destacados face aos molares)
  const archCurve = { 1: 0, 2: 1, 3: 2, 4: 4, 5: 6, 6: 8, 7: 10, 8: 12 };
  const row = (teeth, isLower) =>
    `<div class="odon-row ${isLower ? "odon-row--lower" : "odon-row--upper"}">${teeth
      .map((d, idx) => {
        const sep = idx === 8 ? '<span class="odon-sep" aria-hidden="true"></span>' : "";
        const pos = Number(String(d).slice(-1));
        const offset = archCurve[pos] || 0;
        const shift = isLower ? -offset * 0.45 : offset * 0.45;
        const sel = set.has(String(d));
        const cls = `tooth-btn ${isLower ? "tooth-btn--lower" : "tooth-btn--upper"} ${sel ? "is-selected" : ""}`;
        const label = `<span class="tooth-num">${d}</span>`;
        const svg = renderToothSvg(d, isLower);
        return `${sep}<button type="button" class="${cls}" style="--arch-y:${shift}px" data-tooth="${d}" ${interactive ? "" : "disabled"} aria-pressed="${sel}" title="Dente FDI ${d}">${isLower ? `${svg}${label}` : `${label}${svg}`}</button>`;
      })
      .join("")}</div>`;
  return `<div class="odon-wrap">
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <defs>
        <linearGradient id="toothEnamel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="70%" stop-color="#f6f8fc"/>
          <stop offset="100%" stop-color="#e7ecf4"/>
        </linearGradient>
        <linearGradient id="toothRootGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e3dcd0"/>
          <stop offset="100%" stop-color="#f3eee6"/>
        </linearGradient>
        <linearGradient id="toothGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f7e26b"/>
          <stop offset="55%" stop-color="#e4c524"/>
          <stop offset="100%" stop-color="#c49f0e"/>
        </linearGradient>
      </defs>
    </svg>
    <div class="odon-arch-head"><span class="odon-label">Arcada superior (Q1 · Q2)</span><span class="odon-hint">Direita ← · → Esquerda</span></div>
    ${row(UPPER_TEETH, false)}
    <div class="odon-midline" aria-hidden="true"></div>
    ${row(LOWER_TEETH, true)}
    <div class="odon-arch-head"><span class="odon-label">Arcada inferior (Q4 · Q3)</span></div>
  </div>`;
}

// Barra de distribuição de estados dos trabalhos (pipeline)
function renderPipelineSummary(works) {
  if (!works.length) return "";
  const counts = new Map();
  for (const w of works) {
    const label = statusMeta(w.estado).text;
    const color = statusMeta(w.estado).color;
    const cur = counts.get(label) || { label, color, count: 0 };
    cur.count += 1;
    counts.set(label, cur);
  }
  const items = Array.from(counts.values());
  const total = works.length;
  return `
    <div class="panel">
      <div class="panel__head"><h2>Distribuição atual</h2><span class="subtext">${plural(total, "trabalho registado", "trabalhos registados")}</span></div>
      <div class="pipeline-bar" role="img" aria-label="Distribuição proporcional de trabalhos por estado">
        ${items.map((it) => `<div class="pipeline-seg" style="width:${(it.count / total) * 100}%;background:${it.color}" title="${esc(it.label)}: ${it.count}"></div>`).join("")}
      </div>
      <div class="pipeline-legend">
        ${items.map((it) => `<span class="legend-item"><span class="dot" style="background:${it.color}"></span>${esc(it.label)}: <strong>${it.count}</strong></span>`).join("")}
      </div>
    </div>
  `;
}

// Vista: Resumo (métricas principais, próximos prazos e atividade recente)
function renderSummaryPage() {
  const works = visibleWorks();
  const orders = visibleOrders();
  const unread = visibleNotifications().filter((n) => !n.lida).length;
  const clinica = isClinicaUser();

  const kpis = clinica
    ? [
        {
          label: "Por aceitar",
          value: works.filter((w) => w.estado === "em_avaliacao").length,
          note: "Aguardar validação",
          page: "trabalhos",
        },
        {
          label: "Em produção",
          value: works.filter(
            (w) =>
              !["em_avaliacao", "concluido", "entregue", "recusado", "cancelado"].includes(
                w.estado,
              ),
          ).length,
          note: "Na bancada ou prova",
          page: "trabalhos",
        },
        {
          label: "Concluídos",
          value: works.filter((w) => ["concluido", "entregue"].includes(w.estado)).length,
          note: "Prontos ou entregues",
          page: "trabalhos",
        },
        {
          label: "Notificações por ler",
          value: unread,
          note: "Atualizações recentes",
          page: "notificacoes",
        },
      ]
    : [
        {
          label: "Em produção",
          value: works.filter((w) => w.estado === "em_processamento").length,
          note: "Em execução ativa",
          page: "trabalhos",
        },
        {
          label: "Pedidos por aceitar",
          value: orders.filter((p) => p.estado === "em_avaliacao").length,
          note: "Aguardar entrada",
          page: "pedidos",
        },
        {
          label: "Em prova ou espera",
          value: works.filter((w) => ["em_prova", "em_espera"].includes(w.estado)).length,
          note: "Acompanhar clínica",
          page: "trabalhos",
        },
        {
          label: "Notificações por ler",
          value: unread,
          note: "Alertas do sistema",
          page: "notificacoes",
        },
      ];

  const recentRows = works.slice(0, 6);

  return `
    <div class="kpi-grid">
      ${kpis
        .map(
          (k) => `<button type="button" class="kpi-card" data-jump="${k.page}">
            <small>${esc(k.label)}</small>
            <strong>${k.value}</strong>
            <span>${esc(k.note)}</span>
          </button>`,
        )
        .join("")}
    </div>
    ${renderPipelineSummary(works)}
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Referência</th>
            <th>Tipo e paciente</th>
            ${clinica ? "" : "<th>Etapa atual</th>"}
            <th>Estado</th>
            <th>Consulta / Prazo</th>
          </tr>
        </thead>
        <tbody>
          ${
            recentRows.length
              ? recentRows
                  .map((w) => {
                    const p = byId(state.data.pedidosTrabalho, w.pedidoTrabalhoId);
                    const tipo = byId(state.data.tipos, w.tipoId);
                    const etapa = byId(state.data.etapas, w.etapaAtualId);
                    return `<tr class="is-clickable" data-open-work="${esc(w.id)}">
                      <td class="mono">${esc(w.referencia)}</td>
                      <td><strong>${esc(tipo?.nome || "Trabalho")}</strong><span class="subtext">Paciente ${esc(p?.paciente || "—")}</span></td>
                      ${clinica ? "" : `<td>${esc(etapa?.nome || "—")}</td>`}
                      <td>${statusPill(w.estado)}</td>
                      <td class="mono">${fmtDate(p?.proximaConsulta || p?.prazo)}</td>
                    </tr>`;
                  })
                  .join("")
              : `<tr><td colspan="${clinica ? 4 : 5}" class="empty-state">Sem trabalhos registados.</td></tr>`
          }
        </tbody>
      </table>
    </div>
  `;
}

// Aplica pesquisa textual, filtro de estado e ordenação à lista de trabalhos
function filterWorksList() {
  const clinica = isClinicaUser();
  const q = state.search.trim().toLowerCase();

  let list = visibleWorks().filter((w) => {
    const p = byId(state.data.pedidosTrabalho, w.pedidoTrabalhoId);
    const tipo = byId(state.data.tipos, w.tipoId);
    const hay =
      `${w.referencia} ${p?.referencia || ""} ${p?.paciente || ""} ${w.material || ""} ${tipo?.nome || ""}`.toLowerCase();
    if (q && !hay.includes(q)) return false;
    if (state.statusFilter) {
      if (clinica) {
        if (state.statusFilter === "por_aceitar" && w.estado !== "em_avaliacao") return false;
        if (
          state.statusFilter === "em_producao" &&
          ["em_avaliacao", "concluido", "entregue", "recusado", "cancelado"].includes(w.estado)
        )
          return false;
        if (state.statusFilter === "concluido" && !["concluido", "entregue"].includes(w.estado))
          return false;
      } else if (w.estado !== state.statusFilter) {
        return false;
      }
    }
    return true;
  });

  return list.sort((a, b) => {
    if (state.sort === "recente") return new Date(b.criadoEm) - new Date(a.criadoEm);
    const pa = byId(state.data.pedidosTrabalho, a.pedidoTrabalhoId);
    const pb = byId(state.data.pedidosTrabalho, b.pedidoTrabalhoId);
    const da = new Date(pa?.proximaConsulta || pa?.prazo || 0).getTime();
    const db = new Date(pb?.proximaConsulta || pb?.prazo || 0).getTime();
    return da - db;
  });
}

function renderWorksTable() {
  const clinica = isClinicaUser();
  const list = filterWorksList();
  return `
    <table>
      <thead>
        <tr>
          <th>Referência</th>
          <th>Prescrição</th>
          ${clinica ? "" : "<th>Etapa interna</th>"}
          <th>Dentes</th>
          <th>Estado</th>
          <th>Próxima consulta</th>
        </tr>
      </thead>
      <tbody>
        ${
          list.length
            ? list
                .map((w) => {
                  const p = byId(state.data.pedidosTrabalho, w.pedidoTrabalhoId);
                  const tipo = byId(state.data.tipos, w.tipoId);
                  const c = p ? byId(state.data.clinicas, p.clinicaId) : null;
                  const etapa = byId(state.data.etapas, w.etapaAtualId);
                  return `<tr class="is-clickable" data-open-work="${esc(w.id)}">
                    <td class="mono">${esc(w.referencia)}</td>
                    <td><strong>${esc(tipo?.nome || "Trabalho")}</strong> · Paciente ${esc(p?.paciente || "—")}<span class="subtext">${esc(c?.nome || "")}${w.material ? ` · ${esc(w.material)}` : ""}</span></td>
                    ${clinica ? "" : `<td>${esc(etapa?.nome || "—")}</td>`}
                    <td class="mono">${w.dentes?.length ? esc(w.dentes.join(", ")) : "Arcada / Total"}</td>
                    <td>${statusPill(w.estado)}</td>
                    <td class="mono">${fmtDate(p?.proximaConsulta || p?.prazo)}</td>
                  </tr>`;
                })
                .join("")
            : `<tr><td colspan="${clinica ? 5 : 6}" class="empty-state">Nenhum trabalho corresponde aos filtros aplicados.</td></tr>`
        }
      </tbody>
    </table>
  `;
}

// Vista: Trabalhos (barra de filtros + tabela interativa de casos)
function renderWorksPage() {
  const clinica = isClinicaUser();

  const filters = clinica
    ? [
        ["", "Todos"],
        ["por_aceitar", "Por aceitar"],
        ["em_producao", "Em produção"],
        ["concluido", "Concluído"],
      ]
    : [
        ["", "Todos"],
        ["em_avaliacao", "Em avaliação"],
        ["por_iniciar", "Por iniciar"],
        ["em_processamento", "Em produção"],
        ["em_prova", "Em prova"],
        ["em_espera", "Em espera"],
        ["concluido", "Concluído"],
        ["entregue", "Entregue"],
      ];

  return `
    <div class="panel">
      <div class="filter-bar">
        <input id="work-search" type="search" value="${esc(state.search)}" placeholder="Pesquisar por referência, paciente, tipo ou material...">
        <select id="work-sort" aria-label="Ordenar trabalhos">
          <option value="prazo" ${state.sort === "prazo" ? "selected" : ""}>Ordenar por próxima consulta</option>
          <option value="recente" ${state.sort === "recente" ? "selected" : ""}>Ordenar por mais recentes</option>
        </select>
      </div>
      <div class="chip-row" style="margin-top:0.8rem">
        ${filters.map(([val, label]) => `<button type="button" class="filter-chip ${state.statusFilter === val ? "is-active" : ""}" data-status-filter="${val}">${esc(label)}</button>`).join("")}
      </div>
    </div>

    <div class="table-wrap" id="works-table-wrap">
      ${renderWorksTable()}
    </div>
  `;
}

// Vista: Pedidos (prescrições submetidas e conversão para trabalho no laboratório)
function renderOrdersPage() {
  const orders = visibleOrders();
  const clinica = isClinicaUser();
  if (!orders.length) {
    return `<div class="empty-state"><strong>Sem pedidos registados</strong>Submeta o primeiro pedido utilizando o botão Novo pedido.</div>`;
  }
  return `
    <div class="card-list">
      ${orders
        .map((p) => {
          const c = byId(state.data.clinicas, p.clinicaId);
          const m = byId(state.data.medicos, p.medicoId);
          const items = (state.data.trabalhos || []).filter((w) => w.pedidoTrabalhoId === p.id);
          return `<article class="record-card">
            <div class="record-card__head">
              <div>
                <span class="record-card__title mono">${esc(p.referencia)}</span>
                <span class="record-card__meta"> · Paciente ${esc(p.paciente)} · ${esc(c?.nome || "")}</span>
              </div>
              ${statusPill(p.estado)}
            </div>
            <div class="record-card__meta">${esc(doctorLabel(m))} · Próxima consulta: ${fmtDate(p.proximaConsulta || p.prazo)}</div>
            <div class="tag-row">
              ${items
                .map(
                  (w) =>
                    `<button type="button" class="tag-btn" data-open-work="${esc(w.id)}">${esc(w.referencia)} · ${esc(byId(state.data.tipos, w.tipoId)?.nome || "Trabalho")}</button>`,
                )
                .join("")}
            </div>
            ${
              !clinica && p.estado === "em_avaliacao"
                ? `<div class="record-card__actions">
                    <button type="button" class="btn btn--primary btn--sm" data-accept-order="${esc(p.id)}">Aceitar pedido</button>
                    <button type="button" class="btn btn--danger btn--sm" data-reject-order="${esc(p.id)}">Recusar pedido</button>
                  </div>`
                : ""
            }
          </article>`;
        })
        .join("")}
    </div>
  `;
}

// Vista: Solicitações (pedidos de contacto e esclarecimento vindos do site público)
function renderSolicitacoesPage() {
  const list = visibleSolicitacoes();
  const clinica = isClinicaUser();
  if (!list.length) {
    return `<div class="empty-state"><strong>Sem solicitações especiais</strong>Os pedidos de conserto, reabertura ou cancelamento surgem aqui.</div>`;
  }
  return `
    <div class="card-list">
      ${list
        .map((s) => {
          const w = byId(state.data.trabalhos, s.trabalhoId);
          const p = w ? byId(state.data.pedidosTrabalho, w.pedidoTrabalhoId) : null;
          return `<article class="record-card">
            <div class="record-card__head">
              <div>
                <span class="record-card__title">${esc(SOLICITACAO_LABELS[s.tipo] || s.tipo)}</span>
                <span class="record-card__meta"> · ${esc(w?.referencia || "Trabalho")} · Paciente ${esc(p?.paciente || "—")}</span>
              </div>
              ${statusPill(s.estado)}
            </div>
            <div class="note-box">${esc(s.motivo)}</div>
            <div class="record-card__meta">Submetido em ${fmtDate(s.criadoEm)}</div>
            ${
              !clinica && s.estado === "pendente"
                ? `<div class="record-card__actions">
                    <button type="button" class="btn btn--primary btn--sm" data-decide-sol="${esc(s.id)}" data-decision="true">Aceitar solicitação</button>
                    <button type="button" class="btn btn--danger btn--sm" data-decide-sol="${esc(s.id)}" data-decision="false">Recusar</button>
                  </div>`
                : ""
            }
          </article>`;
        })
        .join("")}
    </div>
  `;
}

// Vista: Mensagens (histórico de comunicações clínicas agrupado por trabalho)
function renderMessagesPage() {
  const msgs = state.data.mensagens || [];
  const myId = state.user?.utilizadorId;
  return `
    <div class="panel chat-panel">
      <div class="chat-feed">
        ${
          msgs.length
            ? msgs
                .slice()
                .reverse()
                .map((m) => {
                  const mine = m.autorId === myId;
                  return `<div class="chat-bubble ${mine ? "chat-bubble--mine" : ""}">
                    <div class="chat-bubble__head">
                      <strong>${esc(m.autorNome || "Equipa")}</strong>
                      <span>${fmtDate(m.criadoEm)}</span>
                    </div>
                    <p>${esc(m.texto)}</p>
                  </div>`;
                })
                .join("")
            : `<div class="empty-state"><strong>Ainda sem mensagens</strong>Inicie uma conversa com o laboratório abaixo.</div>`
        }
      </div>
      <form class="chat-composer" id="chat-form">
        <input id="chat-input" type="text" placeholder="${isClinicaUser() ? "Escreva uma instrução para o laboratório..." : "Responder à clínica..."}" required>
        <button class="btn btn--primary" type="submit">Enviar mensagem</button>
      </form>
    </div>
  `;
}

// Vista: Notificações (alertas de prazos, entregas e mensagens novas)
function renderNotificationsPage() {
  const list = visibleNotifications();
  if (!list.length) {
    return `<div class="empty-state"><strong>Sem notificações pendentes</strong>Todas as atualizações foram consultadas.</div>`;
  }
  const hasUnread = list.some((n) => !n.lida);
  return `
    ${hasUnread ? `<div style="display:flex;justify-content:flex-end"><button type="button" class="btn btn--ghost btn--sm" id="mark-all-read">Marcar todas como lidas</button></div>` : ""}
    <div class="card-list">
      ${list
        .map(
          (
            n,
          ) => `<article class="record-card" style="${n.lida ? "" : "border-color:#B29A0E;background:#FFFDF5"}">
            <div class="record-card__head">
              <strong class="record-card__title">${esc(n.titulo)}</strong>
              <span class="record-card__meta">${fmtDate(n.criadoEm)}</span>
            </div>
            <p style="margin:0">${esc(n.mensagem)}</p>
            <div class="record-card__actions">
              ${n.trabalhoId ? `<button type="button" class="btn btn--ghost btn--sm" data-open-work="${esc(n.trabalhoId)}">Ver trabalho</button>` : ""}
              ${!n.lida ? `<button type="button" class="btn btn--primary btn--sm" data-read-notif="${esc(n.id)}">Marcar como lida</button>` : ""}
            </div>
          </article>`,
        )
        .join("")}
    </div>
  `;
}

// Vista: Ficheiros STL (repositório de digitalizações e descarga segura)
function renderFilesPage() {
  const workIds = new Set(visibleWorks().map((w) => w.id));
  const files = isClinicaUser()
    ? (state.data.ficheiros || []).filter((f) => workIds.has(f.trabalhoId))
    : state.data.ficheiros || [];
  return `
    <div class="panel">
      <div class="panel__head">
        <h2>Modelos digitais recebidos</h2>
        <button type="button" class="btn btn--primary btn--sm" id="open-stl-modal">Carregar ficheiro STL</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Ficheiro</th>
              <th>Trabalho</th>
              <th>Tamanho</th>
              <th>Data</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            ${
              files.length
                ? files
                    .map((f) => {
                      const w = byId(state.data.trabalhos, f.trabalhoId);
                      return `<tr>
                        <td class="mono">${esc(f.nome)}</td>
                        <td class="mono">${esc(w?.referencia || "—")}</td>
                        <td class="mono">${esc(f.tamanhoKb || 0)} KB</td>
                        <td>${fmtDate(f.criadoEm)}</td>
                        <td>${isLocalDemo ? '<span class="subtext">Ficheiro local</span>' : `<button type="button" class="link-btn" data-preview-stl="${esc(f.id)}" data-filename="${esc(f.nome)}">Ver 3D</button> · <button type="button" class="link-btn" data-download-stl="${esc(f.id)}" data-filename="${esc(f.nome)}">Descarregar</button>`}</td>
                      </tr>`;
                    })
                    .join("")
                : `<tr><td colspan="5" class="empty-state">Sem ficheiros STL associados.</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// Vista: Clínicas (listagem de clínicas parceiras e respetivos médicos prescritores)
function renderClinicsPage() {
  const clinics = state.data.clinicas || [];
  return `
    <div class="card-list">
      ${clinics
        .map((c) => {
          const docs = (state.data.medicos || []).filter((m) => m.clinicaId === c.id);
          return `<article class="record-card">
            <div class="record-card__head">
              <div>
                <span class="record-card__title">${esc(c.nome)}</span>
                <span class="record-card__meta"> · NIF ${esc(c.nif)} · ${esc(c.faturacao)}</span>
              </div>
              ${statusPill(c.ativa ? "aceite" : "cancelado")}
            </div>
            <div class="record-card__meta">${esc(c.email)} · ${esc(c.morada)}</div>
            <div class="tag-row">
              ${docs.map((m) => `<span class="tag-btn">${esc(doctorLabel(m))}</span>`).join("")}
            </div>
          </article>`;
        })
        .join("")}
    </div>
  `;
}

// Vista: Catálogo e Stock (tipos de trabalho protético e controlo de stock de materiais)
function renderCatalogPage() {
  const tipos = state.data.tipos || [];
  const mats = state.data.materiais || [];
  return `
    <div class="panel">
      <div class="panel__head"><h2>Tipos de trabalho configurados</h2></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Tipo</th><th>Descrição</th><th>Etapas no fluxo</th></tr></thead>
          <tbody>
            ${tipos
              .map(
                (t) => `<tr>
                  <td><strong>${esc(t.nome)}</strong></td>
                  <td>${esc(t.descricao || "—")}</td>
                  <td class="mono">${plural(t.etapaIds?.length || 0, "etapa", "etapas")}</td>
                </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>

    <div class="panel">
      <div class="panel__head"><h2>Stock de materiais e lotes</h2></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Material</th><th>Lote</th><th>Disponível</th><th>Stock mínimo</th></tr></thead>
          <tbody>
            ${mats
              .map(
                (m) => `<tr>
                  <td><strong>${esc(m.nome)}</strong></td>
                  <td class="mono">${esc(m.lote)}</td>
                  <td class="mono" style="color:${m.stock <= m.stockMinimo ? "#C93D49" : "#21244A"}">${m.stock} ${esc(m.unidade)}</td>
                  <td class="mono">${m.stockMinimo} ${esc(m.unidade)}</td>
                </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

