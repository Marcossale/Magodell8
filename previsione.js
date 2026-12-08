// Previsione per tutti i giochi: calcoli puri (specifiche in docs/previsione.md).
// Le estrazioni arrivano come in data/<gioco>.json: più recente prima.
const Previsione = (() => {
  // max = numeri nell'urna, estratti = numeri usciti, scelta = numeri per schedina, soglia = punti minimi premiati
  const GIOCHI = {
    lotto:         { max: 90, estratti: 5 },                                   // scelta e soglia (sorte) le decide chi gioca
    superenalotto: { max: 90, estratti: 6,  scelta: 6,  soglia: 2, costo: 1 },
    vincicasa:     { max: 40, estratti: 5,  scelta: 5,  soglia: 2, costo: 2 },
    wflclassico:   { max: 20, estratti: 10, scelta: 10, soglia: 7 },           // con 2 € vincono anche 0-3 punti
    superwfl:      { max: 90, estratti: 8,  scelta: 6,  soglia: 2, costo: 2 },
  };
  const CRITICO = { 19: 30.14, 39: 54.57, 89: 112.02 };   // chi quadro al 5% per gradi di libertà
  const MAX_SCHEDINE = 50;

  function regola({ gioco, ruota = 0, sorte = 2, numeri = 2, giocata = 1 }) {
    const g = GIOCHI[gioco];
    const r = { gioco, max: g.max, estratti: g.estratti, scelta: g.scelta, soglia: g.soglia, costo: g.costo, ruota, doppia: false };
    if (gioco === 'lotto') Object.assign(r, { soglia: sorte, scelta: Math.min(10, Math.max(sorte, numeri)), costo: 1 });
    if (gioco === 'wflclassico') Object.assign(r, { costo: giocata, doppia: giocata === 2 });
    r.vince = k => k >= r.soglia || (r.doppia && k <= 3);
    return r;
  }

  const C = (n, k) => { if (k < 0 || k > n) return 0; let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return Math.round(c); };
  // generatore pseudo-casuale con seme fisso: stessi dati, stesso risultato
  const caso = seme => () => { seme = (seme + 0x6D2B79F5) | 0; let t = Math.imul(seme ^ (seme >>> 15), 1 | seme); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function pesca(urna, k, rnd) {   // k elementi senza reinserimento (rimescola l'inizio di urna)
    for (let i = 0; i < k; i++) { const j = i + Math.floor(rnd() * (urna.length - i)); const t = urna[i]; urna[i] = urna[j]; urna[j] = t; }
    return urna.slice(0, k);
  }
  const sequenza = (da, quanti) => Array.from({ length: quanti }, (_, i) => da + i);

  // Struttura delle schedine in "posizioni di classifica" (0 = numero più uscito).
  // Prima blocchi senza numeri in comune; finiti quelli, si sceglie tra molti candidati
  // quello che si sovrappone meno (Win for Life Classico: il più vicino a 5 numeri in comune).
  function struttura(r, quante) {
    const { max, scelta: s } = r, meta = s * 2 === max, ideale = meta ? s / 2 : 0, out = [];
    for (let j = 0; j < quante; j++) {
      if (j === 0) out.push(sequenza(0, s));
      else if (meta && j === 1) {   // 2 €: 5 in comune; 1 €: da 0 a 3 è equivalente, teniamo 3
        const m = r.doppia ? 5 : 3; out.push([...sequenza(0, m), ...sequenza(s, s - m)]);
      } else if (!meta && (j + 1) * s <= max) out.push(sequenza(j * s, s));
      else {
        const rnd = caso(1000 + j), urna = sequenza(0, max), prec = out.map(t => new Set(t));
        let migliore, punti = Infinity;
        for (let c = 0; c < 400; c++) {
          const t = pesca(urna, s, rnd);
          let p = t.reduce((a, v) => a + v, 0) / (s * max * 1000);   // a parità, numeri più alti in classifica
          for (const q of prec) { let o = 0; for (const v of t) if (q.has(v)) o++; p += (o - ideale) ** 2 + (o === s ? 1000 : 0); }
          if (p < punti) { punti = p; migliore = t; }
        }
        out.push(migliore.sort((a, b) => a - b));
      }
    }
    return out;
  }

  const unaSola = r => { let p = 0; for (let k = 0; k <= r.scelta; k++) if (r.vince(k)) p += C(r.scelta, k) * C(r.max - r.scelta, r.estratti - k); return p / C(r.max, r.estratti); };
  // schedine scelte a caso: ognuna vince per conto proprio con la stessa probabilità
  const casuali = (r, quante) => 1 - (1 - unaSola(r)) ** quante;

  // Probabilità (estrazione equa) che almeno una schedina vinca.
  const memo = new Map();
  function probabilita(r, schede) {
    if (schede.length === 1) return { p: unaSola(r), esatta: true };
    const chiave = [r.max, r.estratti, r.scelta, r.soglia, r.doppia, schede.length].join('|');
    if (!memo.has(chiave)) memo.set(chiave, calcolaProbabilita(r, schede));
    return memo.get(chiave);
  }
  function calcolaProbabilita(r, schede) {
    const { max, estratti, scelta } = r;
    const disgiunte = new Set(schede.flat()).size === schede.length * scelta;
    if (disgiunte && !r.doppia) {   // formula esatta: nessuna schedina arriva alla soglia
      let poli = [1];
      const per = fattore => { const n = Array(Math.min(estratti, poli.length + fattore.length - 2) + 1).fill(0);
        poli.forEach((a, i) => fattore.forEach((b, j) => { if (i + j <= estratti) n[i + j] += a * b; })); poli = n; };
      const perdente = sequenza(0, Math.min(r.soglia, scelta + 1)).map(k => C(scelta, k));
      schede.forEach(() => per(perdente));
      const resto = max - schede.length * scelta;
      per(sequenza(0, Math.min(resto, estratti) + 1).map(k => C(resto, k)));
      return { p: 1 - (poli[estratti] || 0) / C(max, estratti), esatta: true };
    }
    // per ogni numero, le schedine che lo contengono
    const dove = Array.from({ length: max }, () => []);
    schede.forEach((t, i) => t.forEach(v => dove[v].push(i)));
    const punti = new Int16Array(schede.length);
    const vinta = () => { for (let i = 0; i < punti.length; i++) if (r.vince(punti[i])) return true; return false; };
    const segna = (v, d) => { for (const i of dove[v]) punti[i] += d; };
    let vinte = 0, totale = C(max, estratti);
    if (totale <= 1e6) {   // tutte le estrazioni possibili
      (function giro(da, mancano) {
        if (!mancano) { if (vinta()) vinte++; return; }
        for (let v = da; v <= max - mancano; v++) { segna(v, 1); giro(v + 1, mancano - 1); segna(v, -1); }
      })(0, estratti);
      return { p: vinte / totale, esatta: true };
    }
    // eventi molto rari: la simulazione sarebbe imprecisa, e due schedine vincono quasi mai insieme
    if (schede.length * unaSola(r) < 0.01) return { p: casuali(r, schede.length), esatta: false };
    const rnd = caso(7), urna = sequenza(0, max); totale = 300000;   // simulazione
    for (let n = 0; n < totale; n++) {
      const x = pesca(urna, estratti, rnd);
      for (const v of x) segna(v, 1);
      if (vinta()) vinte++;
      for (const v of x) segna(v, -1);
    }
    return { p: vinte / totale, esatta: false };
  }

  // Probabilità che almeno una schedina faccia il punteggio massimo (tutti i numeri giocabili indovinati).
  // Somma delle singole meno le coppie che possono vincere insieme (le terne sono trascurabili).
  function massimo(r, schede) {
    const { max, estratti: d, scelta: s } = r, totale = C(max, d);
    if (r.doppia) {   // Win for Life 2 €: vale anche zero, cioè estratti proprio i 10 numeri non giocati
      const vincenti = new Set();
      for (const t of schede) {
        vincenti.add([...t].sort((a, b) => a - b).join());
        vincenti.add(sequenza(0, max).filter(v => !t.includes(v)).join());
      }
      return vincenti.size / totale;
    }
    const insiemi = schede.map(t => new Set(t));
    let p = schede.length * (s <= d ? C(max - s, d - s) : C(s, d)) / totale;
    for (let i = 0; i < schede.length; i++) for (let j = i + 1; j < schede.length; j++) {
      let comuni = 0; for (const v of schede[j]) if (insiemi[i].has(v)) comuni++;
      const unione = 2 * s - comuni;
      p -= (s <= d ? C(max - unione, d - unione) : C(comuni, d)) / totale;
    }
    return p;
  }

  // premio minimo e premio massimo: per una schedina a caso, per quelle calcolate e per altrettante a caso
  function premi(r, schede) {
    const n = schede.length, M = Math.min(r.scelta, r.estratti), zero = t => r.doppia ? ` (o ${t})` : '';
    const riga = (tipo, nome, una, calcolate, esatta = true) => ({ tipo, nome, una, calcolate, casuali: 1 - (1 - una) ** n, esatta });
    const unaMax = massimo(r, [sequenza(0, r.scelta)]), tutte = massimo(r, schede);
    const out = [];
    if (r.soglia < M || r.doppia) {
      const c = probabilita(r, schede);
      out.push(riga('minimo', `${r.soglia} punti o più${zero(`${r.scelta - r.soglia} o meno`)}`, unaSola(r), c.p, c.esatta));
    }
    out.push(riga(out.length ? 'massimo' : 'unico', `${M} punti${zero('zero')}`, unaMax, tutte));
    // ogni schedina ha il suo Numerone, estratto a parte tra 20
    if (r.gioco === 'wflclassico') out.push(riga('numerone', `${M} punti${zero('zero')} + Numerone`, unaMax / 20, tutte / 20));
    return out;
  }

  const usciti = (r, d) => r.gioco === 'lotto' ? d.w[r.ruota] : d.x;
  // classifica dei numeri 1..max per uscite (a parità, il numero più basso)
  const classifica = conteggi => sequenza(1, conteggi.length - 1).sort((a, b) => conteggi[b] - conteggi[a] || a - b);

  // Variante: ogni numero viene "estratto" a caso attorno alla sua frequenza, con l'incertezza statistica
  // dovuta al numero di estrazioni: i numeri quasi alla pari si scambiano di posto, gli altri restano.
  // Variante 0 = classifica pura. Stessa variante, stessi dati: stesso risultato.
  const gauss = rnd => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  function classificaVariante(conteggi, N, p0, variante) {
    if (!variante) return classifica(conteggi);
    const rnd = caso(9000 + variante), sd = Math.sqrt(p0 * (1 - p0) / N);
    const punti = conteggi.map(c => c / N + sd * gauss(rnd));
    return sequenza(1, conteggi.length - 1).sort((a, b) => punti[b] - punti[a] || a - b);
  }

  // Stima bayesiana: la partenza è la probabilità equa p0; il peso dato ai dati dipende da quanto
  // gli scarti osservati superano quelli attesi per puro caso (peso 0 = tutto spiegabile col caso).
  function stima(conteggi, N, p0) {
    const m = conteggi.length - 1;
    const scarti = conteggi.slice(1).map(c => c / N - p0);
    const S = scarti.reduce((t, s) => t + s * s, 0);
    const casoS = m * p0 * (1 - p0) / N;                       // somma attesa dei quadrati se tutto è casuale
    const tau2 = Math.max(0, (S - casoS) / (m - 1));           // varianza "vera" tra i numeri
    const peso = tau2 / (tau2 + p0 * (1 - p0) / N);
    const chi = S * N / (p0 * (1 - p0)) * (m - 1) / m;         // chi quadro, estrazioni senza reinserimento
    return { peso, chi, critico: CRITICO[m - 1], prob: [0, ...scarti.map(s => p0 + peso * s)] };
  }

  const scegli = (posizioni, cl) => posizioni.map(t => t.map(i => cl[i]));

  // Verifica walk-forward: ogni estrazione è "prevista" usando solo quelle precedenti.
  function verifica(draws, r, posizioni) {
    const avvio = Math.min(1000, Math.floor(draws.length / 2));
    const x = Array(r.max + 1).fill(0), e = Array(21).fill(0), uscito = new Uint8Array(r.max + 1);
    let prove = 0, vinte = 0, numeroni = 0;
    for (let i = draws.length - 1; i >= 0; i--) {   // dalla più vecchia alla più recente
      const d = draws[i], estr = usciti(r, d);
      if (draws.length - 1 - i >= avvio) {
        const cl = classifica(x);
        for (const v of estr) uscito[v] = 1;
        prove++;
        if (posizioni.some(t => { let k = 0; for (const j of t) k += uscito[cl[j]]; return r.vince(k); })) vinte++;
        for (const v of estr) uscito[v] = 0;
        if (d.e != null && classifica(e)[0] === d.e) numeroni++;
      }
      for (const v of estr) x[v]++;
      if (d.e != null) e[d.e]++;
    }
    return { prove, vinte, osservata: vinte / (prove || 1), numerone: numeroni / (prove || 1) };
  }

  function elabora(draws, opzioni, quante, variante = 0) {
    const r = regola(opzioni), N = draws.length;
    const posizioni = struttura(r, quante);
    const x = Array(r.max + 1).fill(0), e = Array(21).fill(0);
    for (const d of draws) { for (const v of usciti(r, d)) x[v]++; if (d.e != null) e[d.e]++; }
    const conNumerone = r.gioco === 'wflclassico', cl = classifica(x), ce = classifica(e);
    const clv = classificaVariante(x, N, r.estratti / r.max, variante), cev = classificaVariante(e, N, 0.05, variante);
    const schedine = scegli(posizioni, clv).map((numeri, i) => ({ numeri: numeri.sort((a, b) => a - b), numerone: conNumerone ? cev[i % 20] : null }));
    const prob = probabilita(r, posizioni), v = verifica(draws, r, posizioni);
    const errore = Math.sqrt(prob.p * (1 - prob.p) / (v.prove || 1));
    // andamento al variare del numero di schedine
    const andamento = [...new Set([1, 2, 3, 5, 10, 20, quante])].sort((a, b) => a - b)
      .map(n => ({ n, premi: premi(r, struttura(r, n)), costo: n * r.costo }));
    return {
      regola: r, N, schedine, variante, classifica: cl, andamento,
      premi: premi(r, posizioni),
      numeri: stima(x, N, r.estratti / r.max), numeroni: conNumerone ? stima(e, N, 0.05) : null,
      verifica: { ...v, teorica: prob.p, errore, attese: prob.p * v.prove },
    };
  }

  return { GIOCHI, MAX_SCHEDINE, regola, struttura, probabilita, unaSola, casuali, massimo, premi, stima, classifica, verifica, elabora };
})();
if (typeof module !== 'undefined') module.exports = Previsione;
