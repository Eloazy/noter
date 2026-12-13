const CORES_PASTEIS = ['seg-pink', 'seg-blue', 'seg-mint', 'seg-lavender', 'seg-peach'];

async function chamarbackendemloopaqui(id, formula, codigo) {
  return null;
}

async function carregarUmaCaixa(caixa) {
  if (caixa.dataset.carregada === 'sim') return;
  caixa.dataset.carregada = 'sim';

  let formula = caixa.dataset.formula;
  let codigo = caixa.dataset.code;

  try {
    let url = `https://www3.unaerp.br/aluno/rs/consultas/boletim/lancamento-notas-aluno-outros-formula?disciplina=${codigo.slice(0, -1)}&turma=${codigo.slice(-1)}&formulaRaiz=${formula}&_=${Date.now()}`;

    console.log(`calling: ${codigo.slice(0, -1)}`);
    let json = await window.__TAURI__.core.invoke('get', {
      attemp: 0,
      url: url
    });

    if (typeof json === 'string') {
      json = JSON.parse(json);
    }

    if (json) {
      colocarDadosNaCaixa(caixa, json);
    }
  } catch (erro) {
    console.error('Erro na caixa ' + codigo, erro);
  }
}

async function carregarCaixas() {
  let vec = document.querySelectorAll('.subject-card');
  let tarefas = [];

  for (let i = 0; i < vec.length; i++) {
    tarefas.push(carregarUmaCaixa(vec[i]));
  }

  await Promise.all(tarefas);

  atualizarContadorAvaliadas();
  document.dispatchEvent(new CustomEvent('detalhesAtualizados'));
}

document.addEventListener('DOMContentLoaded', function () {
  if (document.querySelectorAll('.subject-card').length > 0) {
    carregarCaixas();
  }
});

document.addEventListener('cardsRenderizados', carregarCaixas);

function colocarDadosNaCaixa(caixa, json) {
  let dados = json.componente ? adaptarJsonBackend(json) : json;

  let temNota = dados.media !== null && dados.media !== undefined && dados.media !== '';
  let mediaTexto = formatarNota(dados.media);

  let badgeNota = caixa.querySelector('.grade-badge');
  badgeNota.textContent = mediaTexto;
  badgeNota.className = 'grade-badge ' + corDaNota(dados.media);
  caixa.dataset.status = temNota ? 'graded' : 'pending';

  if (dados.faltas !== null && dados.faltas !== undefined) {
    let badgeFaltas = caixa.querySelector('.absence-pill');
    let faltas = String(dados.faltas).padStart(2, '0');
    let max = dados.faltasMax !== null && dados.faltasMax !== undefined
      ? String(dados.faltasMax).padStart(2, '0')
      : '---';
    let pct = dados.percentualFaltas !== null && dados.percentualFaltas !== undefined
      ? Number(dados.percentualFaltas).toFixed(1).replace('.', ',') + '%'
      : '---';

    badgeFaltas.textContent = 'Faltas: ' + faltas + ' / ' + max + ' (' + pct + ')';
    badgeFaltas.classList.toggle('warning-pill', Number(dados.faltas) > 0);
  }

  let areaInterna = caixa.querySelector('.subject-details');
  let avaliacoes = dados.avaliacoes || [];

  if (avaliacoes.length === 0) {
    areaInterna.innerHTML = '<p class="placeholder-info">Nenhuma avaliação lançada até o momento.</p>';
    return;
  }

  let colunasHTML = '';
  let pesosBarraHTML = '';
  let pesosLegendaHTML = '';
  let arvoreHTML = '';

  for (let i = 0; i < avaliacoes.length; i++) {
    let av = avaliacoes[i];
    let cor = CORES_PASTEIS[i % CORES_PASTEIS.length];

    let notaNum = parseFloat(String(av.nota).replace(',', '.'));
    let altura = isNaN(notaNum) ? 0 : Math.min(100, Math.max(0, notaNum * 10));
    let nomeCurto = av.nome.length > 12 ? av.nome.slice(0, 11) + '…' : av.nome;
    let pesoNum = parseFloat(String(av.peso).replace('%', '').replace(',', '.')) || 0;
    let temNotaAv = av.nota !== null && av.nota !== undefined && av.nota !== '';

    colunasHTML += `
      <div class="col-item" title="${textoSeguro(av.nome)}">
        <span class="col-score">${textoSeguro(formatarNota(av.nota))}</span>
        <div class="col-track">
          <div class="col-fill ${cor}" style="height: ${altura}%;"></div>
        </div>
        <span class="col-label">${textoSeguro(nomeCurto)}</span>
      </div>
    `;

    pesosBarraHTML += `<div class="${cor}" style="width: ${pesoNum}%;" title="${textoSeguro(av.nome)}: ${textoSeguro(av.peso)}"></div>`;
    pesosLegendaHTML += `<span><i class="dot ${cor}"></i>${textoSeguro(av.peso)}</span>`;

    arvoreHTML += `
      <div class="tree-branch">
        <div class="tree-row level-1">
          <div class="node-name"><span class="dot ${cor}"></span> ${textoSeguro(av.nome)}</div>
          <div class="tree-cols">
            <span class="weight-pill">${textoSeguro(av.peso)}</span>
            <span class="score-pill ${!temNotaAv ? 'empty' : ''}">${textoSeguro(formatarNota(av.nota))}</span>
          </div>
        </div>
        ${montarFilhos(av.filhos, 2)}
      </div>
    `;
  }

  areaInterna.innerHTML = `
    <div class="details-layout">
      <div class="charts-panel">
        <div class="panel-box">
          <div class="panel-header">
            <h3>Desempenho por Avaliação</h3>
            <span class="final-tag ${!temNota ? 'empty' : ''}">Média Final: ${textoSeguro(mediaTexto)}</span>
          </div>
          <div class="bar-chart">
            <div class="ref-line" style="bottom: 60%;"><span>6,0</span></div>
            ${colunasHTML}
          </div>
          <div class="compact-weights">
            <div class="compact-weights-header">
              <span>Distribuição de Pesos (100%)</span>
            </div>
            <div class="mini-stacked-bar">${pesosBarraHTML}</div>
            <div class="mini-legend">${pesosLegendaHTML}</div>
          </div>
        </div>
      </div>

      <div class="tree-panel">
        <div class="grade-tree">
          <div class="tree-header">
            <span>Detalhamento Ponderado</span>
            <div class="tree-cols">
              <span>Peso</span>
              <span>Nota</span>
            </div>
          </div>
          ${arvoreHTML}
        </div>
      </div>
    </div>
  `;
}

function montarFilhos(filhos, nivel) {
  if (!filhos || filhos.length === 0) return '';

  let html = '<div class="tree-children">';

  for (let i = 0; i < filhos.length; i++) {
    let filho = filhos[i];
    let temNetos = filho.filhos && filho.filhos.length > 0;
    let classeLinha = temNetos && nivel === 2 ? 'level-2' : 'level-3';
    let classePill = temNetos && nivel === 2 ? '' : 'subtle';
    let temNotaFilho = filho.nota !== null && filho.nota !== undefined && filho.nota !== '';

    html += `
      <div class="tree-row ${classeLinha}">
        <div class="node-name">${textoSeguro(filho.nome)}</div>
        <div class="tree-cols">
          <span class="weight-pill ${classePill}">${textoSeguro(filho.peso)}</span>
          <span class="score-pill ${classePill} ${!temNotaFilho ? 'empty' : ''}">${textoSeguro(formatarNota(filho.nota))}</span>
        </div>
      </div>
    `;

    if (temNetos) {
      html += montarFilhos(filho.filhos, nivel + 1);
    }
  }

  html += '</div>';
  return html;
}

function adaptarJsonBackend(json) {
  let raiz = json.componente;
  if (!raiz) return { media: null, avaliacoes: [] };

  let media = pegarNota(raiz);
  let lista = raiz.componentesFilhos || [];

  if (lista.length === 1 && lista[0].componentesFilhos && lista[0].componentesFilhos.length > 0) {
    lista = lista[0].componentesFilhos;
  }

  let avaliacoes = [];
  for (let i = 0; i < lista.length; i++) {
    avaliacoes.push(mapearItem(lista[i]));
  }

  return {
    media: media,
    faltas: json.faltas ?? null,
    faltasMax: json.faltasMax ?? null,
    percentualFaltas: json.percentualFaltas ?? null,
    avaliacoes: avaliacoes
  };
}

function mapearItem(comp) {
  let nome = comp.descricao || 'Avaliação';
  if (comp.lancamentoDocente && comp.docente && comp.docente.nome) {
    nome = comp.docente.nome;
  }

  let peso = '--';
  if (comp.peso !== null && comp.peso !== undefined) {
    peso = comp.lancamentoDocente ? String(comp.peso) : comp.peso + '%';
  }

  let filhos = [];
  if (comp.componentesFilhos) {
    for (let i = 0; i < comp.componentesFilhos.length; i++) {
      filhos.push(mapearItem(comp.componentesFilhos[i]));
    }
  }

  return {
    nome: nome,
    peso: peso,
    nota: pegarNota(comp),
    filhos: filhos
  };
}

function pegarNota(comp) {
  if (!comp || !comp.lancamentos || comp.lancamentos.length === 0) return null;
  let lanc = comp.lancamentos[0];
  if (lanc.nota !== null && lanc.nota !== undefined) return lanc.nota;
  if (lanc.notaConceito !== null && lanc.notaConceito !== undefined) return lanc.notaConceito;
  return null;
}

function atualizarContadorAvaliadas() {
  let cards = document.querySelectorAll('.subject-card');
  let total = 0;

  for (let i = 0; i < cards.length; i++) {
    if (cards[i].dataset.status === 'graded') total++;
  }

  let pill = document.getElementById('gradedCountPill');
  if (pill) {
    pill.textContent = total + (total === 1 ? ' Avaliada' : ' Avaliadas');
  }
}

function formatarNota(valor) {
  if (valor === null || valor === undefined || valor === '') return '--';
  let num = parseFloat(String(valor).replace(',', '.'));
  return isNaN(num) ? String(valor) : num.toFixed(1).replace('.', ',');
}

function corDaNota(media) {
  if (media === null || media === undefined || media === '') return 'grade-empty';
  let num = parseFloat(String(media).replace(',', '.'));
  if (isNaN(num)) return 'grade-empty';
  if (num >= 7) return 'grade-high';
  if (num >= 6) return 'grade-mid';
  return 'grade-low';
}

function textoSeguro(texto) {
  let div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}