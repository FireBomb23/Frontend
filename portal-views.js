// Renderizadores de vistas do portal (odontograma, resumo, trabalhos, pedidos, solicitações, mensagens, notificações, STL, clínicas e catálogo)
// Silhueta clínica SVG (raiz + coroa + fissura oclusal) por posição FDI
function renderToothSvg(code, isLower) {
  const pos = Number(String(code).slice(-1));
  let root = "";
  let crown = "";
  let groove = "";
  if (pos >= 6) {
    // Molar: 2 raízes + coroa larga com 2 cúspides + sulco oclusal
    root = "M10 19 C9 10 11 4 13 3 C15 4 16 11 16 18 M20 18 C20 11 21 4 23 3 C25 4 27 10 26 19";
    crown = "M6 21 C6 17 10 16 18 16 C26 16 30 17 30 21 L29 33 C29 38 25 41 21 41 C19 41 18 39 18 39 C18 39 17 41 15 41 C11 41 7 38 7 33 Z";
    groove = "M11 27 Q18 29 25 27 M18 23 L18 33";
  } else if (pos >= 4) {
    // Pré-molar: raiz cónica + coroa média bicúspide
    root = "M13 18 C13 9 16 3 18 2 C20 3 23 9 23 18";
    crown = "M9 21 C9 17 13 16 18 16 C23 16 27 17 27 21 L26 33 C26 38 22 40 18 40 C14 40 10 38 10 33 Z";
    groove = "M13 28 Q18 30 23 28";
  } else if (pos === 3) {
    // Canino: raiz longa + cúspide pontiaguda
    root = "M13 18 C14 8 16 2 18 1 C20 2 22 8 23 18";
    crown = "M10 20 C10 16 14 15 18 15 C22 15 26 16 26 20 L25 31 C24 36 21 40 18 42 C15 40 12 36 11 31 Z";
    groove = "M18 21 L18 35";
  } else {
    // Incisivo: raiz única + coroa de bordo incisal reto
    root = "M13 18 C14 9 16 3 18 2 C20 3 22 9 23 18";
    crown = "M9 20 C9 16 13 15 18 15 C23 15 27 16 27 20 L26 36 C26 39 23 40 18 40 C13 40 10 39 10 36 Z";
    groove = "M13 35 L23 35";
  }
  const flip = isLower ? ' transform="translate(0 44) scale(1 -1)"' : "";
  return `<svg class="tooth-svg" viewBox="0 0 36 44" aria-hidden="true"><g${flip}><path class="tooth-root" d="${root}"/><path class="tooth-crown" d="${crown}"/><path class="tooth-groove" d="${groove}"/></g></svg>`;
}

// Gera o HTML do odontograma FDI anatómico (só leitura no detalhe ou interativo no novo pedido)
function renderOdontogram(selected, interactive = false) {
  const set = new Set((selected || []).map(String));
  const row = (teeth, isLower) =>
    `<div class="odon-row">${teeth
      .map((d, idx) => {
        const sep = idx === 8 ? '<span class="odon-sep" aria-hidden="true"></span>' : "";
        const sel = set.has(String(d));
        const cls = `tooth-btn ${isLower ? "tooth-btn--lower" : "tooth-btn--upper"} ${sel ? "is-selected" : ""}`;
        const label = `<span class="tooth-num">${d}</span>`;
        const svg = renderToothSvg(d, isLower);
        return `${sep}<button type="button" class="${cls}" data-tooth="${d}" ${interactive ? "" : "disabled"} aria-pressed="${sel}" title="Dente FDI ${d}">${isLower ? `${svg}${label}` : `${label}${svg}`}</button>`;
      })
      .join("")}</div>`;
  return `<div class="odon-wrap"><div class="odon-arch-head"><span class="odon-label">Arcada superior (Q1 · Q2)</span><span class="odon-hint">D ← → E</span></div>${row(UPPER_TEETH, false)}<div class="odon-midline" aria-hidden="true"></div><div class="odon-arch-head"><span class="odon-label">Arcada inferior (Q4 · Q3)</span></div>${row(LOWER_TEETH, true)}</div>`;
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

