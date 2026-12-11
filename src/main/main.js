(() => {
  const searchInput = document.getElementById('searchInput');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const toggleAllBtn = document.getElementById('toggleAllBtn');
  const subjectsList = document.getElementById('subjectsList');
  const emptyState = document.getElementById('emptyState');

  const tabButtons = document.querySelectorAll('.tab-btn');
  const pageTitle = document.getElementById('pageTitle');
  const summaryPills = document.getElementById('summaryPills');
  const disciplinasControls = document.getElementById('disciplinasControls');
  const calculatorView = document.getElementById('calculatorView');
  const logoffBtn = document.getElementById('logoffBtn');

  let currentFilter = 'all';
  let isBulkToggle = false;

  /* --- ANIMAÇÃO E FOCO NOS CARDS --- */
  // Usa captura (true) para funcionar com qualquer card adicionado dinamicamente
  subjectsList.addEventListener('toggle', (event) => {
    const card = event.target;
    if (!card.classList || !card.classList.contains('subject-card')) return;

    if (isBulkToggle) {
      if (!card.open) card.style.order = '';
      updateToggleButtonText();
      return;
    }

    if (card.open) {
      document.querySelectorAll('.subject-card').forEach(other => {
        if (other !== card && other.open) {
          other.open = false;
          other.style.order = '';
        }
      });

      card.style.order = '-1';
      requestAnimationFrame(() => {
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      card.style.order = '';
    }

    updateToggleButtonText();
  }, true);

  /* --- FILTROS E BUSCA --- */
  function applyFilters() {
    const query = searchInput.value.trim().toLowerCase();
    const cards = document.querySelectorAll('.subject-card');
    let visibleCount = 0;

    cards.forEach(card => {
      const code = card.dataset.code.toLowerCase();
      const name = card.dataset.name.toLowerCase();
      const status = card.dataset.status;

      const matchesSearch = code.includes(query) || name.includes(query);
      const matchesStatus = currentFilter === 'all' || status === currentFilter;

      if (matchesSearch && matchesStatus) {
        card.classList.remove('hidden');
        visibleCount++;
      } else {
        card.classList.add('hidden');
      }
    });

    emptyState.classList.toggle('hidden', visibleCount > 0);
  }

  function updateToggleButtonText() {
    const cards = document.querySelectorAll('.subject-card');
    const anyOpen = Array.from(cards).some(card => card.open);
    toggleAllBtn.textContent = anyOpen ? 'Recolher tudo' : 'Expandir tudo';
  }

  searchInput.addEventListener('input', applyFilters);

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      applyFilters();
    });
  });

  toggleAllBtn.addEventListener('click', () => {
    const cards = document.querySelectorAll('.subject-card');
    const anyOpen = Array.from(cards).some(card => card.open);
    isBulkToggle = true;

    cards.forEach(card => {
      card.open = !anyOpen;
      card.style.order = '';
    });

    setTimeout(() => {
      isBulkToggle = false;
      updateToggleButtonText();
    }, 0);
  });

  // Atualiza filtros quando o disciplinas.js renderizar novos cards
  document.addEventListener('cardsRenderizados', () => {
    applyFilters();
    updateToggleButtonText();
  });

  /* --- TROCA DE ABAS E LOGOFF --- */
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const isCalc = btn.dataset.tab === 'calculadora';

      subjectsList.classList.toggle('hidden', isCalc);
      disciplinasControls.classList.toggle('hidden', isCalc);
      summaryPills.classList.toggle('hidden', isCalc);
      calculatorView.classList.toggle('hidden', !isCalc);

      if (isCalc) {
        emptyState.classList.add('hidden');
        pageTitle.textContent = 'Calculadora de Nota';
      } else {
        pageTitle.textContent = 'Minhas Disciplinas';
        applyFilters();
      }
    });
  });

  logoffBtn.addEventListener('click', () => {
    if (confirm('Deseja realmente sair da sua conta?')) {
      window.location.href = 'index.html';
    }
  });

  /* --- CALCULADORA DE NOTA --- */
  const calcRows = document.getElementById('calcRows');
  const addRowBtn = document.getElementById('addRowBtn');
  const clearCalcBtn = document.getElementById('clearCalcBtn');
  const goalInput = document.getElementById('goalInput');
  const calcCurrentAvg = document.getElementById('calcCurrentAvg');
  const calcWeightSum = document.getElementById('calcWeightSum');
  const calcNeededText = document.getElementById('calcNeededText');

  function calculateGrades() {
    const rows = calcRows.querySelectorAll('.calc-row');
    const goal = parseFloat(goalInput.value) || 6.0;

    let filledWeight = 0;
    let weightedSum = 0;

    rows.forEach(row => {
      const weight = parseFloat(row.querySelector('.calc-weight').value);
      const gradeVal = row.querySelector('.calc-grade').value;
      const grade = parseFloat(gradeVal);

      if (!isNaN(weight) && weight > 0 && gradeVal !== '' && !isNaN(grade)) {
        filledWeight += weight;
        weightedSum += weight * grade;
      }
    });

    calcWeightSum.textContent = `${filledWeight}%`;

    if (filledWeight === 0) {
      calcCurrentAvg.textContent = '--';
      calcNeededText.textContent = 'Preencha pelo menos um peso e uma nota';
      return;
    }

    const currentAvg = weightedSum / filledWeight;
    calcCurrentAvg.textContent = currentAvg.toFixed(2).replace('.', ',');

    if (filledWeight < 100) {
      const remaining = 100 - filledWeight;
      const needed = (goal * 100 - weightedSum) / remaining;

      if (needed <= 0) {
        calcNeededText.textContent = `Você já garantiu a meta (${goal.toFixed(1).replace('.', ',')})!`;
      } else if (needed > 10) {
        calcNeededText.textContent = `Precisaria de ${needed.toFixed(2).replace('.', ',')} nos ${remaining}% restantes`;
      } else {
        calcNeededText.textContent = `Precisa de ${needed.toFixed(2).replace('.', ',')} nos ${remaining}% restantes`;
      }
    } else {
      const finalAvg = weightedSum / 100;
      calcCurrentAvg.textContent = finalAvg.toFixed(2).replace('.', ',');
      calcNeededText.textContent = finalAvg >= goal
        ? `Acima da meta (${goal.toFixed(1).replace('.', ',')})`
        : `Abaixo da meta (${goal.toFixed(1).replace('.', ',')})`;
    }
  }

  addRowBtn.addEventListener('click', () => {
    const row = document.createElement('div');
    row.className = 'calc-row';
    row.innerHTML = `
      <input type="text" class="calc-name" placeholder="Nome da avaliação">
      <div class="calc-num-wrap">
        <input type="number" class="calc-weight" placeholder="Peso %" min="0" max="100">
        <span>%</span>
      </div>
      <input type="number" class="calc-grade" placeholder="Nota (0-10)" min="0" max="10" step="0.1">
      <button type="button" class="remove-row-btn" title="Remover">&times;</button>
    `;
    calcRows.appendChild(row);
  });

  calcRows.addEventListener('input', calculateGrades);
  goalInput.addEventListener('input', calculateGrades);

  calcRows.addEventListener('click', (e) => {
    if (e.target.classList.contains('remove-row-btn')) {
      if (calcRows.querySelectorAll('.calc-row').length > 1) {
        e.target.closest('.calc-row').remove();
        calculateGrades();
      }
    }
  });

  clearCalcBtn.addEventListener('click', () => {
    calcRows.querySelectorAll('.calc-grade').forEach(input => {
      input.value = '';
    });
    calculateGrades();
  });

  // Inicialização da interface
  applyFilters();
  updateToggleButtonText();
  calculateGrades();
})();