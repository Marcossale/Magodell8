# Previsione Win for Life Classico: specifiche

Stato: sviluppata sul branch `previsione-winforlife` (calcoli in `previsione.js`).

## Obiettivo
Nuova sezione della dashboard che propone 10 numeri (su 20) e un Numerone (su 20), e mostra con
onestà se il metodo fa meglio del caso. Non si può predire un'estrazione: la sezione lo dichiara.

## Metodo
1. **Distribuzione ipergeometrica**: riferimento teorico. P(k) = C(10,k)² / C(20,10), con C(20,10) = 184.756.
2. **Legge dei grandi numeri**: i ritardi non entrano nel punteggio.
3. **Chi quadro** (19 gradi di libertà, soglia 5% = 30,14). Per i 10 numeri estratti senza
   reinserimento la statistica va moltiplicata per 19/20.
4. **Stima bayesiana Beta-Binomiale**: punteggio di ogni numero con partenza dal 50% (Numerone: dal 5%).
   I 10 punteggi più alti formano la combinazione. La forza della partenza si stima sui dati passati.
5. **Verifica walk-forward**: ogni estrazione è prevista usando solo le precedenti. Risultato mostrato
   accanto al valore teorico con il margine d'errore (errore standard binomiale).
6. **Coperture**: con più schedine si sceglie la sovrapposizione che rende massima la probabilità
   che almeno una vinca.

Esclusi: ritardi, reti neurali, catene complesse.

## Valori di riferimento
| Giocata | Vince con | Probabilità di una schedina |
|---|---|---|
| 1 € | 7-10 punti | 8,94% |
| 2 € | 0-3 o 7-10 punti | 17,89% |

Probabilità che almeno una di due schedine vinca:

| Numeri in comune | Due da 1 € | Due da 2 € |
|---|---|---|
| 10 | 8,94% | 17,89% |
| 5 | 17,24% | 33,18% |
| 0 | 17,89% | 17,89% |

## Analisi di partenza (18.056 estrazioni, 01/01/2024 - 28/11/2026)
- Frequenze dei numeri tra 48,90% e 50,97%.
- Chi quadro sui numeri: 37,2 sull'intero storico (p circa 0,7%); per anno 18,6 / 19,8 / 26,6.
- Chi quadro sul Numerone: 26,2 (nella norma).
- I 10 più frequenti del 2025 giocati nel 2026: 7+ punti nel 9,76% (teorico 8,94%).
  Le altre divisioni e le finestre mobili (50, 200, 1000) sono in linea con il caso.
- Conclusione: indizio debole, non una prova.

## Scelte realizzate
- Schedine (1 o 2) e giocata (1 € o 2 €) a scelta nella pagina.
- Seconda schedina con 2 €: 5 numeri in comune (i primi 5 della classifica più quelli dall'11° al 15°).
- Seconda schedina con 1 €: 3 numeri in comune (i primi 3 più quelli dall'11° al 17°); da 0 a 3 la
  probabilità è identica. Numerone: il secondo in classifica.
- La stima bayesiana usa la stessa partenza per tutti i numeri: l'ordine coincide con quello delle
  uscite, la stima serve a dire quanto lo scarto è credibile.
- Verifica walk-forward sulle uscite di tutto il passato, dopo le prime 1.000 estrazioni.

## Verifica al 28/11/2026 (17.056 prove)
| Configurazione | Osservata | Teorica | Errore standard |
|---|---|---|---|
| 1 schedina, 1 € | 9,28% | 8,94% | 0,22 |
| 1 schedina, 2 € | 17,77% | 17,89% | 0,29 |
| 2 schedine, 1 € | 18,29% | 17,89% | 0,29 |
| 2 schedine, 2 € | 34,14% | 33,18% | 0,36 |

Solo l'ultima supera i 2 errori standard. Con quattro configurazioni provate resta un indizio debole.

Regole e probabilità: https://www.sisal.it/win-for-life-classico/probabilita-di-vincita
