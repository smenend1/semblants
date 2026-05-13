const state = {
  mode: 'side',
  current: null,
  ok: Number(localStorage.getItem('tri_ok') || 0),
  tries: Number(localStorage.getItem('tri_tries') || 0),
  streak: Number(localStorage.getItem('tri_streak') || 0),
  deferredPrompt: null
};

const $ = (id) => document.getElementById(id);
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const choice = (arr) => arr[Math.floor(Math.random() * arr.length)];
const round2 = (n) => Math.round(n * 100) / 100;

function saveStats() {
  localStorage.setItem('tri_ok', state.ok);
  localStorage.setItem('tri_tries', state.tries);
  localStorage.setItem('tri_streak', state.streak);
  $('okCount').textContent = state.ok;
  $('tryCount').textContent = state.tries;
  $('streak').textContent = state.streak;
}

function svgTriangles(a, b, c, scale, unknownLabel = 'none') {
  const A2 = round2(a * scale), B2 = round2(b * scale), C2 = round2(c * scale);
  return `
  <svg viewBox="0 0 760 310" role="img" aria-label="Dos triangles semblants amb costats etiquetats">
    <defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#2563eb"></path></marker></defs>
    <polygon points="70,235 260,235 110,75" fill="#dbeafe" stroke="#2563eb" stroke-width="4" />
    <text x="150" y="260" text-anchor="middle" font-size="22" font-weight="800">${a}</text>
    <text x="82" y="155" text-anchor="middle" font-size="22" font-weight="800">${b}</text>
    <text x="200" y="145" text-anchor="middle" font-size="22" font-weight="800">${c}</text>
    <text x="165" y="36" text-anchor="middle" font-size="18" fill="#5c6880">Triangle petit</text>
    <line x1="325" y1="155" x2="425" y2="155" stroke="#2563eb" stroke-width="4" marker-end="url(#arrow)" />
    <text x="375" y="132" text-anchor="middle" font-size="18" font-weight="800" fill="#2563eb">× ${scale}</text>
    <polygon points="480,235 710,235 535,45" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="4" />
    <text x="595" y="264" text-anchor="middle" font-size="22" font-weight="800">${unknownLabel === 'A2' ? 'x' : A2}</text>
    <text x="498" y="142" text-anchor="middle" font-size="22" font-weight="800">${unknownLabel === 'B2' ? 'x' : B2}</text>
    <text x="642" y="130" text-anchor="middle" font-size="22" font-weight="800">${unknownLabel === 'C2' ? 'x' : C2}</text>
    <text x="600" y="28" text-anchor="middle" font-size="18" fill="#5c6880">Triangle gran</text>
  </svg>`;
}

function makeProblem() {
  const base = [rand(3, 11), rand(4, 12), rand(5, 14)];
  const scale = choice([1.5, 2, 2.5, 3, 4]);
  const labels = ['A2', 'B2', 'C2'];
  const missing = choice(labels);
  const missingIndex = labels.indexOf(missing);
  const answer = round2(base[missingIndex] * scale);

  if (state.mode === 'scale') {
    const knownIndex = rand(0, 2);
    const big = round2(base[knownIndex] * scale);
    return {
      answer: scale,
      tolerance: 0.01,
      question: `Quina és la raó de semblança si un costat passa de ${base[knownIndex]} a ${big}?`,
      hint: `Divideix el costat del triangle gran pel costat corresponent del triangle petit: ${big} ÷ ${base[knownIndex]}.`,
      drawing: svgTriangles(base[0], base[1], base[2], scale)
    };
  }

  if (state.mode === 'real') {
    const shadowPerson = rand(2, 5);
    const heightPerson = rand(140, 190) / 100;
    const shadowTree = rand(6, 14);
    const result = round2(heightPerson * shadowTree / shadowPerson);
    return {
      answer: result,
      tolerance: 0.05,
      question: `Una persona de ${heightPerson} m fa una ombra de ${shadowPerson} m. Un arbre fa una ombra de ${shadowTree} m. Quina alçada té l'arbre?`,
      hint: `Les ombres formen triangles semblants. Planteja: alçada arbre / ${shadowTree} = ${heightPerson} / ${shadowPerson}.`,
      drawing: `<svg viewBox="0 0 760 310" role="img" aria-label="Persona i arbre amb ombres"><line x1="80" y1="250" x2="700" y2="250" stroke="#9ca3af" stroke-width="3"/><line x1="160" y1="250" x2="160" y2="130" stroke="#2563eb" stroke-width="8"/><circle cx="160" cy="110" r="20" fill="#2563eb"/><polygon points="160,250 280,250 160,130" fill="#dbeafe" stroke="#2563eb" stroke-width="3"/><text x="205" y="275" font-size="20" font-weight="800">${shadowPerson} m</text><text x="115" y="185" font-size="20" font-weight="800">${heightPerson} m</text><rect x="520" y="80" width="24" height="170" fill="#854d0e"/><circle cx="532" cy="65" r="60" fill="#86efac"/><polygon points="532,250 692,250 532,80" fill="#dcfce7" stroke="#15803d" stroke-width="3"/><text x="606" y="275" font-size="20" font-weight="800">${shadowTree} m</text><text x="552" y="170" font-size="22" font-weight="900">x</text></svg>`
    };
  }

  return {
    answer,
    tolerance: 0.01,
    question: 'Troba el costat desconegut x del triangle gran.',
    hint: `La raó és ${scale}. Multiplica el costat corresponent del triangle petit per ${scale}.`,
    drawing: svgTriangles(base[0], base[1], base[2], scale, missing)
  };
}

function renderProblem() {
  state.current = makeProblem();
  $('question').textContent = state.current.question;
  $('hint').textContent = state.current.hint;
  $('drawing').innerHTML = state.current.drawing;
  $('answer').value = '';
  $('feedback').className = 'feedback';
  $('feedback').textContent = 'Escriu el resultat. Pots fer servir decimals si cal.';
  $('levelBadge').textContent = state.streak >= 6 ? 'Nivell 3' : state.streak >= 3 ? 'Nivell 2' : 'Nivell 1';
  $('answer').focus();
}

function checkAnswer() {
  const value = Number(String($('answer').value).replace(',', '.'));
  if (!Number.isFinite(value)) {
    $('feedback').className = 'feedback bad';
    $('feedback').textContent = 'Escriu un nombre abans de comprovar.';
    return;
  }
  state.tries += 1;
  const diff = Math.abs(value - state.current.answer);
  if (diff <= state.current.tolerance) {
    state.ok += 1;
    state.streak += 1;
    $('feedback').className = 'feedback ok';
    $('feedback').textContent = `Molt bé! La resposta és ${state.current.answer}.`;
    setTimeout(renderProblem, 900);
  } else {
    state.streak = 0;
    $('feedback').className = 'feedback bad';
    $('feedback').textContent = `No encara. Revisa la proporció. Pista: el resultat correcte és proper a ${state.current.answer}.`;
  }
  saveStats();
}

document.querySelectorAll('[data-mode]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-mode]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.mode = btn.dataset.mode;
    renderProblem();
  });
});

$('checkBtn').addEventListener('click', checkAnswer);
$('newBtn').addEventListener('click', renderProblem);
$('answer').addEventListener('keydown', e => { if (e.key === 'Enter') checkAnswer(); });
$('resetBtn').addEventListener('click', () => {
  state.ok = 0; state.tries = 0; state.streak = 0; saveStats(); renderProblem();
});

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  state.deferredPrompt = event;
  $('installBtn').classList.remove('hidden');
  $('installHelp').textContent = 'Ja es pot instal·lar en aquest dispositiu.';
});

$('installBtn').addEventListener('click', async () => {
  if (!state.deferredPrompt) return;
  state.deferredPrompt.prompt();
  await state.deferredPrompt.userChoice;
  state.deferredPrompt = null;
  $('installBtn').classList.add('hidden');
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js'));
}

saveStats();
renderProblem();
