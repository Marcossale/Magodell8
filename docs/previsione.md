# Previsione: specifiche

Stato: estesa a tutti i giochi sul branch `previsione-tutti-i-giochi` (calcoli in `previsione.js`).

## Obiettivo
Sezione della dashboard che propone da 1 a 50 schedine per ogni gioco e mostra con onestà se il
metodo fa meglio del caso. Non si può predire un'estrazione: la sezione lo dichiara.

## Regole usate
| Gioco | Urna / estratti | Numeri per schedina | Vince con | Costo |
|---|---|---|---|---|
| Lotto (una ruota) | 90 / 5 | da 1 a 10 | almeno la sorte scelta (estratto ... cinquina) | 1 € |
| SuperEnalotto | 90 / 6 | 6 | 2 punti o più | 1 € |
| Vinci Casa | 40 / 5 | 5 | 2 punti o più | 2 € |
| Win for Life Classico | 20 / 10 | 10 + Numerone | 1 €: 7-10; 2 €: anche 0-3 | 1 o 2 € |
| Super Win for Life | 90 / 8 | 6 | 2 punti o più | 2 € |

Non considerati: SuperStar, vincite immediate, sistemi, tutte le ruote del Lotto.
Fonti: pagine Sisal "probabilità di vincita" e "come si gioca"; per il Lotto le regole ordinarie.

## Metodo
1. **Classifica** dei numeri per uscite su tutto lo storico (per il Lotto: sulla ruota scelta).
2. **Stima bayesiana**: partenza dalla probabilità equa (estratti / urna); il peso dei dati dipende da
   quanto gli scarti superano quelli attesi per caso. L'ordine coincide con quello delle uscite.
3. **Chi quadro** con fattore (m-1)/m per estrazioni senza reinserimento.
3b. **Varianti**: "Altra variante" riordina i numeri aggiungendo a ciascuna frequenza un rumore gaussiano
   con deviazione √(p(1-p)/N) (l'incertezza statistica), con seme legato al numero della variante.
   I numeri quasi alla pari si scambiano; le probabilità di vincita non cambiano.
4. **Struttura delle schedine**: blocchi senza numeri in comune seguendo la classifica; poi, tra 400
   candidati, quello con meno sovrapposizioni. Win for Life Classico: seconda schedina con 5 numeri in
   comune (2 €) o 3 (1 €), poi il più possibile vicino a 5.
5. **Probabilità che almeno una schedina vinca**: formula esatta (una schedina, o schedine senza numeri
   in comune), tutte le estrazioni possibili (Vinci Casa, Win for Life Classico), altrimenti
   simulazione di 300.000 estrazioni. Eventi molto rari: 1 - (1-p)^n.
6. **Premio massimo** (tutti i numeri indovinati; Win for Life 2 €: anche zero): somma delle singole
   schedine meno le coppie che possono vincere insieme. Con il Numerone si divide per 20.
7. **Confronto con il caso**: n schedine casuali = 1 - (1-p)^n; una schedina casuale = p, identica a
   una calcolata.
8. **Verifica walk-forward** (sul premio minimo): ogni estrazione è prevista usando solo le precedenti, dopo le prime
   1.000 (o metà storico se più corto). Nessun giudizio se vincite o perdite attese sono meno di 10.

Esclusi: ritardi, reti neurali, catene complesse.

## Limiti
- Con molte configurazioni provate, qualche risultato sopra o sotto il caso è atteso per fortuna.
- Super Win for Life: storico corto (179 estrazioni al 28/11/2026).
