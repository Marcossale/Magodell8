# Previsione Win for Life Classico: specifiche

Stato: metodo approvato il 28/11/2026. Sviluppo non ancora iniziato.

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

## Da decidere
- Quante schedine proporre (una, due, a scelta).
- Quale giocata considerare (1 €, 2 €, a scelta).

Regole e probabilità: https://www.sisal.it/win-for-life-classico/probabilita-di-vincita
