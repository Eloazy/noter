window.addEventListener('DOMContentLoaded', async () => {
  const disciplinasJSON = await window.__TAURI__.core.invoke('get', {
    attemp: 0,
    url: `https://www3.unaerp.br/aluno/rs/consultas/boletim/informacoes-lancamento-notas-outros?_=${Date.now()}`
  })

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text ?? '';
    return div.innerHTML;
  }

  function getGradeClass(media) {
    if (media === null || media === undefined || media === '') return 'grade-empty';
    const num = parseFloat(String(media).replace(',', '.'));
    if (isNaN(num)) return 'grade-empty';
    if (num >= 7) return 'grade-high';
    if (num >= 6) return 'grade-mid';
    return 'grade-low';
  }

  function renderSubjects(lista) {
    const container = document.getElementById('subjectsList');
    const totalPill = document.getElementById('totalCountPill');
    const gradedPill = document.getElementById('gradedCountPill');

    container.innerHTML = '';
    let gradedCount = 0;

    lista.forEach(item => {
      const disc = item.disciplina || {};
      const codigoBase = disc.codigo || disc.codigoDisciplina || '';
      const turma = disc.codigoTurma || disc.turma || '';
      const codigoCompleto = `${codigoBase}${turma}`;
      const nome = disc.nome || 'Disciplina sem nome';

      const media = item.media ?? null;
      const hasGrade = media !== null && media !== undefined && media !== '';
      if (hasGrade) gradedCount++;

      const mediaTexto = hasGrade ? String(media).replace('.', ',') : '--';
      const gradeClass = getGradeClass(media);
      const status = hasGrade ? 'graded' : 'pending';

      const faltasTexto = item.faltasTexto || 'Faltas: -- / --';
      const warningClass = item.alertaFalta ? 'warning-pill' : '';

      const card = document.createElement('details');
      card.className = 'subject-card glass-card';
      card.dataset.id = item.id || '';
      card.dataset.formula = item.idFormula ?? '';
      card.dataset.code = codigoCompleto;
      card.dataset.name = nome;
      card.dataset.status = status;

      card.innerHTML = `
        <summary class="subject-summary">
          <div class="card-top">
            <span class="code-badge">${escapeHtml(codigoCompleto)}</span>
            <div class="grade-badge ${gradeClass}">${escapeHtml(mediaTexto)}</div>
          </div>
          <h2 class="subject-title">${escapeHtml(nome)}</h2>
          <div class="card-bottom">
            <span class="absence-pill ${warningClass}">${escapeHtml(faltasTexto)}</span>
            <span class="chevron" aria-hidden="true">
              <svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
            </span>
          </div>
        </summary>

        <div class="subject-details">
          <p class="placeholder-info">
            <strong>${escapeHtml(codigoCompleto)}</strong> — Turma ${escapeHtml(turma || '-')} 
            • Fórmula ID: <strong>${escapeHtml(String(item.idFormula ?? '--'))}</strong>
            <br>Os gráficos e notas ponderadas desta disciplina serão carregados aqui.
          </p>
        </div>
      `;

      container.appendChild(card);
    });

    totalPill.textContent = `${lista.length} Disciplina${lista.length === 1 ? '' : 's'}`;
    gradedPill.textContent = `${gradedCount} Avaliada${gradedCount === 1 ? '' : 's'}`;

    // Avisa o arquivo de animações que novos cards foram adicionados
    document.dispatchEvent(new CustomEvent('cardsRenderizados'));
  }

  // Inicializa os cards com o JSON
  renderSubjects(disciplinasJSON);
})