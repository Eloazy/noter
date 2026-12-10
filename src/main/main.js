const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.filter-btn');
const toggleAllBtn = document.getElementById('toggleAllBtn');
const subjectCards = document.querySelectorAll('.subject-card');
const emptyState = document.getElementById('emptyState');

let currentFilter = 'all';
let isBulkToggle = false;

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;

  subjectCards.forEach(card => {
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
  const anyOpen = Array.from(subjectCards).some(card => card.open);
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

// Botão "Expandir tudo / Recolher tudo" mantém a ordem original
toggleAllBtn.addEventListener('click', () => {
  const anyOpen = Array.from(subjectCards).some(card => card.open);
  isBulkToggle = true;

  subjectCards.forEach(card => {
    card.open = !anyOpen;
    card.style.order = '';
  });

  setTimeout(() => {
    isBulkToggle = false;
    updateToggleButtonText();
  }, 0);
});

// Ao abrir um card individualmente, ele sobe para o topo e foca nele; ao fechar, volta ao lugar original
subjectCards.forEach(card => {
  card.addEventListener('toggle', () => {
    if (isBulkToggle) {
      if (!card.open) card.style.order = '';
      updateToggleButtonText();
      return;
    }

    if (card.open) {
      // Fecha outros cards abertos para dar foco total ao card selecionado
      subjectCards.forEach(other => {
        if (other !== card && other.open) {
          other.open = false;
          other.style.order = '';
        }
      });

      // Move o card aberto para cima de todos os minimizados
      card.style.order = '-1';

      // Rola suavemente para mostrar o card no topo
      requestAnimationFrame(() => {
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      // Volta para a posição original no grid
      card.style.order = '';
    }

    updateToggleButtonText();
  });
});