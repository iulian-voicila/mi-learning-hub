const chapters = [
 ['Concepte fundamentale în instrumentația medicală','Identifică măsurandul, unitatea și condițiile de măsurare. Urmărește lanțul de la senzor la indicație și localizează factorii care afectează rezultatul. Într-un lanț biomedical contează și interfața cu pacientul și separarea electrică.','Măsurand · senzor · condiționare · achiziție · afișare',['ecg','ecg-derivatii','ecg-contact','eeg-montaj','rtd','presiune-lant']],
 ['Semnale analogice și digitale','Leagă amplitudinea, offsetul, perioada și defazajul de graficul temporal. Spectrul arată cum este distribuit semnalul pe frecvențe. Eșantionarea discretizează timpul, iar cuantizarea discretizează amplitudinea.','T = 1/f · FFT · raport semnal-zgomot',['osciloscop','spectru','alias','anti-alias','ecografie','doppler']],
 ['Aparate analogice','Ampermetrul se introduce în serie, astfel că rezistența sa internă adaugă o cădere de tensiune. Voltmetrul se conectează în paralel, iar rezistența sa de intrare poate modifica tensiunea. Șuntul și rezistența adițională extind domeniul. Pentru un voltmetru de 10 V cu clasa 1,5 raportată la capătul scării, limita de eroare este ±0,15 V pe acel domeniu.','Aparate magnetoelectrice · clasă de exactitate · efect de sarcină',['indirect','divizor','aparate']],
 ['Aparate digitale','Domeniul și numărul de counts stabilesc pasul afișat. Compară RMS cu indicația unui aparat cu redresare medie. La frecvențmetru, durata ferestrei și baza de timp afectează indicația.','Rezoluție · counts · factor de creastă · frecvențmetru · osciloscop digital',['multimetru','rms','osciloscop','frecventmetru']],
 ['Erori de măsurare','Eroarea este diferența față de o referință. O serie poate avea dispersie mică și deplasare sistematică. O citire suspectă cere verificarea montajului, a domeniului și a transcrierii. Documentează cauza înainte de a exclude o citire afectată de o greșeală. Specificația de tip ±(% din citire + cifre) produce o limită care depinde și de pasul de afișare.','Eroare absolută · relativă · raportată · propagare',['erori','multimetru','frecventmetru','incertitudine']],
 ['Metode de măsurare','Compară măsurarea directă cu deducerea unei valori din mai multe indicații. Analizează montajele amonte și aval, impedanța complexă și măsurarea prin echilibru. În montaj Kelvin, punctele de citire sunt la bornele rezistenței.','Metoda V–A · conexiune Kelvin · măsurarea R, L, C · punți de nul',['indirect','rezistenta-kelvin','lcr','impedanta','punte','punte-ca','hay','eit','presiune-lant','spirometrie']],
 ['Caracteristici de regim static și dinamic','Curba statică arată sensibilitatea și efectele de offset ori histerezis. Răspunsul dinamic arată cât de repede urmărește sistemul o schimbare. Un divizor ideal are răspuns proporțional, iar un RC introduce o constantă de timp.','Sensibilitate · linearitate · amortizare · bandă',['static','histerezis-masurat','dinamic','filtre','identificare-tau','ntc-dinamic']],
 ['Filtre și convertoare de intrare','Divizoarele, șunturile și transformatoarele de măsurare adaptează nivelurile. Un filtru pasiv folosește componente precum R, L și C. Un filtru activ poate folosi un amplificator alimentat pentru câștig sau adaptarea impedanțelor. Pentru a limita aliasing-ul, filtrarea analogică precedă convertorul A/D.','FTJ · FTS · FTB · FOB · anti-aliasing · izolare galvanică',['divizor','aparate','filtre','bode-masurat','alias','anti-alias']],
 ['Amplificatoare operaționale','Reacția negativă fixează câștigul montajelor uzuale. Saturația apare când ieșirea cerută depășește domeniul disponibil. INA măsoară o diferență mică în prezența unei tensiuni comune celor două intrări.','Inversor · neinversor · repetor · sumator · CMRR',['ao','ao-dif','ina','ecg-contact','ecg','ppg-tia','ppg-captura','piezo-sarcina']],
 ['Convertoare analog-digitale și digital-analogice','Urmărește stabilizarea tensiunii pe condensatorul de captură și compară cum obțin un cod arhitecturile SAR, flash și ΔΣ. Schimbă rezoluția în simulatorul de cuantizare și reconstruiește o tensiune cu ponderi binare într-un DAC ideal.','ADC · captură · SAR · flash · ΔΣ · rețea R–2R',['alias','anti-alias','adc-stabilizare','adc','sar','dac','pt100-lant']],
 ['Principii de conversie a mărimilor fizice','Un senzor parametric își schimbă o proprietate electrică, cum ar fi rezistența Pt100. Circuitul aplică o excitație ca să citească acea variație. Un senzor generator produce un semnal electric prin efectul fizic însuși, de exemplu tensiunea termoelectrică sau sarcina piezoelectrică. Circuitul de citire poate necesita alimentare în ambele cazuri.','Conversie rezistivă · capacitivă · inductivă · termoelectrică · optică · electrochimică · piezoelectrică',['rtd','senzori','capacitiv-citire','lvdt','termocuplu-k','piezo-sarcina','ppg','ppg-dual','ppg-tia','cgm','ecografie']],
 ['Senzori și traductoare de măsurare','Alege un traductor după mărimea urmărită, domeniu, sensibilitate, bandă și condițiile de instalare. Separă elementul sensibil de circuitul care îl excită și condiționează semnalul.','Pt100 · NTC · termocuplu · punte rezistivă',['rtd','senzori','punte','pt100-lant','ntc-lant','ntc-dinamic','ntc-calibrare','termocuplu-k','presiune-lant','calibrare-presiune','spirometrie']],
 ['Prelucrarea și afișarea informației','O succesiune de conversii pe canale multiplexate introduce decalaje între canale. Filtrarea numerică schimbă zgomotul, forma și întârzierea semnalului afișat.','Multiplexare · filtrare numerică · demodulare',['achizitie','adc-stabilizare','mediere','ntc-dinamic','capacitiv-citire','lvdt','ecg','eeg-montaj','ppg-dual','ppg-captura','eit','spirometrie','cgm','ecografie','doppler']],
 ['Calitatea măsurării','Evaluarea incertitudinii pornește de la modelul de măsurare și componentele relevante. Calibrarea stabilește relația dintre indicații și referințe. Trasabilitatea presupune un lanț documentat de calibrări cu incertitudini. Pentru o decizie de conformitate se precizează regula de comparare cu toleranța.','Exactitate · calibrare · trasabilitate · conformitate',['incertitudine','conformitate','erori','static','pt100-lant','calibrare-presiune','ntc-calibrare','capacitiv-citire']]
];


const chapterGroups=[
 ['baze','Fundamente, semnale și aparate analogice',[1,2,3]],
 ['metode','Aparate digitale, erori și metode',[4,5,6]],
 ['conditionare','Condiționare și conversie',[7,8,9,10]],
 ['rezultat','Senzori, prelucrare și calitate',[11,12,13,14]]
];

const chapterFlows=[
 ['Mărime fizică','Senzor','Indicație'],
 ['Semnal analogic','Eșantionare','Cuantizare'],
 ['Circuit','Conectarea aparatului','Indicație influențată de sarcină'],
 ['Alegerea domeniului','Conversie','Citire digitală'],
 ['Indicație și referință','Diferență','Eroare de măsurare'],
 ['Mărime necunoscută','Citiri sau echilibru','Valoare estimată'],
 ['Semnal de test','Sistem de măsurare','Răspuns static sau dinamic'],
 ['Spectru la intrare','Filtru analogic','Spectru la ieșire'],
 ['Semnal de intrare','Amplificator cu reacție sau INA','Semnal adaptat'],
 ['Semnal analogic','ADC și cod','DAC și reconstrucție'],
 ['Fenomen fizic','Element sensibil','Mărime electrică'],
 ['Mărime măsurată','Traductor și condiționare','Indicație'],
 ['Canale de măsurare','Achiziție și prelucrare','Afișare'],
 ['Model și date','Incertitudine combinată','Rezultat raportat','Decizie față de toleranță']
];

const labs = [
 ['pregatire','Pregătirea unei măsurări','Stabilește mărimea, unitatea, domeniul și condițiile înainte de montaj.',[
  'Notează ce vrei să măsori și în ce punct din lanț vei face citirea.',
  'Prezice ordinul de mărime al rezultatului. La 4,7 V, compară domeniile de 2 V și 20 V la 2000 de counts, apoi domeniul de 6 V la 6000 de counts. În graficul specificației, urmărește contribuția cifrelor și pe cea procentuală la limita totală.',
  'În Ghidul de conectare, identifică montajul pentru tensiune și pe cel pentru curent. Compară simularea cu fișa lucrării și verifică împreună cu cadrul didactic punctul de referință al osciloscopului.',

  'La un divizor cu două rezistențe egale de 1 kΩ și sursă de 5 V, compară ieșirea în gol cu cea obținută când conectezi 1 kΩ în paralel cu R₂. Dublează tensiunea sursei și verifică panta transferului.',
  'La aparatul analogic, păstrează intrarea. Compară poziția acului pe domeniile de 10 și 20 mA la 5 mA aplicați. Pentru voltmetru, compară domeniile de 5 și 10 V la 8 V aplicați.'
 ],['multimetru','indirect','divizor','aparate'],'Argumentează conexiunea, domeniul și sursa de referință. Notează efectul sarcinii asupra tensiunii. Pentru aparatul analogic, notează rezistența adăugată și domeniul în care poți citi intrarea.'],
 ['osc','Măsurări cu osciloscopul','Măsoară amplitudinea, perioada și defazajul. Urmărește apoi cum forma de undă influențează spectrul și indicația de tensiune efectivă.',[
  'La 100 Hz, estimează perioada și tensiunea vârf-la-vârf pe caroiaj. În Măsoară pe grafic, fixează P1 la un maxim CH1. Alege maximul următor ca P2 pentru a citi perioada pe Δx, apoi minimul pentru a citi tensiunea vârf-la-vârf ca modul al lui Δy. Adaugă ambele măsurări în fișă și verifică-le cu cursoarele osciloscopului.',
  'Compară defazajul pentru două semnale sincrone în timp și în modul X–Y.',
  'Compară formele la 20 Hz cu fereastra dreptunghiulară. În cazul sinusului de 22 Hz, frecvența cade între liniile de 20 și 24 Hz. Schimbă pe Hann și urmărește atât liniile îndepărtate, cât și eșantioanele din capetele ferestrei.',
  'Păstrează vârful de 2 V și compară sinusul, dreptunghiul și impulsurile bipolare de 25%. Citește valoarea RMS și indicația aparatului cu redresare medie. Folosește graficele de prelucrare ca să explici de unde vine eroarea.'
 ],['osciloscop','spectru','rms'],'Notează A, Vpp, T, f și φ. Pentru FFT, notează fereastra și amplitudinile la 20 și 24 Hz pentru tonul de 22 Hz. La ultima comparație notează valoarea RMS, indicația și eroarea relativă.'],
 ['frecventmetru-lab','Frecvență · poartă, fronturi și bază de timp','Explică o indicație de frecvență pornind de la fronturile numărate și separă efectele ferestrei de abaterea ceasului.',[
  'În Poartă fixă de 100 ms, numără punctele marcate pe cronogramă. Reține configurația A la un avans de 25%. Pentru B, treci la 85% și explică de ce intră încă un front. Salvează comparația în fișă.',
  'În Poartă de 500 ms, compară cele două indicații posibile cu cele de la 100 ms. Verifică diferența dintre ele pe grafic și calculează pasul ca 1/T_poartă.',
  'În Măsurarea unei perioade la 23 Hz, urmărește schimbul de roluri în schemă. Treci la cinci perioade și compară durata cu diferența dintre indicațiile posibile. În Cronogramă reciprocă la 5 kHz, identifică și fronturile ceasului.',
  'În Ceas cu abatere de +1.000 ppm, păstrează cele zece perioade măsurate și schimbă avansul. Separă abaterea ceasului de efectul numărării. Adu apoi abaterea la zero și verifică indicația.'
 ],['frecventmetru','osciloscop','erori'],'Raportează frecvența aplicată, fronturile numărate, durata porții, indicația și cele două contribuții la eroare.'],
 ['achizitie-stabilizare','ADC multiplexat · urmărește tensiunea înainte de cod','Urmărește încărcarea condensatorului de captură și compară efectele impedanței, ferestrei și unei conversii suplimentare.',[
  'În Captură scurtă la 5 µs, urmărește comutarea de la A = 0,4 V la B = 2,8 V. Citește tensiunea inițială, tensiunea la captură și codul de pe B. Identifică ferestrele de conversie în cronogramă.',
  'Păstrează timpul de 5 µs și compară Sursă B de 1 kΩ cu situația inițială de 47 kΩ. Estimează constanta de timp cu R_s + R_sw și verifică valoarea din tabelul cu mărimi.',
  'În Fereastră de 30 µs, compară pragul de ½ LSB la 8 și la 12 biți. Păstrează apoi 12 biți și deschide Fereastră de 45 µs. Citește separat eroarea de stabilizare și eroarea de cuantizare.',
  'În O conversie B la 25 µs, reține configurația A. Pentru B, selectează A → B₁ → B₂. Compară cu Două conversii B la 25 µs. Salvează comparația și folosește CSV-ul pentru a identifica captura ignorată și rata de scanare.'
 ],['adc-stabilizare','achizitie','adc','sar'],'Notează τ, timpul per slot, tensiunea capturată, codul ideal, codul obținut, pragul de ½ LSB și rata de scanare.'],
 ['achizitie-digitala','De la eșantion la cod și înapoi','Separă efectele frecvenței de eșantionare, rezoluției și domeniului. Urmărește formarea codului binar și tensiunea obținută la ieșirea DAC.',[
  'Pentru un sinus de 90 Hz, compară 100 și 200 eșantioane/s. Apoi deschide harta de repliere pentru 88 Hz. La 100 eșantioane/s, compară efectul unui FTJ pus înainte și după ADC asupra suprapunerii cu tonul util de 12 Hz.',
  'Izolează o citire de 1,45 V. Cu Vref = 3 V, estimează codul și lățimea intervalului la 8 biți. Reține configurația A, apoi schimbă rezoluția la 10 biți. Compară pasul, intervalul și tensiunea reconstruită. Adaugă comparația A/B în fișă.',
  'Revino la 8 biți și aplică 1,45 V la SAR. Reia de la captură și treci prin cei opt biți. Identifică prima probă respinsă și urmărește cum se înjumătățește intervalul după fiecare decizie. Compară cu parcursul la 10 biți.',
  'Aplică la DAC codul obținut la 8 biți. Citește tensiunea de ieșire și compar-o cu pragul inferior și cu mijlocul intervalului ADC. Calculează diferența dintre cele două niveluri reconstruite.',
  'Aplică acum un sinus cu nivel mediu de 1,45 V și amplitudine de 0,60 V. Cu Vref = 1,60 V, compară 8 și 10 biți la aceeași densitate de eșantionare. Păstrează apoi rezoluția și mărește Vref la 3 V. Notează ce reglaj elimină limitarea.',
  'La 240 conversii/s și patru canale, urmărește primul tur în cronogramă. Compară momentele de captură și sloturile ADC pentru CH1 și CH4, mai întâi cu captură pe rând, apoi cu captură simultană.'
 ],['alias','adc','sar','dac','achizitie'],'Raportează frecvența aparentă, pasul și codul ADC, registrul SAR, tensiunea DAC, limitarea și decalajul de captură dintre canale.'],
 ['convert','Convertoare de măsurare în regim static și dinamic','Compară răspunsurile în timp și frecvență, apoi urmărește panta și histerezisul caracteristicii statice.',[
  'Prezice care sistem reacționează imediat la treaptă și care introduce întârziere.',
  'Pentru ordinul I, mută cursorul la t = τ și citește tensiunea. Verifică dacă a atins 63,2% din variația staționară.',
  'Pentru ordinul II, compară ζ = 0,25, ζ = 1 și ζ = 2. Păstrează frecvența naturală și urmărește depășirea și intrarea în banda de ±2%.',
  'La 159 Hz, compară în timp ieșirile FTJ și FTS pentru aceeași intrare. Identifică pe schemă unde se măsoară ieșirea în fiecare caz. Notează amplitudinea și semnul fazei, apoi verifică valorile în grafic.',

  'În modelul static, compară cele două sensuri la x = 0 și urmărește sensibilitatea la x = 0 și x = 0,5 în scenariul de curbură. În Ramuri simetrice și apoi în Curbură pe ambele ramuri, compară histerezisul cu abaterea curbei medii. În Poziții diferite pe cele două ramuri, citește sursa fiecărei tensiuni.',
  'La traductorul capacitiv cu d₀ = 1 mm, deplasează armătura la +0,2 mm și −0,2 mm. Compară distanțele, rapoartele de capacitate și tensiunea obținută cu un element sau cu două elemente opuse.',
  'Deschide Treaptă de referință și reține A. În Captură cu eșantioane rare, citește segmentul care încadrează pragul de 63,2% și salvează comparația A/B. Comută pe liniarizare și verifică ce estimare dă panta. Descarcă CSV-ul sau revino cu o serie proprie.',
  'În Răspuns cu întârziere, compară reziduurile celor două modele în primele citiri după treaptă. Revino pe graficul în volți pentru a vedea când începe să se miște ieșirea. În Treaptă descrescătoare, verifică dacă τ se schimbă atunci când se inversează sensul variației.',
  'În FTJ · baleiere în amplitudine și fază, reține A și citește segmentul de tăiere. Compară cu FTJ · câștig de bandă 2. Pentru FTS, treci pe Fază și urmărește semnul obținut din decalaje. Verifică și exemplul cu mai multe contacte cu pragul.'
 ],['dinamic','divizor','filtre','static','histerezis-masurat','senzori','identificare-tau','bode-masurat'],'Notează modelul și parametrii. Pentru regimul static, notează panta, histerezisul și abaterea curbei medii. La treaptă, notează t₀, nivelurile, τ și reziduurile. La baleiere, notează câștigul de bandă, pragul, segmentul de interpolare și faza în jurul tăierii.'],
 ['rlc','Metode directe și indirecte pentru R, L și C','Compară citirea directă și metoda voltmetru–ampermetru pentru parametrii de circuit.',[
  'Alege elementul și citește valoarea indicată direct. Notează modelul echivalent și frecvența de test.',
  'Pentru R, compară aval și amonte la 100 Ω și la 8 kΩ, păstrând Rₐ și Rᵥ. În graficul modulului erorii, găsește punctul în care cele două curbe se întâlnesc.',
  'La 400 Hz, compară calculul cu fază cu estimarea din aceleași valori U și I pentru bobina cu 100 Ω în serie și condensatorul cu 1 kΩ în paralel. Comută apoi montajul în aval și în amonte. Urmărește ce se schimbă în planul complex.',
  'În RLC serie, urmărește Uₛ și Uᵣ exact la rezonanță. Treci în reglaj manual și compară 100 Hz cu 1 kHz. Apoi compară lățimea de bandă la 10 și 50 Ω, cu aceleași L și C.'
 ],['lcr','indirect','impedanta'],'Notează configurația, eroarea relativă și motivul alegerii metodei. La RLC serie notează f₀, sensul defazajului și lățimea de bandă Δf pentru ambele rezistențe.'],
 ['punti','Punți de măsurare în c.c. și c.a.','Găsește echilibrul în Wheatstone, Maxwell–Wien și De Sauty. Compară apoi etalonul cu cel din puntea Hay.',[
  'Pornește cu brațe egale. Modifică rezistența necunoscută și prezice sensul dezechilibrului.',
  'La Rₓ = 420 Ω, alege Detaliu la nul. Reglează R₂ la 419, 420 și 421 Ω și urmărește semnul diferenței. Compară apoi detectoarele și verifică setarea de echilibru.',
  'La Maxwell–Wien și De Sauty, reglează etalonul până când Re(ΔV) și Im(ΔV) ajung la zero. În Hay, compară bobina reglabilă cu bobina compatibilă la 1 kHz și identifică pe schemă cum sunt conectate Rs și Cs.'
 ],['punte','punte-ca','hay'],'Raportează relația de echilibru și configurația brațelor.'],
 ['amplif','Amplificatoare operaționale și de instrumentație','Verifică semnul câștigului, domeniul de ieșire și rejecția de mod comun.',[
  'Compară inversorul, neinversorul și repetorul la aceeași intrare de 1 Vpp. Urmărește unde intră semnalul, cum se întoarce reacția și ce semn are câștigul.',
  'În același inversor, dublează amplitudinea de intrare păstrând rezistențele. Compară ieșirea calculată cu ieșirea disponibilă, apoi folosește caracteristica de transfer pentru a găsi pragul de intrare.',
  'La diferențial, pornește cu intrări identice și cursorul la 125 ms. Compară abateri de 0%, +3% și −3% ale celui de-al doilea raport. Verifică semnul reziduului pe grafic și citirea la cursor.',
  'În INA, la 125 ms, citește V₊ și V₋ în schemă și calculează diferența. Apoi mărește CMRR de la 60 la 80 dB. În graficul reziduului, păstrează scara și verifică ce se schimbă la ieșire.'
 ],['ao','ao-dif','ina'],'Argumentează alegerea câștigului și efectul perturbației de mod comun.'],


 ['ecg-contacte','ECG · de la contactul electrodului la artefact','Separă perturbația creată de încărcarea inegală a contactelor de cea care trece prin rejecția finită a INA.',[
  'În Contacte egale la 20 kΩ, citește modul comun încă prezent la pinii INA și explică de ce componenta din contacte este zero. În Tensiunile după cele două contacte, urmărește cum se văd cele două intrări când una dintre rezistențe crește.',
  'În Contacte asimetrice, reține configurația A. Pentru B, mărește numai CMRR-ul de la 80 la 100 dB. Salvează comparația și explică de ce cele două contribuții răspund diferit la reglaj.',
  'În ECG cu contacte asimetrice, mărește rezistența de intrare de la 20 la 200 MΩ. Compară graficele și citește valorile numerice dacă se schimbă scara. Regăsește aceeași configurație în Intrări de 200 MΩ.',
  'În Contacte inversate, urmărește semnul contribuției din contacte și semnul contribuției din INA. Compară rezultatul cu situația asimetrică inițială și explică ce s-a inversat.'
 ],['ecg-contact','ina','ecg'],'Notează rezistențele de contact și de intrare, CMRR și coeficienții semnați la 50 Hz. Spune în ce bloc apare fiecare contribuție.'],
 ['ecg-achizitie','Depanarea unui lanț de achiziție ECG','Separă perturbația reziduală la ieșirea INA, efectul filtrului și limitarea la intrarea ADC, folosind aceeași undă sintetică.',[
  'Deschide Mod comun. Păstrează câștigul 160 și modul comun de 100 mV. Compară CMRR de 40 dB cu 60 dB. Urmărește diferența dintre ieșirea INA și urma ideală.',
  'Deschide FTJ · compară 30 și 10 Hz. Păstrează CMRR la 60 dB și modifică doar frecvența de tăiere. Compară reziduul de 50 Hz și observă cum se schimbă și forma vârfului util.',
  'Deschide ADC · domeniu îngust. La ±50 mV și 250 eșantioane/s, notează punctele de limitare. Mărește rezoluția de la 6 la 10 biți. Apoi mărește domeniul la ±250 mV și verifică ce reglaj elimină limitarea.'
 ],['ecg'],'Notează pentru fiecare reglaj blocul în care intervii și ce se schimbă pe grafic. În fișă compară două configurații ADC cu același număr de biți și domenii diferite.'],
 ['ppg-achizitie','Achiziția optică PPG · fond și mișcare','Urmărește cele patru citiri ale fotodetectorului. Separă fondul constant, lumina variabilă și mișcarea ca să vezi cum ajung în raportul optic.',[
  'Deschide Cronograma LED. Identifică fazele cu LED roșu, LED infraroșu și cele două citiri cu LED-urile stinse. Verifică pe grafic decalajul dintre citirea cu LED aprins și citirea fondului asociat.',
  'Deschide Fond constant cu compensarea dezactivată și reține configurația A. Activează compensarea fără să schimbi celelalte setări. Compară DC și AC pentru fiecare canal, apoi adaugă în fișă comparația A/B a raportului R.',
  'Deschide Fond variabil, fără mișcare. Compară modulația de 60% cu 0%, păstrând compensarea activă. Verifică graficul ambiental și explică de ce scăderea citirii cu LED-urile stinse lasă o variație.',
  'Deschide Mișcare, fără modulație ambientală. Compară un artefact de 0,18 µA cu 0 µA. Citește R și verifică în graficul ambiental că termenul de lumină rămas este zero în acest scenariu.'
 ],['ppg-dual'],'Notează ordinea fazelor și decalajul, mediile DC și variațiile AC în µA, contribuția ambientală rămasă și raportul R. Arată ce parametru ai schimbat în fiecare comparație.'],
 ['ppg-front-end','Fotodiodă și TIA · limitare și compensare','Urmărește ce se pierde când amplitudinea depășește domeniul TIA sau al ADC-ului.',[
  'În Fond puternic · limitare TIA, citește tensiunea cerută cu LED-ul aprins și ieșirea reală. Compară codurile cu LED aprins și stins. Treci la 16 biți și verifică dacă reapare variația.',
  'Revino la 12 biți și reține A. Activează Compensare analogică și scădere digitală și setează 6 µA în DAC pentru B. Compară din nou ieșirile, codurile și pulsul. Salvează comparația în fișă.',
  'În Câștig redus fără compensare analogică, verifică ce se recuperează cu R_F = 150 kΩ. Compară pasul ADC echivalent în nA cu scenariul compensat la 250 kΩ.',
  'În TIA în domeniu · ADC limitat, verifică captura cu LED stins. Mută Vref de la 1,50 la 3,30 V. Explică de ce diferența dintre coduri era afectată chiar dacă variația vârf–vârf părea apropiată de cea a pulsului.',
  'În Canal infraroșu limitat, compară separat roșul și infraroșul înainte de calculul raportului optic. Redu R_F sau retrage curent ambiental până când ambele canale sunt în domeniu. Descarcă CSV-ul și identifică cele patru citiri ale primului cadru.',
  'În Capturi la începutul fazei, explică semnul curentului reconstruit urmărind tensiunile aprins și stins. Reține A. Mută întâi numai captura cu LED aprins la 96%, apoi mută și captura cu LED stins la 96%. Salvează comparația pentru cele două capturi târzii.',
  'Compară Faze de 2 ms și Faze de 2 ms · răspuns mai rapid. Ține ambele capturi la 96% și verifică pragul de 1% pentru τ = 1 ms și τ = 0,4 ms. Citește separat abaterea curentului din stabilizare și cea din cuantizare.'
 ],['ppg-tia','ppg-captura','ppg-dual','ao','adc'],'Consemnează curentul, tensiunea cerută, tensiunea limitată și codul pentru fiecare fază. Pentru cronogramă, notează momentul capturii, abaterea de stabilizare și curentul reconstruit pentru ambele culori.'],
 ['ultrasunete','De la ecou la viteză · ecografie și Doppler','Localizează un reflector prin timpul de zbor, apoi stabilește dacă poți măsura fără ambiguitate deplasarea Doppler la o adâncime dată.',[
  'Calculează adâncimea pentru ecoul de 40 µs folosind 1 540 m/s. Deschide Viteză diferită și compară adâncimea indicată cu adâncimea reală de 30 mm.',
  'Deschide Harta PRF · 5 cm. La +5 kHz, calculează rata minimă din limita Nyquist și rata maximă din timpul dus–întors. Compară 8 kHz cu 12 kHz și verifică poziția fiecărui punct pe hartă.',
  'Deschide Interval imposibil · 12 cm. Explică de ce o schimbare doar a PRF nu ajunge. Menține adâncimea, viteza și unghiul, redu frecvența emisă la 2,5 MHz și caută o rată admisă. Compară cu scenariul Configurație fezabilă. În scenariul Impuls scurt al ecografiei, schimbă frecvența de la 5 la 2,5 MHz și măsoară lățimea impulsului la același număr de perioade.',
  'Deschide Între treptele PRF. La 12,5 cm, verifică ce se întâmplă la 6 și 6,5 kHz. Păstrează frecvența, viteza și unghiul, redu adâncimea la 11,5 cm și citește treapta care devine utilizabilă.'
 ],['ecografie','doppler'],'Notează timpul și adâncimea indicată. Compară cele două configurații Doppler la 12 cm și include frecvența emisă, deplasarea, limitele PRF și alegerea ta.'],
 ['integrare','Recapitulare integratoare · lanțul Pt100','Urmărește o măsurare staționară de temperatură de la senzor la un rezultat care poate fi raportat.',[
  'Deschide scenariul Firele senzorului la 37 °C. Prezice abaterea cu două fire și compară cu montajul cu patru fire. Păstrează calibrarea nominală. În simulatorul dedicat firelor, compară apoi cele două citiri din montajul cu trei fire când R₁ = R₂ și când R₂ este cu 0,4 Ω mai mare decât R₁.',
  'În graficul de calibrare, urmărește abaterea cu fiecare metodă. La aceeași citire compară coeficienții b și S. În scenariul de limitare la calibrare, explică de ce codul curent rămâne utilizabil cu un punct când referința de 80 °C este în afara domeniului ADC.',
  'În Cod și praguri la 37 °C, compară intervalul codului și pasul echivalent în °C la 8 și la 12 biți. Deschide apoi Limitare la ADC. Notează codul, schimbă Vref de la 0,5 la 1,5 V și explică în ce condiții poți raporta temperatura.',
  'În exemplul de tensiune, urmărește media pe măsură ce adaugi citiri. Schimbă seria A cu seria B și păstrează deplasarea de +0,25 V. În buget, mărește n cu limita și pasul fixe, apoi identifică sursa dominantă la un pas de 100 mV.',
  'Deschide Corecție cu o serie etalon și reține configurația A. Activează corecția în aceeași serie de măsurare. Notează corecția, media corectată și contribuțiile din seria la etalon și din certificat. Salvează comparația A/B în fișă și raportează rezultatul cu U și k.',
  'Deschide Citiri introduse · exemplu. Verifică media brută și tipul A. Reține configurația A, apoi activează corecția folosind seria separată la etalon. Explică de ce se modifică atât media, cât și U. Salvează comparația și verifică în CSV cele două serii, contribuțiile și rezultatul raportat. Repetă cu datele tale dacă ai o serie de citiri.'
 ],['pt100-lant','rtd','adc','erori','incertitudine'],'Pentru Pt100, notează conexiunea, calibrarea, domeniul ADC, temperatura, abaterea și u_q. Pentru tensiune, explică diferența dintre corecție și incertitudinea ei. Raportează media corectată împreună cu U și k.'],
 ['ntc-achizitie','Temperatură cu NTC · referință și autoîncălzire','Urmărește ce schimbă excitația în divizor, ce compensează raportarea la aceeași sursă și ce abatere apare în senzor.',[
  'În Raport constant, păstrează 25 °C și Rₛ = 10 kΩ. Citește tensiunea și codul la 3,3 V și la 5 V. Reține A și salvează comparația care arată de ce codul rămâne același.',
  'La 5 V și cu autoîncălzirea neglijată, compară referința fixă cu excitație nominală, referința fixă cu excitație cunoscută și referința proporțională. Verifică perechea cod–indicație pentru fiecare.',
  'În Efectul autoîncălzirii, compară 1,5 și 5 V cu δ = 1 mW/°C. Citește în schemă puterea din NTC. Verifică dacă diferența dintre temperatura corpului și cea a mediului este P/δ.',
  'În Intrare peste referința ADC, urmărește raportul U_ADC/Vref și codul extrem. Comută referința pe Proporțională cu excitația și verifică unde reapare indicația.'
 ],['ntc-lant','divizor','adc'],'Notează temperatura mediului și a corpului NTC, Vexc, Vref, puterea, codul și temperatura indicată. Separă autoîncălzirea, eroarea din excitația presupusă și cuantizarea.'],
 ['ntc-raspuns','Temperatură în timp · sondă, ADC și afișaj','Separă inerția senzorului, timpul dintre capturi și efectul mediei mobile într-un singur lanț.',[
  'În Treaptă de la 25 la 37 °C, citește temperatura corpului sondei la t = τ. Verifică dacă indicația brută coincide cu pragul și când îl atinge afișajul. Încearcă apoi τ = 2 s.',
  'Reține configurația A cu o singură citire și τ = 4 s. Treci la nouă citiri pentru B. Compară ferestrele, timpul primei afișări la prag și întârzierea de grup. Salvează comparația în fișă.',
  'În Impuls cald de 2 s, verifică maximul sondei și maximul afișat. Compară o singură citire cu nouă, păstrând aceeași sondă. Explică de ce maximul afișat poate apărea după revenirea mediului la 25 °C.',
  'În Impuls scurt între capturi, mută cursorul la 0,5 s și la 2 s. Identifică momentul capturii folosite pentru afișaj. Schimbă rata la 4 eșantioane/s și compară maximul afișat pe același impuls.'
 ],['ntc-dinamic','ntc-lant','dinamic','mediere'],'Raportează τ, perioada de eșantionare, fereastra mediei și momentul în care afișajul atinge pragul. Pentru impuls, notează maximul mediului, al sondei și al afișajului, cu momentele la care apar.'],
 ['ntc-calibrare','Calibrarea NTC · verificări separate și extrapolare','Urmărește ce înveți din punctele de calibrare și ce afli abia când testezi modelul la alte temperaturi.',[
  'În Verificare la 37 °C, identifică punctele folosite de fiecare metodă. Compară abaterile la 37 °C cu abaterile la 15 și 45 °C. Alege și modelul cu un punct pentru a verifica ce se întâmplă la 25 °C.',
  'În același scenariu, selectează NTC cu β constant și păstrează rezistența ideală. Verifică dacă ajustarea în două puncte reproduce valorile la 37 și 55 °C. Revino la NTC cu curbură și repetă comparația.',
  'Deschide Trei puncte apropiate · ADC de 8 biți. Reține A și schimbă doar temperaturile de calibrare pe 0 · 25 · 60 °C pentru B. Compară abaterea la 55 °C, statutul citirii și tabelul de verificări. Salvează comparația și exportă datele CSV.',
  'Revino la setul îngust și păstrează metoda Steinhart–Hart. Alege rezistența ideală și compară coeficienții și abaterea la 55 °C cu cei obținuți din coduri. Identifică ipoteza didactică ce permite potrivirea ideală.'
 ],['ntc-calibrare','ntc-lant','adc','calibrare-presiune'],'Notează punctele de calibrare, originea rezistențelor, rezoluția, temperatura de verificare și abaterea. Indică dacă verificarea este în interiorul sau în afara intervalului de calibrare.'],
 ['termocuplu-achizitie','Termocuplu tip K · tensiune diferențială și compensare','Urmărește cum tensiunea de la borne devine o indicație de temperatură raportată la curba de referință tip K.',[
  'În 100 °C cu borne la 25 °C, identifică pe schemă joncțiunea de măsurare și cele două treceri către cupru. Reține A cu compensarea oprită. Pentru B, activează compensarea și compară codul, corecția în mV și indicația. Salvează comparația.',
  'În aceeași configurație, păstrează joncțiunea la 100 °C și schimbă temperatura bornelor la 45 °C. Compară tensiunea măsurată și codul, apoi verifică indicația compensată. Introdu o abatere de +5 °C a senzorului local și urmărește ce se schimbă.',
  'În Tensiune negativă · joncțiune la 5 °C, verifică semnul tensiunii, poziția intrării pe scara ADC și valoarea compensată. Adu apoi joncțiunea și bornele la aceeași temperatură și explică ce informație furnizează senzorul local.',
  'În 200 °C · ADC limitat, crește rezoluția la 16 biți și observă starea citirii. Redu apoi câștigul la 100 V/V sau mărește domeniul. Descarcă valorile și identifică în CSV etapele conversiei.'
 ],['termocuplu-k','rtd','ina','adc'],'Consemnează temperaturile joncțiunii și bornelor, tensiunea termoelectrică, câștigul, domeniul și codul ADC. Notează separat corecția în mV și indicația în °C.'],
 ['capacitiv-deplasare','Deplasare capacitivă · semnal și calibrare','Urmărește efectul cuplajelor parazite de la poziția electrodului până la eroarea de indicație.',[
  'În Excitație în opoziție, compară semnalele celor doi electrozi și capturile A și B. Schimbă poziția de la +300 la −300 µm și urmărește semnul diferenței. Compară (U_A − U_B)/2 cu citirea din simulator.',
  'În Citire ideală la +300 µm, reține configurația A. Pentru B, mărește numai C_p la 20 pF. Compară C₊ și C₋, semnalul sincron și poziția cu reglaj nominal. Salvează comparația în fișă.',
  'În Cuplaj asimetric la zero, verifică ce indică reglajul nominal la poziția reală de 0 µm. Compară cu reglajul de zero, apoi deplasează electrodul și urmărește cele două erori.',
  'În Verificare în afara punctelor de calibrare, citește eroarea înainte și după calibrare la −400 µm. Verifică apoi punctele de referință de 0 și +400 µm. Descarcă CSV-ul și regăsește valorile.'
 ],['capacitiv-citire','senzori','lvdt'],'Notează poziția de referință, capacitățile, capturile A și B și abaterile cu reglaj nominal, cu reglaj de zero și după calibrarea în două puncte.'],
 ['lvdt-deplasare','Deplasare cu LVDT · semn, fază și filtrare','Urmărește cum poziția miezului schimbă semnalul din secundare și cum demodularea recuperează sensul deplasării.',[
  'În Miez la +3 mm, reține A. Mută miezul la −3 mm pentru B. Compară urmele secundarelor, modulul diferenței, faza și poziția indicată. Salvează comparația în fișă.',
  'În Caracteristica statică, compară ieșirea cu semn și amplitudinea diferențială pentru pozițiile simetrice. Adu miezul la zero și verifică nivelul fiecărui secundar înainte de scădere.',
  'În Referință decalată cu 60°, citește media produsului și poziția indicată. Compară fazele de 0°, 60°, 90° și 180° pentru aceeași poziție fizică. Urmărește în grafic componenta la 2f.',
  'În Reziduu în cuadratură la nul, compară fazele de 0° și 90°. Explică cum o componentă de 80 mV respinsă la 0° ajunge la ieșirea continuă. Descarcă CSV-ul și identifică media din serii.'
 ],['lvdt','senzori','filtre','osciloscop'],'Notează poziția, amplitudinile secundarelor, faza diferențială, faza referinței, nivelul continuu și poziția indicată.'],
 ['piezo-forta','Forță dinamică · traductor piezoelectric și sarcină','Compară evoluția forței cu ieșirea unui amplificator de sarcină și alege o constantă de timp potrivită pentru intervalul urmărit.',[
  'În Impuls de 40 N, urmărește fronturile la început și la 2 s. Citește tensiunea la 0, 1 și 2 s. La 2 s compară valorile imediat înainte și după îndepărtarea forței. Explică semnul celui de-al doilea salt.',
  'În Forță menținută, reține A la 5 GΩ. Schimbă rezistorul la 10 GΩ pentru B. Compară saltul inițial, constanta de timp și tensiunea la o secundă. Salvează comparația în fișă.',
  'Revino la 5 GΩ și păstrează A cu 200 pF. În Condensator de 400 pF, compară saltul inițial și constanta de timp. Identifică modificarea care poate dubla constanta de timp fără a schimba saltul inițial.',
  'În Amplitudine la pragul de tăiere, compară punctul exact f_c cu valoarea de la 0,16 Hz. Treci la Fază în funcție de frecvență și verifică avansul de 45° în punctul de tăiere. Descarcă CSV-ul și regăsește valorile.'
 ],['piezo-sarcina','filtre','dinamic','ao'],'Notează R_F, C_F, saltul inițial, constanta de timp și frecvența de tăiere. Separă citirea la o secundă de valoarea forței care încă se aplică.'],
 ['presiune-achizitie','Presiune · punte, referință ADC și compensare','Urmărește presiunea prin punte și convertor și identifică blocul în care apare fiecare abatere.',[
  'La 50 kPa, 25 °C și 5 V, citește tensiunea diferențială a punții și tensiunea amplificată. Verifică pe schemă unde se citesc cele două tensiuni ale punții.',
  'În Excitația punții, păstrează 4 V și referința fixă pentru configurația A. Comută pe referință proporțională pentru B. Compară intrarea ADC, raportul, codul și presiunea indicată, apoi salvează comparația.',
  'În Deriva la 45 °C, identifică termenul termic și citește abaterea din grafic. Activează compensarea. Compară codul și indicația. Schimbă apoi referința pe Fixă și urmărește ce abatere rămâne la 4 V.',
  'În Limitare la ADC, păstrează 100 kPa, Vexc de 5 V și câștigul 300. Compară 12 și 14 biți. Activează compensarea termică, apoi coboară câștigul la 250 și la 240 V/V. Verifică raportul și momentul în care apare o indicație.',
  'În Curbură în datele de calibrare, reține regresia liniară ca A. Alege dreapta prin capete pentru B. Compară reziduurile și estimarea din citirea separată de 2,504 V la 60 kPa. Salvează comparația și descarcă CSV-ul. În scenariul În afara domeniului, verifică ce se întâmplă cu estimarea.',
  'În Interval din calibrare · o citire, urmărește cum intersectează 2,32 V banda de predicție. Reține A și mărește numărul de citiri la 9, păstrând aceeași medie. Compară capetele intervalului și cele două contribuții. În Interval la marginea domeniului, verifică până unde poți citi pe grafic și ce consemnează exportul.'
 ],['presiune-lant','punte','ina','adc','calibrare-presiune'],'Notează Vexc, Vd, intrarea și referința ADC, codul și abaterea în kPa. Pentru calibrare, notează domeniul, offsetul, sensibilitatea și abaterea la verificarea separată.'],
 ['spirometrie','Debit respirator · zero, pantă și integrare','Urmărește cum o diferență de presiune devine debit, apoi creștere sau scădere de volum într-un model sintetic.',[
  'În Aria falsă în repaus, urmărește intervalul 10–12 s. Citește debitul estimat și explică aria de +0,20 L. Reține configurația A, apoi aplică corecția de zero și salvează comparația A/B.',
  'În Ariile unui ciclu, urmărește intervalul 2–6 s. Identifică porțiunile de expirație și inspirație și citește separat aria pozitivă, aria negativă și variația netă de volum.',
  'Cu zero corectat, compară pantele de 100 și 80 Pa/(L/s) la secunda 4. Calculează raportul volumelor. Revino în graficul ariilor și verifică dacă ariile unui ciclu complet se anulează și la panta greșită.'
 ],['spirometrie'],'Notează intervalul, offsetul, panta folosită, ariile cu semn și variația netă în litri. Compară debitul în repaus cu indicația în timpul expirației.'],
 ['cgm-achizitie','CGM · de la transfer la valoarea afișată','Separă răspunsul interstițial, media numerică și perturbația care rămâne după procesare.',[
  'În Transfer între compartimente, compară sângele și interstițiul la minutul 20. Verifică ce fracție din salt s-a transmis după o constantă de timp. În Revenire la valoarea inițială, urmărește semnul diferenței la minutul 50.',
  'În Mediere înainte de salt, urmărește minutul 8 și salvează o comparație A/B între 1 și 9 citiri. Compară perturbația rămasă și citește minutele pe care le-a folosit filtrul.',
  'În Mediere în timpul creșterii, păstrează nouă citiri și citește interstițiul actual, media interstițiului și valoarea afișată. Descompune Afișaj − interstițiu în efectul medierii semnalului util și perturbația rămasă.'
 ],['cgm','mediere','dinamic'],'Notează minutul, constanta de timp, lungimea ferestrei și contribuțiile în mg/dL. Explică rolul transferului înainte de sondă și rolul medierii după conversie.'],
 ['eeg-montaje','EEG · referință, fază și artefact de clipit','Construiește diferența măsurată în fiecare montaj și urmărește efectele referinței în timp și în spectru.',[
  'Pornește în REF separat și urmărește Fp1 la 10 și 50 Hz. Păstrează clipitul la zero. Compară media comună și perechea Fp1 − O1 pe aceeași scară.',
  'În REF defazat la 50 Hz, păstrează amplitudinile de 15 µV. Compară 0°, 90° și 180° pe REF. Adaugă în fișă comparația A/B între 0° și 90°.',
  'În Clipit separat de semnal, urmărește O1 la eșantionul 120. Compară contribuțiile de la + și − cu media comună și cu REF separat, apoi alege perechea Fp1 − O1. Verifică semnul contribuției în canal.'
 ],['eeg-montaj','spectru'],'Notează montajul, canalul, amplitudinile la 10 și 50 Hz și diferența de fază. Pentru clipit notează termenii de la ambele intrări și diferența lor în µV.'],
 ['eit-reconstructie','EIT · de la perechile de electrozi la hartă','Compară informația adusă de fiecare pereche și verifică ce compromis introduce regularizarea.',[
  'În Sensibilitatea perechii alese, păstrează excitația E1–E2 și incluziunea. Compară citirea 1 cu citirea 3. Urmărește suprapunerea incluziunii cu zonele sensibile și compară aproximarea liniară cu răspunsul rețelei.',
  'Păstrează incluziunea și regularizarea medie. Compară o singură excitație cu scanarea completă, uitându-te la numărul de citiri, eroarea hărții și contrastul estimat în centru. Salvează comparația A/B.',
  'Pe aceleași date perturbate, compară cele trei niveluri de regularizare. Identifică nivelul cu cea mai mică diferență RMS date–model și nivelul cu cea mai mică eroare RMS a hărții.'
 ],['eit','punte','incertitudine'],'Notează perechile de excitație și de citire, ΔU în miimi de u.a., numărul de citiri și cele două valori RMS cu unitățile lor. Explică diferența dintre potrivirea datelor și eroarea hărții.'],
 ['rezistente-mici','Rezistențe mici · patru fire și compensarea derivei','Separă contribuția firelor, offsetul și deriva termoelectrică folosind aceleași trei capturi de tensiune.',[
  'În Două fire la 10 mΩ, identifică punctele de citire și reține configurația A. Pentru B, treci la Patru fire (Kelvin). Compară valoarea obținută prin inversare în două puncte și salvează comparația.',
  'În Offset termoelectric constant, citește V₁, V₂ și V₃ din cronogramă. Calculează rezultatul din V₁ singur și apoi din diferența V₁ − V₂. Verifică de ce 80 µV apar în fiecare captură.',
  'În Derivă liniară cu intervale egale, compară inversarea simplă cu metoda delta. Deschide apoi Citiri inegal distanțate și explică de ce interpolarea în timp recuperează 10 mΩ.',
  'În Derivă curbată, compară intervalele egale de 0,50 s și de 0,25 s. Descarcă CSV-ul și folosește cele trei citiri pentru a verifica abaterea rămasă.'
 ],['rezistenta-kelvin','indirect','rtd'],'Raportează montajul, curentul, momentele capturilor, tensiunile și rezistențele estimate prin fiecare metodă.'],
 ['decizie-conformitate','De la bugetul de incertitudine la conformitate','Compară indicația, intervalul rezultatului și zona de acceptare pentru o tensiune cu toleranță specificată.',[
  'În Rezultat cu incertitudine extinsă, citește media, u_c și k. Deschide apoi Exemplu din bugetul de 10 V, care folosește valori rotunjite pentru exercițiu. Verifică poziția intervalului rezultatului față de limite.',
  'În Citire în toleranță, cu intervalul peste limită, explică diferența dintre cele trei verdicte. Reține configurația A. Pentru B, redu numai u_c de la 40 la 20 mV și salvează comparația.',
  'În Citire peste limită, cu suprapunere, compară regula de acceptare cu cea cu trei rezultate. Deschide apoi Interval complet în afara toleranței și explică de ce al treilea verdict se schimbă.',
  'În Cum dispare zona de acceptare, păstrează citirea de 10 V. La k = 2 și toleranță ±200 mV, compară u_c de 99, 100 și 101 mV. Descarcă CSV-ul la 100 și la 101 mV și compară limitele de acceptare.'
 ],['incertitudine','conformitate','erori'],'Raportează citirea, u_c, k, U, limitele de toleranță și verdictul împreună cu regula folosită.'],
 ['proiectare-achizitie','Proiectează un lanț de achiziție','Alege parametrii pentru cinci situații de măsurare. Simulatorul verifică toate criteriile configurației pe măsură ce o modifici.',[
  'În proba anti-aliasing, reține configurația A. Testează locul, ordinul și frecvența polului filtrului. Păstrează cel puțin 0,65 V din componenta utilă și coboară raportul perturbație/util la cel mult 6%. Salvează comparația.',
  'În proba ECG, reglează CMRR, FTJ, domeniul ADC și rezoluția. Caută o configurație care îndeplinește simultan limitele de transfer la 10 Hz, reziduu la 50 Hz, marjă ADC și pas de cuantizare.',
  'În proba cu patru canale, compară capturile cu sloturile ADC. Găsește cea mai mică treaptă de rată totală care satisface rata pe canal și decalajul, în limita capacității date. Salvează A/B și notează ce schimbă banca S/H.',
  'În proba de presiune, reține configurația nominală ca A și deschide tabelul condițiilor. Alege același câștig, aceeași referință și aceeași rezoluție pentru toate combinațiile de presiune, temperatură și excitație. Verifică separat ce rezolvă referința proporțională și ce rezolvă compensarea termică. Salvează comparația.',
  'În proba Doppler, păstrează o singură frecvență de emisie și o singură PRF pentru toate combinațiile de adâncime și viteză. Identifică limita cea mai restrictivă pentru fiecare criteriu și caută cea mai mare frecvență de emisie dintre configurațiile acceptate.'
 ],['anti-alias','ecg','achizitie','presiune-lant','doppler'],'Pentru fiecare probă notează configurația, valorile măsurate și limitele. La probele în mai multe condiții indică și cazul care limitează fiecare criteriu.']
];



const labChapters={
 pregatire:[1,3,4,5],
 osc:[2,4],
 'frecventmetru-lab':[2,4,5,13],
 'achizitie-digitala':[2,10,13],
 'achizitie-stabilizare':[2,7,10,13],
 convert:[7,8,11],
 rlc:[3,6],
 'rezistente-mici':[3,5,6,14],
 punti:[6,12],
 amplif:[9],
 'ecg-contacte':[1,8,9,12],
 'ecg-achizitie':[8,9,10,13],
 'ppg-achizitie':[11,13],
 'ppg-front-end':[9,10,11,13],
 ultrasunete:[2,11,13],
 integrare:[10,12,14],
 'ntc-achizitie':[8,10,12],
 'ntc-raspuns':[7,10,12,13],
 'ntc-calibrare':[10,12,14],
 'termocuplu-achizitie':[9,10,11,12],
 'capacitiv-deplasare':[7,11,13,14],
 'lvdt-deplasare':[2,7,11,13],
 'piezo-forta':[7,8,9,11],
 'presiune-achizitie':[6,9,10,12,14],
 spirometrie:[6,7,12,13],
 'cgm-achizitie':[7,11,13],
 'eeg-montaje':[1,2,9,13],
 'eit-reconstructie':[6,13],
 'decizie-conformitate':[5,14],
 'proiectare-achizitie':[2,8,9,10,12,13]
};

const labGroups=[
 ['aparate','Aparate și semnale',['pregatire','osc','frecventmetru-lab','convert','achizitie-digitala','achizitie-stabilizare']],
 ['circuite','Circuite de măsurare',['rlc','rezistente-mici','punti','amplif','capacitiv-deplasare','lvdt-deplasare','piezo-forta']],
 ['integrare','Aplicații integratoare',['integrare','ntc-achizitie','ntc-raspuns','ntc-calibrare','termocuplu-achizitie','ecg-contacte','ecg-achizitie','eeg-montaje','ppg-achizitie','ppg-front-end','cgm-achizitie','presiune-achizitie','spirometrie','ultrasunete','eit-reconstructie']],
 ['proiectare','Proiectare și verificare',['proiectare-achizitie','decizie-conformitate']]
];

const designLab='proiectare-achizitie';
const labDesignTasks=[
 {model:'anti-alias',preset:'proiectare-ftj',practiceLab:'achizitie-digitala',title:'Filtrează înainte de conversie',
  context:'Ton util de 12 Hz și 1 V. Perturbație de 88 Hz și 0,8 V. Rata rămâne 100 eșantioane/s.',
  adjustable:['view','filter','fp','order'],criteria:[
   ['useful','Amplitudine utilă la ieșire','V','≥',.65,4],
   ['interferencePercent','Raport perturbație/util','%','≤',6,3]
  ]},
 {model:'ecg',preset:'proiectare-ecg',practiceLab:'ecg-achizitie',title:'Condiționează semnalul ECG sintetic',
  context:'Câștig INA 160 V/V, mod comun de 100 mV la 50 Hz, 250 eșantioane/s. Verificarea marjei folosește toate eșantioanele din intervalul fix de 2 s.',
  adjustable:['cmrr','cut','span','bits'],criteria:[
   ['gainAt10','Transferul filtrelor la 10 Hz','%','≥',90,3],
   ['after50','Reziduu la 50 Hz după filtre','mV','≤',.4,4],
   ['adcMargin','Marjă la vârful eșantionat','mV','≥',10,3],
   ['adcStep','Pas ADC','mV','≤',.5,5]
  ]},
 {model:'achizitie',preset:'proiectare-captura',practiceLab:'achizitie-digitala',title:'Captează patru canale în același moment',
  context:'Patru canale, cu semnal de 24 Hz, folosesc un singur ADC. Compară momentele capturii și ordinea conversiilor.',
  adjustable:['mode','view','rate','cursor'],criteria:[
   ['perChannel','Rată pe canal','S/s','≥',50,2],
   ['skew','Decalaj de captură CH1–CH4','ms','≤',1,3],
   ['conversionRate','Rată totală','conv/s','≤',228,0]
  ]},
 {model:'presiune-lant',preset:'proiectare-presiune',practiceLab:'presiune-achizitie',title:'Măsoară presiunea în domeniul de lucru',
  context:'Verifică 0–100 kPa, 5–65 °C și 3–6 V de excitație. Toate condițiile folosesc aceleași reglaje. Limita abaterii include jumătate din pasul ADC.',
  nominal:'50 kPa · 25 °C · 5 V',evaluate:pressureDesign,
  cases:[0,100].flatMap(p=>[5,65].flatMap(temperature=>[3,6].map(excitation=>({
   label:p+' kPa · '+temperature+' °C · '+excitation+' V',overrides:{p,temperature,excitation}
  })))),
  adjustable:['view','reference','gain','bits','compensation'],criteria:[
   ['headroom','Marjă în domeniul ADC','%','≥',10,3],
   ['errorBound','Limită pentru abaterea indicației','kPa','≤',.25,4],
   ['stepKpa','Pas echivalent în indicație','kPa','≤',.5,4]
  ]},
 {model:'doppler',preset:'proiectare-doppler',practiceLab:'ultrasunete',title:'Alege o fereastră PRF comună',
  context:'Unghi 60°, adâncime 5–12 cm și viteză 0,77–1,54 m/s. Configurația trebuie să păstreze marje față de ambele limite ale PRF.',
  nominal:'8 cm · 1 m/s',evaluate:dopplerDesign,
  cases:[5,12].flatMap(depth=>[.77,1.54].map(velocity=>({
   label:depth+' cm · '+format(velocity)+' m/s',overrides:{depth,velocity}
  }))),
  adjustable:['view','frequency','prf'],criteria:[
   ['nyquistMargin','Marjă PRF peste limita Nyquist','kHz','≥',.5,3],
   ['echoMargin','Marjă PRF sub limita de întoarcere','kHz','≥',.3,3]
  ]}
];

const paths = [
 {id:'semnal',title:'Semnalul sub lupă',goal:'Măsoară perioada, citește spectrul și recunoaște aliasing-ul.',
  flow:['Formă de undă','Caroiaj și cursoare','Spectru','Eșantionare'],chapter:2,
  sims:[['Citește diferența de timp dintre două maxime consecutive.','osciloscop','perioada'],
   ['Urmărește cum un ton de 22 Hz apare în mai multe linii FFT.','spectru','scurgere-22'],
   ['Compară punctele eșantionate la un ton de 90 Hz cu sinusul aparent de 10 Hz.','alias','90-la-100']],
  lab:'osc',check:'alias-90'},
 {id:'circuit',title:'De la circuit la indicație',goal:'Identifică abaterea introdusă de aparat, fire și offset.',
  flow:['Circuit măsurat','Conectarea aparatului','Cădere de tensiune','Rezistență dedusă'],chapter:6,
  sims:[['Leagă sarcina de schimbarea tensiunii într-un divizor.','divizor','cu-sarcina-5v'],
   ['Compară rezistența indicată în montajele amonte și aval.','indirect','rezistenta-mica'],
   ['Mută punctele de citire la bornele rezistenței prin conexiunea Kelvin.','rezistenta-kelvin','doua-fire']],
  lab:'rezistente-mici',check:'kelvin-fire'},
 {id:'conversie',title:'De la tensiune la cod',goal:'Separă eroarea de stabilizare, pragurile ADC și formarea codului SAR.',
  flow:['Canale analogice','Condensator de captură','Praguri SAR','Cod binar'],chapter:10,
  sims:[['Privește tensiunea rămasă pe condensator după un slot scurt.','adc-stabilizare','scurt'],
   ['Regăsește intervalul tensiunilor care dau codul 123.','adc','cod-123'],
   ['Pornește de la captură și urmărește decizia pentru fiecare bit.','sar','captura-8-biti']],
  lab:'achizitie-stabilizare',check:'adc-stabilizare-b2'},
 {id:'ecg',title:'De la electrod la ECG digital',goal:'Localizează artefactul de 50 Hz, apoi urmărește filtrarea și conversia.',
  flow:['Electrozi','Etaj de achiziție ECG','Date pentru afișare'],chapter:9,
  sims:[['Schimbă CMRR-ul și identifică perturbația creată deja la intrare de contactele inegale.','ecg-contact','asimetric'],
   ['Schimbă frecvența filtrului și compară reziduul cu unda utilă.','ecg','ftj-comparatie'],
   ['Compară distanța între eșantioane și pasul de cuantizare.','ecg','adc']],
  lab:'ecg-achizitie',check:'ecg-adc',applications:['ecg']},
 {id:'optic',title:'De la lumină la semnalul PPG',goal:'Urmărește capturile cu LED aprins și stins și efectul luminii ambientale.',
  flow:['LED roșu și IR','Fotodiodă','Transimpedanță','Diferență de capturi'],chapter:11,
  sims:[['Identifică fazele cu LED roșu, LED infraroșu și LED stins.','ppg-dual','cronograma'],
   ['Urmărește când lumina de fond duce ieșirea TIA la limită.','ppg-tia','fond-puternic'],
   ['Mută momentul capturii și verifică semnul diferenței reconstruite.','ppg-captura','devreme']],
  lab:'ppg-front-end',check:'ppg-semn-captura',applications:['ppg']},
 {id:'temperatura',title:'De la temperatură la afișaj',goal:'Separă influența conexiunii, autoîncălzirea și întârzierea indicației.',
  flow:['Temperatura mediului','Sondă rezistivă','Condiționare și ADC','Afișaj'],chapter:12,
  sims:[['Compară influența rezistenței firelor la un Pt100.','rtd','patru-fire'],
   ['Schimbă excitația NTC și observă diferența dintre temperatura sondei și a mediului.','ntc-lant','auto-incalzire'],
   ['Compară momentul în care afișajul atinge pragul cu una și cu nouă citiri.','ntc-dinamic','noua-citiri']],
  lab:'ntc-raspuns',check:'ntc-intarziere',applications:['temperatura','ntc']},
 {id:'ultrasunete',title:'De la impuls la ecou',goal:'Dedu adâncimea din ecou și compară limitele de eșantionare în Doppler.',
  flow:['Impuls emis','Ecou','Timp de întoarcere','Adâncime și Doppler'],chapter:13,
  sims:[['Compară distanța între ecouri cu lățimea impulsului.','ecografie','scurt'],
   ['Citește deplasarea Doppler fizică și cea afișată după aliasing.','doppler','alias'],
   ['Urmărește cum adâncimea și frecvența de emisie schimbă limitele ferestrei PRF.','doppler','blocaj']],
  lab:'ultrasunete',check:'doppler-alias',applications:['ecografie','doppler']},
 {id:'metrologie',title:'De la indicație la verdict',goal:'Construiește un buget de incertitudine și aplică o regulă față de toleranță.',
  flow:['Citiri repetate','Corecție','Incertitudine extinsă','Decizie'],chapter:14,
  sims:[['Separă abaterea sistematică de dispersia citirilor.','erori','media-cumulata'],
   ['Identifică termenii bugetului și factorul folosit în rezultatul raportat.','incertitudine','raportare'],
   ['Compară verdictul celor trei reguli pentru același interval.','conformitate','citire-interna']],
  lab:'decizie-conformitate',check:'conformitate-suprapunere'}
];

const cn0355Source='https://www.analog.com/media/en/reference-design-documentation/reference-designs/CN0355.pdf#page=1';
const bio = [
 {id:'ecg',title:'Electrocardiografie · ECG',blocks:['Electrozi','Etaj de achiziție · amplificare, filtrare, ADC','Date ECG'],chapter:9,lab:'ecg-achizitie',nextExperiment:{sim:'ecg-derivatii',preset:'axa-60',label:'Explorează derivațiile I, II și III'},checks:['ecg-cmrr','ecg-adc'],
  description:'Electrozii furnizează o diferență mică de potențial. Etajul de achiziție o amplifică, o filtrează și o convertește în date. În model, poți observa cum deriva deplasează linia de bază și cum o parte din perturbația de 50 Hz trece prin amplificator.',
  steps:[
   ['Urmărește intrarea','Păstrează același mod comun la ambii electrozi și mărește rezistența unui contact. Verifică diferența care există deja la pinii INA.',[['ecg-contact','asimetric']]],
   ['Prezice','Dacă la aceeași amplificare CMRR crește de la 40 la 60 dB, cu ce factor scade reziduul de 50 Hz?'],
   ['Compară','În Mod comun, păstrează G = 160 și modul comun la 100 mV. Compară urmele INA la 40 și 60 dB. În scenariul FTJ, păstrează CMRR la 60 dB și modifică frecvența de tăiere de la 30 la 10 Hz.',[['ecg','mod-comun'],['ecg','ftj-comparatie']]],
   ['Explică','În scenariul ADC, compară 50 și 250 eșantioane/s la 6 biți, apoi 6 și 10 biți la aceeași frecvență de eșantionare. Identifică schimbarea pe axa timpului și schimbarea pasului de tensiune.',[['ecg','adc']]]
  ],
  expected:[
   ['Rejecția modului comun','La 40 și 60 dB, reziduul de 50 Hz la vârf este de 160 mV, respectiv 16 mV înaintea filtrării.'],
   ['Filtrarea la 60 dB','Scăderea frecvenței de tăiere de la 30 la 10 Hz reduce reziduul la ieșirea filtrului de la aproximativ 8,25 la 3,15 mV.'],
   ['Eșantionare și cuantizare','La 50 și 250 eșantioane/s, intervalul este de 20 ms, respectiv 4 ms. La 50 eșantioane/s reziduul de 50 Hz se repliază la 0 Hz. La 250 eșantioane/s rămâne la 50 Hz. În domeniul ±250 mV, trecerea de la 6 la 10 biți reduce pasul de la 7,8125 la aproximativ 0,4883 mV.']
  ],
  limit:'Forma de undă și parametrii servesc la studiul lanțului de măsurare. Rejecția modului comun, filtrarea și domeniul admis depind de circuitul și configurația dispozitivului.',
  source:['Exemplu de circuit de achiziție · Texas Instruments','https://www.ti.com/product/ADS1292R']},
 {id:'eeg',title:'Electroencefalografie · EEG',blocks:['Potențiale pe scalp','Referință aleasă','Diferențe de tensiune','Canale EEG'],chapter:13,lab:'eeg-montaje',checks:['eeg-media','eeg-bipolar','eeg-faza'],
  description:'Un canal EEG exprimă o diferență între potențiale. Aceleași patru semnale pot produce grafice diferite când schimbi referința sau perechea de electrozi.',
  steps:[
   ['Prezice','Dacă la fiecare electrod de pe scalp ajunge aceeași perturbație de 50 Hz, ce se întâmplă cu ea când scazi media lor?'],
   ['Compară','Compară amplitudinile de la 10 și 50 Hz. Păstrează clipitul la zero în cele trei montaje.',[['eeg-montaj','referinta'],['eeg-montaj','medie'],['eeg-montaj','bipolar']]],
   ['Explică','În vederea Artefactul de clipit, urmărește contribuția din O1 în același eșantion. Comută între media comună și REF separat și explică de ce semnul se schimbă.',[['eeg-montaj','clipit-izolat']]]
  ],
  expected:[
   ['La 10 Hz și la 50 Hz cu REF separat','Pentru Fp1 − REF, amplitudinile sunt 8 µV și 15 µV.'],
   ['După schimbarea referinței','Pentru Fp1 − medie, amplitudinile sunt 8,5 µV și 0 µV. Pentru Fp1 − O1 sunt 18 µV și 0 µV.'],
   ['La clipit','Componenta frontală intră în medie și poate apărea cu polaritate opusă în canalul O1 − medie.']
  ],
  limit:'Pozițiile sunt schematice. Modelul folosește un subset de patru electrozi și surse sintetice cu cuplaje cunoscute. Un montaj real depinde de poziții, semnal și condițiile de achiziție.',
  source:['ACNS · Montaje EEG standard (PDF)','https://www.acns.org/UserFiles/file/Guideline3-ProposalforStandardMontagestobeUsedinClinicalEEG_v1.pdf#page=1']},
 {id:'ppg',title:'Fotopletismografie și pulsoximetrie',blocks:['LED','Țesut','Fotodetector','Separare puls și fond'],chapter:11,lab:'ppg-achizitie',nextExperiment:{sim:'ppg-dual',preset:'cronograma',label:'Continuă cu două lungimi de undă'},checks:['ppg-fond','ppg-miscare','ppg-tia-coduri'],
  description:'PPG pornește de la variația de lumină recepționată. Pulsul optic util este suprapus peste un fond constant, iar mișcarea poate produce variații de amplitudine comparabilă.',
  steps:[
   ['Prezice','Dacă se scade numai lumina ambientală constantă, se schimbă nivelul de fond, amplitudinea pulsului sau ambele?'],
   ['Compară','Activează compensarea și observă fondul brut, fondul compensat și amplitudinea pulsului.',[['ppg','compensare']]],
   ['Explică','Compară urma măsurată cu referința fără mișcare. Apoi selectează vederea după scoaterea fondului și vezi dacă artefactul rămâne.',[['ppg','miscare']]],
   ['Verifică etajul de intrare','Urmărește cum lumina puternică poate face ca două capturi diferite să aibă același cod ADC. Compară cu o compensare de curent la intrarea TIA.',[['ppg-tia','fond-puternic'],['ppg-tia','compensare-tia']]],
   ['Mută momentul capturii','Citește tensiunea imediat după comutarea LED-ului, apoi aproape de finalul fazei. Verifică diferența dintre cele două coduri din pereche.',[['ppg-captura','devreme'],['ppg-captura','tarziu']]]
  ],
  expected:[
   ['Fond și puls','Scăderea unui fond ambiental de 0,40 µA reduce nivelul constant de la 1,40 la 1,00 µA. Pulsul rămâne la 0,19 µA vârf–vârf.'],
   ['Mișcare','Artefactul de 0,15 µA la vârf rămâne de 0,30 µA vârf–vârf și după scoaterea fondului.']
  ],
  limit:'În experimentul cu un canal, raportul AC/DC descrie pulsul optic al acelui canal. În continuare poți măsura raportul dintre canalele roșu și infraroșu și poți vedea efectul compensării asupra lui. Conversia în SpO₂ cere o calibrare a dispozitivului optic.',
  source:['Lanțul optic al unui pulsoximetru · Analog Devices','https://www.analog.com/en/resources/technical-articles/2022/07/16/10/51/tutorial-improve-sensor-performance-and-snr-in-pulse-oximeter-designs.html']},


 {id:'ecografie',title:'Ecografie în modul A · măsurarea adâncimii',blocks:['Excitație electrică','Impuls ultrasonic','Reflexii la interfețe','Recepție și anvelopă','Profil de amplitudine'],chapter:11,lab:'ultrasunete',nextExperiment:{sim:'doppler',preset:'alias',label:'Continuă cu măsurarea curgerii prin Doppler'},checks:['eco-drum','eco-latime'],
  description:'O sondă piezoelectrică emite un impuls și recepționează ecourile. Timpul măsurat include drumul până la interfață și drumul de întoarcere. În modul A, amplitudinea anvelopei este reprezentată în funcție de adâncimea dedusă din timpul de zbor.',
  steps:[
   ['Prezice','La 30 mm și 1 540 m/s, estimează timpul de întoarcere al primului ecou. Urmărește pe schemă ambele sensuri de propagare.'],
   ['Compară','Păstrează cele două interfețe la 0,77 mm distanță. Observă dacă anvelopa recepționată are două creste distincte în fiecare scenariu.',[['ecografie','scurt'],['ecografie','lung']]],
   ['Explică','Compară adâncimea reală și cea indicată pentru prima interfață. Explică sensul abaterii când aparatul convertește 40 µs folosind 1 540 m/s.',[['ecografie','viteza']]]
  ],
  expected:[
   ['Timp de zbor','La 30 mm și 1 540 m/s, primul ecou revine după aproximativ 38,96 µs.'],
   ['Rezoluție în adâncime','La 5 MHz, lățimile impulsurilor scurt și lung la jumătate din maxim sunt 0,40 µs și 1,60 µs. La separarea aleasă apar două maxime cu impulsul scurt și un maxim cu cel lung.'],
   ['Viteză diferită','Cu 1 500 m/s în mediu, aparatul indică 30,80 mm pentru prima interfață aflată la 30 mm.']
  ],
  limit:'Modelul conține două reflectoare ideale, cu răspunsuri de aceeași amplitudine, și un mediu omogen. Folosește impulsuri cu anvelopă gaussiană. Forma sumei depinde și de faza relativă a ecourilor.',
  source:['AIEA · Rezumat și referință bibliografică despre formarea imaginii prin impuls și ecou','https://inis.iaea.org/records/8fa1s-98565']},

 {id:'doppler',title:'Doppler pulsat · măsurarea curgerii',blocks:['Emisie în impulsuri','Reflexie pe un obiect în mișcare','Poartă de recepție','O citire pe impuls','Deplasare Doppler'],chapter:13,lab:'ultrasunete',checks:['doppler-alias','doppler-adancime'],
  description:'Ecourile de la reflectoare mobile au o deplasare de frecvență care depinde de proiecția vitezei pe fascicul. În Dopplerul pulsat, rata de repetare a impulsurilor fixează limita Nyquist, iar timpul dus–întors limitează adâncimea pentru acea rată.',
  steps:[
   ['Prezice','În scenariul Semn inversat, curgerea este spre sondă și deplasarea fizică este +5 kHz. La PRF = 8 kHz, între ce frecvențe poate apărea valoarea afișată?'],
   ['Compară','Pornește în spectrul Doppler și compară rata de 8 kHz cu cea de 12 kHz la 5 cm. La 8 kHz, treci în Eșantionare · canalul Q și verifică dacă punctele eșantionate se află atât pe semnalul fizic, cât și pe cel reconstruit.',[['doppler','alias'],['doppler','prf']]],
   ['Explică','În cronograma porții mai adânci, compară revenirea ecoului cu a doua emisie. În scenariul cu fascicul perpendicular, explică de ce deplasarea este zero.',[['doppler','adancime'],['doppler','perpendicular']]]
  ],
  expected:[
   ['Aliasing la 5 cm','La 8 kHz, deplasarea fizică de +5 kHz apare la −3 kHz. La 12 kHz este în intervalul Nyquist și rămâne +5 kHz.'],
   ['Ecou ambiguu la 12 cm','La 12 kHz, ecoul revine după aproximativ 0,156 ms. A doua emisie are loc la aproximativ 0,083 ms.'],
   ['Fascicul la 90°','Viteza proiectată pe fascicul este zero, deci deplasarea Doppler este zero.']
  ],
  limit:'Modelul folosește un singur reflector cu viteză constantă, o poartă punctuală, recepție ideală în cuadratură și 1 540 m/s pentru sunet. Semnul este pozitiv pentru apropiere. Cronograma arată prima revenire.',
  source:['University of Michigan · Doppler pulsat, Nyquist și adâncime','https://socr.umich.edu/BPAD1/BPAD1_notes/BPAD1_Chap03_UltrasoundPhotoacoustic.html']},
 {id:'cgm',title:'Monitorizarea continuă a glucozei · CGM',blocks:['Glucoză în sânge','Lichid interstițial','Sondă electrochimică','Procesare numerică','Valoare afișată'],chapter:11,lab:'cgm-achizitie',checks:['cgm-transfer','cgm-mediere','cgm-fereastra'],
  description:'Sonda subcutanată măsoară glucoza din lichidul interstițial printr-o reacție electrochimică. Când concentrația din sânge se schimbă rapid, transferul între compartimente și prelucrarea numerică pot produce diferențe între referință și afișaj.',
  steps:[
   ['Prezice','Cu o constantă de timp de 10 minute, cât din saltul de concentrație a fost preluat de lichidul interstițial după încă 10 minute?'],
   ['Compară','Citește diferența Interstițiu − sânge la minutele 20 și 50. Urmărește schimbarea de semn după revenirea concentrației de referință.',[['cgm','transfer'],['cgm','revenire']]],
   ['Explică','În Fereastra de mediere, compară nivelul afișat înainte de salt și în timpul creșterii. Urmărește ce citiri intră în medie și cum se schimbă media semnalului util.',[['cgm','mediere-inainte'],['cgm','fereastra-crestere']]]
  ],
  expected:[
   ['Minutul 20','Referința este 150 mg/dL, iar modelul interstițial dă 127,93 mg/dL. Creșterea în interstițiu reprezintă aproximativ 63,2% din saltul de 60 mg/dL.'],
   ['Minutul 50','Referința a revenit la 90 mg/dL, iar modelul interstițial este la 148,90 mg/dL. Diferența Interstițiu − sânge a trecut de la −22,07 la +58,90 mg/dL.'],
   ['Mediere','Media cauzală pe 9 citiri, la o citire pe minut, reduce perturbația alternantă și are o întârziere de grup de 4 minute în banda de trecere. În graficul diferențelor, urmărește Afișaj − interstițiu separat de Interstițiu − sânge.']
  ],
  limit:'Profilul de intrare și parametrii sunt sintetici. Modelul folosește un singur compartiment interstițial de ordinul I și o conversie electrochimică liniară idealizată. Constanta de timp descrie răspunsul exponențial al modelului, în timp ce întârzierea de grup descrie filtrul numeric.',
  source:['Basu și colab. · Studiu cu trasor privind transferul glucozei','https://pmc.ncbi.nlm.nih.gov/articles/PMC3837059/']},
 {id:'presiune',title:'Presiune și forță',blocks:['Membrană sau suport elastic','Element piezorezistiv','Punte','INA'],chapter:12,lab:'presiune-achizitie',nextExperiment:{sim:'presiune-lant',preset:'excitatie',label:'Continuă cu măsurarea în kPa'},checks:['punte-senzor','presiune-excitatie','presiune-temperatura','presiune-limitare','presiune-calibrare-reziduuri'],
  description:'Deformarea schimbă rezistența elementului sensibil. Puntea transformă variația în tensiune diferențială, iar amplificatorul o adaptează la domeniul de achiziție.',
  steps:[
   ['Prezice','Păstrează R₁, R₂ și R₃ la 350 Ω, cu excitație de 5 V. Ce semn are Vst − Vdr când Rx crește?'],
   ['Compară','Pornește cu brațe egale, la 350 Ω, și excitație de 5 V. Schimbă Rx la 351 Ω și citește diferența Vst − Vdr.',[['punte','brate-egale']]],
   ['Explică','Estimează nivelul după un câștig ideal de 100 V/V. Apoi folosește un set separat de perechi presiune–tensiune pentru a construi relația de conversie.',[['calibrare-presiune','curbura']]]
  ],
  expected:[
   ['Punte dezechilibrată','Vst − Vdr trece de la 0 la aproximativ −3,57 mV.'],
   ['Amplificare și presiune','Un câștig ideal de 100 V/V ar produce aproximativ −0,357 V în regim liniar. Pentru a raporta presiune ai nevoie de relația de calibrare.']
  ],
  limit:'Modelul calculează tensiunea punții pentru rezistențele alese. În experimentul în kPa, poți compara două referințe ADC și vedea efectul unei derive termice simplificate.',
  source:['Măsurarea cu senzori în punte · Analog Devices (PDF)',cn0355Source]},

 {id:'spirometrie',title:'Spirometrie · măsurarea debitului și volumului',blocks:['Curgerea aerului','Rezistență pneumatică','Senzor diferențial','Conversie în debit','Integrare în timp'],chapter:12,lab:'spirometrie',checks:['spiro-zero','spiro-panta','spiro-arii'],
  description:'La un pneumotahograf, două prize preiau presiunile înainte și după o rezistență pneumatică. În domeniul liniar al modelului, diferența de presiune este proporțională cu debitul volumic. Integrarea debitului dă variația de volum.',
  steps:[
   ['Prezice','Păstrează +10 Pa offset și o pantă de 100 Pa/(L/s). Cât va indica aparatul când debitul de referință este zero?'],
   ['Compară','Examinează aria debitului indicat între 10 și 12 s. Activează corecția de zero și compară cu panta curbei de volum.',[['spirometrie','arii-repaus'],['spirometrie','zero']]],
   ['Explică','Compară volumele la 4 s cu zero corectat, pentru pantele de 100 și 80 Pa/(L/s). Explică de ce o citire corectă în repaus poate coexista cu o variație de volum supraestimată în timpul ciclului.',[['spirometrie','panta-nominala'],['spirometrie','panta']]]
  ],
  expected:[
   ['Offset de +10 Pa','În repaus, debitul fals este de +0,10 L/s. La 12 s, abaterea de volum este de +1,20 L. Scăderea zeroului elimină deriva în model.'],
   ['Pantă de conversie','Cu zero corect, panta de 80 în loc de 100 Pa/(L/s) supraestimează amplitudinea debitelor și variațiilor de volum cu 25%. La 4 s, volumul estimat este de aproximativ 1,59 L în loc de 1,27 L.']
  ],
  limit:'Profilul de debit este sintetic și include pauze fără debit. Modelul presupune o rezistență pneumatică liniară și un offset constant. Variația de volum este raportată la începutul înregistrării.',
  source:['ATS și ERS · Măsurarea și verificarea zeroului în spirometrie','https://pmc.ncbi.nlm.nih.gov/articles/PMC6794117/']},
 {id:'temperatura',title:'Temperatură · Pt100',blocks:['Temperatură','Rezistență Pt100','Excitație în curent','Tensiune și temperatură estimată'],chapter:12,lab:'integrare',checks:['pt100-fire'],
  description:'În circuitul cu două fire, tensiunea măsurată conține căderea de pe senzor și de pe cele două conductoare. Conexiunea cu patru fire separă în model traseul de curent de citirea tensiunii.',
  steps:[
   ['Prezice','Dacă fiecare fir are 1 Ω, cu cât crește rezistența indicată cu două fire?'],
   ['Compară','Compară cele două conexiuni la 37 °C. Păstrează rezistența la 1 Ω pe fir și urmărește rezistența indicată și căderea de tensiune.',[['rtd','doua-fire'],['rtd','patru-fire']]],
   ['Explică','Împarte abaterea rezistenței la sensibilitatea de 0,385 Ω/°C și compară rezultatul cu eroarea afișată.']
  ],
  expected:[
   ['Două fire','La 37 °C, rezistența indicată este 116,245 Ω în loc de 114,245 Ω. Cei 2 Ω în plus corespund unei abateri de aproximativ 5,19 °C.'],
   ['Patru fire','Citirea de tensiune se face direct la bornele senzorului în model. Rezistența indicată este 114,245 Ω, iar temperatura estimată este 37 °C.']
  ],
  limit:'Studiem efectul conductoarelor într-un Pt100 idealizat. Autoîncălzirea și schimbul termic dintre senzor și mediul măsurat cer o caracterizare separată.'},
 {id:'ntc',title:'Temperatura într-o incintă · termistor NTC',blocks:['Temperatura mediului','Temperatura corpului NTC','Tensiune în divizor','Cod și indicație'],
  chapter:12,lab:'ntc-achizitie',nextExperiment:{sim:'ntc-dinamic',preset:'impuls',label:'Explorează răspunsul sondei la un impuls termic'},checks:['ntc-raport','ntc-incalzire','ntc-intarziere'],
  description:'Un termistor dintr-o incintă urmărește temperatura locală. Curentul de măsurare disipă putere în senzor. Când corpul se încălzește, rezistența scade, iar divizorul produce o tensiune mai mică.',
  steps:[
   ['Prezice','La 25 °C și cu Rₛ = R₂₅, ce fracție din excitație cade pe NTC cu autoîncălzirea neglijată?'],
   ['Compară','Treci de la 3,3 la 5 V. Păstrează referința proporțională și compară tensiunea, raportul și codul.',[['ntc-lant','raport']]],
   ['Explică','Activează autoîncălzirea și explică de ce codul se schimbă acum la o excitație mai mare.',[['ntc-lant','auto-incalzire']]],
   ['Verifică modelul','Compară indicațiile la 37 °C, folosind trei temperaturi de calibrare care exclud punctul de verificare.',[['ntc-calibrare','verificare-37']]]
  ],
  expected:[
   ['Raport constant','Cu autoîncălzirea neglijată, raportul este 0,5. La 12 biți, codul este 2048 pentru ambele excitații.'],
   ['Temperatura corpului','La 5 V și δ = 1 mW/°C, puterea de aproximativ 0,625 mW ridică temperatura corpului cu circa 0,625 °C.'],
   ['Variații rapide','Cu τ = 4 s și încălzirea mediului la 37 °C timp de 2 s, corpul sondei ajunge la un maxim de aproximativ 29,72 °C.']
  ],
  limit:'Experimentul de echilibru folosește un termistor nominal și disipare constantă. Experimentul în timp folosește o singură constantă termică și neglijează autoîncălzirea. Montajul și mediul influențează ambele efecte.',
  source:['Analog Devices · Divizor și referință comună','https://www.analog.com/en/resources/design-notes/a-simple-thermistor-interface-to-an-adc.html']},
 {id:'eit',title:'Tomografie de impedanță electrică',blocks:['Excitație prin electrozi','Măsurări diferențiale la periferie','Diferență față de referință','Reconstrucție'],chapter:6,lab:'eit-reconstructie',checks:['eit-date','eit-electrozi','eit-regularizare','eit-sensibilitate'],
  description:'Conductivitatea din interior schimbă tensiunile măsurate la periferie. În simulare, datele sunt diferențe față de o secțiune de referință omogenă, la aceeași excitație.',
  steps:[
   ['Prezice','Păstrează incluziunea fixă. Ce informație nouă te aștepți să obții când schimbi perechea care injectează curent?'],
   ['Compară','Schimbă Citire în excitația observată și urmărește cum se mută zonele cu sensibilitate ridicată. Verifică dacă diferența din grafic este U − U₀ pentru perechea aleasă. Compară apoi cu scanarea completă.',[['eit','sensibilitate'],['eit','scanare']]],
   ['Explică','Compară regularizarea slabă, medie și puternică pe aceleași date perturbate. Notează diferența RMS date–model, eroarea RMS a hărții, în puncte procentuale, și estimarea în centrul incluziunii.',[['eit','perturbatii'],['eit','perturbatii-medie'],['eit','perturbatii-puternica']]]
  ],
  expected:[
   ['O excitație sau scanare completă','O excitație oferă 5 citiri de tensiune din perechi care exclud electrozii de curent. Cu 8 excitații, scanarea completă oferă 40 de citiri, inclusiv perechi reciproce.'],
   ['Două feluri de a compara rezultatul','Cu aceleași date perturbate, regularizarea slabă are cea mai mică diferență RMS date–model dintre cele trei setări. Eroarea RMS a hărții este însă de ≈4,82 puncte procentuale la regularizarea slabă, ≈4,27 la cea medie și ≈5,14 la cea puternică. Contrastul setat în incluziune este +24%. În centru, harta slab regularizată estimează +30,90%, iar cea puternic regularizată +14,36%.']
  ],
  limit:'Modelul este o secțiune de rețea 2D idealizată. Reconstrucția folosește o aproximare liniară în jurul referinței omogene, iar culorile reprezintă abateri relative de conductivitate.',
  source:['Principii și exemple de tomografie de impedanță','https://doi.org/10.3390/s24144539']}
];


const bioIndex=[
 ['biopotentiale','Potențiale electrice',[
  ['ecg','Electrocardiografie (ECG)',['Potențiale la electrozi','Amplificare diferențială','Formă de undă ECG']],
  ['eeg','Electroencefalografie (EEG)',['Potențiale pe scalp','Scăderea referinței','Trasee EEG']]
 ]],
 ['optica-chimie','Măsurări optice și electrochimice',[
  ['ppg','Fotopletismografie și pulsoximetrie',['Lumină în țesut','Curent de fotodetector','Componente pulsatile roșu și IR']],
  ['cgm','Monitorizarea glucozei (CGM)',['Glucoză interstițială','Curent electrochimic','Concentrație estimată']]
 ]],
 ['traductoare','Presiune, debit și temperatură',[
  ['presiune','Presiune și forță',['Presiune sau forță','Deformare și punte','Tensiune diferențială']],
  ['spirometrie','Spirometrie',['Debit de aer','Diferență de presiune','Debit și variație de volum']],
  ['temperatura','Temperatură cu Pt100',['Temperatură','Rezistență Pt100','Temperatură indicată']],
  ['ntc','Temperatură cu NTC',['Temperatură','Rezistență NTC','Divizor și ADC']]
 ]],
 ['explorare','Imagistică și ultrasunete',[
  ['ecografie','Ecografie în modul A',['Impuls ultrasonic','Timp de întoarcere','Adâncime indicată']],
  ['doppler','Doppler pulsat',['Curgere','Ecouri eșantionate','Deplasare Doppler']],
  ['eit','Tomografie de impedanță electrică (EIT)',['Conductivitate în secțiune','Tensiuni la periferie','Hartă de contrast']]
 ]]
];

const ecgPreviewSettings={window:'2 s',rate:72,drift:.12,cm:100,cmrr:50,gain:160,cut:30,fs:50,bits:6,span:250};

const modelPresets={
 'adc-stabilizare':{
  'scurt':['Captură scurtă la 5 µs',{}],
  'sursa-joasa':['Sursă B de 1 kΩ',{sourceB:1}],
  'treizeci':['Fereastră de 30 µs',{acquisition:30,view:settlingViews[1]}],
  'patruzeci-cinci':['Fereastră de 45 µs',{acquisition:45,view:settlingViews[1]}],
  'un-slot-b':['O conversie B la 25 µs',{acquisition:25}],
  'doua-sloturi-b':['Două conversii B la 25 µs',{acquisition:25,sequence:settlingModes[1]}]
 },
 'rezistenta-kelvin':{
  'doua-fire':['Două fire la 10 mΩ',{wiring:lowResistanceWiring[0]}],
  'offset-constant':['Offset termoelectric constant',{}],
  'deriva-liniara':['Derivă liniară cu intervale egale',{drift:100}],
  'intervale-inegale':['Citiri inegal distanțate',{drift:100,gap2:1,view:lowResistanceViews[1]}],
  'deriva-curbata':['Derivă curbată',{drift:100,curvature:80}],
  'intervale-scurte':['Derivă curbată cu intervale de 0,25 s',{drift:100,curvature:80,gap1:.25,gap2:.25}]
 },
 conformitate:{
  'din-buget':['Exemplu din bugetul de 10 V',{reading:10.01,standard:51}],
  'citire-interna':['Citire în toleranță, cu intervalul peste limită',{}],
  'suprapunere':['Citire peste limită, cu suprapunere',{reading:10.23}],
  'exterior':['Interval complet în afara toleranței',{reading:10.31}],
  'acceptare-vida':['Cum dispare zona de acceptare',{view:conformityViews[1],reading:10,standard:101}],
  'atingere':['Interval tangent la toleranță din exterior',{reading:10.28}]
 },
 frecventmetru:{
  'poarta-scurta':['Poartă fixă de 100 ms',{}],
  'poarta-lunga':['Poartă de 500 ms',{gate:.5,view:frequencyCounterViews[1]}],
  'o-perioada':['Măsurarea unei perioade la 23 Hz',{method:frequencyCounterMethods[1],view:frequencyCounterViews[1]}],
  'cronograma-reciproca':['Cronogramă reciprocă la 5 kHz',{method:frequencyCounterMethods[1],input:5000}],
  'abatere-ceas':['Ceas cu abatere de +1.000 ppm',{method:frequencyCounterMethods[1],input:1000,periods:10,clockOffset:1000,view:frequencyCounterViews[1]}],
  'niciun-front':['Niciun front în poarta de 100 ms',{input:1}]
 },
 divizor:{
  'cu-sarcina-5v':['Divizor la 5 V · sarcină de 1 kΩ',{mode:dividerModes[0],view:dividerViews[0],r1:1,r2:1,load:1,vin:5,rSource:0}],
  'in-gol-5v':['Divizor la 5 V · ieșire în gol',{mode:dividerModes[1],view:dividerViews[0],r1:1,r2:1,load:1,vin:5,rSource:0}],
  'thevenin':['Echivalent Thévenin · sursă cu R_g',{mode:dividerModes[0],view:dividerViews[1],r1:1,r2:1,load:1,vin:5,rSource:.5}]},
 rms:{
  'sinus-2v':['Sinus · ±2 V',{kind:'Sinusoidal',a:2}],
  'dreptunghi-2v':['Dreptunghi simetric · ±2 V',{kind:'Dreptunghiular',a:2}],
  'impulsuri-25':['Impulsuri bipolare · ±2 V, 25% activ',{kind:rmsPulse,a:2,duty:25}]},
 alias:{
  '90-la-100':['Ton de 90 Hz, eșantionat la 100 Hz',{f:90,fs:100}],
  '90-la-200':['Ton de 90 Hz, eșantionat la 200 Hz',{f:90,fs:200}],
  'nyquist-zero':['La Nyquist · fază 0°',{f:50,fs:100,phase:0}],
  'nyquist-varf':['La Nyquist · fază 90°',{f:50,fs:100,phase:90}]
 },
 impedanta:{
  'sub-rezonanta':['Sub rezonanță · 100 Hz',{r:50,l:20,c:10,f:100}],
  'rezonanta-rlc':['Aproape de rezonanță · 355 Hz',{r:50,l:20,c:10,f:355}],
  'peste-rezonanta':['Peste rezonanță · 1000 Hz',{r:50,l:20,c:10,f:1000}],
  'rezonanta-exacta':['Urme la rezonanță · Uₛ și Uᵣ',{r:50,l:20,c:10,probe:rlcProbeModes[1],view:rlcViews[2]}],
  'banda-r10':['Bandă la −3 dB · R = 10 Ω',{r:10,l:20,c:10,probe:rlcProbeModes[1],view:rlcViews[1]}],
  'banda-r50':['Bandă la −3 dB · R = 50 Ω',{r:50,l:20,c:10,probe:rlcProbeModes[1],view:rlcViews[1]}]
 },

 doppler:{
  'proiectare-doppler':['Probă de proiectare · fereastră PRF comună',{view:dopplerViews[3],angle:60,velocity:1,direction:dopplerDirections[0],frequency:5,depth:8,prf:7.5}],
  'alias':['Semn inversat',{view:'Spectru Doppler',angle:60,velocity:1.54,direction:'Spre sondă',frequency:5,depth:5,prf:8}],
  'prf':['PRF mai mare',{view:'Spectru Doppler',angle:60,velocity:1.54,direction:'Spre sondă',frequency:5,depth:5,prf:12}],
  'adancime':['Poartă mai adâncă',{view:'Cronograma impulsurilor',angle:60,velocity:1.54,direction:'Spre sondă',frequency:5,depth:12,prf:12}],

  'harta':['Harta PRF · 5 cm',{view:'Fereastra de lucru PRF',angle:60,velocity:1.54,direction:'Spre sondă',frequency:5,depth:5,prf:12}],
  'blocaj':['Interval imposibil · 12 cm',{view:'Fereastra de lucru PRF',angle:60,velocity:1.54,direction:'Spre sondă',frequency:5,depth:12,prf:6}],
  'fezabil':['Configurație fezabilă',{view:'Fereastra de lucru PRF',angle:60,velocity:1.54,direction:'Spre sondă',frequency:2.5,depth:12,prf:6}],
  'intre-trepte':['Între treptele PRF',{view:'Fereastra de lucru PRF',angle:60,velocity:1.05,direction:'Spre sondă',frequency:4.5,depth:12.5,prf:6}],
  'perpendicular':['Fascicul perpendicular',{view:'Spectru Doppler',angle:90,velocity:1.54,direction:'Spre sondă',frequency:5,depth:5,prf:8}]
 },


 ecografie:{
  'scurt':['Impuls scurt',{cycles:2,frequency:5,spacing:.77,speed:1540,depth:30,view:'Anvelopă · detaliu în timp'}],
  'lung':['Impuls lung',{cycles:8,frequency:5,spacing:.77,speed:1540,depth:30,view:'Anvelopă · detaliu în timp'}],
  'viteza':['Viteză diferită',{cycles:2,frequency:5,spacing:.77,speed:1500,depth:30,view:'Profil A · adâncime indicată'}]
 },


 cgm:{
  'transfer':['Transfer între compartimente',{time:20,response:10,window:1,noise:0,view:'Concentrație'}],
  'mediere':['Mediere',{time:20,response:10,window:9,noise:6,view:'Curentul senzorului'}],
  'revenire':['Revenire la valoarea inițială',{time:50,response:10,window:1,noise:0,view:'Diferență față de sânge'}],
  'mediere-inainte':['Mediere înainte de salt',{time:8,response:10,window:1,noise:6,view:cgmViews[3]}],
  'fereastra-crestere':['Mediere în timpul creșterii',{time:20,response:10,window:9,noise:6,view:cgmViews[3]}]
 },


 spirometrie:{
  'offset':['Offset de +10 Pa',{offset:10,time:12,view:'Volum integrat',zero:'Fără corecție',sensitivity:100}],
  'zero':['Zero corectat',{offset:10,time:12,view:'Volum integrat',zero:'Zero măsurat fără debit',sensitivity:100}],
  'panta-nominala':['Pantă nominală · citire la 4 s',{offset:10,time:4,view:'Volum integrat',zero:'Zero măsurat fără debit',sensitivity:100}],
  'panta':['Pantă greșită · citire la 4 s',{offset:10,time:4,view:'Volum integrat',zero:'Zero măsurat fără debit',sensitivity:80}],
  'arii-repaus':['Aria falsă în repaus',{offset:10,time:12,view:spirometryViews[3],zero:spirometryModes[0],sensitivity:100,window:spirometryWindows[1]}],
  'arii-ciclu':['Ariile unui ciclu',{offset:10,time:6,view:spirometryViews[3],zero:spirometryModes[1],sensitivity:100,window:spirometryWindows[2]}]
 },

 'eeg-montaj':{
  'referinta':['REF separat',{montage:'Referință separată',view:'Spectru'}],
  'medie':['Media comună',{montage:'Media comună',view:'Spectru'}],
  'bipolar':['Bipolar',{montage:'Bipolar frontal–occipital',view:'Spectru'}],
  'clipit':['Clipit · urmărește O1',{montage:'Media comună',channel:'O1',view:'Semnal și referință',blink:80}],
  'referinta-defazata':['REF defazat la 50 Hz',{montage:eegMontages[0],view:eegViews[2],noise:15,refNoise:15,refPhase:0}],
  'clipit-izolat':['Clipit separat de semnal',{montage:eegMontages[1],channel:'O1',view:eegViews[3],blink:80,probe:120}]
 },
 'ecg-contact':{
  'echilibrat':['Contacte egale la 20 kΩ',{view:ecgContactViews[1]}],
  'asimetric':['Contacte asimetrice',{contactMinus:220,view:ecgContactViews[1]}],
  'ecg-cu-artefact':['ECG cu contacte asimetrice',{contactMinus:220}],
  'intrare-200':['Intrări de 200 MΩ',{contactMinus:220,inputR:200}],
  'inversat':['Contacte inversate',{contactPlus:220,view:ecgContactViews[1]}],
  'pini':['Tensiunile după cele două contacte',{contactMinus:220,view:ecgContactViews[2]}]
 },
 'ecg-derivatii':{
  'axa-60':['Axă la +60° · II maximă',{axis:60}],
  'axa-90':['Axă la +90° · I la zero',{axis:90,projection:'I'}],
  'axa-minus120':['Axă la −120° · II inversată',{axis:-120}],
  'mod-comun':['Potențial comun · +0,5 mV',{view:'Potențiale la electrozi',common:.5}],
  'suma':['Suprapunere II și I + III',{view:'Legea lui Einthoven'}]
 },
 adc:{
  'cod-123':['Codul 123 · ADC pe 8 biți',{bits:8,ref:3,v:1.45,a:0,view:'Intervalul codului la t = 0'}],
  'sinus-limitat':['Sinus limitat · ADC cu Vref de 1,60 V',{bits:8,ref:1.6,v:1.45,a:.6,fs:16,view:'Semnal eșantionat'}],
  'la-prag':['Exact la prag · 0,60 V',{bits:3,ref:1.6,v:.6,a:0,view:'Intervalul codului la t = 0'}]
 },
 sar:{
  'cod-123':['Formarea codului 123 · SAR',{bits:8,ref:3,v:1.45,step:8}],
  'la-prag':['Decizie la prag · 0,60 V',{bits:3,ref:1.6,v:.6,step:3}],
  'captura-8-biti':['De la captură · 8 biți',{view:sarViews[1],bits:8,ref:3,v:1.45,step:0}],
  'captura-10-biti':['De la captură · 10 biți',{view:sarViews[1],bits:10,ref:3,v:1.45,step:0}],
  'la-referinta':['Intrare la Vref · 3 V',{view:sarViews[1],bits:8,ref:3,v:3,step:8}]
 },
 dac:{
  'cod-123':['Reconstrucție din codul 123 · DAC',{bits:8,ref:3,code:123}],
  'lsb-4':['Doar LSB · 4 biți',{bits:4,ref:4,code:1}],
  'msb-4':['Doar MSB · 4 biți',{bits:4,ref:4,code:8}]},
 achizitie:{
  'patru-canale':['Patru canale · 240 conversii/s',{channels:4,rate:240}],
  'scanare-secventiala':['Captură pe rând · 4 canale',{mode:muxModes[0],view:muxViews[1],channels:4,rate:240,cursor:13}],
  'scanare-simultana':['Captură simultană cu S/H · 4 canale',{mode:muxModes[1],view:muxViews[1],channels:4,rate:240,cursor:13}],
  'proiectare-captura':['Probă de proiectare · captură pe patru canale',{mode:muxModes[0],view:muxViews[1],channels:4,rate:192,f:24,cursor:13}]},
 mediere:{
  'fara-mediere':['Semnal fără mediere · N = 1',{n:1}],
  '40-ms':['Medie mobilă · întârziere de 40 ms',{n:9}],
  'treapta-9':['Treaptă · 9 eșantioane',{view:averageViews[1],n:9,stepK:4}],
  'raspuns-in-frecventa':['Răspuns în frecvență · N = 9',{view:averageViews[2],n:9}]},
 aparate:{
  'sunt-10-ma':['Șunt pentru domeniul de 10 mA',{mode:analogMeterModes[0],rm:100,im:1,i:10,level:100}],

  'voltmetru-10-v':['Rezistență adițională pentru domeniul de 10 V',{mode:analogMeterModes[1],rm:100,im:1,v:10,level:100}],
  'intrare-5-ma':['Intrare fixă de 5 mA · domeniul de 10 mA',{mode:analogMeterModes[0],inputMode:analogMeterInputs[1],i:10,appliedI:5}],
  'intrare-8-v':['Intrare fixă de 8 V · domeniul de 5 V',{mode:analogMeterModes[1],inputMode:analogMeterInputs[1],v:5,appliedU:8}]
 },
 filtre:{
  'ftj-159':['FTJ la tăiere · 159 Hz',{kind:'FTJ',fc:159,fin:159,view:'Câștig'}],
  'ftj-timp-159':['FTJ în timp · 159 Hz',{kind:'FTJ',fc:159,fin:159,view:filterTimeView,window:20}],
  'fts-timp-159':['FTS în timp · 159 Hz',{kind:'FTS',fc:159,fin:159,view:filterTimeView,window:20}],
  'ftb-centru':['FTB la centru · 200 Hz',{kind:'FTB',fc:200,fin:200,q:2,view:filterTimeView,window:20}],
  'fob-centru':['FOB la centru · 200 Hz',{kind:'FOB',fc:200,fin:200,q:2,view:filterTimeView,window:20}]},
 static:{
  'curba-fara-histerezis':['Curbură și tangentă',{view:staticViews[0],direction:staticDirections[0],gain:1,offset:0,q:.2,h:0,x:.5}],
  'histerezis-04':['Buclă de 0,40 V la centru',{view:staticViews[0],direction:staticDirections[0],gain:1,offset:0,q:0,h:.4,x:0}],
  'abatere-capete':['Abatere față de dreapta prin capete',{view:staticViews[1],direction:staticDirections[0],gain:1,offset:0,q:.2,h:0,x:0}]},
 incertitudine:{
  'raportare':['Rezultat cu incertitudine extinsă',{n:16,repeat:.10,limit:.07,stepMv:0,k:2}],
  'mai-multe-citiri':['Efectul repetării',{view:budgetViews[1],n:16,repeat:.10,limit:.07,stepMv:0,k:2}],

  'rezolutie-dominanta':['Rezoluție dominantă · pas de 100 mV',{view:budgetViews[1],n:16,repeat:.02,limit:.01,stepMv:100,k:2}],
  'corectie-etalon':['Corecție cu o serie etalon',{n:16,repeat:.10,bias:.25,limit:.04,calN:16,calRepeat:.04,refUncertaintyMv:20,k:2}],
  'etalon-corectat':['Seria după corecție · buget complet',{n:16,repeat:.10,bias:.25,limit:.04,calibration:budgetCalibrationModes[1],calN:16,calRepeat:.04,refUncertaintyMv:20,k:2}],
  'citiri-exemplu':['Citiri introduse · exemplu',{inputMode:budgetSources[1],samples:'10,24\n10,25\n10,27\n10,26\n10,28',enteredLimit:'0,04',enteredStepMv:'10',
   calSamples:'10,24\n10,25\n10,26\n10,25',certValue:'10',certUncertaintyMv:'20',k:2}]
 },
 'histerezis-masurat':{
  'ramuri-simetrice':['Ramuri simetrice',{}],
  'curba-medie':['Curbură pe ambele ramuri',{...loopExamples.curved,view:loopViews[2]}],
  'pozitii-diferite':['Poziții diferite pe cele două ramuri',{...loopExamples.unmatched,loopCursor:'2,5'}],
  'domenii-separate':['Domenii separate',{...loopExamples.disjoint}]
 },
 'bode-masurat':{
  'ftj':['FTJ · baleiere în amplitudine și fază',{}],
  'fts-faza':['FTS · fază din decalaj',{sweep:measuredBodeExamples.high,bodeKind:measuredBodeKinds[1],phaseMode:measuredPhaseModes[1],view:measuredBodeViews[1]}],
  'castig-dublu':['FTJ · câștig de bandă 2',{sweep:measuredBodeExamples.gain,passGain:'2'}],
  'baleiere-scurta':['Baleiere fără atingerea pragului',{sweep:measuredBodeExamples.short}],
  'contacte-multiple':['Mai multe contacte cu pragul',{sweep:measuredBodeExamples.multiple,bodeTau:''}]
 },
 'anti-alias':{
  'suprapunere':['Suprapunere la 12 Hz',{filter:'Fără filtru'}],
  'analogic':['FTJ înainte de ADC',{filter:'FTJ înainte de ADC'}],
  'digital':['FTJ după ADC',{filter:'FTJ după ADC'}],
  'esantionare':['Eșantionare la 200 Hz',{filter:'Fără filtru',fs:200}],
  'harta-88-12':['Hartă de repliere · 88 Hz → 12 Hz',{view:aliasViews[4],f:88,fs:100}],
  'anulare':['Suprapunere cu faze opuse',{filter:aliasStages[0],amp:1,phase:180}],
  'proiectare-ftj':['Probă de proiectare · filtrare anti-aliasing',{view:aliasViews[0],filter:aliasStages[0],f:88,fs:100,amp:.8,phase:0}]
 },
 osciloscop:{
  'sinus-125':['Sinus la 125 Hz · cursoare la maximele CH1',{view:'Bază de timp',kind:'Sinusoidal',a:1.5,offset:1,f:125,window:20,cursor:'Timp',t1:10,t2:50}],
  'perioada':['Perioadă · cursoare de timp',{cursor:'Timp',t1:10,t2:50}],
  'amplitudine':['Vârf-la-vârf · cursoare de tensiune',{cursor:'Tensiune',v1:-1,v2:1}],
  'defazaj-timp':['Defazaj în timp',{cursor:'Timp',t1:0,t2:10,phase:90}],
  'defazaj-xy':['Defazaj în X–Y',{view:'X–Y',phase:90,a2:1}]
 },

 erori:{
  'abatere-005':['Abatere de +0,05 V',{bias:.05,spread:0}],
  'media-cumulata':['Media cumulată · deplasare de +0,25 V',{view:errorViews[1],bias:.25,spread:.10,n:16}],
  'seria-b':['Aceleași condiții · seria B',{view:errorViews[1],bias:.25,spread:.10,n:16,sequence:'Seria B'}]
 },

 senzori:{
  'armaturi':['Armături apropiate cu 0,2 mm',{kind:'Capacitiv',gap:1,x:.2}],
  'capacitiv-diferential':['Capacitiv diferențial · comparație de ieșiri',{kind:'Capacitiv',mount:displacementMounts[1],view:displacementViews[1],gap:1,x:.2}],
  'inductiv-diferential':['Întrefier variabil · două elemente opuse',{kind:'Inductiv',mount:displacementMounts[1],gap:1,x:-.2}]
 },
 rtd:{
  'doua-fire':['Pt100 la 37 °C · două fire',{t:37,wire:1,mode:'Două fire'}],

  'patru-fire':['Pt100 la 37 °C · patru fire',{t:37,wire:1,mode:'Patru fire'}],
  'trei-fire':['Pt100 la 37 °C · trei fire cu R₁ = R₂',{t:37,wire:1,mode:rtdConnections[1],view:rtdViews[1]}],
  'trei-fire-neegale':['Pt100 · retur de 1,4 Ω și excitație de 1 Ω',{t:37,wire:1,wireMode:rtdWireModes[1],wireReturn:1.4,mode:rtdConnections[1],view:rtdViews[1]}]
 },
 spectru:{
  'armonici':['FFT · sinus la 20 Hz',{kind:'Sinusoidal',bin:5,view:'Spectru'}],
  'dreptunghi':['FFT · dreptunghi la 20 Hz',{kind:'Dreptunghiular',bin:5,view:'Spectru'}],
  'triunghi':['FFT · triunghi la 20 Hz',{kind:'Triunghiular',bin:5,view:'Spectru'}],
  'scurgere-22':['FFT · sinus la 22 Hz, fereastră dreptunghiulară',{kind:'Sinusoidal',bin:5,detune:.5,view:fftViews[1]}],
  'hann-22':['FFT · același sinus la 22 Hz, fereastră Hann',{kind:'Sinusoidal',bin:5,detune:.5,window:fftWindows[1],view:fftViews[1]}]
 },
 dinamic:{
  'treapta':['RC · citire la τ = 0,10 s',{view:dynamicViews[0],focus:dynamicCircuits[1],t:.1,span:2,cursor:5}],
  'amortizare':['Subamortizat · ζ = 0,25',{view:dynamicViews[0],focus:dynamicCircuits[2],g:1,t:.1,z:.25}],
  'critic':['Critic · ζ = 1',{view:dynamicViews[0],focus:dynamicCircuits[2],g:1,t:.1,z:1}],
  'supraamortizat':['Supraamortizat · ζ = 2',{view:dynamicViews[0],focus:dynamicCircuits[2],g:1,t:.1,z:2}]
 },
 'identificare-tau':{
  'referinta':['Treaptă de referință',{}],
  'captura-rara':['Captură cu eșantioane rare',{pairs:stepFitExamples.sparse}],
  'descrescatoare':['Treaptă descrescătoare',{pairs:stepFitExamples.falling,stepInitial:'2,4',stepFinal:'0,4'}],
  'intarziere':['Răspuns cu întârziere',{pairs:stepFitExamples.delayed,view:stepFitViews[2]}]
 },
 lcr:{
  'citire-directa':['Citire directă LCR',{connection:lcrConnections[0],mode:'Rezistență',r:470,f:400}],
  'condensator':['Condensator la 400 Hz',{mode:'Capacitate',c:1,f:400,v:1,ra:10,rv:10}],
  'bobina':['Bobină la 400 Hz',{mode:'Inductanță',l:50,f:400,v:1,ra:10,rv:10}],
  'bobina-cu-pierderi':['Bobină la 400 Hz · 100 Ω în serie',{mode:'Inductanță',l:50,loss:100,f:400,ra:50,rv:1,view:lcrViews[1]}],
  'condensator-cu-scurgeri':['Condensator la 400 Hz · 1 kΩ în paralel',{mode:'Capacitate',c:.5,leak:1,f:400,ra:50,rv:1,view:lcrViews[1]}]
 },
 indirect:{
  'rezistenta-mica':['Rezistență mică · 100 Ω',{mode:'Aval',rx:100,ra:10,rv:10}],
  'rezistenta-mare':['Rezistență mare · 8 kΩ',{mode:'Aval',rx:8000,ra:10,rv:10}],
  'aproape-de-prag':['Aproape de prag · 320 Ω',{mode:'Aval',rx:320,ra:10,rv:10}]
 },
 punte:{
  'echilibru-330':['Echilibru · 330 Ω',{r1:1000,r2:330,r3:1000,rx:330}],
  'brate-egale':['Brațe egale · 350 Ω',{r1:350,r2:350,r3:350,rx:350}],
  'reglaj-nul':['Reglaj la nul · Rₓ = 420 Ω',{r1:350,r2:350,r3:350,rx:420}],
  'reglaj-fin':['Detaliu la nul · R₂ = 419 Ω',{view:wheatstoneViews[1],r1:350,r2:419,r3:350,rx:420}],
  'detector-finit':['Detector de 350 Ω · Rₓ = 420 Ω',{detector:wheatstoneDetectors[1],r1:350,r2:350,r3:350,rx:420,rd:350}]
 },
 'punte-ca':{
  'maxwell':['Maxwell–Wien · reglează etalonul',{mode:'Maxwell–Wien',rs:700,cs:.32}],
  'de-sauty':['De Sauty · reglează etalonul',{mode:'De Sauty',rs:700,cs:.30}],
  'maxwell-nul':['Maxwell–Wien · nul la 50 mH',{mode:'Maxwell–Wien',view:acBridgeViews[2],rs:500,cs:.20}],
  'de-sauty-nul':['De Sauty · nul la 0,40 µF',{mode:'De Sauty',view:acBridgeViews[1],rs:500,cs:.40}]
 },
 hay:{
  'etalon-serie':['Hay · etalon RC serie',{r2:500,r3:500,rs:100,cs:.1,f:1000}],
  'bobina-reglabila':['Hay · bobină de 25 mH și 10 Ω',{view:acBridgeViews[1],coil:hayCoils[1],lx:25,rx:10,rs:100,cs:.1,f:1000}]
 },
 ao:{
  'inversor':['Inversor · G = −4,7',{mode:'Inversor',rin:1,rf:4.7,amp:.5,lim:3}],
  'inversor-limitat':['Același inversor · intrare de 2 Vpp',{mode:'Inversor',rin:1,rf:4.7,amp:1,lim:3}],
  'inversor-5':['Inversor · raport Rf/Rin de 5',{mode:'Inversor',rin:10,rf:50,amp:.2,lim:3}],
  'saturatie':['Inversor · 4 V ceruți, 3 V disponibili',{mode:'Inversor',rin:10,rf:100,amp:.4,lim:3}],
  'neinversor':['Neinversor · G = +5,7',{mode:'Neinversor',rin:1,rf:4.7,amp:.5,lim:3}],
  'repetor':['Repetor · G = +1',{mode:'Repetor',amp:.5,lim:3}],
  'prag-transfer':['Transfer · prag la 0,30 V',{mode:'Inversor',view:aoViews[1],rin:10,rf:100,amp:.4,lim:3}]
 },
 'ao-dif':{
  'rapoarte-egale':['Diferențial · rapoarte egale',{ratio:3,mismatch:0,diff:.15,cm:1}],
  'rapoarte-inegale':['Diferențial · abatere de 3% între rapoarte',{ratio:3,mismatch:3,diff:.15,cm:1}],
  'mod-comun-ideal':['Diferențial · intrări egale',{view:differenceViews[2],ratio:3,mismatch:0,diff:0,cm:1}],
  'mod-comun-reziduu':['Diferențial · reziduu la +3%',{view:differenceViews[2],ratio:3,mismatch:3,diff:0,cm:1}],
  'iesire-limitata':['Diferențial · ieșire limitată la ±1 V',{ratio:5,mismatch:3,diff:.4,cm:1,lim:1}]
 },
 ina:{
  'cmrr-60':['INA · CMRR = 60 dB',{cmrr:60,diff:1,cm:.5,gain:100}],
  'cmrr-80':['INA · CMRR = 80 dB',{cmrr:80,diff:1,cm:.5,gain:100}],
  'reziduu-60':['Reziduu · 60 dB',{view:inaViews[3],cmrr:60,diff:1,cm:.5,gain:100}],
  'reziduu-80':['Reziduu · 80 dB',{view:inaViews[3],cmrr:80,diff:1,cm:.5,gain:100}],
  'limitare':['Limitare la ieșire',{view:inaViews[0],diff:6,cm:.5,gain:500,cmrr:60}]
 },
 multimetru:{
  'domeniu':['Multimetru · domeniu de 2 V',{v:4.7,range:'2',n:'2000'}],
  'domeniu-20':['Multimetru · domeniu de 20 V',{v:4.7,range:'20',n:'2000'}],
  'domeniu-6':['Multimetru · 6 V la 6000 de counts',{v:4.7,range6000:'6',n:'6000'}],
  'specificatie':['Multimetru · indicație de 1,234 V',{v:1.234,range:'2',n:'2000',p:.5,d:2}],
  'specificatie-termeni':['Termen procentual și cifre',{view:dmmViews[1],v:1.234,range:'2',n:'2000',p:.5,d:2}],
  'prag-negativ':['Prag OL negativ · −1,9995 V',{v:-1.9995,range:'2',n:'2000'}]
 },
 'presiune-lant':{
  'proiectare-presiune':['Probă de proiectare · presiune la limite',{p:50,temperature:25,excitation:5,view:pressureViews[1],
   reference:pressureModes[0],gain:250,bits:10,compensation:pressureCompensations[0]}],
  '50-kpa':['Lanțul de presiune · de la 50 kPa la cod ADC',{p:50,temperature:25,excitation:5,reference:'Fixă',gain:200,bits:12}],
  'excitatie':['Excitația punții',{p:50,excitation:4,reference:'Fixă'}],
  'temperatura':['Derivă termică',{p:50,temperature:45,reference:'Proporțională cu excitația'}],
  'deriva-45':['Deriva la 45 °C',{p:50,temperature:45,excitation:4,reference:pressureModes[1],view:pressureViews[2]}],
  'limitare':['Limitare la ADC',{p:100,gain:300,excitation:5,reference:'Proporțională cu excitația',view:'Intrarea normalizată a ADC'}]
 },
 'calibrare-presiune':{
  'liniar':['Răspuns liniar · exemplu sintetic',{pairs:pressureFitExamples.linear,probeVoltage:'2,50'}],
  'curbura':['Curbură în datele de calibrare',{}],
  'reziduuri':['Compară reziduurile',{view:fitViews[1]}],
  'in-afara':['În afara domeniului',{pairs:pressureFitExamples.linear,probeVoltage:'4,30',checkPressure:''}],
  'interval-centru':['Interval din calibrare · o citire',{pairs:pressureFitExamples.scattered,view:fitViews[2],probeVoltage:'2,32',checkPressure:'55'}],
  'interval-margine':['Interval la marginea domeniului',{pairs:pressureFitExamples.scattered,view:fitViews[2],probeVoltage:'0,15',checkPressure:''}]
 },
 'ppg-dual':{
  'cronograma':['Cronograma LED',{view:'Cronograma LED'}],
  'fundal':['Fond constant',{view:'Canale pentru calcul',ambient:.4,mode:'Dezactivată'}],
  'fundal-variabil':['Fond variabil, fără mișcare',{view:'Contribuția luminii ambientale',ambient:.4,flicker:60,motion:0,mode:'Activată'}],
  'miscare-izolata':['Mișcare, fără modulație ambientală',{view:'Componente AC',ambient:.4,flicker:0,motion:.18,mode:'Activată'}],
  'variatii':['Fond variabil și mișcare',{view:'Componente AC',flicker:55,motion:.18,ambient:.65,mode:'Activată'}]
 },
 'ppg-tia':{
  'fond-puternic':['Fond puternic · limitare TIA',{ambient:6}],
  'compensare-tia':['Fond puternic · compensare înainte de TIA',{ambient:6,mode:ppgTiaModes[1],offset:6}],
  'castig-redus':['Câștig redus fără compensare analogică',{ambient:6,feedback:150}],
  'limitare-adc':['TIA în domeniu · ADC limitat',{ambient:6,mode:ppgTiaModes[1],offset:6,reference:1.5}],
  'ir-limitat':['Canal infraroșu limitat',{ambient:4.5,channel:ppgTiaChannels[1],view:ppgTiaViews[2]}]
 },
 'ppg-captura':{
  'devreme':['Capturi la începutul fazei',{}],
  'tarziu':['Capturi la finalul fazei',{onDelay:96,offDelay:96}],
  'faze-scurte':['Faze de 2 ms',{phaseWidth:2,onDelay:96,offDelay:96}],
  'faze-rapide':['Faze de 2 ms · răspuns mai rapid',{phaseWidth:2,pole:.4,onDelay:96,offDelay:96}]
 },
 eit:{
  'o-pereche':['O singură excitație',{mode:'O singură excitație',drive:1,noise:0}],
  'scanare':['Scanare completă',{mode:'Scanare completă',drive:1,noise:0}],
  'sensibilitate':['Sensibilitatea perechii alese',{mode:'O singură excitație',view:eitViews[1],drive:1,reading:1,noise:0}],
  'perturbatii':['Date perturbate · regularizare slabă',{mode:'Scanare completă',noise:1.2,regularization:'Slabă'}],
  'perturbatii-medie':['Aceleași date · regularizare medie',{mode:'Scanare completă',noise:1.2,regularization:'Medie'}],
  'perturbatii-puternica':['Aceleași date · regularizare puternică',{mode:'Scanare completă',noise:1.2,regularization:'Puternică'}]
 },
 'ntc-lant':{
  'raport':['Raport constant',{heating:ntcHeating[1]}],
  'referinta-fixa':['Referință fixă la excitație de 5 V',{excitation:5,reference:ntcReferences[1],heating:ntcHeating[1],view:ntcViews[1]}],
  'auto-incalzire':['Efectul autoîncălzirii',{excitation:1.5,view:ntcViews[2]}],
  'limitare':['Intrare peste referința ADC',{excitation:5,seriesK:1,reference:ntcReferences[1],heating:ntcHeating[1]}]
 },
 'ntc-dinamic':{
  'treapta':['Treaptă de la 25 la 37 °C',{}],
  'noua-citiri':['Treaptă · media a nouă citiri',{window:9}],
  'impuls':['Impuls cald de 2 s',{input:ntcThermalInputs[1],cursor:2}],
  'impuls-intre-capturi':['Impuls scurt între capturi',{input:ntcThermalInputs[1],duration:.5,rate:ntcThermalRates[0],view:ntcThermalViews[1],cursor:.5}]
 },
 'ntc-calibrare':{
  'verificare-37':['Verificare la 37 °C',{}],
  'beta-exact':['Sondă cu β constant',{sensor:ntcCalSensors[1],temperature:55}],
  'set-ingust':['Trei puncte apropiate · ADC de 8 biți',{method:ntcCalMethods[3],source:ntcCalSources[1],set:ntcCalSets[1],bits:8,temperature:55}],
  'set-larg':['Trei puncte repartizate · ADC de 8 biți',{method:ntcCalMethods[3],source:ntcCalSources[1],set:ntcCalSets[2],bits:8,temperature:55}]
 },
 'termocuplu-k':{
  'borne-25':['100 °C cu borne la 25 °C',{compensation:thermocoupleModes[0]}],
  'borne-45':['100 °C cu borne la 45 °C',{terminal:45,view:thermocoupleViews[1]}],
  'polaritate':['Tensiune negativă · joncțiune la 5 °C',{junction:5,terminal:30}],
  'limitare':['200 °C · ADC limitat',{junction:200,gain:250,view:thermocoupleViews[1]}]
 },
 'capacitiv-citire':{
  'excitat':['Excitație în opoziție',{view:capReadoutViews[2]}],
  'ideal':['Citire ideală la +300 µm',{}],
  'la-masa':['Parazită la masă de 20 pF',{ground:20}],
  'asimetrie':['Cuplaj asimetric la zero',{position:0,branch:6,view:capReadoutViews[1]}],
  'verificare':['Verificare în afara punctelor de calibrare',{position:-400,ground:20,branch:6,view:capReadoutViews[1]}]
 },
 lvdt:{
  'dreapta':['Miez la +3 mm',{}],
  'stanga':['Miez la −3 mm',{x:-3}],
  'simetrie':['Caracteristica statică',{view:lvdtViews[2]}],
  'faza-60':['Referință decalată cu 60°',{view:lvdtViews[1],referencePhase:60}],
  'nul-rezidual':['Reziduu în cuadratură la nul',{view:lvdtViews[1],x:0,residual:80}]
 },
 'piezo-sarcina':{
  'impuls':['Impuls de 40 N',{}],
  'treapta':['Forță menținută',{input:piezoForces[0]}],
  'condensator':['Condensator de 400 pF',{input:piezoForces[0],feedbackC:400}],
  'taiere':['Amplitudine la pragul de tăiere',{view:piezoViews[1]}]
 },
 'pt100-lant':{
  'fire':['Firele senzorului',{mode:'Două fire',wire:1,cal:'Nominală'}],
  'calibrare':['Calibrare · compară erorile',{mode:'Patru fire',offset:14,gainError:5,cal:pt100CalModes[0],view:pt100Views[2]}],
  'referinta-80-limitata':['Calibrare · referința de 80 °C depășește domeniul ADC',{mode:'Patru fire',offset:14,gainError:5,ref:.5,cal:pt100CalModes[2],view:pt100Views[2]}],
  'referinte-acelasi-cod':['Calibrare · același cod la 0 și 80 °C',{mode:'Patru fire',i:.1,gain:10,offset:10,ref:3.3,bits:6,cal:pt100CalModes[2],view:pt100Views[2]}],
  'limitare':['Limitare la ADC',{mode:'Patru fire',t:70,gain:70,ref:.5,view:pt100Views[1],cal:pt100CalModes[0]}],
  'cod-si-praguri':['Cod și praguri la 37 °C',{mode:'Patru fire',t:37,ref:1,bits:8,view:pt100Views[1]}]
 },
 ecg:{
  'prezentare-intrare':['Prezentare · electrozi',{...ecgPreviewSettings,stage:'Intrare diferențială'}],
  'prezentare-ina':['Prezentare · amplificare INA',{...ecgPreviewSettings,stage:'Ieșire INA'}],
  'prezentare-filtre':['Prezentare · filtrare',{...ecgPreviewSettings,stage:'După filtrare'}],
  'prezentare-adc':['Prezentare · eșantionare și cuantizare',{...ecgPreviewSettings,stage:'ADC'}],
  'mod-comun':['Mod comun',{stage:'Ieșire INA',cm:100,cmrr:40,gain:160,scale:'Detaliu · ±450 mV'}],
  'filtrare':['Filtrare',{stage:'După filtrare',cmrr:40,cut:30}],
  'ftj-comparatie':['FTJ · compară 30 și 10 Hz',{stage:'După filtrare',cmrr:60,cut:30}],
  'domeniu-ingust':['ADC · domeniu îngust',{stage:'ADC',fs:250,bits:6,span:50,cmrr:60,cut:30}],
  'adc':['ADC',{stage:'ADC',fs:50,bits:6,span:250,cmrr:60}],
  'proiectare-ecg':['Probă de proiectare · reglaj ECG',{stage:'ADC',window:'2 s',fs:250,bits:8,span:100,cmrr:60,cut:30,gain:160,cm:100,rate:72,drift:.25}]
 },
 ppg:{
  'compensare':['Fond ambiental',{view:'Curent măsurat',ambient:.4,motion:0,mode:'Dezactivată'}],
  'miscare':['Artefact de mișcare',{view:'Curent măsurat',ambient:.4,motion:.15,mode:'Activată'}]
 }
};


const quiz = [
 ['Ce se schimbă când voltmetrul are Rv comparabilă cu rezistența măsurată în montaj aval?',['Curentul citit include și curentul voltmetrului','Ampermetrul măsoară doar curentul din Rx','Frecvența sursei se dublează'],0,'Voltmetrul în paralel adaugă o ramură de curent. U/I indică Rx ∥ Rv.','indirect',null,['rezistenta-mare','În aval, identifică pe schemă unde se adună Iₓ și Iᵥ. Comută pe amonte și compară semnele erorii în tabel.']],
 ['Un semnal sinusoidal de 100 Hz are perioada de…',['100 ms','10 ms','1 ms'],1,'T = 1/f = 0,01 s.','osciloscop',null,['perioada','Cursoarele sunt pe două vârfuri consecutive ale CH1. Citește diferența de timp, apoi verifică relația T = 1/f.']],
 ['Pentru o undă dreptunghiulară simetrică de ±2 V, valoarea RMS este…',['2 V','1,41 V','4 V'],0,'Pătratul semnalului este constant, 4 V².','rms',null,['dreptunghi-2v','Compară valoarea RMS cu indicația aparatului calibrat pentru sinus.']],
 ['Ce frecvență aparentă produce un ton de 90 Hz eșantionat la 100 Hz?',['90 Hz','45 Hz','10 Hz'],2,'Cea mai apropiată multiplă a lui fs este 100 Hz. Diferența este de 10 Hz.','alias','alias-90',['90-la-100','Urmărește punctele eșantionate și suprapunerea lor cu sinusul echivalent. Citește frecvența aparentă.']],
 ['Când este echilibrată o punte cu R1, R2 și R3, Rx dispuse pe cele două brațe?',['R1 + R2 = R3 + Rx în toate cazurile','R1/R2 = R3/Rx','Doar când cele patru rezistențe sunt egale'],1,'Condiția impune tensiuni egale în nodurile mediane.','punte',null,['echilibru-330','Compară Vst și Vdr. Schimbă puțin Rx și urmărește semnul diferenței dintre noduri.']],
 ['La t = τ după treaptă, un sistem de ordinul I a parcurs aproximativ…',['63,2% din variația finală','100%','36,8% din variația finală'],0,'1 − exp(−1) ≈ 0,632.','dinamic',null,['treapta','Citește punctul marcat pe curba de ordinul I și compară-l cu ieșirea finală.']],
 ['Ce se întâmplă cu ieșirea unui inversor ideal cu Rf/Rin = 5, pentru +0,2 V la intrare?',['+1 V','−1 V','−0,04 V'],1,'Câștigul este −Rf/Rin, presupunând alimentare suficientă.','ao',null,['inversor-5','La maximul pozitiv al intrării, compară semnul și amplitudinea ieșirii. Poți citi punctele din grafic.']],
 ['Cu aceeași referință, de câte ori scade pasul ADC când treci de la 8 la 10 biți?',['De 2 ori','De 4 ori','De 10 ori'],1,'Numărul de intervale crește de la 256 la 1024. La aceeași referință, pasul fiecărui interval devine de patru ori mai mic.','adc',null,['cod-123','Schimbă rezoluția de la 8 la 10 biți și păstrează referința la 3 V. Compară indicatorul LSB.']],
 ['Cum influențează rezistența firelor o măsurare Pt100 cu două fire?',['Se adaugă la rezistența indicată','Se scade automat','Afectează numai tensiunea de mod comun'],0,'Curentul trece prin Pt100 și cele două fire, iar căderile se însumează.','rtd','pt100-fire',['doua-fire','Păstrează temperatura la 37 °C. Comută conexiunea și compară rezistența indicată.']],
 ['Ce efect are o medie mobilă cauzală mai lungă?',['Înlătură orice eroare sistematică','Reduce variațiile rapide și introduce întârziere','Păstrează perfect fronturile'],1,'Media modifică forma variațiilor rapide, iar întârzierea crește cu numărul de eșantioane.','mediere',null,['40-ms','Compară ferestrele de 9 și 1 eșantioane. Mută cursorul ca să vezi ce valori intră în medie și folosește graficul în frecvență ca să verifici cât se atenuează perturbația.']],
 ['Pentru citiri repetate independente, componenta tip A a mediei se calculează…',['s × √n','s/n','s/√n'],2,'s este abaterea standard experimentală a citirilor, iar n este numărul lor.','incertitudine','incertitudine-tip-a',['raportare','Păstrează limita tip B și modifică numărul de citiri. Compară componenta tip A și abaterea experimentală a seriei.']],
 ['Un CMRR mai mare, cu același câștig diferențial, produce…',['O contribuție mai mică de la semnalul de mod comun','Un semnal de mod comun mai mare','Aceeași contribuție în orice montaj'],0,'Acm = Ad / 10^(CMRR/20) în modelul utilizat.','ina',null,['cmrr-60','Schimbă CMRR la 80 dB păstrând câștigul. Citește reziduul de mod comun în ambele situații.']],
 ['Ce se întâmplă la rezonanța unui RLC serie ideal, cu R nenul?',['Z = 0','Faza impedanței este zero și |Z| = R','Reactanțele se adună'],1,'X_L și X_C au același modul și semne opuse.','impedanta',null,['rezonanta-rlc','Compară minimul marcat la rezonanță cu R. Sondează frecvențe sub și peste minim și urmărește schimbarea semnului fazei.']],
 ['Ce indică un grup strâns de valori, deplasat față de referință?',['Dispersie mică și abatere de la referință','Incertitudine zero','Demonstrează exactitate ridicată'],0,'Repetabilitatea bună poate coexista cu o abatere sistematică.','erori',null,['abatere-005','Citește media și abaterea față de 10 V. Mărește dispersia păstrând deplasarea aplicată.']],
 ['Într-o achiziție cu un ADC și 4 canale multiplexate, la 240 conversii/s, câte eșantioane/s se obțin per canal?',['240','960','60'],2,'În scanare uniformă, capacitatea totală se împarte între canale.','achizitie',null,['patru-canale','Citește rata pe canal și urmărește ordinea punctelor CH1 până la CH4.']],
 ['Ce poate introduce mișcarea într-un semnal PPG?',['O perturbație care poate acoperi componenta pulsatilă','O referință metrologică','O măsurare directă a saturației dintr-un singur canal'],0,'Mișcarea poate modifica recepția optică și poate fi confundată cu variații ale semnalului util.','ppg','ppg-miscare',['miscare','Compară artefactul vârf–vârf cu pulsul util. Comută compensarea și urmărește ce rămâne după scoaterea fondului.']],
 ['În modul X–Y al osciloscopului, ce controlează poziția pe axa orizontală?',['Timpul','Tensiunea CH1','Diferența CH1 − CH2'],1,'CH1 este axa X, iar CH2 este axa Y. Forma trasată arată relația dintre tensiunile celor două canale.','osciloscop',null,['defazaj-xy','Schimbă doar amplitudinea CH1, apoi doar pe cea a CH2. Observă pe ce axă se schimbă întinderea urmei în fiecare situație.']],
 ['De ce pot diferi indicația LCR și inductanța calculată numai din U/I?',['U/I dă modulul impedanței, care poate include rezistență serie','Ambele măsoară direct numai curentul','Rezistența serie scade mereu modulul impedanței'],0,'Pentru o bobină serie, |Z| = √(Rs² + (ωL)²). Inductanța serie folosește componenta imaginară a lui Z.','lcr','lcr-faza',['bobina','La 400 Hz, modifică rezistența serie a bobinei. Compară faza și estimarea U/I cu indicația directă.']],
 ['Ce înseamnă echilibru într-o punte de c.a.?',['Este egal doar modulul tensiunilor celor două noduri','Diferența fazorială dintre noduri este zero','Curentul sursei este zero'],1,'Nulul implică atât diferență reală zero, cât și diferență imaginară zero.','punte-ca',null,['maxwell','Cu R₂ = R₄ = 500 Ω și bobina de 50 mH cu 500 Ω, setează Rs = 500 Ω și Cs = 0,20 µF. Verifică separat cele două componente ale diferenței.']],
 ['Ce se întâmplă cu ieșirea diferențialului ideal când V₁ = V₂ și rapoartele rezistoarelor coincid?',['Ieșirea este zero','Ieșirea este V₁ + V₂','Ieșirea este mereu la limita pozitivă'],0,'Cu rapoarte egale, ieșirea este proporțională cu V₂ − V₁. Un dezechilibru între rapoarte lasă un reziduu.','ao-dif',null,['mod-comun-ideal','Semnalul diferențial de intrare este zero. Păstrează Vcm la un vârf de 1 V. Schimbă abaterea raportului de la 0% la +3% și citește reziduul de la 125 ms.']],
 ['În lanțul ECG, cu G și tensiunea de mod comun fixe, ce efect are creșterea CMRR de la 40 la 60 dB?',['Reziduul scade de 10 ori','Reziduul scade de 20 ori','Reziduul rămâne același'],0,'Factorul de amplitudine este 10^(20/20) = 10. Câștigul diferențial rămâne același.','ecg','ecg-cmrr',['mod-comun','Crește CMRR de la 40 la 60 dB păstrând tensiunea comună și câștigul. Compară reziduul de 50 Hz.']],
 ['În scenariul ADC · domeniu îngust, ce reglaj elimină limitarea celor 14 eșantioane din model?',['Mărești rezoluția de la 6 la 10 biți','Mărești domeniul de la ±50 la ±250 mV','Schimbi numai scara de afișare'],1,'Cu aceeași intrare, un domeniu mai mare cuprinde vârfurile eșantionate. Biții suplimentari reduc pasul de cuantizare, dar păstrează pragul de limitare.','ecg','ecg-limitare',['domeniu-ingust','Schimbă întâi rezoluția la 10 biți și apoi domeniul la ±250 mV. Compară numărul de eșantioane în afara domeniului.']],
 ['Păstrăm domeniul și frecvența ADC. Ce se schimbă dacă trecem de la 6 la 10 biți?',['Distanța temporală dintre eșantioane scade','Pasul de tensiune scade de 16 ori','Frecvența de tăiere crește'],1,'Rezoluția schimbă numărul de niveluri de tensiune. Frecvența de eșantionare fixează intervalul dintre eșantioane.','ecg','ecg-adc',['adc','Păstrează frecvența și domeniul fixate. Schimbă numai rezoluția și compară pasul și intervalul dintre eșantioane.']],
 ['Ce efect are scăderea exactă a unei componente ambientale constante în modelul PPG?',['Crește amplitudinea pulsului','Elimină automat mișcarea','Scade fondul, iar amplitudinea pulsului rămâne aceeași'],2,'Operația scade aceeași valoare în fiecare moment. Diferența dintre vârful și minimul unui puls rămâne aceeași.','ppg','ppg-fond',['compensare','Activează compensarea și compară fondul după compensare cu pulsul vârf–vârf.']],
 ['În puntea din aplicația de presiune, ce se mai cere pentru a transforma tensiunea în presiune?',['Relația de calibrare a traductorului','Doar polaritatea tensiunii','Doar unitatea mV'],0,'Puntea măsoară efectul unei variații de rezistență. Calibrarea leagă indicația de presiune în condițiile precizate.','punte','punte-senzor',['brate-egale','Schimbă Rx și urmărește diferența de tensiune în mV. Gândește-te ce relație ar trebui măsurată ca să o exprimi în kPa.']],
 ['De ce sunt necesare mai multe măsurări în tomografia de impedanță electrică?',['Pentru a fixa valoarea unei singure rezistențe','Pentru a furniza informație spațială modelului de reconstrucție','Pentru a obține un singur punct de pe un grafic RLC'],1,'Măsurările la perechi diferite de electrozi furnizează informație despre distribuția proprietăților electrice. Reconstrucția folosește aceste date și un model.','eit','eit-date',['o-pereche','Păstrează incluziunea și comută pe Scanare completă. Compară numărul de citiri și cele două hărți estimate.']],
 ['Cu un offset constant și o abatere de câștig, ce corectează calibrarea într-un singur punct la 0 °C?',['Corectează panta și deplasarea','Corectează deplasarea în punctul de referință','Mărește numărul de biți ADC'],1,'Referința la zero fixează deplasarea. Panta rămâne cea nominală, astfel că eroarea de câștig reapare la alte temperaturi.','pt100-lant','pt100-calibrare',['calibrare','Compară conversia nominală cu un punct la 0 °C și cu două puncte. Citește abaterea rămasă la 37 °C.']],
 ['Dacă tensiunea Pt100 condiționată depășește Vref, ce informație oferă codul maxim?',['Dă temperatura exactă dincolo de domeniu','Dă temperatura medie a senzorului','Indică limitarea când montajul sau datele confirmă depășirea'],2,'Peste limită, tensiuni diferite produc același cod extrem. Domeniul trebuie adaptat înainte de estimarea temperaturii.','pt100-lant','pt100-limitare',['limitare','Citește codul extrem și starea intrării. Mărește Vref la 1,5 V pentru a compara cu o citire în domeniu.']],
 ['Ce reprezintă u_q în experimentul Pt100?',['Contribuția standard a cuantizării citirii curente','Incertitudinea extinsă a întregului lanț','Eroarea sistematică din rezistența firelor'],0,'Calculul modelează eroarea de cuantizare ca uniformă pe un interval de un pas și o convertește în °C. Un buget complet trebuie să includă sursele relevante ale măsurării.','pt100-lant','pt100-incertitudine',['fire','Compară u_q la două rezoluții ale ADC-ului și urmărește dacă se schimbă abaterea produsă de fire.']],
 ['Care perechi sunt folosite la citire într-o singură excitație a simulatorului EIT?',['Perechile de tensiune care folosesc și unul dintre electrozii de curent','Perechile adiacente care exclud ambii electrozi de curent','Doar o pereche diametral opusă'],1,'Cu opt electrozi, excluderea perechii de curent și a celor două perechi care o ating lasă cinci perechi de citire.','eit','eit-electrozi',['o-pereche','Cu excitație E1–E2, urmărește evidențierea electrozilor și lista perechilor de citire.']],
 ['Ce înseamnă o regularizare mai puternică în reconstrucția EIT din hub?',['Amplifică toate diferențele de tensiune brute','Crește numărul de electrozi','Penalizează mai mult variațiile mari estimate'],2,'Penalizarea amplitudinii crește. Scade contrastul estimat în acest scenariu, iar eroarea față de harta cunoscută trebuie evaluată separat.','eit','eit-regularizare',['perturbatii','Compară Slabă, Medie și Puternică pe aceleași date. Citește atât diferența RMS date–model, cât și eroarea RMS a hărții.']],
 ['Ce măsoară fotodetectorul în faza cu ambele LED-uri stinse, în model?',['Doar pulsul optic roșu','Fondul ambiental pentru citirea din acel cadru','Media canalelor roșu și infraroșu'],1,'Faza cu LED-urile stinse estimează contribuția ambientală pentru canalul vecin.','ppg-dual','ppg-doua-faze',['cronograma','Urmărește fazele dintre LED-uri și momentele de citire. Comută la Curent brut ca să vezi citirile cu LED-urile stinse.']],
 ['Când scazi un fond ambiental constant din ambele canale, care mărimi își schimbă valoarea direct?',['Mediile DC ale celor două semnale','Perioada eșantionării','Diferențele dintre maxime și minime'],0,'Scăderea unui fond constant mută semnalul cu aceeași valoare în toate punctele. AC/DC și raportul dintre canale se pot schimba deoarece se schimbă DC.','ppg-dual','ppg-doua-compensare',['fundal','Schimbă numai compensarea și compară mediile DC și amplitudinile AC vârf–vârf ale celor două canale.']],
 ['La presiune fixă, cum poți evita ca scăderea excitației să reducă și indicația de presiune?',['Reduci numărul de biți ADC','Alegi o referință ADC proporțională cu excitația','Multiplici intrarea cu tensiunea de excitație'],1,'Semnalul diferențial și referința scad în aceeași proporție. Raportul care intră în cuantizare rămâne constant în regim liniar.','presiune-lant','presiune-excitatie',['excitatie','Păstrează temperatura și presiunea. Modifică excitația și compară indicația cu referință fixă și proporțională.']],
 ['De ce rămâne o abatere la 45 °C în experimentul cu referință proporțională?',['Deriva termică modifică raportul rezistențelor în punte','Referința ADC este acum fixă','Rezoluția ADC crește odată cu temperatura'],0,'Raportarea la excitație compensează variația comună de tensiune. Termenul termic modifică dezechilibrul punții și intră în rezultat ca o variație aparentă de presiune.','presiune-lant','presiune-temperatura',['temperatura','Păstrează referința proporțională. Compară indicația la 45 °C și la 25 °C cu aceeași excitație.']],
 ['La 100 eșantioane/s, un ton de 88 Hz se suprapune peste semnalul util de 12 Hz. Ce face un FTJ digital aplicat ulterior la acea frecvență?',['Atenuează separat doar tonul care a pornit la 88 Hz','Aplică același răspuns celor două contribuții','Readuce tonul perturbator la 88 Hz'],1,'După eșantionare, ambele contribuții apar la 12 Hz. Un filtru liniar aplică același câștig și același defazaj componentelor aflate la aceeași frecvență discretă.','anti-alias','anti-alias-suprapunere',['digital','Compară spectrul eșantionat cu și fără filtrare digitală: componenta rezultată rămâne la aceeași frecvență aparentă.']],
 ['Unde apare tonul de 88 Hz când frecvența de eșantionare crește la 200 Hz?',['La 12 Hz','La 112 Hz','La 88 Hz'],2,'Nyquist este acum 100 Hz, astfel că tonul de 88 Hz se află în prima bandă Nyquist. Separarea de semnalul util devine posibilă prin filtrare digitală.','anti-alias','anti-alias-esantionare',['esantionare','În spectrul eșantionat caută maximul perturbator. Compară cu frecvența de eșantionare de 100 eșantioane/s.']],
 ['Care este combinația dintre derivațiile I și III care reproduce derivația II la același moment?',['I + III','I − III','(I + III) / 2'],0,'I = LA − RA și III = LL − LA. Prin adunare se anulează LA și rămâne LL − RA, adică II.','ecg-derivatii','ecg-derivatii-suma',['suma','Compară urmele II și I + III la același moment din ciclu.']],
 ['De ce derivația I se apropie de zero când axa semnalului este la +90° în simulare?',['Axa semnalului este perpendiculară pe direcția derivației I','Electrodul LA furnizează mereu zero','Toate cele trei derivații devin identice'],0,'Derivația I urmărește componenta vectorului pe direcția RA → LA, definită ca 0°. Proiecția la +90° este zero în acest model.','ecg-derivatii','ecg-derivatii-proiectie',['axa-90','Urmărește proiecția pe derivația I și schimbă axa de o parte și de cealaltă a valorii de 90°.']],




 ['La PRF = 8 kHz și o deplasare Doppler fizică de +5 kHz, ce frecvență apare după aliasing?',['−3 kHz','+3 kHz','+5 kHz'],0,'Limita Nyquist este ±4 kHz. Deplasarea +5 kHz și deplasarea −3 kHz diferă cu 8 kHz și produc aceleași eșantioane.','doppler','doppler-alias',['alias','Compară deplasarea Doppler fizică și cea afișată. Verifică dacă sunt separate de o rată PRF.']],
 ['La 12 cm, ce combinație este utilizabilă în model pentru o curgere care produce +5 kHz la emisie de 5 MHz?',['Emisie de 5 MHz și PRF de 8 kHz','Emisie de 2,5 MHz și PRF de 6 kHz','Emisie de 5 MHz și PRF de 12 kHz'],1,'La 12 cm ecoul impune PRF sub ≈6,42 kHz. Înjumătățirea frecvenței emise reduce deplasarea la +2,5 kHz, deci 6 kHz depășește și limita inferioară de 5 kHz.','doppler','doppler-interval',['fezabil','Privește punctul corespunzător ratei de 6 kHz pe hartă. Revino la o emisie de 5 MHz și verifică intervalul PRF.']],
 ['De ce poate deveni ambiguă o poartă de recepție mai adâncă atunci când crește PRF?',['Unghiul fasciculului se modifică automat','Ecoul poate reveni după următorul impuls emis','Viteza sunetului scade când impulsurile sunt mai dese'],1,'Când PRF crește, perioada dintre impulsuri scade. Dacă intervalul este mai scurt decât timpul dus–întors, nu mai poți atribui neambiguu ecoul impulsului lui în model.','doppler','doppler-adancime',['adancime','În cronogramă compară revenirea ecoului cu momentul celei de-a doua emisii.']],
 ['Ecoul revine după 40 µs. Ce adâncime afișează aparatul dacă folosește 1 540 m/s?',['61,6 mm','30,8 mm','15,4 mm'],1,'Distanța totală este 1 540 m/s × 40 µs = 61,6 mm. Distanța de la sondă la interfață este jumătate, adică 30,8 mm.','ecografie','eco-drum',['viteza','Citește timpul de 40 µs și compară adâncimea indicată cu cea reală.']],
 ['La 5 MHz și aceeași separare între interfețe, ce explică unificarea celor două vârfuri în scenariul Impuls lung?',['Cele două interfețe s-au apropiat','Viteza folosită de aparat s-a modificat','Ecourile ocupă intervale mai largi în timp și se suprapun'],2,'Când lățimea crește de la 0,40 la 1,60 µs, centrele rămân la 1 µs distanță în scenariu. Suprapunerea face ca anvelopa recepționată să aibă un singur maxim.','ecografie','eco-latime',['lung','Compară anvelopa impulsului lung cu cea a impulsului scurt, păstrând frecvența și distanța dintre interfețe.']],
 ['Ce explică diferența dintre concentrația din sânge și cea interstițială la minutul 20 în scenariul Transfer între compartimente?',['Dinamica transferului între compartimente','Media mobilă pe nouă citiri','Offsetul electric după calibrare'],0,'Constanta de timp este 10 min. După 10 min de la creștere, lichidul interstițial a parcurs aproximativ 63,2% din variația de intrare. Fereastra de o citire păstrează estimarea brută.','cgm','cgm-transfer',['transfer','La minutul 20, compară referința din sânge cu concentrația interstițială și observă diferența dintre cele două.']],
 ['Cu o citire pe minut, ce schimbă trecerea de la o citire la o medie cauzală pe nouă citiri?',['Constanta de timp a transferului','Fluctuațiile rapide și întârzierea afișajului','Concentrația de referință din sânge'],1,'Media folosește citirea curentă și cele opt citiri anterioare. Întârzierea de grup în banda de trecere este (9−1)/2 = 4 minute. Perturbația alternantă este atenuată.','cgm','cgm-mediere',['mediere','Compară ferestrele de 9 și de 1 citire în vederea Curentul senzorului. Citește întârzierea de grup.']],
 ['Cu +10 Pa offset, pantă de 100 Pa/(L/s) și zero necorectat, de ce urcă volumul afișat între 10 și 12 s?',['Aparatul estimează +0,10 L/s la debit nul, iar integrarea acumulează abaterea','Diferența reală de presiune crește în repaus','Volumul integrat crește automat în orice interval'],0,'Un offset de 10 Pa împărțit la 100 Pa/(L/s) produce un debit fals constant de +0,10 L/s. În cele două secunde de repaus se adaugă +0,20 L la volumul indicat.','spirometrie','spiro-zero',['offset','Privește panta volumului între 10 și 12 s. Aplică apoi corecția de zero și compară ratele de variație.']],
 ['După corecția de zero, folosești 80 Pa/(L/s) în loc de 100 Pa/(L/s). Cu cât se modifică amplitudinea debitului estimat?',['Scade cu 20%','Crește cu 20%','Crește cu 25%'],2,'Conversia împarte diferența de presiune la panta setată. Raportul 100/80 este 1,25, deci modulul debitului estimat este cu 25% mai mare.','spirometrie','spiro-panta',['panta','La secunda 4, compară volumul estimat cu volumul de referință. Schimbă apoi panta la valoarea nominală.']],
 ['În modelul EEG, ce se întâmplă cu o perturbație identică la cei patru electrozi când se scade media comună?',['Se dublează','Se anulează','Își schimbă frecvența'],1,'Componenta comună intră cu aceeași amplitudine în semnalul fiecărui electrod și în medie. Diferența ei este zero.','eeg-montaj','eeg-media',['medie','Urmărește amplitudinea la 50 Hz pentru Fp1. Comută la REF separat fără să activezi clipitul.']],
 ['Ce reprezintă Fp1 − O1 într-un montaj bipolar?',['Media potențialelor pe stânga','Potențialul Fp1 minus potențialul O1, la același moment','O singură măsurare luată la Fp1 față de pământ'],1,'Montajul bipolar afișează o diferență între două poziții. Dacă le inversezi în calcul, se inversează polaritatea canalului.','eeg-montaj','eeg-bipolar',['bipolar','În vederea Semnal și referință, compară urmele Fp1 și O1 cu diferența afișată în canalul bipolar.']],
 ['Ce decizie ia SAR când tensiunea DAC de probă este egală cu intrarea?',['Șterge bitul de probă','Păstrează bitul de probă','Încheie comparațiile rămase'],1,'În model, comparatorul păstrează bitul când tensiunea DAC de probă este mai mică sau egală cu intrarea. Pragul inferior aparține intervalului codului.','sar','sar-prag-exact',['la-prag','Citește ultima linie din tabel la 0,60 V și urmărește registrul 011.']],
 ['Ce tensiune dă DAC-ul din simulare pentru același cod, cu aceeași rezoluție și referință ca ADC-ul?',['Pragul inferior al intervalului ADC','Mijlocul intervalului ADC','Pragul superior al intervalului ADC'],0,'DAC-ul ideal din model folosește cod × LSB. Graficul ADC folosește mijlocul intervalului, la încă jumătate de LSB.','dac','dac-prag-inferior',['cod-123','Citește tensiunea DAC pentru codul 123 și compar-o cu pragul inferior din exemplul ADC.']],
 ['Ce elimină limitarea sinusului din scenariu, dacă păstrezi semnalul aplicat?',['Trecerea de la 8 la 10 biți','Mărirea referinței de la 1,60 la 3 V','Reducerea rezoluției la 6 biți'],1,'Referința este limita superioară a domeniului unipolar. Rezoluția modifică lățimea intervalelor de cod, în interiorul aceluiași domeniu.','adc','adc-limitare-sinus',['sinus-limitat','Schimbă numai rezoluția și citește numărul de eșantioane limitate. Mărește apoi Vref la 3 V și verifică același indicator.']],
 ['Fereastra teoretică pentru PRF este între aproximativ 6,136 și 6,160 kHz. Care dintre ratele glisorului, cu pasul de 0,5 kHz, satisface ambele limite?',['6 kHz','6,5 kHz','Niciuna dintre treptele disponibile'],2,'6 kHz este sub limita Nyquist, iar la 6,5 kHz ecoul revine prea târziu. La o adâncime mai mică, limita superioară crește.','doppler','doppler-trepte',['intre-trepte','Compară valorile de 6 și 6,5 kHz la 12,5 cm. Păstrează 6,5 kHz și mută poarta la 11,5 cm.']],
 ['Ce intră în buget după ce aplici corecția obținută la etalon?',['Valoarea absolută a corecției','Incertitudinea standard a corecției','Doar numărul de citiri'],1,'Corecția schimbă valoarea raportată. Incertitudinea ei se combină cu celelalte contribuții independente.','incertitudine','incertitudine-corectie',['etalon-corectat','Păstrează corecția activă și modifică numai incertitudinea din certificat. Compară media corectată cu U.']],
 ['La un raport intrare/Vref de +1,20, care reglaj readuce citirea în domeniul ADC?',['Creșterea rezoluției de la 12 la 14 biți','Reducerea câștigului de la 300 la 240 V/V','Activarea compensării termice digitale'],1,'Reducerea câștigului scade tensiunea înainte de ADC. În scenariu, raportul devine +0,96. Rezoluția schimbă pasul, iar compensarea termică se aplică unei indicații deja convertite.','presiune-lant','presiune-limitare',['limitare','Compară rapoartele și codurile la 300, 250 și 240 V/V. Pragul +1 este limita superioară exclusă a modelului.']],
 ['Volumul net într-un ciclu este zero. Ce observi pe graficul ariilor cu zero corectat și pantă greșită?',['Debitul estimat este zero în tot intervalul','Ambele arii pot avea modul prea mare și se pot anula','Aria inspirației devine pozitivă'],1,'O pantă de conversie prea mică mărește modulul debitului în ambele sensuri. Un ciclu simetric poate avea volum net zero, cu variații intermediare supraestimate.','spirometrie','spiro-arii',['arii-ciclu','Compară ariile cu panta de 100 și cea de 80 Pa/(L/s), păstrând capetele intervalului.']],
 ['La minutul 20, ce explică valoarea afișată sub interstițiul actual, deși perturbația rămasă este pozitivă?',['Media include valori interstițiale anterioare, mai mici','Afișajul folosește valoarea interstițială din viitor','Pozitiv înseamnă că perturbația scade afișajul'],0,'Media interstițiului este ≈115,96 mg/dL, mai mică decât valoarea actuală de ≈127,93 mg/dL. Perturbația rămasă de +0,67 mg/dL ridică media la ≈116,63 mg/dL.','cgm','cgm-fereastra',['fereastra-crestere','Compară media interstițiului cu valoarea sa la minutul 20. Păstrează nouă citiri și redu perturbația la zero.']],
 ['Ce amplitudine rămâne la 50 Hz pentru două perturbații de 15 µV în cuadratură, când se scade REF?',['0 µV','Aproximativ 21,21 µV','30 µV'],1,'La 90°, componentele sunt în cuadratură. Modulul diferenței este √(15² + 15²). La 0° diferența este zero, iar la 180° amplitudinea este 30 µV.','eeg-montaj','eeg-faza',['referinta-defazata','Păstrează ambele amplitudini la 15 µV și schimbă doar faza REF.']],
 ['Ce reprezintă o zonă albastră în harta sensibilității pentru perechea aleasă?',['O conductivitate reală negativă','O contribuție negativă la ΔU dacă mărești puțin conductivitatea locală','O zonă exclusă din model'],1,'Harta arată derivata locală a citirii în jurul secțiunii de referință. O valoare negativă indică o scădere a ΔU la o creștere locală mică a conductivității.','eit','eit-sensibilitate',['sensibilitate','Schimbă perechea de citire și compară harta cu aceeași incluziune.']],
 ['Ce sugerează reziduuri pozitive la capete și negative la mijloc, după regresia liniară?',['Răspunsul poate avea o curbură pe care dreapta nu o surprinde','Offsetul trebuie să fie zero','Dreapta reproduce toate punctele'],0,'Un profil sistematic al reziduurilor poate indica o formă greșită a modelului. Verifică acest indiciu cu măsurări repetate și cu o probă separată.','calibrare-presiune','presiune-calibrare-reziduuri',['reziduuri','Compară distribuția reziduurilor pentru cele două drepte și citește valorile la 0, 50 și 100 kPa.']],
 ['Ce contribuție scade dacă faci media a nouă citiri independente la verificare, cu aceeași curbă de calibrare?',['Contribuția dreptei ajustate','Dispersia estimată pentru media citirilor noi','Incertitudinea etalonului de presiune'],1,'În model, componenta pentru media noilor citiri este sᵣ/√m și devine de trei ori mai mică la m = 9. Contribuția dreptei rămâne determinată de perechile de calibrare și de poziția estimării.','calibrare-presiune','presiune-interval-repetare',['interval-centru','Păstrează tensiunea medie la 2,32 V, treci de la 1 la 9 citiri și citește ambele contribuții.']],
 ['De ce poate fi diferită estimarea la prag dintr-o captură cu eșantioane rare?',['Pragul devine 90% când capturăm rar','Interpolarea aproximează o porțiune curbată printr-un segment mai lung','Constanta de timp fizică scade când sunt mai puține citiri'],1,'La prag se interpolează liniar între două citiri. Cu un interval mai mare între ele, abaterea față de forma exponențială poate crește.','identificare-tau','tau-esantioane-rare',['captura-rara','Urmărește segmentul portocaliu între 0,10 și 0,30 s și compară cele două estimări ale lui τ.']],
 ['La ce nivel absolut cauți tăierea dacă filtrul are un câștig de 2 V/V în banda de trecere?',['Aproximativ +3 dB','Aproximativ −3 dB','0 dB'],0,'Platoul este la 20·log₁₀(2) ≈ +6,02 dB. Scazi 3,01 dB față de acest platou, deci pragul se află la aproximativ +3,01 dB.','bode-masurat','bode-prag-relativ',['castig-dublu','Verifică pragul în dB și compară frecvența obținută cu exemplul de câștig unitar.']],
 ['Ce arată două ramuri statice curbate care se suprapun?',['Histerezis maxim la mijlocul domeniului','Histerezis zero pentru datele comparate și o abatere de la dreaptă','Sensibilitate zero în toate punctele'],1,
  'Histerezisul compară tensiunile la aceeași deplasare. Abaterea de la dreaptă compară curba medie cu o referință liniară, trasată în acest exemplu prin capete.','histerezis-masurat','histerezis-sau-curbura',['curba-medie','Compară graficul abaterii de la dreaptă cu graficul diferenței dintre ramuri.']],
 ['La 25 °C și cu autoîncălzirea neglijată, de ce codul rămâne 2048 când excitația trece de la 3,3 la 5 V?',['Tensiunea la ADC rămâne 1,65 V','Tensiunea divizorului și referința ADC cresc în aceeași proporție','Toate tensiunile peste 1 V dau codul 2048'],1,'La Rₛ = R₂₅, tensiunea la intrare este jumătate din excitație, iar Vref este egală cu excitația. Raportul rămâne 0,5.','ntc-lant','ntc-raport',['raport','Compară tensiunea și codul la 3,3 și 5 V.']],
 ['Cu autoîncălzirea simulată, de ce codul scade când excitația crește, deși referința este proporțională?',['Puterea disipată crește, termistorul se încălzește și rezistența lui scade','Rezistența serie scade automat','ADC-ul reduce numărul de biți'],0,'Temperatura corpului crește peste cea a mediului. NTC-ul se află în ramura inferioară, astfel că scăderea rezistenței reduce fracția din excitație măsurată de ADC.','ntc-lant','ntc-incalzire',['auto-incalzire','Crește excitația la 5 V și compară puterea, temperatura corpului și codul.']],
 ['Ce se schimbă la trecerea de la o singură citire la o medie de nouă citiri pentru aceeași sondă și aceeași rată ADC?',['Constanta termică a sondei se dublează','Momentele de captură se deplasează','Afișajul atinge pragul mai târziu'],2,'Citirile sunt aceleași, dar media include capturi anterioare, când corpul sondei era mai rece. În exemplu, afișajul trece pragul la 6,5 s, față de 4,5 s cu o singură citire.','ntc-dinamic','ntc-intarziere',['noua-citiri','Păstrează τ = 4 s și 2 eșantioane/s. Compară afișajul la prag cu 1 și cu 9 citiri.']],
 ['De ce corpul sondei cu τ = 4 s rămâne sub 37 °C la un impuls termic de 2 s, chiar dacă ADC-ul citește rapid?',['Corpul termistorului se încălzește treptat, iar mediul revine la 25 °C înainte ca sonda să ajungă la 37 °C','Rata mare micșorează temperatura din mediu','Codul ADC maxim apare automat la 29,72 °C'],0,'În cele două secunde, corpul parcurge 1 − exp(−0,5) ≈ 39,3% din saltul de 12 °C. Maximul corpului este ≈29,72 °C. O rată mai mare de eșantionare urmărește mai bine acest răspuns.','ntc-dinamic','ntc-impuls',['impuls','Compară maximul corpului cu maximul mediului. Redu τ la 1 s și urmărește schimbarea.']],
 ['Ce măsurare verifică independent modelul β ajustat la 15 și 45 °C?',['O citire la 37 °C făcută separat','Citirea de la 15 °C folosită în ajustare','Diferența dintre cele două temperaturi de calibrare'],0,'La 37 °C, modelul β cu două puncte indică ≈36,879 °C în cazul cu rezistențe ideale și curbura activă. Coincidența exactă la 15 și 45 °C rezultă din metoda de ajustare.','ntc-calibrare','ntc-verificare',['verificare-37','Observă abaterea la 37 °C și la punctele limite ale ajustării.']],
 ['Ce se întâmplă în scenariul de 8 biți dacă estimezi 55 °C cu modelul Steinhart–Hart ajustat între 25 și 35 °C?',['Cei trei coeficienți fac abaterea exact zero la 55 °C','Estimarea este extrapolată și abaterile mici ale rezistențelor de calibrare pot avea efect mai mare','Intervalul de calibrare crește când ADC-ul are mai puțini biți'],1,'Cu punctele la 25, 30 și 35 °C, abaterea este ≈−2,126 °C la 55 °C. Cu punctele repartizate la 0, 25 și 60 °C și același ADC, abaterea este ≈+0,013 °C la 55 °C în același exemplu.','ntc-calibrare','ntc-extrapolare',['set-ingust','Compară setul îngust cu setul larg și urmărește statutul verificării.']],
 ['De ce codurile pentru LED aprins și LED stins pot fi egale chiar dacă fotodioda vede lumini diferite?',['TIA poate aduce ambele tensiuni la aceeași limită de ieșire','Curentul ADC ajunge direct în LED','Rezoluția ADC crește automat în lumină puternică'],0,'Cu LED-ul aprins, TIA ar trebui să coboare sub 0,15 V. Tensiunea se oprește la 0,15 V, unde ajunge și ieșirea cu LED stins în primul cadru. Cele două capturi au coduri egale.','ppg-tia','ppg-tia-coduri',['fond-puternic','Compară tensiunea cerută și codurile, apoi activează compensarea analogică la 6 µA.']],
 ['TIA livrează 1,65 V cu LED stins, iar ADC-ul are Vref = 1,50 V. Ce se întâmplă în acest model?',['TIA se oprește automat la 1,50 V','Captura cu LED stins apare cu codul maxim și afectează diferența digitală','Poți deduce exact 1,65 V din valoarea 4095'],1,'Ieșirea TIA este în intervalul lui de funcționare, însă 1,65 V depășește domeniul ADC. Schimbarea rezoluției modifică pasul, iar mărirea Vref poate readuce captura în domeniu.','ppg-tia','ppg-tia-adc',['limitare-adc','Compară codul și starea capturii cu LED stins la 1,50 și la 3,30 V.']],
 ['De ce curentul din coduri pentru canalul roșu poate ieși negativ când ambele capturi sunt luate foarte devreme?',['Fiecare captură încă păstrează o parte din tensiunea fazei precedente','Fotodioda își inversează curentul când LED-ul este stins','ADC-ul unipolar produce coduri negative'],0,'Imediat după comutare, tensiunea cu LED aprins este încă relativ mare, iar tensiunea cu LED stins este încă mică. Diferența stins minus aprins își poate inversa semnul.','ppg-captura','ppg-semn-captura',['devreme','Mută cele două capturi de la 10% la 96% și verifică semnul.']],
 ['Cu o fază de 2 ms și τ = 1 ms, când poți ajunge sub 1% din abaterea inițială?',['În ultima zecime a fazei','După aproximativ 0,46 ms','După aproximativ 4,61 ms, deci după capătul fazei'],2,'Abaterea scade ca exp(−t/τ), iar pragul cere τ·ln(100). La faze de 2 ms, un răspuns cu τ = 0,4 ms ajunge la prag după ≈1,84 ms.','ppg-captura','ppg-prag-captura',['faze-scurte','Compară apoi cu τ = 0,4 ms la aceeași durată a fazei.']],
 ['În exemplul cu joncțiunea la 100 °C, ce se întâmplă cu codul dacă activezi compensarea digitală fără să schimbi temperaturile sau ADC-ul?',['Codul rămâne același, iar indicația se schimbă','Codul se mărește cu 25','ADC-ul înjumătățește tensiunea de intrare'],0,'Corecția intră în calcul după ADC. De la același cod 2682, simulatorul indică aproximativ 75,94 °C cu compensarea oprită și 100,05 °C cu compensarea activă.','termocuplu-k','termocuplu-cod',['borne-25','Compară codul și corecția în mV înainte și după activare.']],
 ['Ce semn are tensiunea tip K la borne când joncțiunea de măsurare este la 5 °C și bornele sunt la 30 °C?',['Pozitiv, pentru că ambele temperaturi sunt peste zero','Negativ, pentru că E(5 °C) este mai mică decât E(30 °C)','Zero, pentru că materialele sunt aceleași'],1,'Semnalul de la borne este E(5 °C) − E(30 °C), adică aproximativ −1,005 mV. După compensare, indicația este apropiată de 5 °C.','termocuplu-k','termocuplu-semn',['polaritate','Verifică semnul pe schemă și poziția tensiunii pe scara bipolară.']],
 ['Ce efect are C_p la masă când cele două brațe sunt simetrice?',['Reduce amplitudinea semnalului la o deplasare dată și păstrează nulul la centru','Creează un semnal la centru','Modifică distanțele dintre electrozi'],0,'C_p se adaugă la numitor, iar numărătorul rămâne același. La centru, C₊ și C₋ sunt egale și diferența este zero.','capacitiv-citire','capacitiv-parazita',['la-masa','Schimbă poziția de la +300 µm la 0 µm și compară semnalul sincron.']],
 ['De ce mai poate rămâne o eroare la −400 µm după calibrarea în 0 și +400 µm?',['Electrodul se deplasează în timpul calibrării','Corecția liniară fixează cele două referințe, iar caracteristica afectată de paraziți se curbează','Captura B își pierde semnul întotdeauna'],1,'Calibrarea ajustează panta și zero-ul folosind cele două referințe. Capacitățile parazite schimbă și forma caracteristicii, astfel că pozițiile din afara referințelor pot păstra o abatere.','capacitiv-citire','capacitiv-reziduu',['verificare','Compară eroarea de la −400 µm cu cea de la +400 µm.']],
 ['Ce diferențiază pozițiile +3 și −3 mm într-un LVDT ideal, la aceeași excitație?',['Amplitudinea diferenței se dublează la stânga','Faza diferenței se schimbă cu 180°, la aceeași amplitudine','Diferența dispare la ambele poziții'],1,'La +3 mm, diferența are un coeficient în fază cu primarul de +0,72 V. La −3 mm, coeficientul este −0,72 V. Ambele semnale au amplitudinea de 0,72 V.','lvdt','lvdt-sens',['simetrie','Schimbă semnul poziției și compară amplitudinea cu ieșirea demodulată.']],
 ['Ce se întâmplă cu un reziduu pur în cuadratură la nul când referința demodulatorului trece de la 0° la 90°?',['Contribuția sa continuă trece de la zero la amplitudinea reziduului','Reziduul devine curent de excitație','Faza miezului se schimbă fizic'],0,'Termenul preluat este Q·sin φ. La 0° este zero, iar la 90° reziduul de 80 mV apare la ieșire ca 80 mV continui. Pentru setările exemplului, aceasta produce o indicație de aproximativ +0,333 mm la x = 0.','lvdt','lvdt-cuadratura',['nul-rezidual','Mută faza referinței de la 0° la 90° fără să miști miezul.']],
 ['Forța rămâne la 40 N, dar tensiunea piezoelectrică se apropie de zero. Ce se întâmplă în model?',['Sarcina stocată în condensatorul de reacție se descarcă prin rezistor','Forța scade în aceeași proporție','Senzorul generează o tensiune mai mare la frecvență zero'],0,'După frontul inițial, forța constantă nu mai furnizează curent de variație a sarcinii. Rețeaua de reacție descarcă tensiunea cu τ = R_F·C_F.','piezo-sarcina','piezo-scadere',['treapta','Păstrează forța și mută cursorul după o constantă de timp.']],
 ['Ce se schimbă dacă dublezi C_F și păstrezi R_F și aceeași treaptă de forță?',['Se dublează modulul saltului și frecvența de tăiere','Se dublează constanta de timp și se înjumătățește modulul saltului','Constanta de timp și saltul rămân identice'],1,'Saltul este −ΔQ/C_F, iar constanta de timp este R_F·C_F. La 400 pF, exemplul are un salt de −0,4 V și o constantă de timp de 2 s.','piezo-sarcina','piezo-condensator',['condensator','Compară circuitul de 400 pF cu varianta de 200 pF.']],
 ['Care este pasul dintre două indicații consecutive la numărarea directă într-o poartă ideală de 0,5 s?',['0,5 Hz','2 Hz','Depinde de câte perioade calculează metoda reciprocă'],1,'Un front în plus schimbă indicația cu 1/T_poartă, adică 2 Hz în acest exemplu.','frecventmetru','frecventmetru-pas',['poarta-lunga','Urmărește nivelurile de eroare din grafic și calculează diferența dintre ele.']],
 ['Ce numără metoda reciprocă din simulator când măsori durata a cinci perioade de intrare?',['Fronturile ceasului de referință','Cifrele din afișaj','Fronturile intrării dintr-o poartă de 100 ms'],0,'Intrarea definește începutul și sfârșitul celor cinci perioade. Numărul de fronturi ale ceasului dă durata măsurată.','frecventmetru','frecventmetru-reciproc',['o-perioada','Setează cinci perioade și urmărește rolurile celor două semnale în schemă.']],
 ['Dacă mărești numai CMRR-ul propriu al INA, ce se întâmplă cu diferența de 50 Hz creată deja la intrare de contactele inegale?',['Rămâne aceeași','Scade în același raport cu componenta de mod comun care trece prin INA','Se transformă din nou în mod comun'],0,'Contactele și rezistențele de intrare stabilesc cele două rapoarte de divizare. CMRR-ul propriu al INA reduce doar contribuția modului comun care ajunge încă în comun la pini.','ecg-contact','ecg-contact-cmrr',['asimetric','Treci de la 80 la 100 dB și citește separat cele două contribuții.']],
 ['Ce se schimbă dacă inversezi numai rezistențele de contact între cele două ramuri?',['Semnul ambelor contribuții se inversează','Semnul contribuției din contacte se inversează, iar contribuția din INA rămâne aceeași','Modul comun dispare la ambii pini'],1,'Se inversează diferența H₊ − H₋, iar media celor două rapoarte rămâne aceeași. Astfel, se schimbă semnul contribuției din contacte.','ecg-contact','ecg-contact-inversare',['inversat','Compară coeficienții semnați cu cei din Contacte asimetrice.']],
 ['La 10,16 V măsurați, U = 0,08 V și limita de sus la 10,20 V, ce spune regula cu trei rezultate?',['Declarat conform','Nedeterminat','Declarat neconform'],1,'Intervalul este [10,08 V, 10,24 V] și intersectează limita superioară. Regula didactică îl clasifică drept nedeterminat.','conformitate','conformitate-suprapunere',['citire-interna','Compară în grafic citirea cu intervalul rezultatului.']],
 ['Pentru toleranța 10 V ± 200 mV, ce rămâne din zona de acceptare cu gardă când U = 200 mV?',['Întregul interval de toleranță','Un interval de 200 mV','Un singur punct, la 10 V'],2,'Limitele [L + U, H − U] coincid la 10 V. În convenția exemplului, acel punct este inclus. La orice U mai mare, zona este vidă.','conformitate','conformitate-garda-vida',['acceptare-vida','Setează u_c la 100 mV și păstrează k = 2.']],
 ['De ce inversarea curentului indică 50 mΩ în exemplul cu două fire și Rₓ = 10 mΩ?',['Rezistența ambelor fire contribuie la căderea care își schimbă și ea semnul','Offsetul de 80 µV se dublează','Curentul real se înjumătățește'],0,'Citirea include 10 mΩ din rezistența de măsurat și 40 mΩ din fire. Inversarea anulează offsetul constant, iar căderea pe toate rezistențele din porțiunea citită contribuie la rezultat.','rezistenta-kelvin','kelvin-fire',['doua-fire','Mută punctele de citire la bornele rezistenței cu opțiunea Patru fire.']],
 ['Ce estimare compensează deriva liniară când intervalele dintre cele trei citiri diferă?',['Estimarea din V₁ singur','Delta care presupune intervale egale','Delta cu interpolare la momentul V₂'],2,'Cu intervale inegale, media simplă a capturilor pozitive corespunde mijlocului dintre V₁ și V₃. Interpolarea după timp estimează valoarea pentru +I la momentul exact al lui V₂.','rezistenta-kelvin','kelvin-interpolare',['intervale-inegale','Compară estimările la Δt₂ = 0,5 s și la 1 s.']],
 ['Ce efect are trecerea de la 8 la 12 biți asupra stabilizării condensatorului când circuitul și fereastra rămân aceleași?',['Condensatorul se încarcă mai repede','Eroarea analogică rămâne aceeași, iar pragul de ½ LSB scade','Modulul erorii de stabilizare crește automat'],1,'Curba RC depinde de surse, comutator, capacitate și timp. În acest model, rezoluția modifică numai pasul folosit la cuantizare și pragul exprimat în volți.','adc-stabilizare','adc-stabilizare-biti',['treizeci','Compară graficul și pragurile la 8 și la 12 biți.']],
 ['De ce poate fi captura B₂ mai apropiată de 2,8 V decât B₁?',['B₂ pornește de la tensiunea lăsată de B₁ pe condensator','Se inversează automat polaritatea canalului','B₂ folosește un ADC cu mai mulți biți'],0,'Condensatorul păstrează tensiunea obținută la B₁. În al doilea slot, acesta se încarcă din nou către aceeași sursă B. Un tur complet durează acum trei sloturi.','adc-stabilizare','adc-stabilizare-b2',['doua-sloturi-b','Compară tensiunea păstrată la B₁ cu tensiunea inițială a slotului B₂.']],

 ['CH1 are un minim de −0,5 V și un maxim de +2,5 V. Ce amplitudine și ce offset are sinusoida?',
  ['1 V și +1,5 V','1,5 V și +1 V','3 V și +1 V'],1,
  'Diferența dintre extreme este 3 V vârf-la-vârf. Jumătatea ei este amplitudinea de 1,5 V. Mijlocul dintre extreme este offsetul de +1 V.',
  'osciloscop','osc-amplitudine-offset',['sinus-125','Citește extremele CH1. Adu offsetul la zero și verifică ce se schimbă în grafic și ce se întâmplă cu Vpp.']],
 ['La 100 Hz, cu CH2 în avans de 90° față de CH1, cu cât mai devreme apare maximul corespunzător de pe CH2?',
  ['Cu 2,5 ms','Cu 5 ms','Cu 10 ms'],0,
  'Perioada este 10 ms. Un avans de 90° reprezintă un sfert de perioadă. La fază pozitivă, maximul CH2 apare mai devreme.',
  'osciloscop','osc-avans-ch2',['defazaj-timp','Compară maximele CH2 și CH1 din apropierea timpilor 0 și 2,5 ms, apoi schimbă semnul defazajului.']],
 ['FFT prelucrează 256 de eșantioane la 1 024 eșantioane/s. Ce distanță există între două linii consecutive?',
  ['0,25 Hz','256 Hz','4 Hz'],2,
  'Pasul este fₛ/N = 1 024/256 = 4 Hz. Fereastra durează N/fₛ = 0,25 s, iar pasul este inversul acestei durate.',
  'spectru','fft-pas-frecventa',['armonici','Deschide cititorul de coordonate, selectează Linii FFT și parcurge două poziții consecutive.']],
 ['Cu o fereastră dreptunghiulară, de ce sinusul de 22 Hz produce linii vizibile atât la 20 Hz, cât și la 24 Hz?',
  ['Pentru că 20 și 24 Hz sunt armonici ale sinusului de 22 Hz','Pentru că fereastra conține 5,5 perioade, iar 22 Hz cade între două linii FFT','Pentru că frecvența de eșantionare este prea mică'],1,
  'În 0,25 s, tonul de 22 Hz parcurge 5,5 perioade. Cu această fereastră, contribuția unui ton nealiniat apare în mai multe linii FFT.',
  'spectru','fft-scurgere-22',['scurgere-22','Compară marcajul de 22 Hz cu liniile din jur. În scenariul de 20 Hz, urmărește cum se concentrează amplitudinea pe o singură linie.']],
 ['La 20 Hz și aceeași amplitudine la vârf, care formă de undă are armonica de 60 Hz cea mai mare în simulator?',
  ['Dreptunghiulară','Triunghiulară','Sinusoidală'],0,
  '60 Hz este armonica a treia. În modelele simetrice, armonicile impare scad cu ordinul la dreptunghi și cu pătratul ordinului la triunghi. Sinusul ideal are doar fundamentala.',
  'spectru','fft-armonica-a-treia',['dreptunghi','Păstrează frecvența și vârful, schimbă forma de undă și compară indicatorul Armonica a 3-a.']],
 ['Un sinus de 50 Hz este eșantionat la 100 Hz. La ce fază inițială cad toate eșantioanele pe zero?',
  ['La 90°','La 45°','La 0°'],2,
  'Între două eșantioane trece o jumătate de perioadă. Pornind din trecerea prin zero, fiecare punct cade tot la zero. La 90°, punctele alternează între cele două vârfuri.',
  'alias','alias-nyquist-faza',['nyquist-zero','Urmărește punctele eșantionate la 0° și 90°, cu aceeași frecvență analogică.']],

 ['Pentru răspunsul RLC la treaptă, ce se schimbă când treci de la ζ = 0,25 la ζ = 1, păstrând K = 1?',
  ['Ieșirea finală se dublează','Depășirea dispare, iar ieșirea finală rămâne 1 V','Oscilațiile persistă, iar ieșirea finală scade'],1,
  'Amortizarea critică din model produce o apropiere monotonă de valoarea finală. Câștigul K fixează nivelul final pentru aceeași treaptă de intrare.',
  'dinamic','dinamic-amortizare-depasire',['amortizare','Compară curba RLC și indicatorul Depășire ordin II cu scenariul de amortizare critică.']],
 ['Pentru un RC trece-jos și un RC trece-sus evaluați la frecvența lor comună de tăiere, cum se compară ieșirile în regim permanent?',
  ['Au aceeași amplitudine. FTJ întârzie, iar FTS este în avans.','FTJ are amplitudine dublă și ambele întârzie.','Au aceeași amplitudine și ambele sunt în fază cu intrarea.'],0,
  'La această frecvență, ambele module sunt 1/√2. Ieșirea FTJ, pe condensator, are faza −45°. Ieșirea FTS, pe rezistor, are faza +45°.',
  'filtre','filtru-rc-faza-taiere',['ftj-timp-159','Citește amplitudinea și faza la 159 Hz. Comută pe FTS și urmărește poziția maximelor față de sinusul de intrare.']],
 ['Un filtru trece-bandă are f₀ = 200 Hz. Cum se schimbă lățimea la −3 dB când Q crește de la 2 la 4?',
  ['Crește de la 100 la 200 Hz','Rămâne la 100 Hz','Scade de la 100 la 50 Hz'],2,
  'Lățimea la −3 dB este f₀/Q în model. Dublarea lui Q înjumătățește lățimea, iar centrul rămâne la 200 Hz.',
  'filtre','filtru-trece-banda-q',['ftb-centru','Treci pe Câștig și compară lățimea și pozițiile celor două praguri la Q = 2 și Q = 4.']],
 ['În filtrul ideal oprește-bandă, ce se întâmplă când frecvența sinusului este exact f₀?',
  ['Semnalul trece fără atenuare','Amplitudinea ieșirii este zero, iar faza ei este nedefinită','Ieșirea are 0,707 din amplitudinea intrării'],1,
  'Funcția de transfer are un zero la f₀. În timp, ieșirea sinusoidală dispare și nu mai există o fază de citit față de intrare.',
  'filtre','filtru-opreste-banda-nul',['fob-centru','Compară urmele la 200 Hz. Mută frecvența sondată de o parte și de cealaltă a centrului ca să vezi reapariția ieșirii.']],
 ['Un inversor cu G = −10 V/V are ieșirea limitată la ±3 V. Peste ce modul al tensiunii de intrare apare plafonarea?',
  ['0,30 V','3 V','30 V'],0,
  'Pe porțiunea liniară, modulul ieșirii cerute este 10·|Uᵢ|. La |Uᵢ| = 3/10 V, ieșirea ajunge la limită. Peste acest prag, rămâne la unul dintre cele două plafoane.',
  'ao','ao-prag-limitare',['prag-transfer','Urmărește locul unde dreapta se frânge. Compară intrarea la prag cu vârful efectiv de 0,4 V.']],
 ['La INA, cu A_d = 100 V/V, CMRR = 60 dB și 0,5 V vârf de mod comun, cât este vârful reziduului de mod comun?',
  ['0,5 mV','500 mV','50 mV'],2,
  'Un CMRR de 60 dB înseamnă un raport de 1 000 între câștiguri. Câștigul de mod comun este 100/1 000 = 0,1 V/V. La 0,5 V la intrare rămân 0,05 V, adică 50 mV.',
  'ina','ina-reziduu-calcul',['cmrr-60','Alege Reziduu de mod comun și compară valoarea citită cu vârful util produs de intrarea diferențială de 1 mV.']]
];

const resources = [
 ['Instrumente','Impedanța sursei și timpul de achiziție ADC','Microchip · Condensatorul de captură, tensiunea rămasă și contribuția impedanței la eroarea de stabilizare.','https://onlinedocs.microchip.com/oxy/GUID-CDC7FB8C-8AE7-4D58-956F-BD0E8F76F317-en-US-2/GUID-8C0F2053-AC7F-4381-8A01-3025E69D28AA.html',['adc-stabilizare','scurt']],
 ['Instrumente','Inversarea curentului și metoda delta','Tektronix / Keithley · Măsurarea rezistențelor mici în prezența tensiunilor termoelectrice.','https://www.tek.com/en/blog/low-resistance-measurement-sourcemeter-do-i-use-current-reversal-offset-compensation-or-delta-m',['rezistenta-kelvin','offset-constant']],
 ['Metrologie','Incertitudinea în evaluarea conformității','JCGM 106 · Limite de toleranță, reguli de acceptare și benzi de gardă.','https://www.bipm.org/documents/20126/2071204/JCGM_106_2012_E.pdf/fe9537d2-e7d7-e146-5abb-2649c3450b25#page=30',['conformitate','citire-interna']],
 ['Instrumente','Măsurarea digitală a frecvenței','Keysight · Numărarea directă, metoda reciprocă și rolul bazei de timp.','https://www.keysight.com/blogs/en/tech/educ/2023/frequency-counter-essential-guide',['frecventmetru','o-perioada']],
 ['Metrologie','Corecții și incertitudine combinată','NIST · Relația dintre corecția unui efect sistematic și incertitudinea standard asociată.','https://www.nist.gov/pml/nist-technical-note-1297/nist-tn-1297-5-combined-standard-uncertainty',['incertitudine','etalon-corectat']],
 ['Metrologie','Vocabularul internațional de metrologie','BIPM / JCGM · Termenii pentru măsurand, exactitate, precizie, calibrare și incertitudine.','https://jcgm.bipm.org/vim/en/','erori'],
 ['Metrologie','Evaluarea incertitudinii','NIST · Distincția dintre evaluările de tip A și tip B.','https://pml.nist.gov/cuu/Uncertainty/basic.html','incertitudine'],
 ['Metrologie','Sistemul internațional de unități','BIPM · Unități SI și referințe pentru exprimarea rezultatelor.','https://www.bipm.org/en/measurement-units/','static'],
 ['Metrologie','Bugetul de incertitudine','NIST · Coeficienți de sensibilitate și contribuții la incertitudinea rezultatului.','https://itl.nist.gov/div898/handbook/mpc/section5/mpc56.htm','incertitudine'],
 ['Metrologie','Curba de calibrare și conversia inversă','NIST · Construirea unei relații de calibrare, verificarea modelului și folosirea lui la citiri ulterioare.','https://itl.nist.gov/div898/handbook/mpc/section3/mpc36.htm','calibrare-presiune'],
 ['Metrologie','Intervalul unei valori obținute prin calibrare','NIST · Din banda de predicție a indicației la intervalul mărimii măsurate.','https://itl.nist.gov/div898/handbook/pmd/section5/pmd521.htm','calibrare-presiune'],
 ['Metrologie','Răspunsul de ordinul I la treaptă','MIT OpenCourseWare · Răspunsul exponențial, constanta de timp și legătura cu timpul de creștere.','https://ocw.mit.edu/courses/2-004-systems-modeling-and-control-ii-fall-2007/lecture07.pdf',['identificare-tau','referinta']],
 ['Metrologie','Caracterizarea statică a traductoarelor','NBS · Histerezisul și abaterea de la o dreaptă definită, ilustrate pentru traductoare de presiune.','https://nvlpubs.nist.gov/nistpubs/Legacy/TN/nbstechnicalnote411.pdf#page=9',['histerezis-masurat','ramuri-simetrice']],
 ['Instrumente','Măsurarea răspunsului unui filtru RC','MIT OpenCourseWare · Demonstrație cu analizorul de semnal și diagramele de amplitudine și fază.','https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/resources/demo_20/',['bode-masurat','ftj']],
 ['Simulatoare','Tinkercad Circuits','Autodesk · Construiește și simulează circuite virtuale. Editorul de proiecte cere autentificare.','https://www.tinkercad.com/circuits','divizor'],
 ['Simulatoare','Circuit Construction Kit · c.c.','PhET · Explorează curentul și tensiunile în circuite de curent continuu.','https://phet.colorado.edu/en/simulations/circuit-construction-kit-dc-virtual-lab','indirect'],
 ['Simulatoare','Circuit Construction Kit · c.a.','PhET · Explorează circuite de curent alternativ.','https://phet.colorado.edu/en/simulations/circuit-construction-kit-ac-virtual-lab','impedanta'],
 ['Simulatoare','CircuitJS','Falstad · Simulare de circuite în browser.','https://falstad.com/circuit/','filtre'],
 ['Simulatoare','LTspice','Analog Devices · Simulator SPICE instalabil.','https://www.analog.com/en/resources/design-tools-and-calculators/ltspice-simulator.html','ao','Vezi pagina de instalare'],
 ['Simulatoare','Wokwi','Simulare cu microcontrolere și periferice.','https://wokwi.com/','achizitie'],
 ['Simulatoare','Derivații bipolare ECG','IIT Roorkee · Laborator virtual pentru derivațiile I, II și III, cu explicații și exerciții.','https://bmi-iitr.vlabs.ac.in/exp/bipolar-limb-leads/',['ecg-derivatii','suma']],
 ['Instrumente','Contactele electrozilor și mod comun în ECG','Texas Instruments · Impedanța de contact, încărcarea intrărilor și conversia perturbației comune în semnal diferențial.','https://www.ti.com/document-viewer/lit/html/SSZT145/GUID-C86341CE-C0FB-4F52-94D0-A690E9B902D8',['ecg-contact','asimetric']],
 ['Simulatoare','Poziționarea electrozilor EEG','IIT Roorkee · Laborator virtual despre poziționarea electrozilor prin sistemul 10–20.','https://bmi-iitr.vlabs.ac.in/exp/electrode-position-electroencephalogram/','eeg-montaj'],
 ['Instrumente','Phyphox','RWTH Aachen · Aplicație pentru experimente cu senzorii telefonului.','https://phyphox.org/','senzori'],
 ['Instrumente','Punți rezistive','Analog Devices · Măsurarea semnalelor mici furnizate de punți.','https://www.analog.com/en/resources/technical-articles/resistive-bridge-basics-part-one--maxim-integrated.html','punte'],
 ['Instrumente','Introducere în amplificatoarele operaționale','All About Circuits · Lecție video despre AO, în engleză.','https://www.allaboutcircuits.com/video-tutorials/op-amp-basics-introduction-to-the-operational-amplifier/','ao','Vezi lecția video'],
 ['Instrumente','ADS1292R','Texas Instruments · Exemplu de circuit de achiziție a semnalelor biomedicale.','https://www.ti.com/product/ADS1292R','ecg'],
 ['Instrumente','Filtre anti-aliasing înainte de ADC','Analog Devices · Suprapunerea spectrală și rolul filtrării analogice înainte de achiziție.','https://www.analog.com/en/resources/technical-articles/2022/07/16/07/32/guide-to-antialiasing-filter-basics.html',['anti-alias','analogic']],
 ['Instrumente','CN0355 · lanț de achiziție pentru punți','Analog Devices · Exemplu de circuit cu referință comună și canal separat pentru compensarea termică.',cn0355Source,'presiune-lant','Deschide nota de aplicație (PDF)'],
 ['Instrumente','Termistor și ADC cu referință comună','Analog Devices · Divizor rezistiv și calculul rezistenței din cod.','https://www.analog.com/en/resources/design-notes/a-simple-thermistor-interface-to-an-adc.html',['ntc-lant','raport']],
 ['Instrumente','Constanta termică a unui termistor','Murata · Răspunsul exponențial la o treaptă de temperatură și pragul de 63,2%.','https://www.murata.com/en-global/support/faqs/thermistor/ntc/char/0007',['ntc-dinamic','treapta']],
 ['Metrologie','Calibrarea sondelor cu termistor','NIST · Un sistem de monitorizare a temperaturii calibrat prin comparație cu un termometru de referință.','https://www.nist.gov/publications/design-construction-and-calibration-temperature-monitoring-system-resistance-standards','ntc-calibrare'],
 ['Instrumente','AFE4404 · achiziție optică','Texas Instruments · Exemplu de circuit cu faze pentru LED și fond ambiental.','https://www.ti.com/product/AFE4404',['ppg-dual','cronograma']],
 ['Instrumente','Etaj optic cu TIA și DAC de compensare','Texas Instruments · Arhitectura receptorului pentru PPG cu anularea componentei continue la intrare.','https://www.ti.com/document-viewer/lit/html/SBAA566/GUID-E7D7551F-0BC6-4C71-B6FA-95A16E921BFE',['ppg-tia','compensare-tia']],
 ['Instrumente','Secvențierea ferestrelor de captură optică','Texas Instruments · Figura 24 din fișa AFE4404 arată cele patru faze de eșantionare și conversie.','https://www.ti.com/lit/ds/symlink/afe4404.pdf#page=15',['ppg-captura','devreme'],'Vezi cronograma (PDF)'],
 ['Metrologie','Funcții de referință pentru termocupluri','NIST · Ecuații și tabele temperatură–tensiune pe scara ITS-90, inclusiv pentru tipul K.','https://www.nist.gov/publications/temperature-electromotive-force-reference-functions-and-tables-letter-designated','termocuplu-k'],
 ['Instrumente','Circuite de citire pentru senzori capacitivi','Bernhard Boser · În lista de prezentări UC Berkeley, deschide Capacitive Interface Electronics.','https://people.eecs.berkeley.edu/~boser/presentations/index.html','capacitiv-citire','Vezi lista prezentărilor'],
 ['Instrumente','Traductoare de poziție LVDT','TE Connectivity · Primarul, secundarele și schimbarea fazei la trecerea prin nul.','https://www.te.com/en/products/sensors/position-sensors/resources/lvdt-tutorial.html','lvdt'],
 ['Instrumente','Condiționarea semnalului piezoelectric','PCB Piezotronics · Constanta de descărcare, răspunsul la treaptă și limita inferioară a benzii.','https://www.pcb.com/resources/technical-information/signal-conditioning-basics','piezo-sarcina'],
 ['Instrumente','Doppler pulsat · unghi și rata impulsurilor','University of Michigan · Relațiile Doppler, eșantionarea și compromisul dintre adâncime și viteza măsurabilă.','https://socr.umich.edu/BPAD1/BPAD1_notes/BPAD1_Chap03_UltrasoundPhotoacoustic.html','doppler'],
 ['Instrumente','Ecografie · emisie, recepție și adâncime','OpenStax · Secțiune despre reflexia ultrasunetelor și legătura dintre timpul de întoarcere al ecoului și adâncime.','https://openstax.org/books/college-physics-2e/pages/17-7-ultrasound',['ecografie','scurt'],'Citește explicația impuls–ecou'],
 ['Instrumente','Senzor electrochimic de glucoză · exemplu de CGM','FDA · Documentație tehnică privind sonda enzimatică, măsurarea din lichidul interstițial și curentul rezultat.','https://www.accessdata.fda.gov/cdrh_docs/reviews/K234070.pdf#page=5','cgm','Deschide PDF-ul'],
 ['Instrumente','WFDB · instrumente pentru semnale biomedicale','PhysioNet · Pachet instalabil pentru lucrul cu înregistrări și adnotări, inclusiv din MIT-BIH.','https://physionet.org/content/wfdb/10.7.0/','ecg'],
 ['Date biomedicale','MIT-BIH Arrhythmia Database','PhysioNet · Bază de date ECG adnotată pentru exerciții de procesare.','https://physionet.org/content/mitdb/1.0.0/',['ecg','prezentare-adc'],'Vezi setul de date'],
 ['Date biomedicale','PTB-XL','PhysioNet · Colecție de înregistrări ECG cu 12 derivații.','https://physionet.org/content/ptb-xl/1.0.3/',['ecg-derivatii','suma'],'Vezi setul de date'],
 ['Date biomedicale','EEG Motor Movement/Imagery','PhysioNet · Semnale EEG pentru experimente de analiză.','https://physionet.org/content/eegmmidb/1.0.0/',['eeg-montaj','bipolar'],'Vezi setul de date'],
 ['Date biomedicale','LightWAVE','PhysioNet · Vizualizează și inspectează semnale disponibile online.','https://physionet.org/lightwave/',['ecg','prezentare-intrare'],'Deschide vizualizatorul'],
 ['Lecturi biomedicale','Pigmentarea pielii și pulsoximetria','JMIR · Revizuire despre acuratețea măsurărilor optice.','https://doi.org/10.2196/62769','ppg'],
 ['Lecturi biomedicale','Monitorizarea minim invazivă și neinvazivă a glucozei','Min și colab. · Sensors & Diagnostics, 2025 · Principii, limite și comercializare · DOI 10.1039/D4SD00360H.','https://pubs.rsc.org/zh-tw/content/articlepdf/2025/sd/d4sd00360h#page=1','cgm','Deschide PDF-ul în engleză'],
 ['Lecturi biomedicale','Tomografia de impedanță electrică','Sensors · Principii de măsurare și monitorizare pulmonară.','https://doi.org/10.3390/s24144539','eit'],
 ['Lecturi biomedicale','Calibrarea pneumotahografului','Journal of Applied Physiology · Diferența de presiune, debitul și obținerea unei curbe de calibrare. Rezumat și figuri în PubMed.','https://pubmed.ncbi.nlm.nih.gov/31487222/','spirometrie','Vezi fișa PubMed'],
 ['Lecturi biomedicale','Evaluarea măsurărilor Apple Watch','Lambe și colab. · npj Digital Medicine, 2026 · Revizuire sistematică și meta-analiză. Text integral cu acces liber la editor.','https://www.nature.com/articles/s41746-025-02238-1.pdf','ppg','Deschide articolul (PDF)'],
 ['Bibliografie de curs','Senzori biomedicali și instrumentație','Serițan, Adochiei, Argatu și Cepișcă · Politehnica Press, 2015 · ISBN 978-606-515-650-0.','','rtd'],
 ['Bibliografie de curs','Măsurări electrice și electronice','Mihai și Liliana Miron · Editura Academiei Forțelor Aeriene, 2003.','','indirect'],
 ['Bibliografie de curs','Modern Electrical & Electronic Measurement Labs','Serițan, Voicilă, Vîlciu și Enache · Politehnica Press, 2026 · ISBN 978-630-339-035-2.','','osciloscop']
];



const chapterExamples = [
 ['Presiunea într-un circuit pneumatic','Măsurandul este diferența de presiune, în kPa. La 50 kPa, 25 °C și 5 V de excitație, puntea piezorezistivă produce 5 mV. Amplificatorul cu câștig 200 duce semnalul la 1 V. ADC-ul bipolar ideal de 12 biți din simulare are coduri crescătoare de la −2,5 V inclusiv până la +2,5 V exclusiv, cu 0 V la mijlocul domeniului. Pentru 1 V, codul este 2867. Urmărește în schemă cum se schimbă unitatea de la un bloc la altul.',[['presiune-lant','50-kpa']]],
 ['De la oscilogramă la mărimile semnalului','O sinusoidă cu minim −0,5 V și maxim 2,5 V are offsetul (2,5 − 0,5)/2 = 1 V și amplitudinea (2,5 + 0,5)/2 = 1,5 V. Cursoarele sunt la două maxime consecutive ale CH1, la 2 și 10 ms. Diferența de 8 ms dă frecvența de 125 Hz.',[['osciloscop','sinus-125']]],
 ['Extinderea domeniului unui aparat analogic','Mecanismul are Rm = 100 Ω și Im = 1 mA la capăt de scară. Ca ampermetru de 10 mA, șuntul preia 9 mA la 0,1 V, deci Rș ≈ 11,11 Ω. Ca voltmetru de 10 V, rezistența adițională preia 9,9 V la 1 mA, deci Ra = 9,9 kΩ. În modelul liniar, la jumătate de scară curenții și tensiunile se înjumătățesc în același montaj.',[['aparate','sunt-10-ma'],['aparate','voltmetru-10-v']]],
 ['Interpretarea specificației unui multimetru','Pe domeniul de 2 V cu 2000 de counts, pasul afișat este 1 mV. Pentru o indicație de 1,234 V și o specificație de ±(0,5% din citire + 2 cifre), limita este ±(6,17 + 2) mV = ±8,17 mV. În grafic, cei doi termeni sunt egali la o indicație de ±0,400 V. La această citire, fiecare contribuie cu 2 mV la limita totală de ±4 mV.',[['multimetru','specificatie'],['multimetru','specificatie-termeni']]],
 ['Citiri repetate și referință','Un instrument citește în medie 10,05 V la o referință de 10,00 V. Eroarea estimată este +0,05 V, adică +0,5% din referință. O dispersie de ordinul milivolților nu elimină această deplasare.',[['erori','abatere-005']]],
 ['Determinarea unei valori prin echilibru','În puntea Wheatstone, R₁ = 1000 Ω, R₂ = 330 Ω și R₃ = 1000 Ω. La nul, Rx = R₂R₃/R₁ = 330 Ω. La excitația de 5 V, ambele noduri mediane sunt la aproximativ 1,241 V. Detectorul citește diferența dintre ele, adică 0 V.',[['punte','echilibru-330']]],
 ['Sensibilitate statică și constantă de timp','Pentru caracteristica y = x + 0,2x², panta este 1 V/u.a. în origine și 1,2 V/u.a. la x = 0,5. Pe intervalul de intrare [−1, +1], dreapta prin capete este y = x + 0,2, astfel că abaterea curbei față de dreaptă este −0,2 V la x = 0. Din măsurările făcute în ambele sensuri, poți calcula separat și histerezisul. Un sistem de ordinul I parcurge 1 − e⁻¹ ≈ 0,632 din variația finală după un timp τ de la treaptă.',[['static','curba-fara-histerezis'],['static','abatere-capete'],['histerezis-masurat','ramuri-simetrice'],['dinamic','treapta'],['identificare-tau','captura-rara']]],
 ['Ce se vede la frecvența de tăiere','Un RC cu R ≈ 10 kΩ și C = 100 nF are f_c ≈ 159 Hz. La f_c, câștigul este 1/√2 din valoarea de bandă (−3,01 dB relativ). În FTJ, ieșirea se măsoară pe condensator și întârzie cu 45°. În FTS, ieșirea se măsoară pe rezistor și este în avans cu 45°. Reconstruiește apoi diagrama Bode dintr-o baleiere de măsurări.',[['filtre','ftj-159'],['filtre','ftj-timp-159'],['filtre','fts-timp-159'],['bode-masurat','ftj']]],
 ['Câștig și domeniu de ieșire','Un inversor cu Rin = 10 kΩ și Rf = 100 kΩ cere −4 V la ieșire când intrarea trece prin +0,4 V. Cu excursia limitată la ±3 V, ieșirea se taie la −3 V în acel punct. Tăierea începe când modulul intrării depășește 0,30 V. Compară schema la 0° și 90°, apoi localizează pragul pe caracteristica de transfer.',[['ao','saturatie'],['ao','prag-transfer']]],
 ['De la tensiune la cod și înapoi','Pentru 8 biți și Vref = 3 V, pasul este ≈11,719 mV. La 1,45 V, ADC selectează codul 123 (01111011), cu pragurile de ≈1,44141 V și ≈1,45313 V. Graficul ADC arată mijlocul intervalului, ≈1,44727 V. În SAR, după prima probă respinsă, rămâne intervalul [0 V, 1,50 V). După opt comparații rămâne intervalul codului 123. DAC-ul din exemplu reconstruiește pragul inferior, ≈1,44141 V. Diferența dintre cele două niveluri este jumătate de pas.',[['adc','cod-123'],['sar','cod-123'],['dac','cod-123']]],
 ['Deplasarea unei armături','Dacă un condensator plan cu arie fixă are distanța inițială de 1 mm, apropierea armăturilor cu 0,2 mm reduce distanța la 0,8 mm. În aproximația plană, capacitatea crește cu 25%. Cu două armături fixe opuse, a doua capacitate scade la ≈83,33% din nominal. Raportul diferență / sumă dă +0,20 pentru +0,2 mm și −0,20 pentru −0,2 mm. Aici, condiționerul scalează raportul cu 1 V.',[['senzori','armaturi'],['senzori','capacitiv-diferential']]],
 ['Citirea temperaturii cu Pt100 și NTC','Pentru Pt100 la 37 °C, modelul liniar dă 114,245 Ω. Două fire de 1 Ω duc citirea la 116,245 Ω, adică o abatere de aproximativ +5,2 °C. În montajul cu trei fire, compensarea cere R₁ = R₂. Cu R₁ = 1 Ω și R₂ = 1,4 Ω, abaterea este ≈−1,04 °C. În divizorul cu NTC la 25 °C, două rezistențe egale de 10 kΩ dau 1,65 V la o excitație de 3,3 V dacă neglijăm autoîncălzirea. Raportul 0,5 determină codul 2048 la 12 biți cu referință proporțională.',[['rtd','doua-fire'],['rtd','trei-fire-neegale'],['ntc-lant','raport']]],
 ['Timpul atribuit eșantioanelor','La 100 eșantioane/s, media mobilă pe 9 puncte are o întârziere de grup de 40 ms. La aplicarea unei trepte de 1 V, ieșirea urcă de la 1/9 V la t = 0 până la 1 V la 80 ms. Într-un lanț cu un ADC, 240 conversii/s și patru canale, rata pe canal este 60 eșantioane/s. Sloturile ADC sunt separate cu 4,17 ms. CH4 este capturat cu 12,5 ms după CH1 la scanarea pe rând. Cu S/H simultan, capturile coincid și sloturile rămân aceleași.',[['mediere','treapta-9'],['mediere','raspuns-in-frecventa'],['achizitie','scanare-secventiala'],['achizitie','scanare-simultana']]],
 ['Raportarea unei măsurări','Pentru 16 citiri sintetice, simulatorul estimează u_A ≈ 0,0314 V. O limită uniformă de ±0,07 V dă u_B ≈ 0,0404 V. Pentru componente independente, u_c ≈ 0,0512 V. Cu factorul de acoperire k = 2, U ≈ 0,1024 V. Indicația medie și incertitudinea extinsă, rotunjite la aceeași poziție zecimală, se raportează ca (10,01 ± 0,10) V. Păstrează k = 2 împreună cu rezultatul. În exemplul de presiune, explorează separat cum obții funcția care convertește indicația în mărimea măsurată.',[['incertitudine','raportare'],['incertitudine','mai-multe-citiri'],['calibrare-presiune','curbura']]]
];


const simulationTerms={
 'adc-stabilizare':'ADC sample and hold condensator captură stabilizare timp achiziție comutator impedanță sursă multiplexor canal precedent settling jumătate LSB',
 'rezistenta-kelvin':'rezistență mică milohm Kelvin patru fire două fire current reversal delta inversarea curentului offset termoelectric derivă interpolare',
 conformitate:'toleranță limită bandă de gardă decizie acceptare conformitate rezultat nedeterminat incertitudine extinsă',
 frecventmetru:'frecvență perioadă fronturi numărător poartă bază de timp ceas referință cronogramă rezoluție numărare reciprocă',
 osciloscop:'osc oscilogramă scope perioadă amplitudine măsurare fază lissajous xy',
 spectru:'fourier fft armonici fundamentală hann scurgere spectrală fereastră bin',
 alias:'nyquist shannon frecvență aparentă repliare subeșantionare',
 'anti-alias':'nyquist shannon suprapunere spectrală FTJ trece jos low pass prefiltrare',
 rms:'valoare eficace true rms voltmetru redresare',
 indirect:'metoda U I ampermetru voltmetru amonte aval încărcare',
 divizor:'divizor tensiune raport rezistențe rezistiv efect de sarcină',
 aparate:'șunt shunt galvanometru ampermetru voltmetru capăt de scară depășire domeniu rezistență adițională',
 multimetru:'dmm conturi counts cifre precizie exactitate domeniu',
 impedanta:'rezonanță reactanță impedanță complexă rlc lățime bandă factor calitate 3 db',
 punte:'wheatstone punte rezistivă echilibru detector de nul',
 'presiune-lant':'piezorezistiv presiune membrană punte ratiometric raportometric',
 'calibrare-presiune':'calibrare traductor regresie dreaptă pantă sensibilitate offset reziduu conversie inversă kPa bandă predicție interval presiune incertitudine',
 spirometrie:'pneumotahograf debit respirator integrare volum corecție de zero',
 hay:'punte Hay inductanță bobină factor de calitate',
 static:'pantă sensibilitate histerezis offset nelinearitate',
 'histerezis-masurat':'histerezis ramuri caracteristică statică linearitate neliniaritate deplasare sensibilitate interpolare',
 dinamic:'treaptă RC RLC amortizare depășire timp de creștere constantă de timp',
 'identificare-tau':'ordinul I treaptă RC constantă de timp tau 63,2% răspuns exponențial creștere liniarizare reziduuri interpolare',
 filtre:'FTJ FTS FTB FOB trece jos trece sus trece bandă oprește bandă Bode',
 'bode-masurat':'bode baleiere frecvență tăiere cutoff decibeli dB câștig fază decalaj osciloscop măsurători',
 ao:'op amp opamp amplificator operațional inversor neinversor repetor clipping',
 ina:'amplificator de instrumentație rejecție mod comun cmrr zgomot',
 adc:'CAD convertor analog digital cuantizare rezoluție biți clipping cod',
 sar:'ADC CAD aproximații succesive comparator registru biți',
 dac:'CDA convertor digital analog rețea R2R reconstrucție',
 erori:'abatere offset eroare sistematică precizie repetabilitate',
 incertitudine:'tip A tip B factor de acoperire abatere standard corecție etalon certificat buget citiri proprii csv',
 'pt100-lant':'RTD temperatură calibrare două fire patru fire',
 'ntc-lant':'termistor NTC beta temperatură autoîncălzire disipare divizor ratiometric raportometric',
 'ntc-dinamic':'termistor NTC temperatură inerție sondă constantă termică tau răspuns la treaptă impuls mediere afișaj captură',
 'ntc-calibrare':'termistor NTC beta coeficienti Steinhart Hart calibrare extrapolare interpolare abateri temperatura rezistenta cuantizare',
 'termocuplu-k':'termocuplu termoelectric Seebeck tip K ITS-90 joncțiune rece compensare borne izoterme temperatură',
 rtd:'pt100 termorezistență temperatură conductor două fire trei fire patru fire kelvin compensare',
 senzori:'deplasare armături capacitiv rezistiv inductiv întrefier diferențial diferență sumă',
 'capacitiv-citire':'capacitiv capacitanță plăci electrozi deplasare divizor capacitiv excitație diferențială demodulare zero calibrare paraziți',
 lvdt:'deplasare miez traductor inductiv transformator diferențial nul fază amplitudine demodulare sincronă cuadratură',
 'piezo-sarcina':'piezoelectric cuarț sarcină charge amplifier forță presiune dinamică reacție RC descărcare caracteristică trece sus',
 'ecg-contact':'ECG EKG electrozi contact piele rezistență impedanță intrare dezechilibru CMRR mod comun artefact 50 Hz',
 'ecg-derivatii':'EKG electrocardiografie einthoven derivații I II III',
 ecg:'EKG electrocardiografie 50 Hz zgomot clipping domeniu ADC CMRR',
 'eeg-montaj':'electroencefalografie EEG 50 Hz alfa spectru clipit bipolar referință',
 ppg:'fotopletismografie pulsoximetrie puls fotodetector artefact mișcare',
 'ppg-dual':'fotopletismografie pulsoximetrie LED roșu infraroșu IR lumină ambientală',
 'ppg-tia':'fotodiodă fotodetector transimpedanță TIA compensare ambientală DAC ADC saturație limitare PPG pulsoximetrie',
 'ppg-captura':'PPG fotodiodă LED TIA cronogramă comutare moment captură tranzitoriu stabilizare timp de așezare bandă ADC',
 cgm:'glucoză glicemie interstițiu mediere monitorizare senzor electrochimic',
 ecografie:'ultrasunete reflectoare anvelopă timp de zbor rezoluție axială',
 doppler:'ultrasunete viteză curgere PRF aliasing nyquist poartă',
 achizitie:'multiplexor mux canale scanare decalaj eșantionare',
 mediere:'medie mobilă netezire zgomot întârziere de grup filtru digital',
 lcr:'inductanță capacitate rezistență ohmmetru măsurare directă admitanță impedanță complexă fază',
 'punte-ca':'punte CA maxwell wien de sauty inductanță capacitate echilibru nul',
 'ao-dif':'opamp diferențial rejecție mod comun mismatch rapoarte rezistențe',
 eit:'tomografie de impedanță electrică electrozi conductivitate reconstrucție'
};

const labScenarios={
 'achizitie-stabilizare':[[['adc-stabilizare','scurt']],[['adc-stabilizare','sursa-joasa'],['adc-stabilizare','scurt']],[['adc-stabilizare','treizeci'],['adc-stabilizare','patruzeci-cinci']],[['adc-stabilizare','un-slot-b'],['adc-stabilizare','doua-sloturi-b']]],
 'rezistente-mici':[[['rezistenta-kelvin','doua-fire']],[['rezistenta-kelvin','offset-constant']],[['rezistenta-kelvin','deriva-liniara'],['rezistenta-kelvin','intervale-inegale']],[['rezistenta-kelvin','deriva-curbata'],['rezistenta-kelvin','intervale-scurte']]],
 'decizie-conformitate':[[['incertitudine','raportare'],['conformitate','din-buget']],[['conformitate','citire-interna']],[['conformitate','suprapunere'],['conformitate','exterior'],['conformitate','atingere']],[['conformitate','acceptare-vida']]],
 'frecventmetru-lab':[[['frecventmetru','poarta-scurta']],[['frecventmetru','poarta-lunga']],[['frecventmetru','o-perioada'],['frecventmetru','cronograma-reciproca']],[['frecventmetru','abatere-ceas']]],
 'ppg-achizitie':[[['ppg-dual','cronograma']],[['ppg-dual','fundal']],[['ppg-dual','fundal-variabil']],[['ppg-dual','miscare-izolata']]],
 'ppg-front-end':[[['ppg-tia','fond-puternic']],[['ppg-tia','fond-puternic'],['ppg-tia','compensare-tia']],
  [['ppg-tia','castig-redus']],[['ppg-tia','limitare-adc']],[['ppg-tia','ir-limitat']],
  [['ppg-captura','devreme'],['ppg-captura','tarziu']],[['ppg-captura','faze-scurte'],['ppg-captura','faze-rapide']]],
 'achizitie-digitala':[[['alias','90-la-100'],['alias','90-la-200'],['anti-alias','harta-88-12'],['anti-alias','analogic']],[['adc','cod-123']],[['sar','captura-8-biti'],['sar','captura-10-biti'],['sar','cod-123']],[['dac','cod-123']],[['adc','sinus-limitat']],
  [['achizitie','scanare-secventiala'],['achizitie','scanare-simultana']]],
 'ecg-contacte':[[['ecg-contact','echilibrat'],['ecg-contact','pini']],[['ecg-contact','asimetric']],[['ecg-contact','ecg-cu-artefact'],['ecg-contact','intrare-200']],[['ecg-contact','inversat']]],
 'ecg-achizitie':[[['ecg','mod-comun']],[['ecg','ftj-comparatie']],[['ecg','domeniu-ingust']]],
 ultrasunete:[[['ecografie','viteza']],[['doppler','harta'],['doppler','alias']],[['doppler','blocaj'],['doppler','fezabil'],['ecografie','scurt']],[['doppler','intre-trepte']]],
 pregatire:[[['indirect','rezistenta-mica']],[['multimetru','domeniu'],['multimetru','domeniu-20'],['multimetru','domeniu-6'],['multimetru','specificatie-termeni']],[],
  [['divizor','in-gol-5v'],['divizor','cu-sarcina-5v']],[['aparate','intrare-5-ma'],['aparate','intrare-8-v']]],
 osc:[[['osciloscop','perioada'],['osciloscop','amplitudine']],[['osciloscop','defazaj-timp'],['osciloscop','defazaj-xy']],[['spectru','armonici'],['spectru','dreptunghi'],['spectru','triunghi'],['spectru','scurgere-22']],
  [['rms','sinus-2v'],['rms','dreptunghi-2v'],['rms','impulsuri-25']]],
 convert:[[['dinamic','treapta']],[['dinamic','treapta']],[['dinamic','amortizare'],['dinamic','critic'],['dinamic','supraamortizat']],
  [['filtre','ftj-timp-159'],['filtre','fts-timp-159']],[['static','histerezis-04'],['static','curba-fara-histerezis'],
   ['histerezis-masurat','ramuri-simetrice'],['histerezis-masurat','curba-medie'],['histerezis-masurat','pozitii-diferite']],
  [['senzori','armaturi'],['senzori','capacitiv-diferential'],['senzori','inductiv-diferential']],
  [['identificare-tau','referinta'],['identificare-tau','captura-rara']],
  [['identificare-tau','intarziere'],['identificare-tau','descrescatoare']],
  [['bode-masurat','ftj'],['bode-masurat','castig-dublu'],['bode-masurat','fts-faza'],['bode-masurat','contacte-multiple']]],
 rlc:[[['lcr','citire-directa']],[['indirect','rezistenta-mica'],['indirect','rezistenta-mare'],['indirect','aproape-de-prag']],[['lcr','bobina'],['lcr','condensator'],['lcr','bobina-cu-pierderi'],['lcr','condensator-cu-scurgeri']],
  [['impedanta','rezonanta-exacta'],['impedanta','banda-r10'],['impedanta','banda-r50']]],
 punti:[[['punte','brate-egale']],[['punte','reglaj-nul'],['punte','reglaj-fin'],['punte','detector-finit']],[['punte-ca','maxwell'],['punte-ca','de-sauty'],['hay','bobina-reglabila']]],
 amplif:[[['ao','inversor'],['ao','neinversor'],['ao','repetor']],[['ao','inversor-limitat'],['ao','prag-transfer']],[['ao-dif','mod-comun-ideal'],['ao-dif','mod-comun-reziduu'],['ao-dif','rapoarte-inegale'],['ao-dif','iesire-limitata']],
  [['ina','reziduu-60'],['ina','reziduu-80']]],
 integrare:[[['pt100-lant','fire'],['rtd','trei-fire'],['rtd','trei-fire-neegale']],[['pt100-lant','calibrare'],['pt100-lant','referinta-80-limitata']],[['pt100-lant','cod-si-praguri'],['pt100-lant','limitare']],
  [['erori','media-cumulata'],['incertitudine','mai-multe-citiri'],['incertitudine','rezolutie-dominanta']],
  [['incertitudine','corectie-etalon'],['incertitudine','etalon-corectat']],
  [['incertitudine','citiri-exemplu']]],
 'ntc-achizitie':[[['ntc-lant','raport']],[['ntc-lant','referinta-fixa']],[['ntc-lant','auto-incalzire']],[['ntc-lant','limitare']]],
 'ntc-raspuns':[[['ntc-dinamic','treapta']],[['ntc-dinamic','treapta'],['ntc-dinamic','noua-citiri']],[['ntc-dinamic','impuls']],[['ntc-dinamic','impuls-intre-capturi']]],
 'ntc-calibrare':[[['ntc-calibrare','verificare-37']],[['ntc-calibrare','beta-exact']],[['ntc-calibrare','set-ingust'],['ntc-calibrare','set-larg']],[['ntc-calibrare','set-ingust']]],
 'termocuplu-achizitie':[[['termocuplu-k','borne-25']],[['termocuplu-k','borne-45']],[['termocuplu-k','polaritate']],[['termocuplu-k','limitare']]],
 'capacitiv-deplasare':[[['capacitiv-citire','excitat']],[['capacitiv-citire','ideal'],['capacitiv-citire','la-masa']],[['capacitiv-citire','asimetrie']],[['capacitiv-citire','verificare']]],
 'lvdt-deplasare':[[['lvdt','dreapta'],['lvdt','stanga']],[['lvdt','simetrie']],[['lvdt','faza-60']],[['lvdt','nul-rezidual']]],
 'piezo-forta':[[['piezo-sarcina','impuls']],[['piezo-sarcina','treapta']],[['piezo-sarcina','treapta'],['piezo-sarcina','condensator']],[['piezo-sarcina','taiere']]],
 'presiune-achizitie':[[['presiune-lant','50-kpa']],[['presiune-lant','excitatie']],[['presiune-lant','deriva-45']],[['presiune-lant','limitare']],
  [['calibrare-presiune','curbura'],['calibrare-presiune','liniar'],['calibrare-presiune','in-afara']],
  [['calibrare-presiune','interval-centru'],['calibrare-presiune','interval-margine']]],
 spirometrie:[[['spirometrie','arii-repaus']],[['spirometrie','arii-ciclu']],[['spirometrie','panta-nominala'],['spirometrie','panta']]],
 'cgm-achizitie':[[['cgm','transfer'],['cgm','revenire']],[['cgm','mediere-inainte']],[['cgm','fereastra-crestere']]],
 'eeg-montaje':[[['eeg-montaj','referinta'],['eeg-montaj','medie'],['eeg-montaj','bipolar']],[['eeg-montaj','referinta-defazata']],[['eeg-montaj','clipit-izolat']]],
 'eit-reconstructie':[[['eit','sensibilitate']],[['eit','o-pereche'],['eit','scanare']],[['eit','perturbatii'],['eit','perturbatii-medie'],['eit','perturbatii-puternica']]],
 [designLab]:labDesignTasks.map(task=>[[task.model,task.preset]])
};

const labNotebookPrompts={
 'achizitie-stabilizare':['O conversie pe B, 25 µs de achiziție','Două conversii pe B, tot 25 µs pe slot','Compară capturile transmise și rata pe fiecare canal.'],
 'rezistente-mici':['Rₓ = 10 mΩ, două fire de 20 mΩ fiecare','Același curent și aceleași fire, citire Kelvin','Compară căderea ohmică și rezistența estimată prin inversarea curentului.'],
 'decizie-conformitate':['Citire 10,16 V, u_c = 40 mV, k = 2','Aceeași citire, u_c = 20 mV, k = 2','Compară intervalele și raportează fiecare verdict împreună cu regula care îl produce.'],
 'frecventmetru-lab':['23 Hz în poarta de 100 ms cu avans de 25%','Aceeași poartă cu avans de 85%','Notează numărul de fronturi și indicația. Explică ce front intră în poartă în configurația B.'],
 'ppg-achizitie':['Fond constant de 0,40 µA, cu compensarea dezactivată','Același fond constant, cu compensarea activată','DC și AC vârf–vârf în µA pentru ambele canale, apoi raportul adimensional R.'],
 'ppg-front-end':['Fond de 6 µA, cu scădere digitală','Același fond, cu un curent DAC de 6 µA la intrarea TIA','Notează ieșirea și codul pentru LED aprins și stins, plus numărul de cadre limitate.'],
 'achizitie-digitala':['ADC la 8 biți, cu Vref = 3 V și intrare de 1,45 V','ADC la 10 biți, cu aceeași referință și intrare','La fiecare citire, notează pasul în mV, codul zecimal și binar, pragurile și tensiunea reconstruită în V.'],
 'ecg-contacte':['Contacte de 20 și 220 kΩ, CMRR de 80 dB','Aceleași contacte, CMRR de 100 dB','Separă coeficientul creat la intrare de cel care trece prin rejecția finită a INA.'],
 'ecg-achizitie':['ADC la ±50 mV și 10 biți','ADC la ±250 mV și 10 biți','Domeniu și pas în mV, număr de eșantioane limitate'], 
 ultrasunete:['12 cm, emisie de 5 MHz','12 cm, emisie de 2,5 MHz','Deplasarea Doppler și limitele PRF, în kHz'], 
 pregatire:['Domeniu de 2 V','Domeniu de 20 V','Indicație în V sau OL'],
 osc:['Citire pe caroiaj','Citire cu cursoare','T în ms, f în Hz și Vpp în V'],
 convert:['Ordin II cu ζ = 0,25','Ordin II cu ζ = 1','Depășire în %. Notează separat timpul de creștere 10–90% al modelului RC.'],
 rlc:['Citire directă LCR','Metoda U/I · frecvență și montaj','R în Ω, L în mH sau C în µF'],
 punti:['Dezechilibru · valorile brațelor','Nul · valorile brațelor','Diferența dintre noduri, în mV'],
 amplif:['Inversor cu intrare de 1 Vpp','Același inversor cu intrare de 2 Vpp','Vârful cerut și tensiunea de ieșire vârf-la-vârf, în V'],
 integrare:['Conexiune cu două fire','Conexiune cu patru fire','Temperatură și abatere în °C, u_q în °C'],
 'ntc-achizitie':['Raport la 3,3 V și 25 °C','Raport la 5 V și 25 °C','Notează U în V, raportul, codul, temperatura corpului și temperatura indicată în °C.'],
 'ntc-raspuns':['Treaptă de la 25 la 37 °C, τ = 4 s, media unei citiri','Aceeași treaptă și aceeași sondă, media a nouă citiri','Notează temperatura sondei la 4 s, prima afișare la prag și întârzierea de grup.'],
 'ntc-calibrare':['Steinhart–Hart la 25, 30 și 35 °C, ADC de 8 biți','Steinhart–Hart la 0, 25 și 60 °C, același ADC','Notează indicația și abaterea în °C la 55 °C, plus statutul verificării.'],
 'termocuplu-achizitie':['Joncțiune la 100 °C, borne la 25 °C, compensare oprită','Aceleași temperaturi și același ADC, compensare activă','Notează tensiunea între borne, codul, corecția în mV și indicația în °C.'],
 'capacitiv-deplasare':['Poziție +300 µm, circuit ideal','Aceeași poziție cu C_p = 20 pF','Compară semnalul sincron și poziția cu reglaj nominal. Calculează abaterea de indicație.'],
 'lvdt-deplasare':['Miez la +3 mm, referință în fază','Miez la −3 mm, cu aceeași referință','Notează amplitudinea, faza diferențială, nivelul continuu și indicația.'],
 'piezo-forta':['Treaptă de 40 N, C_F = 200 pF și R_F = 5 GΩ','Aceeași treaptă și același condensator, R_F = 10 GΩ','Consemnează saltul inițial și amplitudinea la o secundă, apoi calculează τ.'],
 'presiune-achizitie':['Referință fixă, excitație de 4 V','Referință proporțională, aceeași excitație','Notează intrarea în V, raportul intrare/Vref, codul și indicația în kPa.'],
 spirometrie:['La 10–12 s, cu +10 Pa offset și fără corecție','Același interval după corecția de zero','Notează debitul în L/s, aria pozitivă și aria negativă în L.'],
 'cgm-achizitie':['Minutul 8, fereastră de o citire','Minutul 8, fereastră de nouă citiri','Valoarea afișată și perturbația rămasă, în mg/dL.'],
 'eeg-montaje':['Fp1 − REF, 15 µV pe ambele intrări, fază 0°','Aceleași amplitudini, fază REF de 90°','Notează amplitudinile la 50 Hz în µV.'],
 'eit-reconstructie':['O excitație, regularizare medie','Scanare completă, aceeași incluziune și regularizare','Notează numărul de citiri, eroarea RMS a hărții în p.p. și contrastul estimat în centru.'],
 [designLab]:['Configurație inițială și criterii de urmărit','Configurație aleasă după reglaj','Pentru fiecare indicator, consemnează valoarea, unitatea și limita.']
};

const labChecks={
 'achizitie-stabilizare':['adc-stabilizare-biti','adc-stabilizare-b2'],
 'rezistente-mici':['kelvin-fire','kelvin-interpolare'],
 'decizie-conformitate':['conformitate-suprapunere','conformitate-garda-vida'],
 'frecventmetru-lab':['frecventmetru-pas','frecventmetru-reciproc'],
 'ppg-achizitie':['ppg-doua-faze','ppg-doua-compensare','ppg-miscare'],
 'ppg-front-end':['ppg-tia-coduri','ppg-tia-adc','ppg-semn-captura','ppg-prag-captura'],
 'achizitie-digitala':['alias-90','alias-nyquist-faza','sar-prag-exact','dac-prag-inferior','adc-limitare-sinus'],
 pregatire:[1,14],
 osc:[2,'osc-amplitudine-offset','osc-avans-ch2',17,'fft-scurgere-22','fft-armonica-a-treia'],
 convert:[6,'dinamic-amortizare-depasire','filtru-rc-faza-taiere','tau-esantioane-rare','bode-prag-relativ','histerezis-sau-curbura'],
 rlc:['lcr-faza',13],
 punti:[5,19],
 amplif:[7,'ao-prag-limitare',12,'ina-reziduu-calcul',20],
 'ecg-contacte':['ecg-contact-cmrr','ecg-contact-inversare'],
 'ecg-achizitie':['ecg-cmrr','ecg-adc','ecg-limitare'],
 ultrasunete:['eco-drum','doppler-adancime','doppler-interval','doppler-trepte'],
 integrare:['pt100-calibrare','pt100-limitare','pt100-incertitudine','incertitudine-tip-a','incertitudine-corectie'],
 'ntc-achizitie':['ntc-raport','ntc-incalzire'],
 'ntc-raspuns':['ntc-intarziere','ntc-impuls'],
 'ntc-calibrare':['ntc-verificare','ntc-extrapolare'],
 'termocuplu-achizitie':['termocuplu-cod','termocuplu-semn'],
 'capacitiv-deplasare':['capacitiv-parazita','capacitiv-reziduu'],
 'lvdt-deplasare':['lvdt-sens','lvdt-cuadratura'],
 'piezo-forta':['piezo-scadere','piezo-condensator'],
 'presiune-achizitie':['presiune-excitatie','presiune-temperatura','presiune-limitare','presiune-calibrare-reziduuri','presiune-interval-repetare'],
 spirometrie:['spiro-zero','spiro-panta','spiro-arii'],
 'cgm-achizitie':['cgm-transfer','cgm-mediere','cgm-fereastra'],
 'eeg-montaje':['eeg-media','eeg-bipolar','eeg-faza'],
 'eit-reconstructie':['eit-electrozi','eit-sensibilitate','eit-regularizare'],
 [designLab]:['anti-alias-suprapunere','ecg-limitare','presiune-excitatie','doppler-interval']
};
const labGuides={
 'achizitie-stabilizare':[
  ['Selectează canalul','Încarcă C_H prin R_s + R_sw','Păstrează U_H','Cuantizează','Transmite codul'],
  'Modelul alternează două tensiuni constante în regim periodic. Rezistența comutatorului este de 1 kΩ și condensatorul păstrează tensiunea în timpul conversiei. Folosește valorile din simulator ca parametri didactici.',
  ['Fereastră scurtă','La R_s,B = 47 kΩ și C_H = 100 pF, τ_B este 4,8 µs. După 5 µs, captura pe B ajunge la aproximativ 1,953 V pentru o țintă de 2,8 V.'],
  ['Rezoluție și prag','La 30 µs, eroarea analogică este ≈4,633 mV. Pragul este ≈6,445 mV la 8 biți și ≈0,403 mV la 12 biți. În acest exemplu de 8 biți, codurile sunt 216 și 217 deoarece o limită de cuantizare se află între cele două tensiuni.'],
  ['Conversia ignorată','La 25 µs pe slot, eroarea primei capturi B este ≈13,130 mV, iar la B₂ este ≈0,072 mV. Un tur trece de la 54 la 81 µs când se adaugă B₂.']
 ],
 'rezistente-mici':[
  ['Excitație +I','Captură V₁','Excitație −I și captură V₂','Excitație +I și captură V₃','Estimare în mΩ'],
  'Tensiunea la borne include o cădere ohmică ce își schimbă semnul odată cu excitația și o tensiune termoelectrică a cărei variație este dată de E(t). În model, firele Kelvin de citire sunt neîncărcate.',
  ['Offset constant','În Kelvin, la 20 mA și 10 mΩ, căderea pe rezistență este 200 µV. Cu un offset de 80 µV, primele două citiri sunt +280 și −120 µV. Inversarea recuperează 10 mΩ.'],
  ['Derivă liniară','La 100 µV/s și intervale de 0,50 s, inversarea în două puncte indică 8,75 mΩ. Delta din trei citiri indică 10 mΩ.'],
  ['Intervale și curbură','La intervale inegale, interpolează după timp. Pentru derivă curbată, scurtarea ambelor intervale de la 0,50 la 0,25 s reduce în acest exemplu abaterea metodei delta de la 0,50 la 0,125 mΩ.']
 ],
 'decizie-conformitate':[
  ['Citire y','Incertitudine u_c și k','Interval y ± U','Toleranță și gardă','Verdict'],
  'Specificația de referință este 10 V ± 200 mV în scenariile laboratorului. Toleranța este o cerință, iar intervalul rezultatului provine din măsurare.',
  ['Acceptare simplă','Compară numai citirea cu limitele specificate. La 10,16 V, citirea este între 9,80 și 10,20 V.'],
  ['Acceptare cu bandă de gardă','Cu U = 80 mV, banda de gardă restrânge acceptarea la [9,88 V, 10,12 V]. Aici citirea de 10,16 V este neacceptată.'],
  ['Regula cu trei rezultate','Declară conform dacă intervalul este cuprins în toleranță și neconform dacă cele două intervale sunt disjuncte. O suprapunere parțială sau o atingere din exterior duce la rezultat nedeterminat.']
 ],
 'frecventmetru-lab':[
  ['Semnal periodic','Fronturi crescătoare','Poartă','Numărător','Indicație'],
  'La numărarea directă, ceasul stabilește când se închide poarta. La măsurarea reciprocă, fronturile semnalului stabilesc intervalul, iar ceasul furnizează fronturile de numărat.',
  ['Fereastră de 100 ms','La 23 Hz, un avans de 25% lasă două fronturi în poartă și afișajul indică 20 Hz. Un avans de 85% lasă trei fronturi și indicația urcă la 30 Hz.'],
  ['Abaterea ceasului','Cu ceasul la 100,1 kHz, zece perioade la 1 kHz conțin 1.001 fronturi de ceas. Aparatul calculează cu valoarea nominală de 100 kHz și indică aproximativ 999,001 Hz.'],
  ['Alegerea vizualizării','Cronograma arată fronturile admise. Dacă fronturile sunt prea dese pentru scara aleasă, liniile întrerupte indică nivelurile semnalului, iar tabelul păstrează totalul exact. Graficul erorii separă contribuția ceasului de efectul numărării întregi.']
 ],
 'capacitiv-deplasare':[
  ['Electrod mobil','C₊ și C₋','Nodul divizorului','Capturi A și B','Indicație în µm'],
  'La centru, plăcile sunt la câte 1 mm de electrodul mobil. Excitațiile au aceeași amplitudine și faze opuse. Intrarea tamponului măsoară tensiunea de la electrodul central.',
  ['Circuit ideal','La +300 µm și excitație de 2 V, semnalul sincron este +0,6 V. Capturile sunt +0,95 V și −0,25 V. Diferența înjumătățită elimină offsetul constant de 0,35 V.'],
  ['Capacități parazite','C_p la masă micșorează semnalul măsurat. C_b în paralel cu brațul drept introduce o diferență și la centru. Poziția geometrică rămâne aceeași.'],
  ['Calibrare','Reglajul de zero scade indicația la centru. Calibrarea în 0 și +400 µm corectează și panta medie pe acest interval. Verifică separat eroarea rămasă la −400 µm.']
 ],
 'piezo-forta':[
  ['Forță','Sarcină generată','Reacție R_F ∥ C_F','Tensiune'],
  'Modelul descrie partea joasă a benzii de măsurare. Frontul forței produce un salt de sarcină, iar reacția rezistivă permite descărcarea treptată cât timp forța rămâne constantă. O constantă de timp mai mare permite urmărirea unei forțe menținute pe un interval mai lung.',
  ['Impulsul de 40 N','Aplicarea forței produce −0,8 V. După o secundă, forța este încă 40 N, iar ieșirea este ≈−0,294 V. La 2 s, îndepărtarea forței produce un salt de +0,8 V, de la ≈−0,108 la ≈+0,692 V.'],
  ['Rezistorul de reacție','La 10 GΩ și 200 pF, saltul rămâne −0,8 V și τ devine 2 s. După o secundă, ieșirea este ≈−0,485 V.'],
  ['Condensatorul de reacție','La 5 GΩ și 400 pF, τ devine tot 2 s, iar saltul este −0,4 V. Sensibilitatea de platou scade de la 20 la 10 mV/N.'],
  ['Frecvență','Pentru τ = 1 s, f_c ≈ 0,15915 Hz. Exact la f_c, amplitudinea este 1/√2 din platou, iar faza are un avans de 45° față de câștigul inversor din platou.']
 ],
 'lvdt-deplasare':[
  ['Excitație sinusoidală','Cuplaj prin miez','Diferența secundarelor','Produs cu referința','Componentă continuă'],
  'În modelul simetric, deplasarea spre S₂ mărește amplitudinea din S₂ și o micșorează pe cea din S₁. Prin scădere, componenta comună dispare. Sensibilitatea diferențială este de 0,08 V/mm pentru fiecare volt de excitație primară.',
  ['Poziții simetrice','La 3 V, pozițiile +3 și −3 mm au amplitudinea diferențială de 0,72 V. Fazele sunt 0° și 180°. La nul, ambele secundare au amplitudinea 1,05 V, iar diferența ideală este zero.'],
  ['Referința demodulatorului','La +3 mm, ieșirea continuă este +0,72 V la 0°, +0,36 V la 60°, 0 V la 90° și −0,72 V la 180°. La excitația de 3 kHz, componenta alternativă din produs oscilează la 6 kHz.'],
  ['Reziduu la nul','Cu 80 mV în cuadratură, la x = 0 amplitudinea diferențială este 80 mV. La referință de 0°, demodulatorul o respinge. La 90°, ea trece la ieșire și este interpretată ca aproximativ +0,333 mm.']
 ],
 'termocuplu-achizitie':[
  ['Joncțiune de măsurare','Tensiune între borne','Amplificare și ADC','Compensarea bornelor în mV','Indicație'],
  'Curba ITS-90 descrie tensiunea unui termocuplu tip K față de o joncțiune de referință la 0 °C. Pentru borne la altă temperatură, tensiunea măsurată este diferența dintre cele două valori din curbă. Un senzor local măsoară temperatura blocului de borne considerat izoterm.',
  ['Compensare digitală','La 100 °C și 25 °C, tensiunea măsurată este ≈3,096 mV. Cu câștig 100 V/V și ADC de 12 biți la ±1 V, codul 2682 rămâne același când activezi compensarea. Indicația trece de la ≈75,94 °C la ≈100,05 °C.'],
  ['Borne mai calde','La 45 °C, semnalul măsurat scade la ≈2,279 mV. Cu un senzor local fără abatere, corecția crește la ≈1,817 mV și indicația este ≈99,97 °C. La borne de 25 °C, o abatere de +5 °C a senzorului local duce indicația la ≈104,96 °C.'],
  ['Semnul și cazul de tensiune zero','Când joncțiunea este mai rece decât bornele, tensiunea măsurată este negativă. La temperaturi egale, tensiunea fizică este zero, iar modelul de ADC reconstruiește mijlocul intervalului al cărui prag inferior este zero.'],
  ['Domeniul convertorului','La joncțiune de 200 °C și borne la 25 °C, un câștig de 250 V/V cere ≈1,785 V la ADC. Pentru domeniul ±1 V, conversia este limitată. Cu un câștig de 100 V/V, intrarea scade la ≈0,714 V.']
 ],
 'ppg-front-end':[
  ['Lumina recepționată','Curentul fotodiodei','TIA cu reacție rezistivă','Conversie ADC','Diferență digitală aprins–stins'],
  'Analizezi capturi stabilizate într-un circuit sintetic. În schema inversoare, diferența dintre tensiunea cu LED stins și cea cu LED aprins, împărțită la R_F, estimează curentul optic. Compensarea analogică retrage un curent constant la intrarea TIA în ambele faze.',
  ['Limitare înainte de ADC','La un fond de 6 µA și 250 kΩ, prima captură roșie cu LED aprins ar cere ≈−0,165 V. Ieșirea rămâne la 0,15 V, iar ambele capturi produc codul 186 la 12 biți și 3,30 V.'],
  ['Două reglaje','Cu un DAC de compensare setat la 6 µA, prima pereche are ≈1,335 și 1,65 V. Pasul ADC echivalent este ≈3,22 nA. Cu 150 kΩ și compensare analogică oprită, ambele citiri rămân în domeniu, iar pasul echivalent este ≈5,37 nA.'],
  ['Limitare în ADC','La Vref = 1,50 V și compensare de 6 µA, captura cu LED stins rămâne la 1,65 V la ieșirea TIA. ADC-ul îi atribuie codul maxim 4095. Diferența digitală din prima pereche scade de la ≈1,260 µA la ≈0,659 µA.'],
  ['Canale cu domenii diferite','La fond de 4,5 µA și 250 kΩ, roșul rămâne în domeniu, dar o parte dintre capturile cu LED infraroșu aprins ating limita TIA. Verifică ambele canale înainte de a interpreta raportul optic.'],
  ['Stabilizarea după comutare','La faze de 5 ms și τ = 1 ms, capturile la 10% dau aproximativ −0,242 µA în canalul roșu. La 96% rezultă ≈1,179 µA pentru un curent optic de 1,2 µA. Dacă muți doar captura cu LED aprins la 96%, rezultă ≈0,467 µA.'],
  ['Faze mai scurte','Pentru o fază de 2 ms și τ = 1 ms, captura la 1,92 ms mai păstrează ≈14,66% din abaterea inițială a fazei. Cu τ = 0,4 ms, procentul devine ≈0,823%. Pragul de 1% pentru fiecare tensiune nu reprezintă direct abaterea procentuală a diferenței.']
 ],
 'ntc-calibrare':[
  ['Temperaturi de referință','Rezistențe măsurate','Ajustare în 1–3 puncte','Verificare la alte temperaturi'],
  'Modelul nominal folosește 10 kΩ la 25 °C și β de 3950 K. Sondele sintetice au 10,3 kΩ și β local de 3820 K la 25 °C. Modelul cu un punct păstrează β nominal, cel cu două puncte schimbă panta lui 1/T față de ln R, iar cel cu trei puncte ajustează și curbura.',
  ['Verificarea la 37 °C','În scenariul cu rezistență ideală, modelul nominal indică ≈35,973 °C, ajustarea cu un punct ≈36,689 °C, iar cea cu două puncte ≈36,879 °C. Steinhart–Hart indică 37 °C deoarece sonda sintetică a fost generată după aceeași formă.'],
  ['Date din ADC','La 8 biți, codurile 129, 116 și 103 intră în calcul pentru referințele de 25, 30 și 35 °C. Modelul ajustat indică ≈52,874 °C la 55 °C. Când calibrezi între 0 și 60 °C, rezultatul în același punct este ≈55,013 °C.'],
  ['Verificările separate','Compară toate cele patru abateri din tabel. Rezultatul la 55 °C descrie o singură verificare. Cu setul larg, de exemplu, abaterea Steinhart–Hart la 37 °C este ≈−0,186 °C pentru același ADC de 8 biți.']
 ],
 'ntc-raspuns':[
  ['Temperatura mediului','Inerția termică a sondei','Captură și cuantizare','Medie mobilă','Afișaj'],
  'Același model beta transformă temperatura corpului sondei în rezistență și tensiune. La fiecare captură, codul ADC se convertește în °C. Afișajul păstrează media ultimelor N citiri de temperatură până la următoarea captură.',
  ['La t = τ','Pentru treapta de la 25 la 37 °C cu τ = 4 s, corpul sondei atinge ≈32,5854 °C. Cu 12 biți, codul de la 4 s se transformă în ≈32,5833 °C. Prima afișare la prag sau peste este la captura de la 4,5 s.'],
  ['Nouă citiri','La 2 eșantioane/s, media din momentul de la 4 s include capturile de la 0 la 4 s. Indicația este ≈29,33 °C, iar prima afișare la prag sau peste apare la 6,5 s în acest scenariu. Întârzierea de grup a mediei mobile este (N − 1)/(2 fₛ) = 2 s.'],
  ['Impulsul de 2 s','Mediul atinge 37 °C, iar corpul sondei ajunge la ≈29,72 °C. Cu nouă citiri, maximul afișat este ≈28,31 °C și apare la 5 s.'],
  ['Între capturi','La 0,5 eșantioane/s, capturile sunt separate de 2 s. Pentru un impuls de 0,5 s, prima captură după început surprinde răcirea sondei, iar vârful termic se află între capturi.']
 ],
 'ntc-achizitie':[
  ['Temperatura mediului','Încălzirea corpului NTC','Tensiunea divizorului','Raportul intrare/Vref','Cod și indicație'],
  'Modelul beta folosește un NTC nominal de 10 kΩ la 25 °C și β = 3950 K. Folosește temperaturi absolute în relația rezistență–temperatură. Pentru ΔT = P/δ, exprimă puterea în mW când δ este în mW/°C. Disiparea reală depinde de montaj și de mediul de transfer termic.',
  ['Referință proporțională','La 25 °C, cu autoîncălzirea neglijată, tensiunea divizorului crește de la 1,65 la 2,50 V. Raportul rămâne 0,5 și codul ADC rămâne 2048 la 12 biți.'],
  ['Referință fixă','La excitație de 5 V și Vref de 3,3 V, codul este 3103. Dacă algoritmul presupune o excitație de 3,3 V, indică ≈1,38 °C. Cu excitația reală de 5 V în calcul, același cod dă ≈24,99 °C.'],
  ['Autoîncălzire','Pentru 25 °C, Rₛ = 10 kΩ și δ = 1 mW/°C, puterea crește de la ≈0,056 mW la 1,5 V la ≈0,625 mW la 5 V. Creșterile de temperatură la echilibru sunt ≈0,056 și ≈0,625 °C.'],
  ['Limitare','La 25 °C, Rₛ = 1 kΩ și excitație de 5 V, divizorul dă ≈4,55 V. Cu o referință fixă de 3,3 V, codul ajunge la maximum și simulatorul marchează indicația ca indisponibilă.']
 ],
 [designLab]:[
  ['Condiții de intrare','Reglaje','Măsurare virtuală','Verificarea criteriilor','Comparație A/B'],
  'Fiecare probă fixează condițiile de intrare și lasă disponibile reglajele de proiectare. Pragurile aparțin exercițiilor și se aplică modelelor didactice din hub.',
  ['Filtrare','La 100 eșantioane/s, tonurile de 88 și 12 Hz ajung la aceeași frecvență aparentă. Urmărește amplitudinea utilă când cobori frecvența polului.'],
  ['ECG','Transferul la 10 Hz se măsoară pentru o sinusoidă de probă trecută prin cele două filtre ale modelului. Marja ADC se calculează la momentele de eșantionare pe intervalul de 2 s.'],
  ['Captură','Rata minimă teoretică este de 200 conversii/s pentru patru canale și 50 eșantioane/s pe canal. Ține cont de pasul de 6 conversii/s al reglajului. Captura simultană cu S/H și conversiile succesive sunt operații distincte.'],
  ['Presiune','Marja este 100 × (1 − |intrare/Vref|). Pentru o citire în domeniu, limita abaterii este modulul abaterii înainte de cuantizare plus jumătate din pas. Termenul dinaintea cuantizării include corecția aleasă. În acest model, maximele relevante apar la capetele intervalelor.'],
  ['Doppler','Scade limita Nyquist exprimată ca PRF minimă din PRF aleasă. Pentru ecou, scade PRF aleasă din limita dată de timpul de întoarcere. Viteza maximă limitează prima marjă, iar adâncimea maximă o limitează pe a doua.']
 ],
 'eit-reconstructie':[
  ['Excitație','Măsurări la periferie','Diferență față de referință','Regularizare','Hartă reconstruită'],
  'Secțiunea este o rețea 2D idealizată. Pe harta sensibilității, culorile reprezintă derivata citirii față de conductivitate, evaluată în secțiunea omogenă. Compară hărțile perechilor pe aceeași scară.',
  ['Canalele cu excitația E1–E2','Pentru incluziunea de +24%, ΔU fără perturbație este ≈8,54 miimi u.a. pentru citirea E3–E4 și ≈4,91 pentru E5–E6. Aproximările liniare sunt ≈9,52 și ≈5,53.'],
  ['Număr de date','O excitație dă 5 citiri. Cu 8 excitații, scanarea completă dă 40 de citiri în total, incluzând perechile reciproce.'],
  ['Regularizare','În scenariul perturbat, eroarea RMS a hărții este ≈4,82 p.p. cu regularizare slabă, ≈4,27 p.p. cu regularizare medie și ≈5,14 p.p. cu regularizare puternică. Diferența RMS date–model este cea mai mică în cazul slab regularizat.']
 ],
 'cgm-achizitie':[
  ['Concentrație în sânge','Transfer interstițial','Curentul sondei','Estimări brute','Media afișată'],
  'Modelul are un compartiment de ordinul I și o citire pe minut. Perturbația sintetică alternează cu același modul între citiri. Media este cauzală și îi poți inspecta intrările.',
  ['Transfer','La minutul 20, creșterea în interstițiu este ≈37,93 mg/dL din saltul de 60 mg/dL. La minutul 50, referința revine la 90 mg/dL, iar interstițiul rămâne momentan la ≈148,90 mg/dL.'],
  ['Înainte de salt','La minutul 8, trecerea de la o citire la nouă reduce perturbația rămasă de la +6 la ≈+0,667 mg/dL. Cele nouă citiri sunt din minutele 0–8.'],
  ['În timpul creșterii','La minutul 20, afișajul de ≈116,63 mg/dL vine din media interstițiului de ≈115,96 mg/dL și perturbația de ≈+0,67 mg/dL. Față de interstițiul curent de ≈127,93 mg/dL, medierea singură contribuie cu ≈−11,96 mg/dL.']
 ],
 'eeg-montaje':[
  ['Potențiale sintetice','Intrarea +','Referința la intrarea −','Diferența simultană','Spectru'],
  'Modelul folosește patru electrozi de semnal și un REF separat. Alege același eșantion când compari tensiunile în timp. Spectrul folosește aceleași 512 eșantioane la 256/s.',
  ['Schimbarea montajului','La Fp1 − REF, amplitudinile la 10 și 50 Hz sunt 8 și 15 µV. Cu media comună devin 8,5 și 0 µV. Pentru Fp1 − O1 sunt 18 și 0 µV.'],
  ['Faza la 50 Hz','La amplitudini egale de 15 µV și clipit zero, componenta rămasă este 0 µV la 0°, ≈21,21 µV la 90° și 30 µV la 180°.'],
  ['Clipit · eșantionul 120','O1 conține ≈8,00 µV din clipit, iar media comună ≈40,59 µV. Contribuția în O1 − medie ajunge la ≈−32,59 µV. Cu REF separat, contribuția este ≈+8,00 µV.']
 ],
 'presiune-achizitie':[
  ['Presiune','Punte și excitație','Amplificare','Raportul intrare/Vref','Cod și indicație'],
  'Modelul folosește o punte completă, amplificare liniară și ADC bipolar ideal. Calibrarea nominală este la 25 °C și 5 V. Compensarea termică folosește temperatura și coeficientul cunoscut al modelului.',
  ['Excitație','La 50 kPa, semnalul punții scade de la 5 mV la 4 mV când excitația trece de la 5 V la 4 V. Cu referință fixă, indicația la 4 V este ≈40,01 kPa. Cu referință proporțională este ≈50,02 kPa.'],
  ['Temperatură','La 45 °C, referința proporțională păstrează un termen termic de +5 kPa. Compensarea aplică −5 kPa după conversie și păstrează același cod.'],
  ['Domeniul ADC','Cu referință proporțională și 100 kPa la 25 °C, rapoartele sunt +1,20 la câștig 300, +1 la 250 și +0,96 la 240. În model, domeniul normalizat include −1 și exclude +1.'],
  ['Calibrare pe mai multe puncte','În exemplul cu curbură, cele două drepte au S = 0,04 V/kPa. Regresia estimează b = 0,15 V, iar dreapta prin capete dă b = 0,20 V. Din citirea separată de 2,504 V la 60 kPa rezultă 58,85 kPa, respectiv 57,60 kPa. Verifică dacă reziduurile susțin folosirea unei drepte pe întregul domeniu.'],
  ['Intervalul rezultat din calibrare','La 2,32 V, estimarea este 55,21 kPa. În model, intervalul nominal de 95% este aproximativ 52,27–58,16 kPa pentru o singură citire și 53,80–56,63 kPa pentru media a nouă citiri cu aceeași tensiune medie. Regresia este aceeași în ambele configurații.']
 ],
 spirometrie:[
  ['Curgere','Diferență de presiune','Scăderea zeroului','Debit estimat','Arii cu semn și volum'],
  'Folosește debitul sintetic la 100 de citiri pe secundă. Volumul afișat este variația față de început, iar în graficul ariilor poți integra numai intervalul ales.',
  ['Offset în repaus','La o pantă de 100 Pa/(L/s), +10 Pa dau +0,10 L/s. Aria de la 10 la 12 s este +0,20 L. După corecție, aria din acest interval este zero.'],
  ['Ciclu complet','Cu zero corectat și pantă nominală, între 2 și 6 s aria pozitivă este ≈+1,2732 L și aria negativă ≈−1,2732 L. Suma este zero, iar volumul variază în timpul ciclului.'],
  ['Pantă','La secunda 4, panta de 80 în loc de 100 Pa/(L/s) crește volumul estimat de la ≈1,2732 la ≈1,5915 L. O variație netă de zero după un ciclu simetric poate ascunde eroarea de scară.']
 ],
 'ppg-achizitie':[
  ['LED roșu și infraroșu','Patru citiri per cadru','Scăderea fondului','AC/DC per canal','Raport optic R'],
  'Pornește cu un fond constant, apoi schimbă pe rând lumina și mișcarea. Folosești curenți sintetici la fotodetector. Raportul R este rezultatul optic al modelului.',
  ['Cronogramă','Un cadru de 20 ms conține patru faze de 5 ms. Citirile au loc la 2,5, 7,5, 12,5 și 17,5 ms de la începutul cadrului. Fiecare citire a unui LED este urmată la 5 ms de citirea fondului.'],
  ['Fond constant','Compensarea scade DC roșu de la 1,60 la 1,20 µA și DC infraroșu de la 2,00 la 1,60 µA. AC vârf–vârf rămâne aproximativ 0,120 și 0,320 µA. R crește de la ≈0,469 la 0,500.'],
  ['Fond variabil','La o lumină medie de 0,40 µA, cu modulație de 60% la 8 Hz, rămân aproximativ 0,120 µA vârf–vârf pe fiecare canal după compensare. Cele două citiri asociate sunt decalate cu 5 ms.'],
  ['Mișcare','Cu fond constant compensat, artefactul de 0,18 µA din scenariu modifică R de la ≈0,500 la ≈1,162. Contribuția luminii ambientale rămase este zero.']
 ],
 'achizitie-digitala':[
  ['Semnal analogic','Eșantionare','Cuantizare ADC și registru SAR','Cod binar','Ieșire DAC'],
  'Începe cu frecvența, apoi izolează o singură citire pentru a urmări formarea codului. Uită-te la ce eșantioane depășesc domeniul, apoi compară momentele de captură când mai multe canale folosesc același ADC. Lucrezi cu modele ideale.',
  ['Eșantionare','La 100 eșantioane/s, tonul de 90 Hz apare la 10 Hz. La 200 eșantioane/s, limita Nyquist este 100 Hz și tonul rămâne la 90 Hz. Pentru perechea 12 Hz și 88 Hz, la 100 eșantioane/s ambele contribuții ajung la 12 Hz. Cu un FTJ de ordinul II și poli la 20 Hz, raportul perturbație/util scade de la 80% la aproximativ 5,34% dacă filtrul este analogic înainte de ADC. După ADC, același raport rămâne 80%.'],
  ['Rezoluție','La Vref = 3 V, codurile pentru 1,45 V sunt 123 la 8 biți și 494 la 10 biți. Pașii sunt ≈11,719 mV și ≈2,930 mV.'],
  ['SAR și DAC','Prima probă SAR este 10000000, adică 1,50 V. Comparatorul o respinge. Codul final 01111011 produce ≈1,44141 V la ieșirea DAC. Mijlocul intervalului ADC este ≈1,44727 V. Diferența ADC − DAC este jumătate de pas, ≈5,859 mV.'],
  ['Limitare','Cu Vref = 1,60 V și 16 eșantioane/perioadă, 14 din 33 de eșantioane sunt în afara domeniului atât la 8, cât și la 10 biți. La Vref = 3 V toate sunt în domeniu.']
 ],
 pregatire:[
  ['Mărime și unitate','Puncte de măsurare','Funcție și domeniu','Citire și referință'],
  'Începe cu tensiunea continuă: alegi două puncte și polaritatea, apoi conectezi voltmetrul în paralel. Pentru măsurarea indirectă a rezistenței, identifică și locul ampermetrului în serie.',
  ['Exemplu de control','La 4,7 V, aparatul de 2000 de counts afișează OL pe domeniul de 2 V. Pe 20 V indică 4,70 V cu pas de 10 mV. Aparatul de 6000 de counts, pe 6 V, indică 4,700 V cu pas de 1 mV.'],
  ['Verifică înainte de montaj','Pentru echipamentul real, consultă fișa lucrării și verifică funcția, bornele, domeniul și condițiile de măsurare cu cadrul didactic.'],
  ['Efectul sarcinii','La sursa de 5 V, cu R₁ = R₂ = 1 kΩ, ieșirea în gol este 2,50 V. Sarcina de 1 kΩ reduce ramura echivalentă la 0,50 kΩ, iar ieșirea coboară la aproximativ 1,67 V.']
 ],

 'ecg-contacte':[
  ['Semnal sintetic și 50 Hz','Două contacte rezistive','Intrări INA','Două contribuții la 50 Hz'],
  'Se aplică aceeași sinusoidă de 50 Hz la cele două contacte din model. Potențialul util este diferențial. Fiecare contact și rezistența de intrare aferentă formează câte un divizor.',
  ['Contacte egale','La 20 kΩ pe ambele ramuri, diferența dintre rapoarte este zero. La 100 mV mod comun și CMRR de 80 dB, rămân aproximativ 10 µV echivalenți la intrare din rejecția finită a INA.'],
  ['Contacte inegale','Cu 20 kΩ și 220 kΩ și intrări de 20 MΩ, diferența dintre divizoare produce aproximativ +0,99 mV. Efectul apare înaintea amplificatorului.'],
  ['Ce compari','Graficul și barele folosesc coeficienți cu semn. Citește amplitudinea totală separat, mai ales când coeficienții au semne opuse în model.']
 ],
 'ecg-achizitie':[
  ['Electrozi simulați','Rejecție în INA','FTS și FTJ','Domeniu ADC','Coduri digitale'],
  'Pornește din amonte și modifică un singur parametru o dată. Urmărește semnalul din același punct înainte și după reglaj. Parametrii aparțin unui model didactic cu undă ECG sintetică.',
  ['La ieșirea INA','Pentru 100 mV mod comun și câștig 160, reziduul este 160 mV la 40 dB și 16 mV la 60 dB. O creștere de 20 dB reduce amplitudinea reziduală cu factorul 10.'],
  ['După filtrare','La 60 dB, scăderea frecvenței de tăiere de la 30 la 10 Hz reduce reziduul de la aproximativ 8,25 la 3,15 mV. Compară și vârful undei, deoarece filtrul atenuează și componente din semnalul util.'],
  ['La intrarea ADC','La ±50 mV, sunt 14 din 201 eșantioane în afara domeniului, atât la 6, cât și la 10 biți. La ±250 mV numărul devine zero în scenariul ales. Mărirea domeniului mărește și pasul dacă păstrezi numărul de biți. Biții suplimentari reduc pasul și păstrează același prag de limitare.']
 ],


 ultrasunete:[
  ['Impuls emis','Timp de întoarcere','Adâncime','Eșantionare Doppler','Alegerea PRF'],
  'Ambele simulări folosesc un mediu omogen idealizat. În modul A, z = ct/2. În Doppler, alegerea PRF se face după două limite distincte. Pentru eșantionare fără aliasing, PRF > 2|fᴅ|. Pentru a atribui ecoul impulsului potrivit, PRF < c/(2z).',
  ['La 5 cm','La +5 kHz, intervalul este 10 < PRF < 15,4 kHz. Rata de 8 kHz produce aliasing. Rata de 12 kHz trece ambele verificări.'],
  ['La 12 cm','Limita de timp scade la ≈6,42 kHz. Limita Nyquist cere în continuare o rată peste 10 kHz, deci intervalul este gol. Cu frecvența de emisie redusă de la 5 la 2,5 MHz, deplasarea scade de la +5 la +2,5 kHz. O rată de 6 kHz este între 5 și ≈6,42 kHz.'],
  ['Între treptele glisorului','La 12,5 cm, în scenariul cu frecvența de emisie de 4,5 MHz, fereastra teoretică este aproximativ 6,136–6,160 kHz. Glisorul are pasul de 0,5 kHz. La 11,5 cm plafonul urcă la aproximativ 6,696 kHz, așa că 6,5 kHz devine utilizabilă.'],
  ['Explică compromisul','La același număr de perioade, în modelul de ecografie coborârea de la 5 la 2,5 MHz dublează durata impulsului și lățimea echivalentă în adâncime. Asta poate face mai dificilă separarea a două interfețe apropiate.']
 ],

 integrare:[
  ['Temperatură de referință','Pt100 și fire','Condiționare','ADC','Conversie și raportare'],
  'Sursa aplică un curent cunoscut. Citirea tensiunii include căderile pe fire în montajul cu două fire. Condiționarea scade contribuția de la 100 Ω, amplifică diferența și o translatează în domeniul unipolar al ADC-ului.',
  ['Exemplu de control','La 37 °C, un Pt100 din model are 114,245 Ω. Cu două fire de 1 Ω, rezultatul nominal este ≈42,20 °C. La patru fire și în aceleași condiții, rezultatul este ≈37,00 °C.'],
  ['Verifică referințele','Cu abatere de câștig de +5% și offset de +14 mV, rezultatele sunt ≈40,68 °C nominal, ≈38,87 °C cu un punct și ≈37,01 °C cu două puncte. În tabel, un punct schimbă b, iar două puncte schimbă și S. Referințele de calibrare trebuie să dea coduri utilizabile.'],
  ['Verifică pasul și domeniul','La 37 °C și 8 biți, codul 98 acoperă de la 382,8125 mV inclusiv până la 386,71875 mV exclusiv. La 12 biți, pasul echivalent scade de la ≈0,507 °C la ≈0,032 °C. În scenariul Limitare la ADC, la 70 °C intrarea este de 1,043 V. Cu Vref de 0,5 V codul este limitat. La 1,5 V citirea revine în domeniu, iar pasul ADC devine mai mare.'],
  ['Corecția și incertitudinea ei','În exemplul de tensiune, seria la etalon este separată de seria de măsurare. Corecția este diferența dintre valoarea etalonului și media seriei la etalon. Incertitudinea certificatului rămâne fixă dacă adaugi citiri.'],
  ['Formulează rezultatul','Pentru Pt100, notează temperatura simulată, abaterea și u_q. Pentru tensiune, scrie valoarea corectată și incertitudinea extinsă în volți, cu același număr de zecimale, și menționează k.'],
  ['Verifică exemplul cu citiri introduse','Cele cinci citiri de măsurare au media 10,260 V și u_A ≈ 0,00707 V. Media celor patru citiri la etalon este 10,250 V. Referința de 10,000 V dă c = −0,250 V. Cu o limită de ±0,04 V, pas de 10 mV și u_ref de 20 mV, rezultatul corectat se raportează ca (10,010 ± 0,064) V, la k = 2.']
 ],
 osc:[
  ['Generator de semnal','CH1 și CH2','Caroiaj / cursoare / citire automată','Analiză FFT'],
  'Așază CH1 pe axa timpului. Pentru defazaj, conectează al doilea semnal pe CH2 și păstrează o frecvență comună. În modul X–Y, CH1 trece pe axa orizontală. La montajul real verifică atenuarea sondei, scara și declanșarea.',
  ['Citește pe caroiaj','Înmulțește numărul de diviziuni cu scara în ms/div sau V/div. Compară cu Δt sau ΔU date de cursoare și cu indicația de referință.'],
  ['Exemplu de control','La 100 Hz, două maxime consecutive sunt separate de 10 ms. Dacă maximul CH2 apare mai devreme cu 2,5 ms, CH2 este înainte cu 90°. Un sinus centrat de 2 Vpp are 1 V la vârf și ≈0,707 V RMS.'],
  ['Ce treci în tabel','Formă, metodă de citire, Vpp (V), T (ms), f (Hz), Δt (ms), φ (°) și, pentru FFT, frecvențele armonicilor observate.'],
  ['Comparație de făcut','În modul X–Y, compară 0°, 90° și 180° pentru două sinusoide. La FFT, compară întâi armonicile la aceeași frecvență și amplitudine. Apoi urmărește 5 perioade la 20 Hz și 5,5 perioade la 22 Hz în aceeași captură de 250 ms. La comparația RMS, un dreptunghi simetric de ±2 V are exact 2 V RMS, iar aparatul cu redresare medie indică aproximativ 2,22 V.']
 ],
 convert:[
  ['Intrare de test','Divizor / RC / RLC','Măsurare la ieșire','Răspuns în timp și frecvență'],
  'Divizorul ideal ilustrează ordinul 0. În RC și RLC, urmărești tensiunea pe condensator, scalată de etajul ideal de câștig K. La treaptă urmărești frontul și banda de stabilizare. La sinus compari amplitudinea și faza față de intrare.',
  ['Alege ce menții constant','Păstrează K și semnalul de intrare. Schimbă τ pentru RC sau ζ pentru RLC. La baleierea în frecvență păstrează componentele fixe.'],
  ['Exemplu de control','La K = 1 și τ = 0,10 s, RC trece prin 63,2% la 0,10 s, timpul 10–90% este ≈0,220 s, iar f_c ≈1,59 Hz. La f_c răspunsul este cu ≈3 dB sub câștigul de joasă frecvență și faza este −45°.'],
  ['Compară histerezisul și curbura','În Ramuri simetrice, histerezisul maxim este 0,12 V la 2 mm, adică 3% raportat la variația de 4 V între capetele curbei medii. În Curbură pe ambele ramuri, histerezisul este zero, iar curba medie se abate de la dreapta prin capete cu până la 0,36 V.'],
  ['Ce treci în tabel','Pentru treaptă, notează τ, timpul 10–90%, banda folosită pentru stabilizare și depășirea. Pentru sinus, notează frecvența, raportul amplitudinilor și faza.'],
  ['Comparație de făcut','Compară ordinul 0 cu ordinul I și II în cele trei vizualizări. Explică de ce un divizor ideal schimbă numai amplitudinea.'],
  ['Identifică τ din citiri','În seria rară, pragul se află între 0,10 și 0,30 s. Interpolarea dă τ ≈ 0,2245 s, iar panta din liniarizare dă ≈0,2000 s. În seria cu 80 ms întârziere, ambele estimări devin mai mari decât τ nominal de 0,20 s. Urmărește semnul reziduurilor la începutul răspunsului.'],
  ['Estimează tăierea din baleiere','Pentru FTJ, citirile de la 140 și 200 Hz încadrează pragul. Interpolarea dă aproximativ 157 Hz, iar τ = 1 ms dă referința ideală de 159,15 Hz. La dublarea câștigului, pragul absolut trece de la −3,01 dB la +3,01 dB. În exemplul FTS, faza este pozitivă în jurul tăierii.']
 ],
 rlc:[
  ['Element R, L sau C','Citire directă LCR / ohmmetru','Citiri indirecte U și I','Comparație la aceeași frecvență'],
  'În simulatorul LCR, comută montajul afișat și urmărește bornele și citirile. La măsurarea directă, elementul este deconectat de la montajul alimentat și primește excitația aparatului. În aval, voltmetrul citește tensiunea pe element. În amonte, citirea include căderea de pe ampermetru.',
  ['Separă cele două metode','La citirea directă notează funcția și domeniul instrumentului. În c.a., notează frecvența de test și modelul echivalent. La metoda indirectă folosește valorile efective ale tensiunii și curentului.'],
  ['Exemplu de control','Un condensator ideal de 1 µF la 400 Hz are |Xc| ≈398 Ω. La 1 V efectiv direct pe condensator, curentul este ≈2,51 mA. Dacă aparatele sau pierderile modifică raportul U/I, valoarea dedusă se poate deplasa.'],
  ['Ce treci în tabel','Element, montaj, f (Hz), U (V), I (mA), valoare indicată, valoare de referință și abatere relativă (%). Folosește aceeași convenție de unități în ambele metode.'],
  ['Comparație de făcut','Cu Rₐ = 10 Ω și Rᵥ = 10 kΩ, eroarea în aval este ≈−0,99% la 100 Ω și ≈−44,44% la 8 kΩ. În amonte obții +10% și +0,125%. Erorile au același modul la aproximativ 321 Ω. Pentru L și C, compară indicația LCR cu estimarea U/I la 400 Hz. La RLC serie, Uᵣ urmărește curentul. Cu aceeași sursă, puterea în R scade la jumătate la frecvențele unde amplitudinea Uᵣ ajunge la 1/√2 din valoarea sa maximă.']
 ],
 punti:[
  ['Excitație c.c. / c.a.','Două divizoare cu noduri mediane','Detector de nul','Valoare calculată la echilibru'],
  'Aplică excitația între nodurile comune ale divizoarelor și citește diferența între nodurile mediane. În c.a., urmărește modulul diferenței. La echilibru, componentele reală și imaginară tind ambele la zero.',
  ['Compară echilibrul și dezechilibrul','În Wheatstone reglează R₂ pentru nul. La R₁ = R₂ = R₃ = 350 Ω, Rₓ = 420 Ω și 5 V, detectorul ideal indică ≈−227,27 mV, iar detectorul de 350 Ω indică ≈−111,11 mV. Ambele configurații ating nulul la R₂ = 420 Ω. Apoi pornește din nou cu brațe egale și aplică aceeași variație inițial pe un braț, apoi în sens opus pe cele două brațe inferioare. Compară semnul și sensibilitatea.'],
  ['Exemplu de control','Maxwell–Wien, cu R₂ = R₄ = 500 Ω și etalonul Rs = 500 Ω, Cs = 0,20 µF, echilibrează ideal o bobină de 50 mH cu 500 Ω. În varianta De Sauty, cu R₂ = R₄ = 500 Ω și modelul de 0,40 µF în paralel cu 500 Ω, nulul cere Cs = 0,40 µF și Rs = 500 Ω.'],
  ['Ce treci în tabel','Tipul punții, excitația, valorile brațelor, diferența dintre noduri și valoarea calculată la nul. La c.a. notează și frecvența.'],
  ['Comparație de făcut','În Hay, la 1 kHz, cu R₂ = R₃ = 500 Ω, Rs = 100 Ω și Cs = 0,10 µF, bobina compatibilă are ≈24,90 mH și ≈9,83 Ω. Comută între bobina reglabilă și cea compatibilă la aceeași frecvență, apoi urmărește diferența în planul complex.']
 ],
 amplif:[
  ['Generator','Intrare inversoare / neinversoare','Rețea de reacție sau INA','Osciloscop pe intrare și ieșire'],
  'La inversor semnalul intră prin Rin în nodul −. La neinversor semnalul intră în nodul +, iar reacția formează un divizor către nodul −. Pentru diferențial folosești ambele intrări și compari cele două rapoarte de rezistențe.',
  ['Alege semnalele de intrare','Pentru inversor și neinversor păstrează amplitudinea și schimbă Rf. Pentru diferențial și INA compară o excitație comună celor două intrări cu o diferență utilă între intrări.'],
  ['Exemplu de control','Cu Rin = 1 kΩ și Rf = 4,7 kΩ, inversorul are G = −4,7. Pentru 1 Vpp la intrare, ieșirea liniară ar avea 4,7 Vpp și faza inversată. Compară cu excursia disponibilă înainte să interpretezi raportul măsurat.'],
  ['Ce treci în tabel','Configurație, rezistențe, amplitudinea calculată și cea citită, câștigul cu semn, apariția saturației sau reziduul de mod comun. Păstrează aceeași convenție de amplitudine.'],
  ['Comparație de făcut','Pentru rapoarte de 3 și 3,09, o tensiune comună cu vârful de 1 V produce un reziduu de aproximativ 22,00 mV la vârf. La 125 ms, intrările comune sunt la −1 V, iar reziduul este negativ. În INA, la 1 mV diferențial, 0,5 V mod comun și Ad = 100, vârful util este de 100 mV. Când CMRR crește de la 60 la 80 dB, vârful reziduului scade de la 50 la 5 mV.']
 ]
};
