# MI Learning Hub v1.0.0

**Măsurări și Instrumentație** este o resursă educațională în limba română pentru specializarea Inginerie medicală din cadrul Facultății de Știința și Ingineria Materialelor, POLITEHNICA București. Hubul urmărește lanțul de la mărimea fizică la indicație, prelucrare și raportarea rezultatului.

Include 14 capitole, 30 de laboratoare ghidate, 59 de simulări, 11 aplicații biomedicale, 8 trasee de învățare și 105 întrebări cu feedback. Simulările biomedicale folosesc date sintetice și modele didactice.

## Utilizare

Deschide [MI_Learning_Hub.html](MI_Learning_Hub.html) din dosarul extras, într-un browser cu JavaScript activat. Pe pagina **Prezentare**, alege un traseu de învățare. Capitolele, simulările, laboratoarele și autoevaluările funcționează offline. Resursele externe din bibliotecă necesită internet.

Fișele de laborator se descarcă în format `.txt`, iar datele simulărilor în format `.csv`. Folosește **Import și export de progres** pentru a salva o copie `.json` sau pentru a restaura în alt browser notițele, pașii bifați și răspunsurile.

## Regenerarea paginii HTML

Cu Node.js instalat, rulează comanda de mai jos din dosarul proiectului.

```sh
node build.cjs
```

Comanda generează `MI_Learning_Hub.html` din `layout.html`, `style.css`, `models.js`, `content.js` și `ui.js` folosind modulele incluse în Node.js.

## Citare

Citează MI Learning Hub v1.0.0 folosind DOI-ul acestei versiuni. [DOI 10.5281/zenodo.24980736](https://doi.org/10.5281/zenodo.24980736) · [Metadate de citare](CITATION.cff)

- Iulian-Teodor Voicilă. [ORCID 0000-0002-6033-2934](https://orcid.org/0000-0002-6033-2934)
- George-Călin Serițan. [ORCID 0000-0001-7009-2615](https://orcid.org/0000-0001-7009-2615)

## Licență și proveniență

Pagina autonomă, codul sursă și materialele originale incluse sunt disponibile sub licența Creative Commons Attribution 4.0 International. [Licență și atribuire](LICENSE)

Materialele disciplinei și sursele tehnice citate stau la baza exemplelor și laboratoarelor. [Proveniența materialelor](NOTICE.md) · [Declarația privind utilizarea IA](AI-DISCLOSURE.md)

Pentru întrebări, contactează-l pe Iulian-Teodor Voicilă la biroul EB128 sau prin e-mail. [Iulian.voicila@upb.ro](mailto:Iulian.voicila@upb.ro)
