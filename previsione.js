// Previsione Win for Life Classico: calcoli puri (specifiche in docs/previsione-win-for-life.md).
// Le estrazioni arrivano come in data/wflclassico.json: più recente prima, x = 10 numeri su 20, e = Numerone.
const Previsione = (() => {
  const C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  const vince = (k, giocata) => k >= 7 || (giocata === 2 && k <= 3);
  const NUMERI = Array.from({ length: 20 }, (_, i) => i + 1);
  // numeri in comune tra le due schedine: con 2 € il massimo è a 5; con 1 € da 0 a 3 è equivalente, teniamo 3
  const comuni = giocata => giocata === 2 ? 5 : 3;

  // classifica dei numeri per uscite (a parità, il numero più basso)
  const classifica = conteggi => NUMERI.slice().sort((a, b) => conteggi[b] - conteggi[a] || a - b);

  function schedine(classNum, classE, quante, giocata) {
    const prima = { numeri: classNum.slice(0, 10), numerone: classE[0] };
    if (quante === 1) return [prima];
    const m = comuni(giocata);
    return [prima, { numeri: [...classNum.slice(0, m), ...classNum.slice(10, 20 - m)], numerone: classE[1] }];
  }

  // probabilità teorica (estrazione equa) che almeno una schedina vinca
  function teorica(quante, giocata) {
    const m = quante === 1 ? 10 : comuni(giocata), solo = 10 - m, fuori = 20 - m - 2 * solo;
    let favorevoli = 0;
    for (let a = 0; a <= m; a++) for (let b = 0; b <= solo; b++) for (let c = 0; c <= solo; c++) {
      const casi = C(m, a) * C(solo, b) * C(solo, c) * C(fuori, 10 - a - b - c);
      if (casi && (vince(a + b, giocata) || (quante === 2 && vince(a + c, giocata)))) favorevoli += casi;
    }
    return favorevoli / C(20, 10);
  }

  // Stima bayesiana: la partenza è la probabilità equa p0; il peso dato ai dati dipende da quanto
  // gli scarti osservati superano quelli attesi per puro caso (peso 0 = tutto spiegabile col caso).
  function stima(conteggi, N, p0) {
    const scarti = NUMERI.map(k => conteggi[k] / N - p0);
    const S = scarti.reduce((t, s) => t + s * s, 0);
    const casoS = 20 * p0 * (1 - p0) / N;                    // somma attesa dei quadrati se tutto è casuale
    const tau2 = Math.max(0, (S - casoS) / 19);              // varianza "vera" tra i numeri
    const peso = tau2 / (tau2 + p0 * (1 - p0) / N);
    // chi quadro (19 gdl): per i 10 numeri senza reinserimento vale il fattore 19/20
    const chi = p0 === 0.5 ? S * N / 0.25 * 19 / 20 : S * N / p0;
    const prob = [0, ...scarti.map(s => p0 + peso * s)];
    return { peso, chi, prob };
  }

  function conta(draws) {
    const x = Array(21).fill(0), e = Array(21).fill(0);
    for (const d of draws) { d.x.forEach(v => x[v]++); e[d.e]++; }
    return { x, e };
  }

  // Verifica walk-forward: ogni estrazione è "prevista" usando solo quelle precedenti.
  function verifica(draws, quante, giocata, avvio = 1000) {
    const x = Array(21).fill(0), e = Array(21).fill(0);
    let prove = 0, vinte = 0, numeroni = 0;
    for (let i = draws.length - 1; i >= 0; i--) {   // dalla più vecchia alla più recente
      const d = draws[i];
      if (draws.length - 1 - i >= avvio) {
        const s = schedine(classifica(x), classifica(e), quante, giocata);
        prove++;
        if (s.some(t => vince(t.numeri.filter(v => d.x.includes(v)).length, giocata))) vinte++;
        if (s[0].numerone === d.e) numeroni++;
      }
      d.x.forEach(v => x[v]++); e[d.e]++;
    }
    const p = teorica(quante, giocata), errore = Math.sqrt(p * (1 - p) / (prove || 1));
    return { prove, osservata: vinte / (prove || 1), numerone: numeroni / (prove || 1), teorica: p, errore };
  }

  function elabora(draws, quante, giocata) {
    const c = conta(draws), N = draws.length;
    const cn = classifica(c.x), ce = classifica(c.e);
    return {
      N, schedine: schedine(cn, ce, quante, giocata), classifica: cn,
      numeri: stima(c.x, N, 0.5), numeroni: stima(c.e, N, 0.05),
      verifica: verifica(draws, quante, giocata),
    };
  }

  return { elabora, verifica, teorica, schedine, stima, conta, classifica };
})();
if (typeof module !== 'undefined') module.exports = Previsione;
