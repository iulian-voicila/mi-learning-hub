
const byId=id=>document.getElementById(id);
const esc=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const normalize=value=>value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
function simDestination(id,preset='',origin=''){
 const query=new URLSearchParams();
 if(preset)query.set('scenariu',preset);
 if(origin)query.set('din',origin);
 return '#sim-'+id+(query.size?'?'+query:'');
}
const simLink=(id,origin)=>'<a href="'+esc(simDestination(id,'',origin))+'">'+esc(models.get(id).title)+'</a>';
const simLinks=(ids,origin)=>'<div class="tags">'+ids.map(id=>simLink(id,origin)).join('')+'</div>';
const external=(label,url,name=label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(name)+'">'+esc(label)+'</a>';
const lists=(items)=>items.map(item=>'<li>'+item+'</li>').join('');
const getSaved=key=>{try{return JSON.parse(localStorage.getItem('mi-hub-2026:'+key));}catch{return null;}};
const save=(key,value)=>{try{localStorage.setItem('mi-hub-2026:'+key,JSON.stringify(value));return true;}catch{return false;}};
function showProgressStorageNotice(key,persisted,anchor){
 const id='progres-sesiune-'+key;
 let notice=byId(id);
 if(persisted){notice?.remove();return;}
 if(notice?.previousElementSibling===anchor)return;
 if(!notice){
  notice=document.createElement('p');
  notice.id=id;
  notice.className='progress-storage-notice';
  notice.setAttribute('role','status');
  anchor.after(notice);
  const link=document.createElement('a');
  link.href='#progres-local';
  link.textContent='Descarcă o copie (.json)';
  notice.append('Progresul este disponibil în această sesiune. ',link,' ca să îl păstrezi.');
 }else anchor.after(notice);
}
const palette=['#93edcf','#ffab91','#a8ccff','#f3d577','#e9aee7','#acd68e'];
function pt100Diagram(s){
 const four=s.mode==='Patru fire';
 const sense=four?'M230 42h120v34M230 150h120v-30':'M95 42V19H350v57M95 150v25H350v-55';
 return {title:four?'Conexiune cu patru fire. Voltmetrul citește direct tensiunea la bornele Pt100.':
  'Conexiune cu două fire. Voltmetrul măsoară căderea pe Pt100 și pe cele două conductoare.',
  wire:'M55 76V42h70m55 0h50v28m0 58v22h-50m-55 0H55v-30 '+sense,
  parts:[[125,42,55,0],[125,150,55,0],[230,70,0,58]],
  nodes:four?[[230,42],[230,150]]:[[95,42],[95,150]],
  circles:[[55,98,22],[350,98,22]],
  labels:[[55,102,'↑'],[350,102,'V'],[105,102,format(s.i)+' mA'],[152,31,'Rf'],[152,170,'Rf'],[200,102,'Pt100'],[405,102,'U citită']]};
}
function ntcDiagram(s,{ntc:r}){
 const shared=s.reference===ntcReferences[0];
 const arrows=[[[167,46],[167,76],'circuit-flow']];
 if(shared)arrows.push([[140,31],[337,31],'ntc-reference',false]);
 return {title:'Divizor cu rezistorul serie la excitație și NTC la masă. ADC-ul măsoară nodul dintre cele două rezistențe. '+
   (shared?'Referința este preluată de la excitația divizorului.':'Referința ADC este fixă la 3,3 V.'),
  wire:'M140 31V43 M140 77V118 M140 152V171 M118 171h42m-35 6h28m-21 6h14 '+
   'M140 100h130 M270 67h134v70H270Z M337 31v36 M337 137v34H160 M128 151l23-30 M128 151h-8',
  parts:[[140,43,0,34],[140,118,0,34]],nodes:[[140,31],[140,100],[140,171]],arrows,
  labels:[[140,20,'Vexc = '+format(r.excitation,3)+' V'],[337,20,'Vref = '+format(r.reference,3)+' V'],
   [82,64,'Rₛ = '+format(s.seriesK,3)+' kΩ'],[82,121,'NTC'],[82,142,format(r.resistance/1000,4)+' kΩ'],
   [210,91,'U = '+format(r.voltage,4)+' V'],[337,95,'ADC · '+s.bits+' biți'],[337,118,'Cod '+r.code],
   [223,150,'P NTC = '+format(r.power,4)+' mW'],[230,189,'T corp = '+format(r.body,3)+' °C']]};
}
function drawNtcDiagnosis(r){
 const entries=[['Autoîncălzire',r.heating],['Ipoteza de excitație',r.excitationError],['Cuantizare',r.quantization],['Abatere totală',r.total]];
 const issue=r.clipped?'Intrare limitată la ADC.':
  r.indication===null?'Mijlocul intervalului ADC este în afara tensiunilor realizabile cu excitația presupusă.':'';
 return '<section class="average-window ntc-diagnosis'+(issue?' adc-limited':'')+'">'+
  '<h2>De la tensiune la temperatură</h2><p>Raport ADC '+format(r.ratio,6)+' · pas '+format(r.step*1000,5)+' mV</p>'+
  drawAdcScale(100*clamp(r.ratio,0,1),['0','½ Vref','Vref'])+
  '<p>Conversie cu Vexc = '+format(r.assumedExcitation,3)+' V'+(issue?'':' · indicație '+format(r.indication,5)+' °C')+'</p>'+
  (issue?'<p><strong>'+esc(issue)+'</strong></p>':'')+
  '<dl class="diagnostic-values">'+entries.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+
   (value===null?'—':signed(value,5)+' °C')+'</dd></div>').join('')+'</dl></section>';
}
function ppgTiaDiagram(s,{ppgTia:{offset,active:{on}}}){
 const enabled=s.mode===ppgTiaModes[1];
 const wire='M48 111V76H202 M48 139V164 M36 164h24m-20 6h16m-12 6h8 '+
  'M202 60V130L268 95Z M268 95H334 M134 76V36H167 M231 36H282V95 M160 113H202 '+
  'M334 62h96v66H334Z M381 43v19';
 const arrows=[[[48,133],[48,117],'circuit-flow'],[[286,95],[317,95],on.tiaClipped?'ppg-tia-limit':'circuit-flow']];
 if(enabled)arrows.push([[109,116],[109,131],'ppg-tia-offset']);
 return {title:'Fotodioda este reprezentată printr-o sursă de curent. TIA inversor cu rezistor de reacție și intrare neinversoare la 1,65 V. '+(enabled?'DAC-ul retrage curent din nodul inversor.':'Scăderea fondului se aplică după conversie.'),
  wire:wire+(enabled?' M109 76V110 M109 138V164 M97 164h24m-20 6h16m-12 6h8':''),
  parts:[[167,36,64,0]],circles:[[48,125,14],...(enabled?[[109,124,14]]:[])],
  nodes:[[134,76],[282,95],...(enabled?[[109,76]]:[])],arrows,
  labels:[[48,65,'Fotodiodă'],[54,192,format(on.current,4)+' µA'],
   [199,22,'R_F = '+format(s.feedback)+' kΩ'],[213,81,'−'],[214,116,'+'],[177,135,'1,65 V'],
   [287,151,'U_TIA = '+format(on.tia,4)+' V'],
   [381,34,'Vref = '+format(s.reference,4)+' V'],[381,86,'ADC · '+s.bits+' biți'],[381,110,'Cod '+on.code],
   ...(enabled?[[109,151,'DAC'],[123,192,format(offset,4)+' µA']]:[])]};
}
function drawPpgTiaPair(s,{active}){
 const readingStatus=r=>[r.tiaClipped?'TIA limitat':'',r.adcClipped?'ADC limitat':''].filter(Boolean).join(' · ')||'În domeniu';
 const limited=[active.on,active.off].filter(r=>r.tiaClipped||r.adcClipped).length;
 const pairStatus=['ambele capturi sunt în domeniu.','o captură a perechii a fost limitată.','ambele capturi au fost limitate.'][limited];
 const entries=[['Curent fotodiodă',r=>format(r.current,5)+' µA'],['Curent net',r=>signed(r.net,5)+' µA'],
  ['Tensiune cerută',r=>signed(r.requested,5)+' V'],['Ieșire TIA',r=>format(r.tia,5)+' V'],
  ['Cod ADC',r=>r.code],['Domeniu',readingStatus]];
 const rows=entries.map(([label,render])=>'<tr><th scope="row">'+label+'</th><td>'+render(active.on)+'</td><td>'+render(active.off)+'</td></tr>').join('');
 const time=r=>format(1000*r.time,4)+' ms';
 return '<section class="average-window ppg-tia-pair'+(limited?' adc-limited':'')+'">'+
  '<h2>'+esc(s.channel)+' · cadrul '+s.frame+'</h2>'+
  scrollCircuit('<table class="scan-table"><thead><tr><th scope="col">Mărime</th><th scope="col">Aprins · '+time(active.on)+
   '</th><th scope="col">Stins · '+time(active.off)+'</th></tr></thead><tbody>'+rows+'</tbody></table>','Citirile pereche pentru LED aprins și stins')+
  '<p><strong>Diferență din coduri '+format(active.recovered,5)+' µA</strong> · '+pairStatus+'</p></section>';
}
function drawPiezoCircuit(s,{gain,timeConstant}){
 const title='Sursa de curent echivalentă piezoelectrică alimentează intrarea inversoare. Rezistorul de reacție și condensatorul de reacție sunt în paralel între intrare și ieșire.';
 const svg='<svg class="circuit wide-circuit piezo-circuit" viewBox="0 0 450 222" role="img" aria-label="'+esc(title)+'" xmlns="http://www.w3.org/2000/svg"><title>'+esc(title)+'</title>'+
  '<path d="M66 142V120H230 M66 170V184 M52 184h28m-22 5h16m-12 5h8 M143 120V34H219 M286 34H330V142 M143 73H248 M259 73H330 '+
  'M248 62v22 M259 62v22 M230 95v92l81-45Z M311 142H408 M200 165h30 M200 165v19 M186 184h28m-22 5h16m-12 5h8"/>'+
  '<circle cx="66" cy="156" r="14"/><circle class="junction" cx="143" cy="120" r="3"/><circle class="junction" cx="143" cy="73" r="3"/>'+
  '<circle class="junction" cx="330" cy="73" r="3"/><circle class="junction" cx="330" cy="142" r="3"/><rect x="219" y="29" width="67" height="10" rx="1"/>'+
  circuitArrow([[66,163],[66,148],'circuit-flow'])+'<text x="50" y="109">Senzor</text><text x="74" y="211">i = d·dF/dt</text>'+
  '<text x="253" y="22">R_F = '+format(s.feedbackR)+' GΩ</text><text x="253" y="56">C_F = '+format(s.feedbackC)+' pF</text>'+
  '<text x="242" y="125">−</text><text x="242" y="170">+</text><text x="387" y="130">U ieșire</text>'+
  '<text x="343" y="184">τ = '+format(timeConstant,5)+' s</text><text x="343" y="203">'+format(gain*1000,4)+' mV/N în platou</text></svg>';
 return scrollCircuit(svg,'Schema amplificatorului de sarcină cu rezistor și condensator în reacție');
}
function drawPiezoStimulus(s,r){
 if(s.view!==piezoViews[0])return '<section class="average-window piezo-stimulus"><h2>Forță sinusoidală</h2>'+
  '<p>Amplitudine de '+format(s.force)+' N, la '+format(s.frequency,4)+' Hz</p>'+
  '<p>Sensibilitatea în platou este '+format(r.gain*1000,5)+' mV/N. La '+format(r.cutoff,6)+' Hz, raportul amplitudinii față de platou este 1/√2.</p>'+
  '<p>Faza din grafic este raportată la inversarea de semn a amplificatorului.</p></section>';
 const px=t=>38+258*(t+1)/(piezoTimeEnd+1);
 const pulse=r.pulse?'H'+px(r.release)+'V82H296':'H296';
 const selectedY=r.force?38:82;
 const title='Forța aplicată este '+format(r.force)+' newtoni la momentul '+format(s.cursor)+' secunde.';
 return '<section class="average-window piezo-stimulus"><h2>Forța aplicată în timp</h2>'+
  '<svg class="piezo-force-chart" viewBox="0 0 316 120" role="img" aria-label="'+esc(title)+'" xmlns="http://www.w3.org/2000/svg">'+
  '<path class="piezo-axis" d="M38 26V89H298"/><path class="piezo-input" d="M38 82H'+px(0)+'V38'+pulse+'"/>'+
  '<path class="piezo-cursor" d="M'+px(s.cursor)+' 30V89"/><circle cx="'+px(s.cursor)+'" cy="'+selectedY+'" r="4"/>'+
  '<text x="30" y="42" text-anchor="end">'+format(s.force)+'</text><text x="30" y="86" text-anchor="end">0</text>'+
  '<text x="'+px(0)+'" y="105" text-anchor="middle">0</text><text x="298" y="105" text-anchor="end">10 s</text>'+
  '<text x="40" y="18">Forță (N)</text></svg>'+
  '<p>La '+format(s.cursor,4)+' s, forța este '+format(r.force)+' N, iar ieșirea este '+signed(r.voltage,5)+' V.</p></section>';
}
function drawAdcSettling(s,r){
 const title='Canalul B este selectat. Condensatorul se încarcă prin rezistența sursei B și cea a comutatorului.';
 const svg='<svg class="circuit wide-circuit adc-settling-circuit" viewBox="0 0 442 183" role="img" aria-label="'+esc(title)+'" xmlns="http://www.w3.org/2000/svg">'+
  '<path class="adc-settling-off" d="M37 53H83 M126 53H167"/><rect class="adc-settling-off" x="83" y="47" width="43" height="12" rx="2"/>'+
  '<path class="adc-settling-on" d="M37 117H83 M126 117H167L196 85H223 M265 85H304H375"/>'+
  '<rect class="adc-settling-ohm" x="83" y="111" width="43" height="12" rx="2"/><rect class="adc-settling-ohm" x="223" y="79" width="42" height="12" rx="2"/>'+
  '<path d="M304 85V113 M304 125V149 M292 113h24 M292 125h24 M294 149h20m-16 5h12m-9 5h6"/>'+
  '<rect class="adc-settling-box" x="375" y="70" width="57" height="31" rx="5"/>'+
  '<circle cx="37" cy="53" r="4"/><circle cx="37" cy="117" r="4"/><circle cx="167" cy="53" r="3"/>'+
  '<circle class="junction" cx="167" cy="117" r="3"/><circle class="junction" cx="196" cy="85" r="3"/><circle class="junction" cx="304" cy="85" r="3"/>'+
  '<text x="52" y="36">A · '+format(s.a)+' V</text><text x="52" y="102">B · '+format(s.b)+' V</text>'+
  '<text x="106" y="74">R_A = '+format(s.sourceA)+' kΩ</text><text x="106" y="141">R_B = '+format(s.sourceB)+' kΩ</text>'+
  '<text x="170" y="25">Multiplexor</text><text x="245" y="69">R_sw = '+format(settlingSwitch)+' kΩ</text>'+
  '<text x="240" y="131">C_H = '+format(s.capacitance)+' pF</text><text x="403" y="90">ADC</text>'+
  '<text x="333" y="173">U_H = '+format(r.keptB.voltage,6)+' V la captură</text></svg>';
 const headers=['Slot','U inițială (V)','U capturată (V)','Eroare RC (mV)','Cod / ideal','Utilizare'];
 const rows=r.slots.map(slot=>'<tr'+(slot.kept?'':' class="adc-settling-skipped"')+'><th scope="row">'+slot.id+'</th>'+
  [format(slot.initial,6),format(slot.voltage,6),signed(slot.error*1000,6),slot.code+' / '+slot.idealCode,
   slot.kept?'Transmisă':'Ignorată'].map(label=>'<td>'+label+'</td>').join('')+'</tr>').join('');
 return '<div class="adc-settling-visuals"><section class="average-window"><h2>Traseul în timpul achiziției pe B</h2>'+
  scrollCircuit(svg,'Circuitul condensatorului de captură')+'<p>Comutatorul se deschide la captură. ADC-ul convertește tensiunea păstrată pe condensator.</p></section>'+
  '<section class="average-window"><h2>Un tur complet de scanare</h2>'+
  scrollCircuit('<table class="scan-table adc-settling-table"><thead><tr>'+headers.map(label=>'<th scope="col">'+label+'</th>').join('')+
   '</tr></thead><tbody>'+rows+'</tbody></table>','Tabelul capturilor pe sloturi')+
  '<p>La fiecare '+format(r.cycle,3)+' µs, simulatorul transmite o citire de pe A și una de pe B.</p></section></div>';
}
function drawLowResistance(s,r){
 const active=lowResistanceCaptureLabels.indexOf(s.capture),measurement=r.captures[active];
 const kelvin=s.wiring===lowResistanceWiring[1],tap=kelvin?203:54;
 const title=kelvin?'Voltmetrul se leagă direct la bornele rezistenței. Prin firele de citire nu circulă curent în model.':
  'Voltmetrul se leagă la bornele sursei de curent. Citirea include căderea de pe ambele fire.';
 const arrow=measurement.current>0?[[54,107],[54,91]]:[[54,91],[54,107]];
 const svg='<svg class="circuit wide-circuit low-resistance-circuit" viewBox="0 0 393 212" role="img" aria-label="'+esc(title)+'" xmlns="http://www.w3.org/2000/svg">'+
  '<path class="low-resistance-sense" d="M'+tap+' 51V22H322V83 M'+tap+' 149V178H322V115"/>'+
  '<path d="M54 83V51H93 M137 51H203V82 M203 118V149H137 M93 149H54V115"/>'+
  '<rect x="93" y="45" width="44" height="12" rx="2"/><rect x="93" y="143" width="44" height="12" rx="2"/>'+
  '<rect class="low-resistance-dut" x="197" y="82" width="12" height="36" rx="2"/>'+
  '<circle cx="54" cy="99" r="16"/><circle class="low-resistance-sense" cx="322" cy="99" r="16"/>'+
  '<circle class="junction" cx="'+tap+'" cy="51" r="3"/><circle class="junction" cx="'+tap+'" cy="149" r="3"/>'+
  circuitArrow([...arrow,'circuit-flow'])+'<text x="91" y="126">Sursă I</text><text x="322" y="103">V</text>'+
  '<text x="117" y="40">Fir · '+format(s.wire)+' mΩ</text><text x="117" y="172">Fir · '+format(s.wire)+' mΩ</text>'+
  '<text x="250" y="104">Rₓ = '+format(s.resistance)+' mΩ</text>'+
  '<text class="low-resistance-sense-label" x="263" y="201">Fire de citire</text></svg>';
 const headers=['Captură','t (s)','I (mA)','I·R (µV)','E(t) (µV)','V citită (µV)'];
 const rows=r.captures.map(({time,current,resistive,thermal,voltage},i)=>'<tr'+(i===active?' class="low-resistance-active"':'')+'>'+
  '<th scope="row">'+lowResistanceCaptureLabels[i]+'</th>'+[format(time,4),...([current,resistive,thermal,voltage].map(value=>signed(value,4)))].map(value=>'<td>'+value+'</td>').join('')+'</tr>').join('');
 const estimates='La momentul V₂, interpolarea atribuie citirii V₃ o pondere de '+format(100*r.fraction,4)+
  '%. Tensiunea interpolată pentru +I este '+signed(r.estimatedPositive,6)+' µV.';
 return '<div class="low-resistance-visuals"><section class="average-window"><h2>Traseul curentului și punctele de citire</h2>'+
  scrollCircuit(svg,'Schema măsurării cu '+s.wiring.toLowerCase())+'<p>'+esc(title)+'</p></section>'+
  '<section class="average-window"><h2>Capturile și contribuțiile la tensiunea citită</h2>'+
  scrollCircuit('<table class="scan-table low-resistance-table"><thead><tr>'+headers.map(label=>'<th scope="col">'+label+'</th>').join('')+
   '</tr></thead><tbody>'+rows+'</tbody></table>','Tabelul celor trei capturi')+
  '<p>'+esc(estimates)+'</p></section></div>';
}
function drawConformity(s,r){
 const comparisons=[
  format(s.reading,6)+' V comparat cu toleranța '+conformityInterval(r.tolerance)+'.',
  r.guard?'Citirea se compară cu '+conformityInterval(r.guard)+'.':
   'Intervalul de acceptare este vid. U depășește semilățimea toleranței.',
  {conform:'Întregul interval al rezultatului este în toleranță.',
   neconform:'Întregul interval al rezultatului este în afara toleranței.',
   nedeterminat:'Intervalul rezultatului intersectează sau atinge o limită de toleranță.'}[r.verdicts[2]]
 ];
 return '<section class="average-window conformity-panel"><h2>Aceeași citire evaluată prin trei reguli</h2>'+
  '<div class="conformity-results">'+conformityRules.map((name,i)=>{
   const state=r.verdicts[i];
   return '<div class="conformity-rule" data-verdict="'+state+'"><h3>'+esc(name)+'</h3>'+
    '<strong>'+esc(conformityVerdictLabels[state])+'</strong><p>'+esc(comparisons[i])+'</p></div>';
  }).join('')+'</div></section>';
}
function drawEcgContact(s,r){
 const title='O rezistență de contact în serie și o rezistență de intrare către referință alcătuiesc un divizor pe fiecare ramură a INA.';
 const svg='<svg class="circuit wide-circuit ecg-contact-circuit" viewBox="0 0 442 200" role="img" aria-label="'+esc(title)+'" xmlns="http://www.w3.org/2000/svg">'+
  '<path d="M47 58H101 M151 58H290L305 77H320 M47 138H101 M151 138H290L305 119H320 M320 53V143L401 98Z M401 98H428"/>'+
  '<path d="M218 58V45 M218 25V17 M208 17h20m-16-5h12m-9-5h6 M218 138V152 M218 172V183 M208 183h20m-16 5h12m-9 5h6"/>'+
  '<rect class="ecg-contact-plus" x="101" y="52" width="50" height="12" rx="2"/><rect class="ecg-contact-minus" x="101" y="132" width="50" height="12" rx="2"/>'+
  '<rect x="212" y="25" width="12" height="20" rx="2"/><rect x="212" y="152" width="12" height="20" rx="2"/>'+
  '<circle class="junction" cx="47" cy="58" r="3"/><circle class="junction" cx="47" cy="138" r="3"/>'+
  '<circle class="junction" cx="218" cy="58" r="3"/><circle class="junction" cx="218" cy="138" r="3"/>'+
  '<text x="47" y="43">Potențial +</text><text x="47" y="123">Potențial −</text>'+
  '<text x="126" y="43">R₊ = '+format(s.contactPlus)+' kΩ</text><text x="126" y="123">R₋ = '+format(s.contactMinus)+' kΩ</text>'+
  '<text x="276" y="27">R_in = '+format(s.inputR)+' MΩ</text><text x="276" y="174">R_in = '+format(s.inputR)+' MΩ</text>'+
  '<text x="337" y="80">+</text><text x="337" y="124">−</text><text x="351" y="103">INA</text>'+
  '<text x="156" y="82">H₊ = '+format(r.hPlus,5)+'</text><text x="156" y="162">H₋ = '+format(r.hMinus,5)+'</text></svg>';
 const rows=[['Din dezechilibrul contactelor',r.contact50,'contact'],['Din rejecția finită a INA',r.amplifier50,'amplifier'],['Sumă echivalentă la intrare',r.total50,'total']];
 const extent=Math.max(.000001,Math.abs(r.contact50),Math.abs(r.amplifier50),Math.abs(r.total50));
 const contributionRows=rows.map(([label,value,tone])=>{
  const width=49*Math.abs(value)/extent;
  const offset=value<0?50-width:50;
  return '<li><span>'+label+'</span><strong>'+signed(1000*value,4)+' µV</strong>'+
   '<span class="ecg-contact-bar" aria-hidden="true"><i class="'+tone+'" style="left:'+offset+'%;width:'+width+'%"></i></span></li>';
 }).join('');
 return '<div class="ecg-contact-visuals"><section class="average-window"><h2>Două contacte, două divizoare</h2>'+
  scrollCircuit(svg,'Schema echivalentă a intrării ECG')+'</section>'+
  '<section class="average-window"><h2>Cele două căi ale perturbației de 50 Hz</h2>'+
  '<ul class="ecg-contact-contributions">'+contributionRows+'</ul>'+
  '<p>Semnul arată faza față de perturbația comună aplicată. Barele compară coeficienții din configurația curentă.</p></section></div>';
}
function drawFrequencyCounter(s,r){
 const route=(label,path,variant)=>'<path class="'+variant+'" d="'+path+'" marker-end="url(#counter-arrow)"/>'+
  '<text class="'+variant+'-label" x="170" y="'+(variant==='counter-time'?38:127)+'">'+label+'</text>';
 const title=r.reciprocal?'Intrarea deschide și închide poarta după '+s.periods+' perioade. Numărătorul primește fronturile ceasului.':
  'Baza de timp comandă durata porții. Numărătorul primește fronturile semnalului de intrare.';
 const svg='<svg class="circuit wide-circuit counter-circuit" viewBox="0 0 440 151" role="img" aria-label="'+esc(title)+'" xmlns="http://www.w3.org/2000/svg">'+
  '<defs><marker id="counter-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><polygon points="0,0 8,4 0,8" fill="#24554b"/></marker></defs>'+
  '<rect class="counter-source" x="12" y="25" width="91" height="32" rx="6"/><rect class="counter-source" x="12" y="102" width="91" height="32" rx="6"/>'+
  '<rect class="counter-core" x="229" y="24" width="92" height="32" rx="6"/><rect class="counter-core" x="229" y="102" width="92" height="32" rx="6"/>'+
  '<rect class="counter-display" x="346" y="79" width="82" height="55" rx="6"/>'+
  route(r.reciprocal?'M perioade':'durată fixă',r.reciprocal?'M103 41H136V62H182V41H229':'M103 118H115V67H198V41H229','counter-time')+
  route('fronturi',r.reciprocal?'M103 118H229':'M103 41H124V87H196V118H229','counter-edge')+
  '<path d="M275 56V102 M321 118H346" marker-end="url(#counter-arrow)"/>'+
  '<text x="58" y="46">Intrare</text><text x="58" y="123">Ceas</text><text x="275" y="45">Poartă</text>'+
  '<text x="275" y="123">Numărător</text><text x="387" y="100">Indicație</text>'+
  '<text x="387" y="120">'+format(r.frequency,3)+' Hz</text></svg>';
 const explanation=r.edges===0?'În această fereastră nu a intrat niciun front. Indicația de 0 Hz descrie această numărare, iar intrarea are în continuare '+format(s.input)+' Hz.':
  (r.reciprocal?'Intervalul începe și se termină pe un front al semnalului. În interior sunt numărate fronturile ceasului.':
   'Intervalul este dat de ceas. Un front al semnalului contribuie la indicație dacă apare cât timp poarta este activă.');
 return '<section class="average-window counter-panel"><h2>Cine comandă poarta și ce se numără</h2>'+
  scrollCircuit(svg,'Schema de rutare a frecvențmetrului')+'<p>'+esc(explanation)+'</p></section>';
}
function drawCapBridge(s,r){
 const middle=175+115*s.position/capGap;
 const leftGap=capGap+s.position,rightGap=capGap-s.position;
 const geometryTitle='Electrod central mobil. Distanța spre stânga este '+format(leftGap)+' µm. Distanța spre dreapta este '+format(rightGap)+' µm.';
 const circuitTitle='Circuit echivalent. Cele două condensatoare fizice leagă nodul central de excitațiile în opoziție. C_b este în paralel cu C₊, iar C_p leagă nodul central la masă.';
 const geometry='<svg class="circuit cap-bridge-svg" viewBox="0 0 350 186" role="img" aria-label="'+esc(geometryTitle)+'">'+
  '<rect class="cap-left" x="53" y="52" width="12" height="64" rx="3"/><rect class="cap-right" x="285" y="52" width="12" height="64" rx="3"/>'+
  '<path class="cap-dimension" d="M175 45V127 M65 103H'+(middle-5)+' M'+(middle+5)+' 103H285"/>'+
  '<rect class="cap-mobile" x="'+(middle-5)+'" y="45" width="10" height="79" rx="3"/>'+
  '<text x="59" y="32">Fix stânga</text><text x="291" y="32">Fix dreapta</text>'+
  '<text x="'+middle+'" y="24">Mobil</text><text x="'+((65+middle)/2)+'" y="92">'+format(leftGap)+' µm</text>'+
  '<text x="'+((285+middle)/2)+'" y="92">'+format(rightGap)+' µm</text>'+
  '<text x="84" y="148">C₋ = '+format(r.left,2)+' pF</text><text x="266" y="148">C₊ = '+format(r.right,2)+' pF</text>'+
  '<text x="175" y="170">x = '+signed(s.position)+' µm</text></svg>';
 const circuit='<svg class="circuit cap-bridge-svg" viewBox="0 0 350 186" role="img" aria-label="'+esc(circuitTitle)+'">'+
  '<path d="M27 89H83 M95 89H180H235 M247 89H323 M83 78v22 M95 78v22 M235 78v22 M247 78v22"/>'+
  '<path class="cap-parasitic" d="M180 89V39H235 M247 39H323V89 M235 28v22 M247 28v22 M180 89V133 M180 145V159 M169 133h22 M169 145h22"/>'+
  '<path d="M180 113H204V128H216 M216 113V144L260 128Z M260 128H323 M170 159h20m-16 5h12m-9 5h6"/>'+
  '<circle class="junction" cx="180" cy="89" r="3"/><circle class="junction" cx="180" cy="113" r="3"/>'+
  '<circle class="junction" cx="323" cy="89" r="3"/><circle class="junction" cx="27" cy="89" r="3"/>'+
  '<text x="33" y="114">−u(t)</text><text x="316" y="114">+u(t)</text>'+
  '<text x="89" y="73">C₋</text><text x="241" y="73">C₊</text>'+
  '<text class="cap-parasitic-label" x="241" y="20">C_b = '+format(s.branch)+' pF</text>'+
  '<text class="cap-parasitic-label" x="115" y="144">C_p = '+format(s.ground)+' pF</text>'+
  '<text x="294" y="151">Spre captură</text><text x="239" y="164">Tampon</text></svg>';
 return '<div class="cap-bridge-visuals"><section class="average-window"><h2>Poziția celor trei electrozi</h2>'+geometry+'</section>'+
  '<section class="average-window"><h2>Circuitul de citire</h2>'+circuit+'</section></div>';
}
function drawLvdt(s,r){
 const coil=(x,color)=>Array.from({length:8},(_,i)=>'<rect class="'+color+'" x="'+(x+10*i)+'" y="52" width="7" height="90" rx="3"/>').join('');
 const text=(x,y,value)=>'<text x="'+x+'" y="'+y+'">'+esc(value)+'</text>';
 const center=300+19*s.x;
 const title='Secțiune schematică prin traductor. Miez la '+signed(s.x)+' milimetri. Secundarul S₁ este la stânga, iar S₂ la dreapta primarului.';
 const svg='<svg class="circuit wide-circuit lvdt-circuit" viewBox="0 0 600 220" role="img" aria-label="'+esc(title)+'" xmlns="http://www.w3.org/2000/svg"><title>'+esc(title)+'</title>'+
  '<rect class="lvdt-housing" x="48" y="43" width="504" height="110" rx="10"/>'+
  coil(95,'lvdt-left')+coil(262,'lvdt-primary')+coil(429,'lvdt-right')+
  '<path class="lvdt-bore" d="M56 77H544V117H56Z"/><path class="lvdt-center" d="M300 44V182"/>'+
  '<rect class="lvdt-core" x="'+(center-95)+'" y="85" width="190" height="24" rx="8"/>'+
  '<path class="lvdt-travel" d="M205 176H395 M205 172v8 M300 172v8 M395 172v8"/>'+
  '<path class="lvdt-position" d="M'+center+' 163v16"/>'+
  text(133,29,'S₁ · secundar stânga')+text(300,29,'Primar · '+format(s.frequency)+' kHz')+text(467,29,'S₂ · secundar dreapta')+
  text(center,101,'Miez · '+signed(s.x)+' mm')+text(205,196,'−5 mm')+text(300,196,'0')+text(395,196,'+5 mm')+
  text(133,211,format(r.left,4)+' V la vârf')+text(467,211,format(Math.hypot(r.right,r.quadrature),4)+' V la vârf')+'</svg>';
 return scrollCircuit(svg,'Poziția miezului și amplitudinile secundarelor');
}
function drawLvdtDemodulation(s,r){
 const readings=[['În fază · D',r.inPhase],['În cuadratură · Q',r.quadrature],['D·cos φ',r.inPhase*Math.cos(r.rad)],
  ['Q·sin φ',r.quadrature*Math.sin(r.rad)],['Nivel continuu',r.dc]];
 return '<section class="average-window lvdt-demodulation"><h2>Termenii păstrați de demodulator</h2>'+
  '<p>Referința este deplasată cu '+signed(s.referencePhase)+'° față de excitația primară.</p>'+
  '<dl class="diagnostic-values">'+readings.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+signed(value,5)+' V</dd></div>').join('')+'</dl>'+
  '<p>Filtrul păstrează suma termenilor D·cos φ și Q·sin φ după ce elimină variația la '+format(2*s.frequency)+' kHz.</p></section>';
}
function drawThermocouple(s,r){
 const enabled=s.compensation===thermocoupleModes[1];
 const title='Două conductoare ale termocuplului tip K pornesc de la joncțiunea de măsurare și trec în cupru la același bloc de borne. '+(enabled?'Senzorul local furnizează temperatura pentru compensare.':'Compensarea bornelor este oprită.');
 const label=(x,y,value)=>'<text x="'+x+'" y="'+y+'">'+esc(value)+'</text>';
 const labels=[
  [87,30,'Joncțiune de măsurare'],[87,47,format(r.junction)+' °C'],[132,72,'Aliaj Ni–Cr'],[132,147,'Aliaj Ni–Al'],
  [239,43,'Borne izoterme'],[239,59,format(r.terminal)+' °C'],[304,103,'Cu'],[351,61,'Amplificator'],
  [351,112,'× '+format(s.gain)],[457,89,'ADC · '+s.bits+' biți'],[457,111,'Cod '+r.code],
  [571,89,'Conversie ITS-90'],[571,111,r.clipped?'ADC limitat':format(r.indication,5)+' °C'],
  [376,151,'U = '+signed(r.measured,5)+' mV'],[239,185,'Senzor local'],
  [239,205,enabled?'Măsoară '+format(r.sensed)+' °C':'Compensare oprită'],
  ...(enabled?[[444,175,'Adaugă '+signed(r.correction,5)+' mV']]:[])
 ];
 const svg='<svg class="circuit wide-circuit thermocouple-circuit" viewBox="0 0 640 225" role="img" aria-label="'+esc(title)+'" xmlns="http://www.w3.org/2000/svg">'+
  '<title>'+esc(title)+'</title><rect class="thermocouple-terminal" x="195" y="67" width="88" height="77" rx="8"/>'+
  '<path class="thermocouple-alloy-a" d="M56 105L96 82H229"/><path class="thermocouple-alloy-b" d="M56 105L96 128H229"/>'+
  '<path class="thermocouple-copper" d="M229 82H330 M229 128H330"/><path d="M330 71V141L392 106Z M392 106H408 M506 106H517"/>'+
  '<rect x="408" y="70" width="98" height="67" rx="7"/><rect x="517" y="70" width="108" height="67" rx="7"/>'+
  '<path d="M239 144V165"/><rect x="173" y="165" width="132" height="52" rx="7"/>'+
  (enabled?'<path class="thermocouple-cjc" d="M305 191H571V138"/>'+circuitArrow([[571,151],[571,138],'thermocouple-cjc']):'')+
  '<circle class="junction" cx="56" cy="105" r="4"/><circle class="junction" cx="229" cy="82" r="3"/><circle class="junction" cx="229" cy="128" r="3"/>'+
  '<text x="342" y="87">+</text><text x="342" y="133">−</text>'+labels.map(args=>label(...args)).join('')+'</svg>';
 return scrollCircuit(svg,'Schema termocuplului, a bornelor și a compensării');
}
function drawThermocoupleConversion(s,r){
 const volts=value=>value===null?'—':signed(value,6)+' mV';
 const entries=[['E la joncțiunea de măsurare',volts(r.junctionEmf)],['E la temperatura reală a bornelor',volts(r.terminalEmf)],
  ['Tensiunea între borne',volts(r.measured)],['Tensiunea la ADC',signed(r.voltage,6)+' V'],
  ['Tensiunea reconstituită la borne',volts(r.reconstructed)],['Corecție calculată',volts(r.correction)],
  ['E folosită pentru conversia în °C',volts(r.corrected)],['Indicație finală',r.clipped?'ADC limitat':format(r.indication,5)+' °C']];
 const text=r.clipped?'Intrarea ADC depășește domeniul. Codul extrem nu permite reconstruirea tensiunii.':
  'Algoritmul împarte tensiunea reconstruită din cod la câștig, adaugă corecția în mV și aplică inversa curbei tip K.';
 return '<section class="average-window thermocouple-conversion'+(r.clipped?' adc-limited':'')+'">'+
  '<h2>De la tensiunea măsurată la indicație</h2>'+
  '<p>ADC · domeniu ±'+format(s.span)+' V · cod '+r.code+'</p>'+
  drawAdcScale(100*clamp((r.voltage+s.span)/(2*s.span),0,1),['−'+format(s.span)+' V','0 V','+'+format(s.span)+' V'])+
  '<dl class="diagnostic-values">'+entries.map(([key,value])=>'<div><dt>'+esc(key)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>'+
  '<p>'+esc(text)+'</p></section>';
}
function drawPpgTiming({phases,threshold}){
 const cells=phases.map(({label,start,end,delay,residual,captured,code},i)=>{
  const reached=residual<=.01;
  const percent=100*delay/(end-start);
  const thresholdMarker=threshold<end-start?'<span class="ppg-timing-threshold" style="left:'+100*threshold/(end-start)+'%"></span>':'';
  return '<li class="ppg-timing-phase'+(i%2?' ppg-timing-dark':'')+'">'+
   '<h3>'+esc(label)+'</h3><span>'+format(start)+'–'+format(end)+' ms</span>'+
   '<div class="ppg-timing-track" aria-hidden="true">'+thresholdMarker+'<span class="ppg-timing-marker" style="left:'+percent+'%"></span></div>'+
   '<strong>'+format(start+delay,4)+' ms · '+format(captured,5)+' V</strong><span>Cod '+code+'</span>'+
   '<span class="'+(reached?'ppg-timing-reached':'ppg-timing-early')+'">'+format(100*residual,3)+'% din abaterea inițială</span></li>';
 }).join('');
 return '<section class="average-window ppg-timing"><h2>Cele patru capturi dintr-un cadru</h2><ol role="list" class="ppg-timing-phases">'+cells+'</ol>'+
  '<p>Punctul marchează captura în fază. Linia verticală marchează pragul de 1% când acesta este atins înainte de finalul fazei.</p></section>';
}
function drawPpgTimingPairs({pairs}){
 const rows=pairs.map(p=>'<tr><th scope="row">'+esc(p.label)+'</th>'+
  [format(p.current,5),format(p.analog,5),format(p.fromCodes,5),signed(p.settlingError,5),signed(p.quantizationError,5)]
   .map(value=>'<td>'+value+'</td>').join('')+'</tr>').join('');
 const headings=['Canal','Curent ideal','Din tensiuni','Din coduri','Abatere de așezare','Abatere de cuantizare'];
 return '<section class="average-window ppg-timing-pairs"><h2>Diferența aprins–stins exprimată în µA</h2>'+
  scrollCircuit('<table class="scan-table"><thead><tr>'+headings.map(label=>'<th scope="col">'+label+'</th>').join('')+
   '</tr></thead><tbody>'+rows+'</tbody></table>','Comparația rezultatelor și a abaterilor pe canale')+
   '<p>Diferența din tensiuni folosește valorile exacte la captură. Diferența din coduri folosește mijlocul fiecărui interval ADC.</p></section>';
}
function drawNtcThermalStatus(s,{active,body,medium,fs}){
 const degrees=t=>format(t,4)+' °C';
 const entries=[['Mediul acum',degrees(medium)],['Corpul sondei acum',degrees(body)],
  ['Citirea brută din ultima captură',degrees(active.reading.indication)],['Valoarea afișată acum',degrees(active.display)]];
 return '<section class="average-window ntc-diagnosis ntc-thermal-status">'+
  '<h2>De la temperatură la afișaj</h2><p>Momentul ales '+format(s.cursor,3)+' s · ultima captură '+format(active.t,3)+' s · actualizare la '+format(1/fs,3)+' s</p>'+
  '<dl class="diagnostic-values">'+entries.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl></section>';
}
function drawNtcThermalWindow({batch,active}){
 const cells=batch.map(({t,reading})=>'<li class="average-sample'+(t===active.t?' current-cgm-sample':'')+'">'+
  format(t,3)+' s<strong>'+format(reading.indication,4)+' °C</strong></li>').join('');
 return '<section class="average-window ntc-thermal-window"><h2>Citirile din media afișată</h2>'+
  scrollCircuit('<ol class="average-samples" role="list">'+cells+'</ol>','Citirile de temperatură în ordine cronologică')+
  '<p>Media '+format(active.display,4)+' °C este calculată la '+format(active.t,3)+' s și păstrată până la următoarea captură. Timpii negativi reprezintă citiri anterioare schimbării din mediu.</p></section>';
}
function drawNtcCalibrationStatus(s,{current,status,selected,used,anchors,coefficients}){
 const degrees=t=>format(t,5)+' °C';
 const entries=[['Referință',degrees(current.temperature)],['Rezistența folosită',format(current.inputResistance/1000,5)+' kΩ'],
  ['Temperatura indicată',degrees(current.estimated[selected])],['Abatere',signed(current.estimated[selected]-current.temperature,5)+' °C']];
 const points=used.map(i=>format(anchors[i].temperature)).join(' · ');
 const {a,b,c}=coefficients[selected];
 return '<section class="average-window ntc-diagnosis ntc-cal-status">'+
  '<h2>'+esc(status)+'</h2><p>'+esc(s.method)+' · '+esc(s.source)+'</p>'+
  '<dl class="diagnostic-values">'+entries.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'+
  '<p>'+(points?'Temperaturi folosite în ajustare · '+points+' °C':'Parametri din modelul nominal')+'</p>'+
  '<p>Coeficienți în K⁻¹ · A = '+format(a,11)+' · B = '+format(b,11)+' · C = '+format(c,13)+'</p></section>';
}
function drawNtcCalibrationTables({anchors,used,selected,current,coefficients,checkPoints}){
 const anchorRows=anchors.map(({temperature,code,inputResistance},i)=>'<tr'+(used.includes(i)?' class="ntc-cal-selected"':'')+'>'+
  '<th scope="row">'+format(temperature)+'</th><td>'+code+'</td><td>'+format(inputResistance/1000,6)+'</td><td>'+
  (used.includes(i)?'Folosit':'Disponibil')+'</td></tr>').join('');
 const cells=coefficients.map((coeff,i)=>'<tr'+(i===selected?' class="ntc-cal-selected"':'')+'><th scope="row">'+esc(ntcCalMethods[i])+
  '</th><td>'+format(current.estimated[i],5)+'</td><td>'+signed(current.estimated[i]-current.temperature,5)+'</td><td>'+
  (coeff.c===0?format(1/coeff.b,3):'—')+'</td></tr>').join('');
 const checkRows=checkPoints.map(reading=>'<tr><th scope="row">'+format(reading.temperature)+'</th>'+
  reading.estimated.map((t,i)=>'<td'+(i===selected?' class="ntc-cal-selected"':'')+'>'+signed(t-reading.temperature,5)+'</td>').join('')+'</tr>').join('');
 const checkHead=['Nominal','Un punct','Două puncte','Steinhart–Hart'].map(label=>'<th scope="col">'+label+'</th>').join('');
 return '<div class="ntc-cal-tables"><section class="average-window"><h2>Date de calibrare</h2>'+
  scrollCircuit('<table class="scan-table"><thead><tr><th scope="col">Referință (°C)</th><th scope="col">Cod ADC</th>'+
   '<th scope="col">R folosită (kΩ)</th><th scope="col">În ajustare</th></tr></thead><tbody>'+anchorRows+'</tbody></table>','Puncte de calibrare și rezistențe')+
  '</section><section class="average-window"><h2>Modele la temperatura aleasă</h2>'+
  scrollCircuit('<table class="scan-table"><thead><tr><th scope="col">Metodă</th><th scope="col">Indicație (°C)</th>'+
   '<th scope="col">Abatere (°C)</th><th scope="col">β (K)</th></tr></thead><tbody>'+cells+'</tbody></table>','Comparația indicațiilor și a coeficientului beta')+
  '</section></div><section class="average-window ntc-cal-checks"><h2>Verificări separate · abateri în °C</h2>'+
  scrollCircuit('<table class="scan-table"><thead><tr><th scope="col">Referință (°C)</th>'+checkHead+
   '</tr></thead><tbody>'+checkRows+'</tbody></table>','Abateri la temperaturi separate de punctele de calibrare')+'</section>';
}
function drawPt100Calibration(s,{comparison,anchors,selected,clipped,code}){
 const references=anchors.map(({code,mid,clipped},i)=>'<li><strong>'+pt100CalTemperatures[i]+' °C</strong><span>Cod '+code+
  (clipped?' · în afara domeniului':' · '+format(mid,5)+' mV')+'</span></li>').join('');
 const rows=comparison.map(({offset,slope,issue,temperature},i)=>{
  const error=temperature===null?'':signed(temperature-s.t,3)+' °C abatere';
  const details=issue||error||(clipped?'Intrare limitată':'');
  return '<tr'+(i===selected?' aria-current="true"':'')+'><th scope="row">'+pt100CalLabels[i]+
   '</th><td>'+format(issue?null:offset,4)+'</td><td>'+format(issue?null:slope,5)+'</td><td>'+format(temperature,3)+
   (details?'<small>'+esc(details)+'</small>':'')+'</td></tr>';
 }).join('');
 const label='Conversii pentru codul curent '+code;
 return '<section class="average-window pt100-calibration"><h2>Referințele de calibrare</h2><ul class="pt100-anchors">'+references+'</ul>'+
  '<table class="scan-table pt100-cal-table"><caption>'+label+'</caption><thead><tr><th scope="col">Metodă</th><th scope="col">b (mV)</th>'+
  '<th scope="col">S (mV/°C)</th><th scope="col">T indicată (°C)</th></tr></thead><tbody>'+rows+'</tbody></table>'+
  '<p>b este nivelul la 0 °C, iar S arată câți mV corespund unui grad Celsius.</p></section>';
}

function drawAdcScale(position,labels){
 return '<div class="adc-scale" aria-hidden="true"><div class="adc-scale-track">'+
  '<span class="adc-scale-center"></span><span class="adc-scale-input" style="left:'+position+'%"></span></div>'+
  '<div class="adc-scale-labels">'+labels.map(label=>'<span>'+esc(label)+'</span>').join('')+'</div></div>';
}

function drawPt100Quantization({code,input,mid,lower,upper,step,temperatureWidth,clipped}){
 const voltage=value=>format(value,6)+' mV';
 const range='['+format(lower,6)+'; '+format(upper,6)+') mV';
 const marker=100*clamp((input-lower)/step,0,1);
 const detail=clipped?'<p>La '+voltage(input)+', intrarea a atins sau a depășit Vref. ADC-ul rămâne la codul maxim.</p>':
  drawAdcScale(marker,[voltage(lower),voltage(upper)])+'<p><strong>● Intrare</strong> '+voltage(input)+' · <strong>│ Centru de treaptă</strong> '+voltage(mid)+'</p>'+
  '<p>Un pas de '+voltage(step)+' corespunde la '+format(temperatureWidth,5)+' °C înainte de conversia prin calibrare.</p>';
 return '<section class="average-window pt100-code-band"><h2>Intervalul codului '+code+'</h2>'+
  '<p><strong>'+range+'</strong> · limita din dreapta este exclusă.</p>'+detail+'</section>';
}

function rtdWiringDiagram(s,{rtd:{index,r1,r2}}){
 const top=[245,42],bottom=[245,150],senseTop=[355,42],senseBottom=[355,150];
 const three=index===1,four=index===2;
 const title=three?'Trei fire. F+ și F− transportă curent. Firul S citește nodul de jos al senzorului.':
  four?'Patru fire. F+ și F− transportă curent. S+ și S− măsoară tensiunea direct la bornele senzorului.':
   'Două fire. Curentul trece prin Pt100 și prin cele două fire. Tensiunea se citește între F+ și F−.';
 const sense=(from,to)=>[from,to,'rtd-sense',false];
 const arrows=[[[188,54],[227,54],'circuit-flow'],[[225,136],[191,136],'circuit-flow']];
 const nodes=[[87,42],[87,150]];
 const labels=[[55,100,'↑'],[88,29,'F+'],[88,169,'F−'],[154,26,'R₁ = '+format(r1)+' Ω'],[154,169,'R₂ = '+format(r2)+' Ω'],
  [134,101,'I = '+format(s.i)+' mA'],[280,102,'Pt100']];
 if(three||four){
  arrows.push(sense(bottom,senseBottom));
  nodes.push(bottom,senseBottom);
  labels.push([380,154,three?'S':'S−'],[301,140,'I = 0']);
 }
 if(four){
  arrows.push(sense(top,senseTop));
  nodes.push(top,senseTop);
  labels.push([380,46,'S+'],[301,33,'I = 0']);
 }
 return {title,wire:'M55 74V42H125 M180 42H245V70 M245 128V150H180 M125 150H55V118',
  parts:[[125,42,55,0],[125,150,55,0],[245,70,0,58]],circles:[[55,96,22]],arrows,nodes,labels};
}

function drawRtdReadings({index,reads,indicated,temperature}){
 const effectiveVoltage=index===1?'(U₁ − U₂)':'U';
 const rows=reads.map(([label,terminals,voltage])=>'<tr><th scope="row">'+esc(label)+'</th>'+
  '<td>'+esc(terminals?terminals.join(' / '):'Diferență')+'</td><td>'+format(voltage,5)+'</td></tr>').join('');
 return '<section class="average-window rtd-readings"><h2>De la tensiune la temperatură</h2>'+
  '<table class="scan-table"><thead><tr><th scope="col">Citire</th><th scope="col">Borne (+ / −)</th><th scope="col">Tensiune (mV)</th></tr></thead>'+
  '<tbody>'+rows+'</tbody></table><p>R indicată = '+effectiveVoltage+' / I = '+format(indicated,5)+' Ω · T indicată = '+format(temperature,4)+' °C</p></section>';
}

const wheatstoneDiagram=s=>({title:'Punte cu două divizoare alimentate în comun. Detectorul citește Vst minus Vdr.',wire:'M115 53V28H325v25m-210 30v28m210-28v28m-210 0h79m52 0h79m-210 0v19m210-19v19m-210 29v15H325v-15',parts:[[115,53,0,30],[325,53,0,30],[115,130,0,29],[325,130,0,29]],detector:[220,111],nodes:[[115,111],[325,111],[220,28],[220,174]],labels:[[220,17,'Vexc = '+format(s.v)+' V'],[66,72,'R₁ · '+format(s.r1)+' Ω'],[374,72,'R₃ · '+format(s.r3)+' Ω'],[66,150,'R₂ · '+format(s.r2)+' Ω'],[378,150,'Rx · '+format(s.rx)+' Ω'],[220,114,'ΔV'],[150,102,'+'],[285,102,'−'],[220,190,'0 V']]});
function wheatstoneBalanceDiagram(s){
 const {left,right,finite,current}=wheatstoneReading(s);
 const diagram=wheatstoneDiagram(s);
 const labelLeft='Vst = '+format(left,5)+' V',labelRight='Vdr = '+format(right,5)+' V';
 diagram.title='Punte Wheatstone. '+labelLeft+' și '+labelRight+'. Polaritatea detectorului este stânga minus dreapta.';
 diagram.labels[6]=[179,105,'+'];
 diagram.labels[7]=[261,105,'−'];
 diagram.labels.push([62,105,labelLeft],[382,105,labelRight]);
 if(finite){
  diagram.labels.push([220,150,'Rᴅ = '+format(s.rd)+' Ω']);
  if(current!==0){
   const ends=current>0?[193,247]:[247,193];
   diagram.labels.push([220,60,'Iᴅ']);
   diagram.arrows=[[[ends[0],70],[ends[1],70],'wheatstone-current']];
  }
 }
 return diagram;
}

function ecgLeadDiagram(s){
 const center=[225,82],side=156;
 const vertices=ecgElectrodePositions.map(([x,y])=>[center[0]+side*x,center[1]+side*y]);
 const {vector,leads}=ecgLeadReading(s,s.time);
 const usePoint=(from,to,f)=>from.map((point,i)=>point+f*(to[i]-point));
 const axes=ecgLeadPairs.map(([from,to],i)=>[usePoint(vertices[from],vertices[to],.2),usePoint(vertices[from],vertices[to],.8),'ecg-axis-'+(i+1)]);
 const projectionIndex=ecgLeadNames.indexOf(s.projection);
 const [minus,plus]=ecgLeadPairs[projectionIndex];
 const direction=ecgElectrodePositions[plus].map((value,i)=>value-ecgElectrodePositions[minus][i]);
 const factor=43/2,aroundCenter=(unit,length)=>center.map((value,i)=>value+unit[i]*length);
 const tip=aroundCenter(vector,factor),projectedTip=aroundCenter(direction,factor*leads[projectionIndex]);
 axes.push([aroundCenter(direction,-44),aroundCenter(direction,44),'ecg-projection-axis',false]);
 if(Math.hypot(...tip.map((value,i)=>value-projectedTip[i]))>=.5)axes.push([tip,projectedTip,'ecg-projection-guide',false]);
 if(Math.hypot(...vector)*factor>=.5)axes.push([center,tip,'ecg-vector']);
 if(Math.abs(leads[projectionIndex])*factor>=.5)axes.push([center,projectedTip,'ecg-projection']);
 const [ra,la,ll]=vertices;
 const labels=[[ra[0],ra[1]-12,'RA · braț drept'],[la[0],la[1]-12,'LA · braț stâng'],
  [ll[0],ll[1]+17,'LL · membru inferior stâng'],[225,ra[1]+18,'I · 0°'],
  [135,111,'II · +60°'],[315,111,'III · +120°'],[356,156,'Vector la '+format(s.time)+' ms'],[93,156,'Proiecție pe '+s.projection]];
 return {title:'Triunghiul lui Einthoven. Axele I, II și III merg de la electrodul negativ la cel pozitiv. Vector sintetic la '+format(s.time)+' ms. Proiecție pe derivația '+s.projection+'.',
  wire:'M'+vertices.map(([x,y])=>x+' '+y).join('L')+'Z',parts:[],nodes:[...vertices,center],labels,arrows:axes};
}
function circuitArrow([[x,y],[a,b],className,arrowhead=true]){
 const angle=Math.atan2(b-y,a-x),size=Math.min(8,Math.hypot(a-x,b-y)*.5);
 const wing=spread=>[a-size*Math.cos(angle+spread),b-size*Math.sin(angle+spread)].join(' ');
 const path='M'+x+' '+y+'L'+a+' '+b+(arrowhead?'M'+wing(.5)+'L'+a+' '+b+'L'+wing(-.5):'');
 return '<path class="'+className+'" d="'+path+'"/>';
}
function eegDiagram(s){
 const chosen=eegSelection(s),bipolar=s.montage===eegMontages[2];
 const positive=bipolar?eegPairs[chosen][0]:chosen;
 const negative=bipolar?eegPairs[chosen][1]:null;
 const reference=bipolar?eegSites[negative]:s.montage===eegMontages[1]?'Media celor patru':'REF separat';
 const sites=[[88,71],[142,71],[88,132],[142,132]];
 const labels=sites.map(([x,y],i)=>[x,y+(i<2?-13:20),eegSites[i]]);
 labels.push([115,22,'Față'],[115,184,'Spate'],[288,66,eegSites[positive]+' (+)'],[288,137,reference+' (−)'],[350,105,'V₊ − V₋']);
 const rings=[...[positive,negative].filter(i=>i!==null).map(i=>[...sites[i],7]),[115,100,66]];
 return {title:'Poziții EEG schematice, văzute de sus. Intrarea pozitivă vine de la '+eegSites[positive]+', iar intrarea negativă de la '+reference+'.',
  wire:'M107 35l8-12 8 12M49 85q-13 9 0 24m132-24q13 9 0 24 M321 81h58v44h-58Z M379 103h37',parts:[],
  nodes:sites,labels,circles:rings,arrows:[[[278,76],[320,90],'eeg-positive'],[[278,123],[320,114],'eeg-negative']]};
}

function drawEegProbe({time,site,reference,channelName,positive,negative,difference,artifactPositive,artifactNegative,artifactDifference}){
 const row=(label,values)=>'<tr><th scope="row">'+esc(label)+'</th>'+
  values.map(value=>'<td>'+format(value,4)+'</td>').join('')+'</tr>';
 return '<section class="average-window eeg-probe"><h2>Citire la '+format(1000*time,4)+' ms</h2>'+
  '<table class="scan-table"><caption>'+esc(channelName)+' · valori în µV</caption><thead><tr>'+
  '<th scope="col">Semnal</th><th scope="col">'+esc(site)+' (+)</th><th scope="col">'+esc(reference)+' (−)</th>'+
  '<th scope="col">Diferență</th></tr></thead><tbody>'+
  row('Total',[positive,negative,difference])+row('Clipit',[artifactPositive,artifactNegative,artifactDifference])+
  '</tbody></table><p>Diferența se calculează în același eșantion, V₊ − V₋.</p></section>';
}

function spirometryDiagram(s){
 const flow=spirometryFlowAt(s.time,s.amplitude);
 const phase=Math.abs(flow)<1e-10?'Repaus':flow>0?'Expirație':'Inspirație';
 const arrows=phase==='Repaus'?[]:[[51,118],[235,286]].map(([left,right])=>[
  [flow>0?left:right,63],[flow>0?right:left,63],'spirometry-flow'
 ]);
 return {title:'Pneumotahograf cu două prize de presiune în jurul rezistenței pneumatice. '+phase+' la '+format(s.time,2)+' s.',
  wire:'M29 43H421 M29 83H421 M165 43V83 M180 43V83 M195 43V83 M140 83v29h48v19 M224 83v29h38v19 M151 131h148v43H151Z',
  parts:[],nodes:[[140,83],[224,83]],arrows,
  labels:[[83,32,'Partea subiectului'],[347,32,'Spre atmosferă'],[180,16,'Rezistență pneumatică'],
   [117,108,'p₁'],[247,107,'p₂'],[188,148,'+'],[262,148,'−'],[225,165,'Senzor Δp = p₁ − p₂'],
   [341,66,phase+' · '+format(s.time,2)+' s']]};
}

function drawSpirometryIntegration({from,to,positive,negative,net,reference}){
 const volume=value=>format(Math.abs(value)<1e-10?0:value,4)+' L';
 const readings=[
  ['Arie pozitivă',positive,'spiro-area-positive'],['Arie negativă',negative,'spiro-area-negative'],
  ['Variație netă estimată',net],['Variație netă de referință',reference]
 ];
 return '<section class="average-window spiro-integration"><h2>Volumul ca arie cu semn</h2>'+
  '<p>Interval integrat de la <strong>'+format(from,2)+' s</strong> la <strong>'+format(to,2)+' s</strong>.</p>'+
  '<dl class="diagnostic-values">'+readings.map(([label,value,swatch])=>'<div><dt>'+
   (swatch?'<span class="'+swatch+'" aria-hidden="true"></span>':'')+label+'</dt><dd>'+volume(value)+'</dd></div>').join('')+'</dl>'+
  '<p>'+volume(positive)+' + ('+volume(negative)+') = <strong>'+volume(net)+'</strong>. Ariile se obțin din trapezele dintre citirile de debit.</p></section>';
}

function drawPressureDiagnosis({bridge,amplified,reference,referenceMode,ratio,clipped,pressure,indication,excitationError,thermalError,correction,quantizationError}){
 const rows=[
  ['Variația excitației',excitationError],['Deriva termică',thermalError],
  ['Corecția digitală',clipped?null:correction],['Cuantizarea',quantizationError],
  ['Abaterea totală',indication===null?null:indication-pressure]
 ];
 const position=50*(1+clamp(ratio,-1,1));
 const referenceSource=referenceMode===pressureModes[0]?'Referință fixă':'Referință din excitația punții · Vref = Vexc/2';
 return '<section class="average-window pressure-diagnosis'+(clipped?' adc-limited':'')+'">'+
  '<h2>De la punte la indicație</h2><p>Punte <strong>'+format(bridge*1000,4)+' mV</strong> → intrare ADC <strong>'+
  format(amplified,4)+' V</strong></p><p>'+referenceSource+' · domeniu ±'+format(reference,3)+
  ' V · raport '+format(ratio,4)+'</p>'+drawAdcScale(position,['−Vref','0','+Vref'])+
  (clipped?'<p><strong>Intrare limitată.</strong> Corecția digitală se aplică unei citiri din domeniu. Reglează câștigul pentru a recupera indicația.</p>':'')+
  '<dl class="diagnostic-values">'+rows.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+
   (value===null?'—':signed(Math.abs(value)<1e-10?0:value,4)+' kPa')+'</dd></div>').join('')+'</dl></section>';
}


function cgmDiagram(s,{cgmReading:reading}){
 const difference=reading.blood-reading.interstitial;
 const transfer=Math.abs(difference)<.05?[]:[[
  [difference>0?114:171,80],[difference>0?171:114,80],'cgm-transfer'
 ]];
 return {title:'Trei blocuri de măsurare. Concentrația din sânge influențează concentrația interstițială, iar o sondă locală generează curent. Momentul ales este minutul '+format(s.time)+'.',
  wire:'M12 49h99v59H12Z M174 49h106v59H174Z M316 49h122v59H316Z',
  parts:[],nodes:[],
  arrows:[...transfer,[[282,80],[314,80],'cgm-current']],
  labels:[[61,69,'Sânge'],[61,92,format(reading.blood,1)+' mg/dL'],
   [227,69,'Interstițiu'],[227,92,format(reading.interstitial,1)+' mg/dL'],
   [377,69,'Curentul sondei'],[377,92,format(reading.current,2)+' nA'],
   [141,135,'Transfer · τ = '+format(s.response)+' min'],[318,135,'Conversie electrochimică'],
   [225,169,'Momentul ales · minutul '+format(s.time)]]};
}

function drawCgmWindow({samples,reading}){
 const cells=samples.map(({t,raw})=>'<li class="average-sample'+(t===reading.t?' current-cgm-sample':'')+'">'+
  'Min. '+format(t)+'<strong>'+format(raw,3)+' mg/dL</strong></li>').join('');
 const entries=[
  ['Interstițiu acum',reading.interstitial],['Media interstițiului',reading.averagedInterstitial],
  ['Perturbație rămasă',reading.noiseDifference],['Valoare afișată',reading.displayed]
 ];
 return '<section class="average-window cgm-window"><h2>Citirile folosite la minutul '+format(reading.t)+'</h2>'+
  (samples.length>1?'<p>Fereastra cuprinde minutele '+format(samples[0].t)+'–'+format(reading.t)+'.</p>':'')+
  scrollCircuit('<ol class="average-samples" role="list">'+cells+'</ol>','Estimări brute în ordinea citirii')+
  '<dl class="diagnostic-values">'+entries.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+
   format(value,3)+' mg/dL</dd></div>').join('')+'</dl><p>'+
   (samples.length===1?'Cu o singură citire, estimarea brută este chiar valoarea afișată.':
    'Afișajul este media celor '+samples.length+' citiri brute. Diferența dintre media interstițiului și interstițiul actual arată efectul medierii asupra semnalului util.')+
  '</p></section>';
}


function ultrasoundDiagram(s){
 const {depths,times}=ultrasoundSetup(s);
 const target=ultrasoundTargets.indexOf(s.target);
 const positions=depths.map(depth=>63+depth*4.9);
 const selected=positions[target];
 return {title:'Sondă cu emisie și recepție în același punct. Traseul dus–întors spre '+s.target.toLowerCase()+' este evidențiat.',
  wire:'M39 40h24v88H39Z M63 42h336 M63 126h336 '+positions.map(x=>'M'+x+' 42V126').join(' '),
  parts:[],nodes:[],
  arrows:[[[65,62],[selected,62],'ultrasound-out'],[[selected,106],[65,106],'ultrasound-back']],
  labels:[[51,26,'Sondă'],[88,56,'Dus'],[88,100,'Întors'],[positions[0]-14,153,'I₁'],[positions[1]+14,153,'I₂'],[395,26,'Mediu idealizat'],
   [225,181,s.target+' · '+format(depths[target],2)+' mm · '+format(times[target],2)+' µs dus–întors']]};
}


function dopplerDiagram(s){
 const [x,y]=[225,124],angle=s.angle*Math.PI/180;
 const c=Math.cos(angle),sin=Math.sin(angle),near=s.direction===dopplerDirections[0];
 const beam=[[x+102*c,y-102*sin],[x,y],'doppler-beam'];
 const arc=s.angle?' M270 124A45 45 0 0 0 '+(x+45*c)+' '+(y-45*sin):'';
 return {title:'Fasciculul întâlnește vasul la '+format(s.angle)+' de grade. Sensul ales este '+s.direction.toLowerCase()+'. Poarta este la '+format(s.depth,1)+' centimetri.',
  wire:'M40 107H410 M40 144H410'+arc,parts:[],nodes:[[x,y]],circles:[[x+102*c,y-102*sin,8]],
  arrows:[beam,[[near?102:192,126],[near?192:102,126],'doppler-flow']],
  labels:[[399,170,'Vas'],[318,184,'Poartă · '+format(s.depth,1)+' cm'],[308,70,'θ = '+format(s.angle)+'°'],
   [x+102*c+(s.angle>=75?32:0),Math.min(99,y-102*sin+(s.angle>=75?4:-16)),'Sondă'],
   [118,171,near?'Curgere spre sondă':'Curgere dinspre sondă']]};
}

function analogMeterDiagram(s,{analogMeter:a}){
 const current=(value)=>format(value)+' mA';
 const voltage=(value)=>format(value)+' V';
 if(a.ammeter)return {
  title:'Ampermetru cu șunt. '+current(a.applied)+' se împart între mecanism ('+current(a.mechanismCurrent)+') și șunt ('+current(a.shuntCurrent)+').',
  wire:'M45 99H104 M104 99V54H157 M193 54H224 M298 54H354V144H262 M210 144H104V99 M354 99H410',
  parts:[[224,54,74,0],[210,144,52,0]],nodes:[[104,99],[354,99]],circles:[[175,54,18],[45,99,3],[410,99,3]],
  labels:[[175,58,'G'],[261,39,'Rm'],[236,166,'Rș'],[77,78,'I = '+current(a.applied)],[256,85,'Iₘ = '+current(a.mechanismCurrent)],[256,122,'Iș = '+current(a.shuntCurrent)],[225,186,'Tensiune comună = '+voltage(a.mechanismVoltage)]],
  arrows:[[[55,88],[97,88],'circuit-flow'],[[287,73],[322,73],'circuit-flow'],[[287,131],[322,131],'circuit-flow']]
 };
 return {
  title:'Voltmetru cu rezistență adițională. '+voltage(a.applied)+' se împart între rezistența adițională ('+voltage(a.seriesVoltage)+') și mecanism ('+voltage(a.mechanismVoltage)+').',
  wire:'M45 94H114 M180 94H211 M247 94H277 M341 94H410',
  parts:[[114,94,66,0],[277,94,64,0]],nodes:[],circles:[[229,94,18],[45,94,3],[410,94,3]],
  labels:[[229,98,'G'],[147,78,'Ra'],[309,78,'Rm'],[45,77,'+'],[410,77,'−'],[229,31,'I = '+current(a.mechanismCurrent)],
   [147,127,'Uₐ = '+voltage(a.seriesVoltage)],[289,127,'Uₘ = '+voltage(a.mechanismVoltage)],[229,165,'U aplicată = '+voltage(a.applied)]],
  arrows:[[[175,48],[283,48],'circuit-flow']]
 };
}
function drawAnalogDial({applied,fullScale,fraction,unit,overRange}){
 const cx=150,cy=114;
 const point=(position,radius)=>{
  const angle=(-150+120*position)*Math.PI/180;
  return [cx+radius*Math.cos(angle),cy+radius*Math.sin(angle)].map(value=>Number(value.toFixed(3)));
 };
 const ticks=Array.from({length:21},(_,i)=>{
  const position=i/20,major=i%5===0,inner=point(position,major?75:80),outer=point(position,85);
  const [x,y]=point(position,105);
  return '<path class="'+(major?'dial-tick-major':'dial-tick')+'" d="M'+inner.join(' ')+'L'+outer.join(' ')+'"/>'+
   (major?'<text x="'+x+'" y="'+y+'">'+esc(format(position*fullScale,2))+'</text>':'');
 }).join('');
 const start=point(0,86),end=point(1,86),tip=point(Math.min(fraction,1),87);
 const label=overRange?'Peste domeniu':format(applied)+' '+unit;
 const description='Scară de la 0 la '+format(fullScale)+' '+unit+'. Indicație '+label+'.';
 return '<figure class="analog-dial"'+(overRange?' data-over-range':'')+'>'+
  '<svg viewBox="0 0 300 143" role="img" aria-label="'+esc(description)+'"><path class="dial-arc" d="M'+start.join(' ')+
  ' A86 86 0 0 1 '+end.join(' ')+'"/>'+ticks+
  '<path class="dial-needle" d="M'+cx+' '+cy+'L'+tip.join(' ')+'"/><circle cx="'+cx+'" cy="'+cy+'" r="4" fill="currentColor"/>'+
  '<text class="dial-unit" x="'+cx+'" y="130">'+esc(unit)+'</text></svg>'+
  '<figcaption><strong>'+esc(label)+'</strong><span>'+esc(overRange?'Intrare de '+format(applied)+' '+unit:format(100*fraction,2)+' % din scară')+'</span></figcaption></figure>';
}

function scrollCircuit(svg,label){
 return '<div class="circuit-scroll" role="region" aria-label="'+esc(label)+'" tabindex="0">'+svg+'</div>';
}
function drawDacLadder(s){
 const {code,output}=dacReading(s);
 const first=79,pitch=56,last=first+pitch*(s.bits-1),width=last+96;
 const label=(x,y,value)=>'<text x="'+x+'" y="'+y+'">'+esc(value)+'</text>';
 const dot=(x,y)=>'<circle class="junction" cx="'+x+'" cy="'+y+'" r="2.5"/>';
 const bitBranches=Array.from({length:s.bits},(_,index)=>{
  const bit=s.bits-1-index,x=first+pitch*index,on=(code>>bit)&1;
  const stem='<path d="M'+x+' 57V76 M'+x+' 100V118"/><rect x="'+(x-5)+'" y="76" width="10" height="24" rx="1"/>';
  const switchBlade='<path class="'+(on?'circuit-flow':'')+'" d="M'+x+' 118L'+(x+(on?13:-13))+' 143"/>';
  return '<g class="dac-bit" data-bit="'+bit+'" data-value="'+on+'">'+stem+switchBlade+
   dot(x,57)+dot(x,118)+dot(x-13,143)+dot(x+13,143)+label(x,24,'b'+bit+' = '+on)+
   label(x+17,92,'2R')+label(x-15,163,'0 V')+label(x+16,163,'Vref')+'</g>';
 }).join('');
 const links=Array.from({length:s.bits-1},(_,index)=>{
  const x=first+pitch*index;
  return '<path d="M'+x+' 57h18 m20 0h18"/><rect x="'+(x+18)+'" y="52" width="20" height="10" rx="1"/>'+label(x+28,44,'R');
 }).join('');
 const ground=last+68;
 const termination='<path d="M'+last+' 57h28 m24 0h16 v12 M'+(ground-9)+' 69h18 m-14 5h10 m-7 5h4"/>'+
  '<rect x="'+(last+28)+'" y="52" width="24" height="10" rx="1"/>'+label(last+40,44,'2R')+label(ground,95,'0 V');
 const bits=code.toString(2).padStart(s.bits,'0');
 const title='Scară R–2R în mod tensiune, cu '+s.bits+' biți. Codul '+bits+' produce '+format(output,8)+' V la ieșirea în gol.';
 const svg='<svg class="circuit wide-circuit dac-ladder" style="--circuit-width:'+width+'px" viewBox="0 0 '+width+' 199" role="img" aria-label="'+esc(title)+'"><title>'+esc(title)+'</title>'+
  '<path d="M28 57H'+first+'"/><circle cx="25" cy="57" r="3"/>'+label(25,41,'Vₒ')+links+termination+bitBranches+
  label(width/2,187,'Vref = '+format(s.ref)+' V  ·  Vₒ = '+format(output,8)+' V')+'</svg>';
 return scrollCircuit(svg,'Schema scării R–2R');
}

function lcrDiagram(s,{lcr:{element:unloaded,measured,directMode:direct}}){
 const aval=s.connection===lcrConnections[1];
 const {phase,magnitude}=unloaded;
 const f=format(s.f)+' Hz';
 const i=format(1000*measured.current,5)+' mA';
 const v=format(measured.voltage,5)+' V';
 const tap=aval?204:80;
 const mount=direct?{
  wire:'M35 42H150V166H35Z M150 62H255 M390 62H410V148H150',
  nodes:[[150,62],[150,148]],circles:[],
  labels:[[93,85,'LCR'],[93,105,'|Z| și fază'],[93,125,'Model ideal'],[250,176,'|Z| = '+format(magnitude,4)+' Ω  ·  φ = '+format(phase,3)+'°']],
  title:'LCR direct. Aparatul aplică o excitație sinusoidală la '+f+' și citește modulul '+format(magnitude,4)+' ohmi și faza '+format(phase,3)+' grade.'
 }:{
  wire:'M46 86V62H132 M170 62H255 M390 62H410V148H46V122 M'+tap+' 62V111H259 M297 111H410',
  nodes:[[tap,62],[410,111]],circles:[[46,104,18],[151,62,19],[278,111,19]],
  labels:[[46,108,'∿'],[151,66,'A'],[278,115,'V'],[151,32,'I = '+i],[151,98,'Ra = '+format(s.ra)+' Ω'],
   [348,134,'U = '+v],[250,176,'Rv = '+format(s.rv)+' kΩ  ·  Excitație '+format(s.v)+' V RMS']],
  title:aval?'Montaj aval. Voltmetrul este legat la bornele elementului. Ampermetrul citește '+i+' înainte de ramificare, iar voltmetrul '+v+'.':
   'Montaj amonte. Voltmetrul include căderea de pe ampermetru. Ampermetrul citește '+i+', iar voltmetrul '+v+'.'
 };
 let element;
 if(s.mode==='Rezistență'){
  element={wire:'M255 62H283 M361 62H390',parts:[[283,62,78,0]],labels:[[322,46,'R = '+format(s.r)+' Ω']],nodes:[]};
 }else if(s.mode==='Inductanță'){
  element={wire:'M255 62H268 M307 62H323 M379 62H390',parts:[[268,62,39,0]],coil:'M323 62a7 9 0 0 1 14 0 7 9 0 0 1 14 0 7 9 0 0 1 14 0 7 9 0 0 1 14 0',
   labels:[[288,42,'Rs = '+format(s.loss)+' Ω'],[364,42,'L = '+format(s.l)+' mH']],nodes:[]};
 }else{
  element={wire:'M255 62H316 M328 62H390 M316 50V74 M328 50V74 M255 62V27H293 M351 27H390V62',parts:[[293,27,58,0]],
   labels:[[322,17,'Rp = '+format(s.leak)+' kΩ'],[322,88,'C = '+format(s.c)+' µF']],nodes:[[255,62],[390,62]]};
 }
 return {...mount,wire:mount.wire+' '+element.wire,parts:element.parts,coil:element.coil,nodes:[...mount.nodes,...element.nodes],
  labels:[...mount.labels,...element.labels,[53,188,'f = '+f]]};
}
function drawImpedancePlane(s,z){
 const origin=[121,92],scale=Math.min(175/s.r,59/Math.max(1,Math.abs(z.reactive)));
 const real=[origin[0]+s.r*scale,origin[1]],tip=[real[0],origin[1]-z.reactive*scale];
 const title='Impedanța în plan complex. Partea reală '+format(s.r)+' ohmi, reactanța rezultantă '+signed(z.reactive,3)+' ohmi, faza '+signed(z.phase,3)+' grade.';
 const arrows=[
  [origin,real,'impedance-resistance',false],
  [real,tip,'impedance-reactance',Math.abs(tip[1]-real[1])>=7],
  [origin,tip,'impedance-result']
 ];
 const legend=(x,style,value)=>'<path class="'+style+'" d="M'+(x-21)+' 176h15"/><text class="impedance-key" x="'+x+'" y="180">'+esc(value)+'</text>';
 return '<svg class="circuit wide-circuit impedance-plane" viewBox="0 0 450 198" role="img" aria-label="'+esc(title)+'"><title>'+esc(title)+'</title>'+
  '<path class="impedance-axis" d="M78 92H349l-7-4m7 4-7 4M121 151V23l-4 7m4-7 4 7"/>'+
  '<text x="376" y="96">Re (Ω)</text><text x="121" y="16">Im (Ω)</text><text x="110" y="106">0</text>'+
  arrows.map(circuitArrow).join('')+'<circle class="junction" cx="'+tip[0]+'" cy="'+tip[1]+'" r="3"/>'+
  legend(45,'impedance-resistance','R = '+format(s.r)+' Ω')+
  legend(151,'impedance-reactance','X = '+signed(z.reactive,2)+' Ω')+
  legend(301,'impedance-result','|Z| = '+format(z.magnitude,2)+' Ω')+
  '<text x="226" y="193">φ = '+esc(signed(z.phase,2))+'°  ·  Aceeași scară pe axe, ajustată la punct</text></svg>';
}

function filterDiagram(s){
 const {capacitance,resistance,inductance}=filterComponents(s);
 const {magnitude}=filterTransfer(s,s.fin),cap=capacitance*1e9;
 const references=[[225,184,'f₀ = '+format(s.fc)+' Hz  ·  f sondată = '+format(s.fin)+' Hz'+(inductance?'  ·  Q = '+format(s.q):'')]];
 const output='Uₒ = '+format(magnitude,5)+' V vârf';
 if(!bandFilter(s.kind)){
  const low=s.kind==='FTJ';
  const base='M55 86V55H'+(low?122:150)+' M'+(low?190:162)+' 55H348 M55 120V150H348';
  const branch=low?'M255 55V97 M255 110V150 M242 97H268 M242 110H268':
   'M255 55V94 M255 124V150 M150 42V68 M162 42V68';
  const r='R ≈ '+format(resistance/1000,3)+' kΩ',c='C = '+format(cap)+' nF';
  return {title:filterNames[s.kind]+' RC. Ieșirea în gol este măsurată pe '+(low?'condensator. ':'rezistor. ')+output+'.',
   wire:base+' '+branch,parts:low?[[122,55,68,0]]:[[255,94,0,30]],nodes:[[255,55],[255,150]],circles:[[55,103,17],[351,55,3],[351,150,3]],
   labels:[[55,106,'∿'],[55,37,'Uᵢ'],[351,41,'Uₒ'],[351,170,'0 V'],[156,32,low?r:c],[305,109,low?c:r],[351,83,output],...references]};
 }
 const pass=s.kind==='FTB',plus=pass?75:183,minus=pass?183:381;
 const r='R ≈ '+format(resistance,2)+' Ω',l='L ≈ '+format(inductance*1000,2)+' mH',c='C = '+format(cap/1000)+' µF';
 return {title:filterNames[s.kind]+' RLC serie. Ieșirea în gol este măsurată '+(pass?'pe rezistor. ':'între bornele grupului L–C serie. ')+output+'.',
  wire:'M45 87V63H98 M157 63H210 M266 63H316 M328 63H400V150H45V121 M316 50V76 M328 50V76',
  parts:[[98,63,59,0]],coil:'M210 63a7 9 0 0 1 14 0 7 9 0 0 1 14 0 7 9 0 0 1 14 0 7 9 0 0 1 14 0',
  nodes:[[plus,63],[minus,63]],circles:[[45,104,17],[plus,33,3],[minus,33,3]],
  labels:[[45,108,'∿'],[28,77,'Uᵢ'],[128,93,r],[238,93,l],[325,93,c],[plus,24,'+'],[minus,24,'−'],
   [(plus+minus)/2,26,'Uₒ'],[225,130,output],...references],
  arrows:[[[plus,36],[plus,63],'filter-probe',false],[[minus,36],[minus,63],'filter-probe',false]]};
}

function inaDiagram(s){
 const p=inaPoint(s,s.probe/1000),mv=value=>signed(value,4)+' mV';
 return {
  title:'Amplificator de instrumentație la '+format(s.probe)+' ms. V plus '+mv(p.plus)+', V minus '+mv(p.minus)+
   ', diferență '+mv(p.difference)+', mod comun '+mv(p.common)+', ieșire '+mv(p.output)+'.',
  wire:'M39 59H166 M39 101H166 M166 31V129L284 80Z M284 80H406',
  parts:[],nodes:[],circles:[[36,59,3],[36,101,3],[409,80,3]],
  labels:[[93,45,'V₊ = '+mv(p.plus)],[93,88,'V₋ = '+mv(p.minus)],[179,64,'+'],[179,105,'−'],[214,84,'INA'],
   [352,66,'Vₒ = '+mv(p.output)],[351,101,'Limită ±'+format(inaLimitMv/1000)+' V'],
   [224,145,'Vd = '+mv(p.difference)+'  ·  Ad × Vd = '+mv(p.useful)],
   [224,164,'Vcm = '+mv(p.common)+'  ·  Acm × Vcm = '+mv(p.residue)],
   [224,188,'Citire la '+format(s.probe)+' ms  ·  CMRR = '+format(s.cmrr)+' dB']]
 };
}

function muxDiagram(s){
 const {active}=muxScan(s),simultaneous=s.mode===muxModes[1],cy=94;
 const ys=Array.from({length:s.channels},(_,i)=>cy+29*(i-(s.channels-1)/2)),selectedY=ys[active.channel-1];
 const supply=simultaneous?y=>'M44 '+y+'H78 M128 '+y+'H151':y=>'M44 '+y+'H151';
 const signalPath=simultaneous?[[[44,selectedY],[78,selectedY]],[[128,selectedY],[151,selectedY]]]:[[[44,selectedY],[151,selectedY]]];
 const trace=[
  ...signalPath,
  [[151,selectedY],[225,cy]],[[225,cy],[263,cy]],[[335,cy],[408,cy]]
 ];
 return {title:'Achiziție prin multiplexor. Canal selectat CH'+active.channel+', capturat la '+format(active.sampleTime,4)+
   ' ms și trimis către ADC în slotul de la '+format(active.slotTime,4)+' ms.',
  wire:['M151 33L225 61V127L151 155Z M225 94H263 M263 70H335V118H263Z M335 94H410',...ys.map(supply)].join(' '),
  parts:simultaneous?ys.map(y=>[78,y-10,50,20]):[],nodes:[[151,selectedY],[225,cy]],
  labels:[[186,159,'MUX'],[299,98,'ADC'],[382,81,'CH'+active.channel],[224,20,simultaneous?'Captură simultană și conversie pe rând':'Captură și conversie pe rând'],
   [225,176,'Captură la '+format(active.sampleTime,3)+' ms  ·  Slot ADC la '+format(active.slotTime,3)+' ms'],
   ...ys.flatMap((y,i)=>[[26,y+4,'CH'+(i+1)],...(simultaneous?[[103,y+4,'S/H']]:[])])],
  arrows:trace.map(([a,b],i)=>[a,b,'circuit-flow',i===trace.length-1])
 };
}
function muxScanTable(s){
 const {active,rows}=muxScan(s);
 return '<table class="scan-table"><caption>Tur de scanare '+(active.tour+1)+'</caption><thead><tr>'+
  '<th scope="col">Canal</th><th scope="col">Captură (ms)</th><th scope="col">Slot ADC (ms)</th><th scope="col">U (V)</th></tr></thead><tbody>'+
  rows.map(row=>'<tr'+(row.channel===active.channel?' aria-current="step"':'')+'><th scope="row">CH'+row.channel+
   '</th><td>'+format(row.sampleTime,4)+'</td><td>'+format(row.slotTime,4)+'</td><td>'+signed(row.value,4)+'</td></tr>').join('')+
  '</tbody></table>';
}

function dynamicDiagram(s){
 const focus=dynamicCircuits.indexOf(s.focus),gain='K = '+format(s.g);
 if(focus===0)return {
  title:'Bloc proporțional ideal de ordin zero. Ieșirea urmărește instantaneu intrarea cu câștigul '+format(s.g)+'.',
  wire:'M48 81H171 M171 50H279V112H171Z M279 81H402',
  parts:[],nodes:[],circles:[[45,81,3],[405,81,3]],
  labels:[[47,62,'Uᵢ'],[225,76,'Bloc static'],[225,96,gain],[405,62,'Uₒ'],[225,153,'Uₒ(t) = K · Uᵢ(t)']]
 };
 const rlc=focus===2,c=dynamicComponents(s);
 const resistance='R ≈ '+format(rlc?c.rlcResistance:c.rcResistance,3)+' Ω';
 const cap=rlc?c.rlcCap:c.rcCap;
 const capacitance='C ≈ '+(cap>=1e-3?format(1000*cap,3)+' mF':format(1e6*cap,3)+' µF');
 return {
  title:(rlc?'Circuit RLC serie':'Circuit RC')+' cu citire pe condensator și etaj ideal de câștig '+format(s.g)+'.',
  wire:'M48 63H110 M165 63H'+(rlc?'195 M251 63H275':'275')+
   ' M275 63H318 M318 42H384V84H318Z M384 63H406 M275 63V97 M275 110V150H48 M261 97H289 M261 110H289',
  parts:[[110,63,55,0]],nodes:[[275,63]],circles:[[45,63,3],[45,150,3],[409,63,3]],
  coil:rlc?'M195 63a7 9 0 0 1 14 0 7 9 0 0 1 14 0 7 9 0 0 1 14 0 7 9 0 0 1 14 0':undefined,
  labels:[[47,47,'Uᵢ'],[47,169,'0 V'],[137,42,resistance],[280,47,'U_C'],[331,108,capacitance],
   [351,67,gain],[409,47,'Uₒ'],[352,131,'Etaj ideal'],
   [225,185,rlc?'fₙ = '+format(s.f)+' Hz  ·  ζ = '+format(s.z):'τ = RC = '+format(s.t)+' s'],
   ...(rlc?[[223,42,'L = '+format(c.rlcInductance)+' H']]:[])]
 };
}
function dividerDiagram(s){
 const d=dividerReading(s),sourceResistance=s.rSource>0;
 const volts=u=>format(u,4)+' V',current=i=>format(i,4)+' mA';
 const sourceWire=sourceResistance?'M40 85V59H75 M122 59H180':'M40 85V59H180';
 const loadWire=d.connected?' M360 59V87 M360 122V154':'';
 const resistors=[[180,59,54,0],[273,87,0,35]];
 if(sourceResistance)resistors.push([75,59,47,0]);
 if(d.connected)resistors.push([360,87,0,35]);
 const arrows=d.current>0?[[[130,78],[177,78],'circuit-flow'],[[292,90],[292,119],'circuit-flow']]:[];
 if(d.currentLoad>0)arrows.push([[379,90],[379,119],'circuit-flow']);
 return {
  title:(d.connected?'Divizor cu sarcină în paralel cu R₂. ':'Divizor cu ieșirea în gol. ')+
   'Tensiunea sursei '+volts(s.vin)+', intrarea divizorului '+volts(d.input)+', ieșirea '+volts(d.voltage)+'.',
  wire:sourceWire+' M234 59H393 M273 59V87 M273 122V154 M40 119V154H393'+loadWire,
  parts:resistors,nodes:[[151,59],[273,59],[273,154],...(d.connected?[[360,59],[360,154]]:[])],
  circles:[[40,102,17],[396,59,3],[396,154,3]],
  labels:[[40,106,'Uₛ'],[67,141,volts(s.vin)],[151,22,'Uᵢ = '+volts(d.input)],[333,22,'Uₒ = '+volts(d.voltage)],
   [207,45,'R₁ = '+format(s.r1)+' kΩ'],[98,45,sourceResistance?'R_g = '+format(s.rSource)+' kΩ':'Sursă ideală'],
   [136,105,'I₁ = '+current(d.current)],[229,103,'R₂ = '+format(s.r2)+' kΩ'],[225,177,'I₂ = '+current(d.currentR2)],
   [396,173,'0 V'],
   ...(d.connected?[[407,83,'R_L'],[407,104,format(s.load)+' kΩ'],[328,177,'I_L = '+current(d.currentLoad)]]:[[354,108,'Ieșire în gol']])],
  arrows
 };
}
function acBridgeArm(x,top,bottom,type){
 const middle=Math.round((top+bottom)/2);
 if(type==='parallel'){
  const left=x-16,right=x+16,start=top+10,end=bottom-10;
  return {wire:'M'+x+' '+top+'V'+start+' M'+left+' '+(middle-13)+'V'+start+'H'+right+'V'+(middle-4)+
   ' M'+(right-9)+' '+(middle-4)+'h18 M'+(right-9)+' '+(middle+4)+'h18 M'+right+' '+(middle+4)+'V'+end+
   'H'+left+'V'+(middle+13)+' M'+x+' '+end+'V'+bottom,parts:[[left,middle-13,0,26]]};
 }
 if(type==='coil'||type==='series'){
  const start=middle-25,end=middle-6;
  const stem='M'+x+' '+top+'V'+start+' M'+x+' '+end;
  const branch=type==='coil'?'v9 a4 4 0 0 1 0 8 a4 4 0 0 1 0 8 a4 4 0 0 1 0 8 V'+bottom:
   'V'+(middle+9)+' M'+(x-10)+' '+(middle+9)+'h20 M'+(x-10)+' '+(middle+17)+'h20 M'+x+' '+(middle+17)+'V'+bottom;
  return {wire:stem+branch,parts:[[x,start,0,end-start]]};
 }
 return {wire:'M'+x+' '+top+'V'+(middle-13)+' M'+x+' '+(middle+13)+'V'+bottom,parts:[[x,middle-13,0,26]]};
}

function acBridgeDiagram(s,kind){
 const cap=kind==='De Sauty',hay=kind==='Hay',coil=hay?hayCoil(s):s;
 const leftArm=acBridgeArm(120,28,104,cap?'parallel':'coil'),leftLower=acBridgeArm(120,104,177,'resistor');
 const rightArm=acBridgeArm(330,28,104,cap?'parallel':'resistor'),rightLower=acBridgeArm(330,104,177,cap?'resistor':hay?'series':'parallel');
 const arms=[leftArm,leftLower,rightArm,rightLower];
 const leftLabels=cap?['Rₓ '+format(s.rx)+' Ω','Cₓ '+format(s.cx)+' µF']:
  ['Rₓ '+format(coil.rx,2)+' Ω','Lₓ '+format(coil.lx,2)+' mH'];
 const armLabel=(name,value)=>name+' '+format(value)+' Ω';
 const referenceLabels=['Rs '+format(s.rs)+' Ω','Cs '+format(s.cs)+' µF'];
 const place=(x,y,items)=>items.map((label,i)=>[x,y+i*15,label]);
 return {title:kind+'. '+(cap?'Cele două brațe superioare au câte un rezistor în paralel cu un condensator.':
  'Bobina și etalonul RC '+(hay?'serie':'paralel')+' sunt în brațe opuse.'),
  wire:'M120 28H330 M120 177H330 M120 104H199 M251 104H330 '+arms.map(arm=>arm.wire).join(' '),
  parts:arms.flatMap(arm=>arm.parts),detector:[225,104],nodes:[[120,104],[330,104],[225,28],[225,177]],
  labels:[[225,17,acExcitation(s)],[225,108,'ΔV'],[188,97,'+'],[262,97,'−'],[225,192,'0 V'],
   ...place(55,61,leftLabels),[55,144,armLabel('R₂',s.r2)],
   ...place(392,cap?61:69,cap?referenceLabels:[armLabel(hay?'R₃':'R₄',hay?s.r3:s.r4)]),
   ...place(392,cap?145:137,cap?[armLabel('R₄',s.r4)]:referenceLabels)]};
}

function opAmpDiagram(s){
 const circuit=opAmpCircuit(s),{inverting,follower}=circuit,{input,output}=opAmpProbe(s,circuit);
 const base='M250 50V140L335 95Z M335 95H410';
 const paths=inverting?'M48 72H116m60 0h74M85 117h165m-165 0v22m-9 0h18 M200 72V27h67m61 0h49v68':
   follower?'M48 117H250m0-45h-50V27h177v68':
   'M48 117H250 M80 72h36m60 0h74M80 72v22m-9 0h18 M200 72V27h67m61 0h49v68';
 const feedback=[
  [[377,95],[377,27],'ao-feedback',false],
  [[377,27],[follower?200:328,27],'ao-feedback',follower],
  ...(!follower?[[[267,27],[200,27],'ao-feedback']]:[]),
  [[200,27],[200,72],'ao-feedback']
 ];
 const inputText='Uᵢ '+signed(input,4)+' V',outputText='Uₒ '+signed(output,4)+' V';
 return {title:s.mode+' cu reacție negativă, la '+format(s.phase)+' grade. '+inputText+', '+outputText+'.',
  wire:base+' '+paths,parts:follower?[]:[[116,72,60,0],[267,27,61,0]],
  nodes:[[377,95],...(follower?[]:[[200,72]])],circles:[[45,inverting?72:117,3],[413,95,3]],
  labels:[[47,inverting?58:103,inputText],[265,77,'−'],[265,122,'+'],[395,115,outputText],
   ...(follower?[[284,16,'Reacție directă']]:[[146,56,'Rin = '+format(s.rin)+' kΩ'],
    [298,16,'Rf = '+format(s.rf)+' kΩ'],[inverting?79:101,inverting?157:103,'0 V']])],arrows:feedback};
}

function differenceDiagram(s){
 const gains=differenceGains(s.ratio,s.mismatch),point=differencePoint(s,s.probe/1000,gains);
 const {invertingInput,noninvertingInput,output}=point;
 const value=(label,v)=>label+' '+signed(v,4)+' V';
 const resistance=(label,ratio)=>label+' '+format(differenceInputResistance*ratio,4)+' kΩ';
 return {title:'Amplificator diferențial la '+format(s.probe)+' ms. '+value('V₁',invertingInput)+', '+
   value('V₂',noninvertingInput)+', '+value('Vₒ',output)+'.',
  wire:'M250 55V145L335 100Z M335 100H420 M45 76h62m60 0h83 M195 76V31h65m70 0h46v69 M45 124h62m60 0h83 M195 124v40h46m61 0h64m0 0v12m-8 0h16',
  parts:[[107,76,60,0],[260,31,70,0],[107,124,60,0],[241,164,61,0]],
  nodes:[[195,76],[195,124],[376,100]],circles:[[42,76,3],[42,124,3],[423,100,3]],
  labels:[[51,62,value('V₁',invertingInput)],[51,110,value('V₂',noninvertingInput)],[147,62,resistance('Rin₁',1)],
   [147,110,resistance('Rin₂',1)],[295,19,resistance('Rf₁',s.ratio)],[271,187,resistance('Rf₂',gains.g2)],
   [266,80,'−'],[266,126,'+'],[395,118,value('Vₒ',output)],[366,192,'0 V']]};
}

const diagrams={
 dinamic:dynamicDiagram,
 achizitie:muxDiagram,
 ina:inaDiagram,
 filtre:filterDiagram,
 lcr:lcrDiagram,
 aparate:analogMeterDiagram,
 doppler:dopplerDiagram,
 ecografie:ultrasoundDiagram,
 cgm:cgmDiagram,
 spirometrie:spirometryDiagram,
 'eeg-montaj':eegDiagram,
 'ecg-derivatii':ecgLeadDiagram,
 rtd:rtdWiringDiagram,
 'pt100-lant':pt100Diagram,
 'ntc-lant':ntcDiagram,'ntc-dinamic':(s,result)=>ntcDiagram({...s,seriesK:ntcThermalSeriesK,reference:ntcReferences[0]},result),
 'ntc-calibrare':(s,result)=>ntcDiagram({...s,seriesK:ntcR25/1000,reference:ntcReferences[0]},result),'ppg-tia':ppgTiaDiagram,
 divizor:dividerDiagram,
 punte:wheatstoneBalanceDiagram,
 'presiune-lant':s=>{
  const bridge=pressureBridge(s.p,s.temperature);
  const diagram=wheatstoneDiagram({...bridge,v:s.excitation});
  diagram.title='Punte piezorezistivă completă. Două brațe diagonale își măresc rezistența, celelalte două o reduc pentru o variație pozitivă.';
  diagram.labels[4][2]='R₄ · '+format(bridge.rx)+' Ω';
  return diagram;
 },
 hay:s=>acBridgeDiagram(s,'Hay'),

 impedanta:(s,{rlc:{f}})=>({
  title:'Sursă de 1 V la vârf la '+format(f)+' Hz și ramură RLC serie. CH1 citește tensiunea Uₛ a sursei. CH2 citește Uᵣ pe rezistor. Bornele negative ale celor două măsurări au un nod comun.',
  wire:'M55 71V44H149 M213 44H291 M307 44H382V136H231 M157 136H55V123 M291 30V58 M307 30V58',
  parts:[[157,136,74,0]],
  coil:'M149 44a8 10 0 0 1 16 0 8 10 0 0 1 16 0 8 10 0 0 1 16 0 8 10 0 0 1 16 0',
  detector:[55,97],nodes:[[55,44],[55,136],[231,136]],arrows:[[[79,33],[121,33],'circuit-flow']],
  labels:[[93,24,'i'],[181,23,'L = '+format(s.l)+' mH'],[299,24,'C = '+format(s.c)+' µF'],[55,100,'∿'],
   [129,97,'CH1 · Uₛ'],[258,126,'+'],[143,126,'−'],[194,115,'CH2 · Uᵣ'],
   [67,161,'Nod comun'],[194,162,'R = '+format(s.r)+' Ω'],[326,161,'f = '+format(f,2)+' Hz']]
 }),
 indirect:s=>{
  const aval=s.mode==='Aval',tap=aval?214:97;
  const title='Montaj '+s.mode.toLowerCase()+'. '+(aval?'Voltmetrul citește Uₓ. Ampermetrul citește Iₓ + Iᵥ.':
   'Voltmetrul citește Uₓ + Uₐ. Ampermetrul citește Iₓ.');
  return {title,wire:'M46 63H124m42 0H390V92m0 36v48H46v-45m0-42V63 M'+tap+' 63V105m0 42v29',
   parts:[[390,92,0,36]],nodes:[[tap,63],[tap,176]],circles:[[46,110,21],[145,63,21],[tap,126,21]],
   labels:[[46,114,'U'],[25,153,format(s.vs)+' V'],[145,67,'A'],[tap,130,'V'],[153,94,'Rₐ = '+format(s.ra)+' Ω'],
    [tap+66,132,'Rᵥ = '+format(s.rv)+' kΩ'],[328,115,'Rₓ = '+format(s.rx)+' Ω'],
    [80,14,'Iₛ'],[145,14,'Iₐ'],[319,14,'Iₓ'],[tap+17,80,'Iᵥ'],[29,83,'+'],[29,142,'−'],
    [tap+24,110,'+'],[tap+24,145,'−']],
   arrows:[[[58,28],[101,28],'circuit-flow'],[[124,28],[166,28],'va-measured'],
    [[297,28],[341,28],'circuit-flow'],[[tap,82],[tap,98],'va-branch']]};
 },
 'punte-ca':s=>acBridgeDiagram(s,s.mode),
 ao:opAmpDiagram,
 'ao-dif':differenceDiagram,

};
function drawAverageWindow(s){
 if(s.view===averageViews[2])return '';
 const k=averageCursor(s),{samples,sum,value}=averageWindow(s,k);
 const cells=samples.map(({index,value})=>'<li class="average-sample'+(index===k?' average-current':'')+'">'+
  '<span>x['+esc(format(index))+']</span><span class="average-sample-meter'+(value<0?' average-negative':'')+
  '" aria-hidden="true"><i style="--sample-height:'+(Math.abs(value)*8)+'px"></i></span>'+
  '<strong>'+esc(signed(value,4))+' V</strong></li>').join('');
 const start=averageMs(samples[0].index),end=averageMs(k);
 const period=start===end?format(end)+' ms':format(start)+' … '+format(end)+' ms';
 return '<section class="average-window" aria-label="Fereastra mediei mobile">'+
  '<h2>Fereastra pentru y['+k+']</h2><p>'+esc(period)+'</p>'+
  scrollCircuit('<ol class="average-samples" role="list">'+cells+'</ol>','Eșantioane în ordine cronologică')+
  '<p><strong>Suma '+esc(signed(sum,6))+' V</strong> ÷ '+s.n+' → <strong>y['+k+'] ≈ '+esc(signed(value,6))+' V</strong></p></section>';
}
function drawRmsPaths(s){
 const r=rmsValues(s);
 const path=(title,labels,values,selected)=>'<section class="rms-path'+(selected?' rms-path-selected':'')+'">'+
  '<h2>'+esc(title)+'</h2>'+drawFlow(labels,values)+'</section>';
 const square=path('Valoare efectivă', ['Pătrare u²','Medie pe o perioadă','Rădăcină pătrată'],
  ['Vârf '+format(s.a**2)+' V²',format(r.meanSquare)+' V²',format(r.rms)+' V RMS'],s.view===rmsViews[2]);
 const rectified=path('Aparat cu redresare medie',['Redresare |u|','Medie pe o perioadă','Scalare pentru sinus'],
  ['Vârf '+format(s.a)+' V',format(r.meanAbsolute)+' V','× '+format(rmsSineScale,5)+' → '+format(r.indicated)+' V'],s.view===rmsViews[1]);
 return '<div class="rms-paths">'+square+rectified+'</div>';
}
function drawUncertaintyBudget({a,b,resolution,combined,calibration,rawMean,mean,entered}){
 const digits=entered?11:6;
 const correction=calibration?'<div class="budget-correction"><span>Valoare de referință <strong>'+format(calibration.referenceValue,digits)+' V</strong></span>'+
  '<span>Media la etalon <strong>'+format(calibration.mean,digits)+' V</strong></span>'+
  '<span>Corecție c <strong>'+signed(calibration.correction,digits)+' V</strong></span>'+
  '<span>Media corectată <strong>'+format(rawMean,digits)+' V + ('+signed(calibration.correction,digits)+' V) = '+format(mean,digits)+' V</strong></span></div>':'';
 const sources=[
  ['repeat','Repetabilitatea mediei','Tip A · s/√n',a],
  ['limit','Limită de instrument','Tip B · a/√3',b],
  ['resolution','Rezoluție','Tip B · Δ/√12',resolution]
 ];
 if(calibration)sources.push(['cal-repeat','Repetabilitate la etalon','Tip A · s_et / √n_et',calibration.repeat],
  ['cal-reference','Certificatul etalonului','Tip B · u_ref',calibration.reference]);
 const sourceShares=sources.map(([id,label,method,u])=>({id,label,method,u,share:combined?100*(u/combined)**2:null}));
 const segments=sourceShares.filter(source=>source.share>0)
  .map(source=>'<span class="budget-'+source.id+'" style="width:'+source.share+'%"></span>').join('');
 const rows=sourceShares.map(source=>'<tr><th scope="row"><i class="budget-'+source.id+'" aria-hidden="true"></i>'+
  esc(source.label)+'<small>'+esc(source.method)+'</small></th><td>'+esc(format(source.u,digits))+'</td><td>'+
  (source.share===null?'—':esc(format(source.share,1))+' %')+'</td></tr>').join('');
 return '<section class="uncertainty-budget" aria-label="Bugetul contribuțiilor">'+
  correction+'<h2>Pondere în varianța combinată</h2>'+
  (combined?'<div class="budget-bar" aria-hidden="true">'+segments+'</div>':'<p>Toate contribuțiile sunt zero în acest model.</p>')+
  '<table class="scan-table" aria-label="Contribuțiile la incertitudine"><thead><tr><th scope="col">Sursă</th><th scope="col">u (V)</th>'+
  '<th scope="col">Pondere</th></tr></thead><tbody>'+rows+'</tbody></table>'+
  '<p><a href="'+esc(simDestination('conformitate','din-buget'))+'">Vezi un exemplu de decizie pentru o tensiune măsurată</a></p></section>';
}
function drawPressureCalibration(calibration){
 const {fits,selected,domain,voltageDomain,voltage,estimate,reference,referenceInside,error,reason}=calibration;
 const labels=['Metodă','Offset (V)','Sensibilitate (V/kPa)','RMS reziduuri (mV)'];
 const rows=fits.map(({name,offset,slope,rms},index)=>
  '<tr'+(index===selected?' aria-current="true"':'')+'><th scope="row">'+esc(name)+
  (index===selected?'<small>Metoda selectată</small>':'')+'</th><td>'+format(offset,9)+'</td><td>'+
  format(slope,12)+'</td><td>'+format(rms*1000,rms>=.001?3:6)+'</td></tr>');
 const value=estimate===null?reason:'Estimare '+format(estimate,6)+' kPa';
 const check=referenceInside?' · Referință '+format(reference,6)+' kPa'+
  (error===null?'':' · Abatere '+signed(error,6)+' kPa'):'';
 return '<section class="uncertainty-budget calibration-fit" aria-labelledby="pressure-fit-summary">'+
  '<h2 id="pressure-fit-summary">Comparația metodelor de calibrare</h2>'+
  '<table class="scan-table"><thead><tr>'+labels.map(label=>'<th scope="col">'+label+'</th>').join('')+
  '</tr></thead><tbody>'+rows.join('')+'</tbody></table>'+
  '<p>Domeniul măsurat '+domain.map(number=>format(number,9)).join(' … ')+' kPa · Domeniul dreptei selectate '+
  voltageDomain.map(number=>format(number,9)).join(' … ')+' V</p>'+
  '<p class="calibration-result'+(estimate===null?' is-outside':'')+'">Verificare la '+format(voltage,9)+' V · <strong>'+
  esc(value)+'</strong>'+esc(check)+'</p></section>';
}
function drawPressureInterval(prediction){
 const {issue,intervals,clipped,count,df,critical,residualSd,fitSd,repeatSd}=prediction;
 const result=issue||pressureIntervalLabel(prediction);
 const parts=issue?[]:[
  ['Abaterea standard reziduală sᵣ',format(residualSd*1000,6)+' mV'],
  ['Contribuția dreptei la p estimată',fitSd===null?'—':format(fitSd*1000,6)+' mV'],
  ['Contribuția mediei de verificare',format(repeatSd*1000,6)+' mV'],
  ['Cuantila Student t',format(critical,4)+' · '+df+' grade de libertate']
 ];
 return '<section class="uncertainty-budget pressure-interval" aria-labelledby="pressure-interval-title">'+
  '<h2 id="pressure-interval-title">Set de presiuni compatibile · nivel nominal 95%</h2>'+
  '<p class="calibration-result'+(issue||!intervals.length||clipped?' is-outside':'')+'"><strong>'+esc(result)+'</strong></p>'+
  (clipped?'<p class="interval-limit">Setul atinge limita domeniului măsurat. Graficul îl arată până la acea limită.</p>':'')+
  (issue?'':'<div class="budget-correction pressure-interval-parts">'+parts.map(([label,value])=>
    '<span>'+esc(label)+'<strong>'+esc(value)+'</strong></span>').join('')+'</div>'+
   '<details class="procedure pressure-interval-method"><summary>Formula și ipotezele modelului</summary>'+
   '<p class="formula">Bandă la p · Û(p) ± t·u_pred(p) · u_pred(p) = sᵣ·√(1/m + 1/n + (p − p̄)²/Sxx) · Sxx = Σ(pᵢ − p̄)²</p>'+
   '<p>m = '+count+' citiri de verificare la aceeași presiune, n = '+(df+2)+' perechi de calibrare. Modelul presupune o dreaptă, presiuni de referință considerate cunoscute și erori normale independente, cu aceeași varianță la calibrare și la verificare. Contribuțiile etalonului și ale derivei se evaluează separat.</p></details>')+
  '</section>';
}
function drawStepIdentification({methods,selected,threshold,logarithm}){
 const rows=methods.map(({name,tau,rms,issue},index)=>
  '<tr'+(index===selected?' aria-current="true"':'')+'><th scope="row">'+esc(name)+
  (issue?'<small>'+esc(issue)+'</small>':'')+'</th><td>'+formatStepFit(tau)+'</td><td>'+
  format(rms===null?null:1000*rms,6)+'</td></tr>');
 const source=threshold.tau===null?'':threshold.bracket.length>1?
  '<p>Segmentul de interpolare · '+threshold.bracket.map(({time})=>format(time,9)).join(' … ')+' s</p>':
  '<p>Pragul coincide cu o citire la '+format(threshold.time,9)+' s.</p>';
 return '<section class="uncertainty-budget step-identification" aria-labelledby="step-summary">'+
  '<h2 id="step-summary">Estimarea constantei de timp</h2>'+
  '<table class="scan-table"><thead><tr><th scope="col">Metodă</th><th scope="col">τ (s)</th><th scope="col">RMS după treaptă (mV)</th></tr></thead>'+
  '<tbody>'+rows.join('')+'</tbody></table>'+source+
  '<p>Citiri în liniarizarea logaritmică · '+logarithm.used.length+'</p></section>';
}
function drawMeasuredBode({pass,passDb,target,cutoff,crossings,status}){
 const event=crossings.length===1?crossings[0]:null;
 const context=event&&!event.exact?' · Segmentul '+event.bracket.map(f=>formatStepFit(f)).join(' … ')+' Hz':
  crossings.length>1?' · '+crossings.length+' contacte cu pragul':'';
 const estimate=cutoff===null?'':formatStepFit(cutoff)+' Hz · ';
 return '<section class="uncertainty-budget measured-bode" aria-labelledby="measured-bode-summary">'+
  '<h2 id="measured-bode-summary">De la platoul de câștig la frecvența de tăiere</h2>'+
  '<p>Câștig de bandă '+formatStepFit(pass)+' V/V ('+format(passDb,3)+' dB) · Prag '+format(target,3)+' dB</p>'+
  '<p class="calibration-result'+(cutoff===null?' is-outside':'')+'"><strong>'+esc(estimate)+esc(status)+'</strong>'+esc(context)+'</p></section>';
}
function drawStaticLoop({domain,current,requested,coincident}){
 const message=!domain?'Domeniul comun are lățime zero. Sunt disponibile cele două ramuri măsurate.':
  current===null?'Alege o deplasare din domeniul comun ca să citești ambele tensiuni.':'';
 const table=current?'<table class="scan-table"><thead><tr><th scope="col">La '+format(current.x,9)+' mm</th>'+
  '<th scope="col">Tensiune (V)</th><th scope="col">Sursă</th></tr></thead><tbody>'+
  [['Creștere',current.up],['Scădere',current.down]].map(([label,{voltage,measured}])=>
   '<tr><th scope="row">'+label+'</th><td>'+format(voltage,9)+'</td><td>'+(measured?'Măsurată':'Interpolată')+'</td></tr>').join('')+
  '<tr><th scope="row">Diferență U↓ − U↑</th><td>'+signed(current.gap,9)+'</td><td>Calcul</td></tr></tbody></table>':'';
 return '<section class="uncertainty-budget static-loop" aria-labelledby="static-loop-summary">'+
  '<h2 id="static-loop-summary">Comparația la aceeași deplasare</h2>'+
  (domain?'<p>Domeniu comun '+domain.map(value=>format(value,9)).join(' … ')+' mm'+
   (coincident?'':' · comparația folosește porțiunea comună a celor două ramuri')+'</p>':'')+
  (current&&requested===null?'<p>Marcaj automat la modulul maxim al diferenței.</p>':'')+table+
  (message?'<p class="calibration-result is-outside">'+esc(message)+'</p>':'')+'</section>';
}
function drawLcrCalculation({element,measured,unit,direct,admittance,directMode,modeIndex}){
 const complex=(label,[re,im],unit)=>label+' = ('+format(re,3)+(im<0?' − j':' + j')+format(Math.abs(im),3)+') '+unit;
 const coordinates=admittance?complex('Y = 1/Z',admittance.map(value=>1e6*value),'µS'):complex('Z',element.z,'Ω');
 const exactFormula=['Re(Z)','Im(Z)/ω','Im(Y)/ω'][modeIndex];
 const ratioFormula=['|Z|','|Z|/ω','1/(ω|Z|)'][modeIndex];
 const exact=['R','Lₛ','Cₚ'][modeIndex]+' = '+exactFormula+' = '+nominal(direct,unit);
 const estimate=['R','L','C'][modeIndex]+' ≈ '+ratioFormula+' = '+nominal(measured.estimate,unit);
 const measurements='U = '+nominal(measured.voltage,'V RMS')+' · I = '+nominal(1000*measured.current,'mA RMS');
 const ratio=measurements+' · U/I = '+nominal(measured.magnitude,'Ω');
 return '<section class="average-window lcr-calculation"><h2>De la citiri la rezultat</h2>'+
  '<p><strong>'+esc(directMode?'LCR · cu fază':'LCR · referința elementului')+'</strong> · '+esc(coordinates)+'</p>'+
  '<p>'+esc(exact)+'</p><p><strong>'+esc(directMode?'Estimare din aceleași valori U și I':'Estimare în montajul V–A')+'</strong> · '+esc(ratio)+'</p>'+
  '<p>'+esc(estimate)+'</p></section>';
}

function drawDmmDisplay(s){
 const reading=dmmReading(s),{ok,formatted,span,step,threshold,percentage,digits,limit}=reading;
 const mv=value=>format(1000*value,4);
 const specification=ok
  ? '<p class="dmm-spec">Limită din specificație <strong>±('+mv(percentage)+' + '+mv(digits)+') mV = ±'+mv(limit)+' mV</strong></p>'
  : '<p class="dmm-spec">Domeniu depășit. Pragul OL în model este |U| = '+format(threshold,4)+' V.</p>';
 return '<section class="dmm-readout" aria-label="Afișajul multimetrului"><div class="dmm-heading">'+
  '<h2>Multimetru c.c.</h2><p>'+esc(s.n)+' counts · Domeniu '+format(span)+' V</p></div>'+
  '<div class="dmm-screen"><strong>'+esc(formatted)+'</strong>'+(ok?'<span>V</span>':'')+'</div>'+
  '<p class="dmm-resolution">Pas de afișare <strong>'+mv(step)+' mV</strong></p>'+specification+'</section>';
}

function drawIndirectDetails(s){
 const chosen=indirectReading(s),aval=indirectReading(s,'Aval'),amonte=indirectReading(s,'Amonte');
 const cell=(reading,key,scale=1)=>format(reading[key]*scale,4);
 const rows=[
  ['Tensiune citită (V)',...([aval,amonte].map(r=>cell(r,'voltageV')))],
  ['Curent citit (mA)',...([aval,amonte].map(r=>cell(r,'currentA',1000)))],
  ['Raport U/I (Ω)',...([aval,amonte].map(r=>cell(r,'apparent')))],
  ['Eroare de metodă (%)',signed(aval.error,4),signed(amonte.error,4)]
 ];
 const classFor=mode=>s.mode===mode?' class="va-selected"':'';
 const relation=s.mode==='Aval'?'A citește Iₓ + Iᵥ. V citește Uₓ.':'A citește Iₓ. V citește Uₓ + Uₐ.';
 const correction=s.mode==='Aval'?'Rₓ = U / (I − U/Rᵥ)':'Rₓ = U/I − Rₐ';
 return '<div class="va-details"><p><strong>'+relation+'</strong></p><p class="va-branches">Iₛ = '+cell(chosen,'sourceCurrent',1000)+
  ' mA · Iₓ = '+cell(chosen,'currentX',1000)+' mA · Iᵥ = '+cell(chosen,'currentV',1000)+
  ' mA · Uₐ = '+cell(chosen,'voltageA')+' V</p>'+
  '<table class="scan-table va-table"><caption>Citiri pentru aceleași Rₓ, Rₐ și Rᵥ</caption><thead><tr><th scope="col">Mărime</th>'+
  '<th scope="col"'+classFor('Aval')+'>Aval</th><th scope="col"'+classFor('Amonte')+'>Amonte</th></tr></thead><tbody>'+
  rows.map(([label,down,up])=>'<tr><th scope="row">'+label+'</th><td'+classFor('Aval')+'>'+down+
   '</td><td'+classFor('Amonte')+'>'+up+'</td></tr>').join('')+'</tbody></table><p>Corecție în montajul afișat <strong>'+correction+
  ' = '+cell(chosen,'corrected')+' Ω</strong></p></div>';
}

function drawWheatstoneDetector(s){
 const {voltage,openVoltage,current,finite}=wheatstoneReading(s);
 const status=voltage===0?'Echilibru · Vst = Vdr':voltage>0?'Dezechilibru · Vst > Vdr':'Dezechilibru · Vst < Vdr';
 const currentText=current===0?'Curent nul prin detector':current>0?'Curent din stânga spre dreapta':'Curent din dreapta spre stânga';
 const support=finite
  ? '<p>'+currentText+' ('+wheatstoneSigned(current*1e6)+' µA). Cu detector ideal, ΔV ar fi '+wheatstoneSigned(openVoltage*1000)+' mV.</p>'
  : '<p>Detectorul ideal citește diferența în gol și are curent de intrare zero.</p>';
 return '<section class="wheatstone-detector" aria-label="Citirea detectorului"'+(voltage===0?' data-balanced':'')+'>'+
  '<div><strong>'+esc(status)+'</strong><span>ΔV <strong>'+wheatstoneSigned(voltage*1000)+' mV</strong></span></div>'+support+'</section>';
}

function drawAcBridgeDetector(s,id){
 const hay=id==='hay';
 const {left,right,delta,magnitude}=acBridgeReading(s,hay?'Hay':s.mode,s.f,hay?hayCoil(s):s);
 const asPhasor=([real,imaginary])=>format(1000*real,4)+' '+(imaginary<0?'−':'+')+' j'+format(1000*Math.abs(imaginary),4)+' mV';
 const equilibrium=magnitude===0;
 return '<section class="wheatstone-detector ac-bridge-detector" aria-label="Citirea detectorului de curent alternativ"'+
  (equilibrium?' data-balanced':'')+'><div><strong>'+(equilibrium?'Echilibru · Re și Im sunt zero':'Dezechilibru fazorial')+
  '</strong><span>|ΔV| <strong>'+format(1000*magnitude,4)+' mV RMS</strong></span></div>'+
  '<dl><div><dt>Vst</dt><dd>'+asPhasor(left)+'</dd></div><div><dt>Vdr</dt><dd>'+asPhasor(right)+
  '</dd></div><div><dt>ΔV = Vst − Vdr</dt><dd>'+asPhasor(delta)+'</dd></div></dl></section>';
}

function drawDifferenceProbe(s){
 const point=differencePoint(s,s.probe/1000);
 const volts=value=>signed(value,5)+' V',mv=value=>signed(1000*value,4)+' mV';
 const limited=point.output!==point.linear;
 return '<section class="circuit-probe difference-probe" aria-label="Citire la cursor"><h2>Citire la '+format(s.probe)+' ms</h2>'+
  '<dl><div class="difference-useful"><dt>Diferențial · Vd '+volts(point.difference)+'</dt><dd>Ad × Vd = '+mv(point.useful)+'</dd></div>'+
  '<div class="difference-residue"><dt>Mod comun · Vcm '+volts(point.common)+'</dt><dd>Acm × Vcm = '+mv(point.residue)+'</dd></div>'+
  '<div class="difference-output"><dt>'+(limited?'Ieșire limitată':'Ieșire')+'</dt><dd>'+volts(point.output)+'</dd></div></dl>'+
  '<p>V₋ = '+volts(point.minusNode)+' · V₊ = '+volts(point.plusNode)+
  (limited?' · Sumă înainte de limitare '+volts(point.linear):'')+'</p></section>';
}

function drawOpAmpProbe(s){
 const {input,linear,output,plus,minus,limited}=opAmpProbe(s);
 const volts=value=>signed(value,5)+' V';
 return '<section class="circuit-probe ao-probe" aria-label="Citire la cursor"><h2>Citire la '+format(s.phase)+'°</h2>'+
  '<dl><div><dt>Intrare</dt><dd>'+volts(input)+'</dd></div>'+
  '<div class="probe-linear"><dt>Ieșire calculată · G × Uᵢ</dt><dd>'+volts(linear)+'</dd></div>'+
  '<div class="probe-output"><dt>'+(limited?'Ieșire limitată':'Ieșire în regim liniar')+'</dt><dd>'+volts(output)+'</dd></div></dl>'+
  '<p>V₋ = '+volts(minus)+' · V₊ = '+volts(plus)+(limited?' · Reacția nu mai menține egalitatea intrărilor.':'')+'</p></section>';
}

function drawSarConversion(s,reading){
 const {decisions,code,n,complete}=reading,active=decisions.at(-1);
 const readingText=voltage=>format(voltage,8)+' V';
 const paths=[
  [[116,52],[159,52],'sar-analog'],[[270,52],[318,52],'sar-digital'],
  [[372,76],[372,128],'sar-digital',false],[[372,128],[277,128],'sar-digital'],
  [[171,128],[138,128],'sar-analog',false],[[138,128],[138,67],'sar-analog',false],[[138,67],[159,67],'sar-analog']
 ];
 const diagram='<svg class="circuit wide-circuit sar-loop" viewBox="0 0 450 175" role="img" aria-label="Circuitul S/H menține intrarea. Comparatorul verifică proba trimisă de DAC. Registrul SAR comandă DAC-ul intern.">'+
  '<rect x="14" y="31" width="102" height="46" rx="6"/><rect x="159" y="31" width="111" height="46" rx="6"/>'+
  '<rect x="318" y="31" width="108" height="46" rx="6"/><rect x="171" y="107" width="106" height="42" rx="6"/>'+
  paths.map(circuitArrow).join('')+'<text x="65" y="49">S/H</text><text x="65" y="65">'+readingText(s.v)+'</text>'+
  '<text x="214" y="49">Comparator</text><text x="214" y="65">'+(active?'Decizie pentru b'+active.bit:'Așteaptă proba')+'</text>'+
  '<text x="372" y="49">Logică SAR</text><text x="372" y="65">'+sarBinary(active?active.trial:code,s.bits)+'</text>'+
  '<text x="224" y="125">DAC intern</text><text x="224" y="141">'+(active?readingText(active.voltage):'—')+'</text>'+
  '<text x="349" y="148">Cod de probă</text><text x="87" y="127">Nivel analogic</text><text x="294" y="26">Decizie</text></svg>';
 const register=(label,value)=>{
  const binary=sarBinary(value,s.bits);
  return '<div class="sar-register"><strong>'+label+'</strong><span class="sar-bits" role="img" aria-label="'+
   esc(binary+' · '+(s.bits-n)+' biți încă netestați')+'">'+
   [...binary].map((bit,i)=>'<span class="'+(i>=n?'sar-pending':i===n-1?'sar-active':'')+'">'+bit+'</span>').join('')+'</span></div>';
 };
 const comparison=active?readingText(s.v)+(active.equal?' = ':active.keeps?' > ':' < ')+readingText(active.voltage):'';
 const status=complete?'Conversie completă':n===0?'Eșantion capturat':'Comparația '+n+' din '+s.bits;
 const caption=complete?'Interval nominal al codului':'Intervalul rămas';
 const current=active?
  register('Cuvânt de probă',active.trial)+'<p class="sar-comparison"><strong>'+esc(comparison)+'</strong> · '+
   (active.keeps?'Păstrează b':'Șterge b')+active.bit+'</p>':'<p>Prima probă va încerca bitul b'+(s.bits-1)+' (MSB).</p>';
 return scrollCircuit(diagram,'Schema cu reacție a convertorului SAR')+
  '<section class="sar-reading" aria-label="Decizia curentă"><h2>'+status+'</h2>'+current+
  register(complete?'Cod final':'Registru păstrat',code)+
  '<p>'+caption+' <strong>'+esc(sarInterval(reading))+'</strong> · lățime '+readingText((reading.upper-code)*reading.lsb)+'</p>'+
  (!complete?'<p class="sar-hint">Chenarul punctat marchează biții încă netestați.</p>':'')+'</section>';
}

function drawAntiAliasStages(s,reading){
 const {raw,before,sampled,after,analog,digital,collision,nyquist,spectrum}=reading;
 const frequency=value=>format(value)+' Hz';
 const tone=({f,amplitude})=>'<strong>'+frequency(f)+'</strong><span>'+format(amplitude,5)+' V</span>';
 const end=after[1].f;
 const status=s.amp===0?'Ton perturbator dezactivat':collision?'Suprapunere la '+frequency(end):
  s.f===nyquist?'Ton perturbator la limita Nyquist':s.f>nyquist?'Tonul perturbator se repliază':'Tonuri distincte sub Nyquist';
 const link=frequency(s.f)+' → '+frequency(end);
 const rows=[
  ['Sursă analogică',raw,false],
  ['La intrarea ADC',before,analog],
  ['După eșantionare',sampled,true],
  ...(digital?[['După filtrul digital',after,true]]:[])
 ];
 const summary=collision?'<p class="anti-alias-result">Componenta rezultată la '+frequency(end)+' are amplitudinea <strong>'+
  format(spectrum[0][1],5)+' V</strong>. Contribuțiile de la aceeași frecvență se adună cu fază.</p>':'';
 return '<section class="anti-alias-stages" aria-label="Tonurile de-a lungul lanțului"><div class="anti-alias-status">'+
  '<strong>'+esc(status)+'</strong><span>'+esc(link)+'</span></div>'+
  '<table class="scan-table anti-alias-table"><thead><tr><th scope="col">Punct din lanț</th><th scope="col">Util</th>'+
  '<th scope="col">Perturbație</th></tr></thead><tbody>'+
  rows.map(([label,tones,active])=>'<tr'+(active?' class="anti-alias-active"':'')+'><th scope="row">'+label+'</th><td>'+tone(tones[0])+
   '</td><td>'+tone(tones[1])+'</td></tr>').join('')+'</tbody></table>'+summary+'</section>';
}

function drawDisplacementSensor(s,reading){
 const {resistive,differential,nearGap,farGap,symbol}=reading;
 const mid=210,scale=70,moving=mid+scale*s.x;
 const left=mid-scale*s.gap,right=mid+scale*s.gap;
 const coordinate=(x,y,label)=>'<text x="'+x+'" y="'+y+'">'+esc(label)+'</text>';
 const terminal=(x,y,from,to)=>'<path d="M'+x+' '+from+'V'+to+'"/><circle class="junction" cx="'+x+'" cy="'+y+'" r="3"/>';
 const plate=(x,side)=>'<path class="'+(side==='mobil'?'sensor-moving':'sensor-fixed')+'" d="M'+x+' 44V93"/>';
 const core=(x,sign)=>{
  const back=x+28*sign;
  const turns=Array.from({length:5},(_,i)=>'M'+(back-8)+' '+(54+6*i)+'h16').join(' ');
  return '<path class="sensor-fixed" d="M'+x+' 48H'+back+'V88H'+x+'"/><path class="sensor-coil" d="'+turns+'"/>';
 };
 const span=(from,to,y,cls)=>'<path class="'+cls+'" d="M'+from+' '+(y-4)+'v8 M'+from+' '+y+'H'+to+' M'+to+' '+(y-4)+'v8"/>';
 const position='<path class="sensor-reference" d="M'+mid+' 33V109"/>'+
  coordinate(mid,25,'x = 0')+coordinate(moving,130,'x = '+signed(s.x)+' mm')+
  '<path class="sensor-fixed-direction" d="M321 18H377l-7-4m7 4-7 4"/>'+coordinate(348,36,'Sens pozitiv');
 let structure,description,dimensions='';
 if(resistive){
  const first=95,length=moving-first,step=length/9;
  const zig=Array.from({length:8},(_,i)=>'L'+(first+(i+1)*step)+' '+(i%2===0?55:82)).join(' ');
  structure='<path class="sensor-moving" d="M'+first+' 68'+zig+' L'+moving+' 68"/>'+
   '<circle class="junction" cx="'+first+'" cy="68" r="4"/><circle class="junction" cx="'+moving+'" cy="68" r="4"/>'+
   coordinate(first,112,'Fix')+coordinate(moving,112,'Mobil');
  description='Element rezistiv deformabil, cu un capăt fix și un capăt mobil.';
 }else{
  const capacitive=s.kind===displacementKinds[1];
  const fixed=(x,sign)=>capacitive?plate(x,'fix')+terminal(x,38,38,44):core(x,sign);
  const peg=capacitive?terminal(moving,101,93,101):'';
  structure=fixed(right,1)+(differential?fixed(left,-1):'')+plate(moving,'mobil')+peg+
   span(moving,right,105,'sensor-gap')+(differential?span(left,moving,105,'sensor-gap sensor-gap-opposed'):'');
  description=capacitive?'Armătură mobilă și '+(differential?'două armături fixe.':'o armătură fixă.'):
   'Armătură feromagnetică mobilă și '+(differential?'două miezuri bobinate.':'un miez bobinat.');
  dimensions='<span class="sensor-side">Dreapta · '+(differential?'d₊':'d')+' = '+format(nearGap)+' mm</span>'+
   (differential?'<span class="sensor-side sensor-side-opposed">Stânga · d₋ = '+format(farGap)+' mm</span>':'');
 }
 const equation=displacementEquation(reading);
 return '<figure class="displacement-sensor"><svg class="circuit displacement-diagram" viewBox="0 0 420 146" role="img" aria-label="'+
  esc(description+' Deplasare '+signed(s.x)+' milimetri.')+'">'+position+structure+'</svg>'+
  '<figcaption>'+dimensions+'<div class="displacement-equation">'+esc(equation)+'</div></figcaption></figure>';
}

function displacementEquation(reading){
 const {differential,symbol}=reading;
 const gain=format(displacementScaleVoltage)+' V';
 if(!differential)return 'U = '+gain+' × ('+symbol+'/'+symbol+'₀ − 1) = '+signed(reading.singleVoltage,5)+' V';
 return 'U = '+gain+' × ('+symbol+'₊ − '+symbol+'₋)/('+symbol+'₊ + '+symbol+'₋) = '+signed(reading.differentialVoltage,5)+' V';
}

function drawSpectralReading({f,rows,peak}){
 const rowMarkup=rows.map(([freq,amplitude])=>{
  const dominant=freq===peak[0];
  return '<tr'+(dominant?' aria-current="true"':'')+'><th scope="row">'+format(freq)+(dominant?' · maxim':'')+
   '</th><td>'+format(amplitude,5)+'</td></tr>';
 }).join('');
 return '<table class="scan-table fft-lines"><caption>Linii FFT în jurul fundamentalei de '+format(f)+' Hz</caption>'+
  '<thead><tr><th scope="col">Frecvență (Hz)</th><th scope="col">Amplitudine la vârf (V)</th></tr></thead><tbody>'+
  rowMarkup+'</tbody></table>';
}

function drawCircuit(id,state,result){
 if(result.adcSettling)return drawAdcSettling(state,result.adcSettling);
 if(result.lowResistance)return drawLowResistance(state,result.lowResistance);
 if(result.conformity)return drawConformity(state,result.conformity);
 if(result.ecgContact)return drawEcgContact(state,result.ecgContact);
 if(result.counter)return drawFrequencyCounter(state,result.counter);
 if(result.capBridge)return drawCapBridge(state,result.capBridge);
 if(result.piezo)return '<div class="piezo-visuals">'+drawPiezoCircuit(state,result.piezo)+drawPiezoStimulus(state,result.piezo)+'</div>';
 if(result.lvdt)return drawLvdt(state,result.lvdt);
 if(result.thermocouple)return drawThermocouple(state,result.thermocouple);
 if(result.ppgTiming)return drawPpgTiming(result.ppgTiming);
 if(result.spectral)return drawSpectralReading(result.spectral);
 if(result.displacement)return drawDisplacementSensor(state,result.displacement);
 if(result.eit)return drawEit(result.eit);
 if(result.sar)return drawSarConversion(state,result.sar);
 if(result.antiAlias)return drawAntiAliasStages(state,result.antiAlias);
 if(id==='multimetru')return drawDmmDisplay(state);
 if(id==='dac')return drawDacLadder(state);
 if(id==='mediere')return drawAverageWindow(state);
 if(id==='rms')return drawRmsPaths(state);
 if(result.uncertainty)return drawUncertaintyBudget(result.uncertainty);
 if(result.pressureCalibration)return drawPressureCalibration(result.pressureCalibration);
 if(result.stepIdentification)return drawStepIdentification(result.stepIdentification);
 if(result.measuredBode)return drawMeasuredBode(result.measuredBode);
 if(result.staticLoop)return drawStaticLoop(result.staticLoop);
 const get=diagrams[id];
 if(!get)return '';
 const {title,wire,parts,nodes,labels,detector,coil,circles=[],arrows=[]}=get(state,result);
 const resistors=parts.map(([x,y,w,h])=>'<rect x="'+(w?x:x-6)+'" y="'+(h?y:y-6)+'" width="'+(w||12)+'" height="'+(h||12)+'" rx="1"/>').join('');
 const dots=nodes.map(([x,y])=>'<circle class="junction" cx="'+x+'" cy="'+y+'" r="3"/>').join('');
 const texts=labels.map(([x,y,label])=>'<text x="'+x+'" y="'+y+'">'+esc(label)+'</text>').join('');
 const meters=[...circles,...(detector?[[...detector,26]]:[])];
 const instruments=meters.map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>').join('');
 const scrollLabel={ao:'Schema amplificatorului operațional','ao-dif':'Schema amplificatorului diferențial',hay:'Schema punții Hay','punte-ca':'Schema punții de curent alternativ',punte:'Schema punții Wheatstone',indirect:'Schema montajului voltmetru–ampermetru',aparate:'Schema aparatului analogic',lcr:'Schema montajului LCR sau V–A',
  rtd:'Schema conexiunii Pt100','ntc-lant':'Schema divizorului cu termistor NTC','ntc-dinamic':'Schema la ultima captură ADC',
  'ntc-calibrare':'Schema măsurării rezistenței NTC',impedanta:'Schema și impedanța în plan complex',filtre:'Schema filtrului',ina:'Schema amplificatorului de instrumentație',
  'ppg-tia':'Schema etajului de transimpedanță la citirea cu LED aprins',
  achizitie:'Schema achiziției multiplexate',dinamic:'Schema circuitului ales',divizor:'Schema divizorului de tensiune'}[id];
 const svg='<svg class="circuit'+(scrollLabel?' wide-circuit':'')+'" viewBox="0 0 450 198" role="img" aria-label="'+esc(title)+'"><title>'+esc(title)+'</title><path d="'+wire+'"/>'+(coil?'<path d="'+coil+'"/>':'')+resistors+arrows.map(circuitArrow).join('')+dots+instruments+texts+'</svg>';
 if(result.rlc)return scrollCircuit(svg+drawImpedancePlane(state,result.rlc.z),scrollLabel);
 if(result.rtd)return scrollCircuit(svg,scrollLabel)+drawRtdReadings(result.rtd);
 if(result.pt100Calibration)return svg+(result.pt100Quantization?drawPt100Quantization(result.pt100Quantization):'')+
  drawPt100Calibration(state,result.pt100Calibration);
 if(result.ntcDynamics)return '<div class="ntc-visuals">'+scrollCircuit(svg,scrollLabel)+drawNtcThermalStatus(state,result.ntcDynamics)+'</div>'+
  drawNtcThermalWindow(result.ntcDynamics);
 if(result.ntcCalibration)return '<div class="ntc-visuals">'+scrollCircuit(svg,scrollLabel)+drawNtcCalibrationStatus(state,result.ntcCalibration)+'</div>';
 if(result.ppgTia)return '<div class="ppg-tia-visuals">'+scrollCircuit(svg,scrollLabel)+drawPpgTiaPair(state,result.ppgTia)+'</div>';
 if(result.ntc)return '<div class="ntc-visuals">'+scrollCircuit(svg,scrollLabel)+drawNtcDiagnosis(result.ntc)+'</div>';
 if(result.pressureDiagnosis)return svg+drawPressureDiagnosis(result.pressureDiagnosis);
 if(result.spirometryIntegration)return svg+drawSpirometryIntegration(result.spirometryIntegration);
 if(result.eegProbe)return svg+drawEegProbe(result.eegProbe);
 if(result.cgmWindow)return svg+drawCgmWindow(result.cgmWindow);
 if(id==='achizitie')return scrollCircuit(svg,scrollLabel)+muxScanTable(state);
 if(id==='indirect')return scrollCircuit(svg,scrollLabel)+drawIndirectDetails(state);
 if(result.lcr)return scrollCircuit(svg,scrollLabel)+drawLcrCalculation(result.lcr);
 if(result.analogMeter)return drawAnalogDial(result.analogMeter)+scrollCircuit(svg,scrollLabel);
 if(id==='punte')return scrollCircuit(svg,scrollLabel)+drawWheatstoneDetector(state);
 if(id==='punte-ca'||id==='hay')return scrollCircuit(svg,scrollLabel)+drawAcBridgeDetector(state,id);
 if(id==='ao-dif')return scrollCircuit(svg,scrollLabel)+drawDifferenceProbe(state);
 if(id==='ao')return scrollCircuit(svg,scrollLabel)+drawOpAmpProbe(state);
 return scrollLabel?scrollCircuit(svg,scrollLabel):svg;
}
function drawEit(view){
 const size=14,cx=120,cy=114,point=([x,y])=>[cx+x*size,cy-y*size];
 const color=(value,scale)=>{
  const neutral=[237,243,235],full=value<0?[53,117,185]:[198,88,31];
  const weight=Math.min(1,Math.abs(value)/scale);
  return 'rgb('+neutral.map((v,i)=>Math.round(v+(full[i]-v)*weight)).join(',')+')';
 };
 const lattice=new Set(view.nodes.map(node=>node.join(',')));
 const edges=[[-1,0,0,0,0,size],[1,0,size,0,size,size],[0,1,0,0,size,0],[0,-1,0,size,size,size]];
 const contour=view.nodes.map(([x,y])=>{
  const [px,py]=point([x,y]).map(value=>value-size/2);
  return edges.filter(([dx,dy])=>!lattice.has((x+dx)+','+(y+dy))).map(([, ,sx,sy,ex,ey])=>
   'M'+(px+sx)+' '+(py+sy)+'L'+(px+ex)+' '+(py+ey)).join('');
 }).join('');
 const electrodePosition=i=>point(view.nodes[view.electrodes[i]]);
 const electrodePair=(index,color,dash='')=>{
  const [a,b]=[electrodePosition(index),electrodePosition((index+1)%view.electrodes.length)];
  return '<path d="M'+a.join(' ')+'L'+b.join(' ')+'" fill="none" stroke="'+color+'" stroke-width="2"'+dash+'/>';
 };
 const figure=(title,values,contacts,scale=.3,location=null)=>{
  const cells=view.nodes.map((node,i)=>{
   const [x,y]=point(node);
   return '<rect x="'+(x-size/2)+'" y="'+(y-size/2)+'" width="'+size+'" height="'+size+'" fill="'+color(values[i],scale)+'"/>';
  }).join('');
  const electrodes=contacts?view.electrodes.map((node,i)=>{
   const [x,y]=point(view.nodes[node]);
   const dx=x-cx,dy=y-cy,scale=104/Math.hypot(dx,dy),count=view.electrodes.length;
   const injecting=i===view.drive||i===(view.drive+1)%count;
   const reading=i===view.readPair||i===(view.readPair+1)%count;
   const sign=i===view.drive||i===view.readPair?'+':'−';
   const label='E'+(i+1)+(injecting||reading?sign:'');
   return '<circle cx="'+x+'" cy="'+y+'" r="4" fill="'+(injecting?'#8f2938':reading?'#1f5b87':'#50605e')+'"/>'+
    '<text x="'+(cx+dx*scale)+'" y="'+(cy+dy*scale)+'">'+label+'</text>';
  }).join(''):'';
  const pairs=contacts?electrodePair(view.drive,'#8f2938')+electrodePair(view.readPair,'#1f5b87',' stroke-dasharray="4 3"'):'';
  const alt=contacts?title+'. Excitație '+eitPairName(view.drive)+'. Citire '+eitPairName(view.readPair):title;
  const center=location===null?null:point(view.nodes[location]);
  const marker=center?'<circle cx="'+center[0]+'" cy="'+center[1]+'" r="5" fill="#fff" stroke="#1b3736" stroke-width="1.5"/>':'';
  return '<figure><figcaption>'+title+'</figcaption><svg viewBox="0 0 240 228" role="img" aria-label="'+esc(alt)+'"><g>'+cells+'</g>'+
   '<path d="'+contour+'" fill="none" stroke="#718a85" stroke-width="1"/>'+pairs+electrodes+marker+'</svg></figure>';
 };
 const {channel,total,baseline,voltage,delta,predicted}=view.readout;
 const readings=[['Referință U₀',baseline],['Tensiune simulată U',voltage],['Diferență ΔU',delta],['Diferență prezisă',predicted]];
 const scale=(low,high,description)=>'<div class="eit-scale"><span>'+low+'</span><i aria-hidden="true"></i><span>'+high+
  '</span></div><p class="eit-caption">'+description+'</p>';
 const saturation=!view.sensitivity&&view.estimate.some(value=>Math.abs(value)>.3)?' · culorile ating capătul scării peste ±30%':'';
 const conductivityScale=scale('−30%','+30%','Variația conductivității față de referință'+saturation);
 const {sensitivity}=view;
 const secondMap=sensitivity?figure('Sensibilitatea citirii',sensitivity.values,true,sensitivity.scale,sensitivity.location):
  figure('Conductivitate reconstruită',view.estimate,false);
 const sensitivityDetails=sensitivity?scale('−1','+1','Sensibilitatea citirii raportată la maximul comun')+
  '<p class="eit-caption">Cercul marchează centrul incluziunii. Albastrul indică o scădere a ΔU la o creștere locală mică a conductivității. Portocaliul indică o creștere.</p>'+
  '<div class="eit-reading"><strong>Răspunsul incluziunii în același canal · miimi de u.a.</strong><dl>'+
  [['Aproximare J · Δσ',sensitivity.linear],['Rețea fără perturbație',sensitivity.clean],['Perturbație adăugată',delta-sensitivity.clean],
   ['Diferență simulată ΔU',delta]].map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+format(value,4)+'</dd></div>').join('')+'</dl></div>':'';
 return '<div class="eit-maps">'+figure('Conductivitate setată',view.truth,true)+secondMap+'</div>'+
  '<p class="eit-contact"><span>Excitație '+eitPairName(view.drive)+'</span><span>Citire '+eitPairName(view.readPair)+'</span></p>'+
  conductivityScale+sensitivityDetails+
  '<div class="eit-reading"><strong>Canal '+channel+' din '+total+' · tensiuni în miimi de u.a.</strong><dl>'+
  readings.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+format(value,4)+'</dd></div>').join('')+'</dl></div>';
}
function ticks(low,high,target){
 const delta=(high-low)/target,base=10**Math.floor(Math.log10(delta));
 const step=base*([1,2,2.5,5,10].find(v=>v*base>=delta)||10);
 const values=[];
 for(let i=Math.ceil(low/step-1e-10);i<=Math.floor(high/step+1e-10);i++)values.push(i*step);
 return values;
}
function decadeTicks(low,high){
 const first=Math.ceil(Math.log10(low)),last=Math.floor(Math.log10(high));
 return Array.from({length:Math.max(0,last-first+1)},(_,i)=>10**(first+i));
}
function logarithmicFrequencyTicks(low,high,target){
 const first=Math.floor(Math.log10(low)),last=Math.ceil(Math.log10(high));
 const values=Array.from({length:last-first+1},(_,i)=>10**(first+i))
  .flatMap(value=>[value,2*value,5*value]).filter(value=>value>=low&&value<=high);
 if(values.length<2)return gridTicks(Math.log10(low),Math.log10(high),target).map(value=>10**value);
 const majors=decadeTicks(low,high);
 if(values.length<=target+2)return values;
 if(majors.length<2)return values.filter((_,i)=>i%Math.ceil(values.length/target)===0);
 return majors.filter((_,i)=>i%Math.ceil(majors.length/target)===0);
}
function gridTicks(low,high,divisions){
 return Array.from({length:divisions+1},(_,i)=>low+(high-low)*i/divisions);
}
function plotRange(plot,fitAll=false){
 if(plot.range&&!fitAll)return plot.range;
 let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
 const traces=plot.data.map(trace=>trace.points);
 if(fitAll&&plot.region)traces.push(plot.region);
 if(fitAll&&plot.regions)traces.push(...plot.regions.map(({points})=>points));
 for(const points of traces){
  for(const [x,y] of points){
   if(!Number.isFinite(x)||!Number.isFinite(y))continue;
   xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);
   ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);
  }
 }
 if(!Number.isFinite(xmin))return plot.range||[0,1,0,1];
 const logPad=(low,high)=>{
  const a=Math.log10(low),b=Math.log10(high),margin=Math.max(.2,b-a)*.04;
  return [10**(a-margin),10**(b+margin)];
 };
 if(plot.logAxes)return [...logPad(xmin,xmax),...logPad(ymin,ymax)];
 if(!plot.logX&&xmin===xmax){xmin-=1;xmax+=1;}
 if(ymin===ymax){ymin-=1;ymax+=1;}
 const horizontalMargin=fitAll?(xmax-xmin)*.025:0;
 const verticalMargin=(ymax-ymin)*.08;
 const adjusted=[...(plot.logX?logPad(xmin,xmax):[xmin-horizontalMargin,xmax+horizontalMargin]),ymin-verticalMargin,ymax+verticalMargin];
 if(!plot.square)return adjusted;
 const low=Math.min(adjusted[0],adjusted[2]),high=Math.max(adjusted[1],adjusted[3]);
 return [low,high,low,high];
}
const hasPlotPoint=([x,y])=>Number.isFinite(x)&&Number.isFinite(y);
function outsidePlot(point,[xmin,xmax,ymin,ymax]){
 if(!hasPlotPoint(point))return false;
 const [x,y]=point;
 const toleranceX=(xmax-xmin)*1e-10,toleranceY=(ymax-ymin)*1e-10;
 return x<xmin-toleranceX||x>xmax+toleranceX||y<ymin-toleranceY||y>ymax+toleranceY;
}
function plotLayout(width,height,plot,[xmin,xmax,ymin,ymax]){
 const labelSpace=width<390?49:62;
 let left=labelSpace,right=width-13,top=12,bottom=height-39;
 if(plot.square){
  const side=Math.min(right-left,bottom-top);
  left+=(right-left-side)/2;right=left+side;
  top+=(bottom-top-side)/2;bottom=top+side;
 }
 const axisPosition=(low,high,logarithmic)=>{
  if(!logarithmic)return value=>(value-low)/(high-low);
  const start=Math.log10(low),span=Math.log10(high)-start;
  return value=>(Math.log10(value)-start)/span;
 };
 const scaleX=axisPosition(xmin,xmax,plot.logAxes||plot.logX),scaleY=axisPosition(ymin,ymax,plot.logAxes);
 const px=x=>left+scaleX(x)*(right-left);
 const py=y=>bottom-scaleY(y)*(bottom-top);
 return {left,right,top,bottom,labelSpace,px,py};
}
function draw(canvas,plot,options={}){
 const width=canvas.clientWidth,height=canvas.clientHeight;
 if(!width||!height)return;
 const dpr=Math.min(window.devicePixelRatio||1,2);
 if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){
  canvas.width=Math.round(width*dpr);
  canvas.height=Math.round(height*dpr);
 }
 const ctx=canvas.getContext('2d');
 ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.clearRect(0,0,width,height);
 const range=options.range||plotRange(plot);
 const [xmin,xmax,ymin,ymax]=range;
 const {left,right,top,bottom,labelSpace,px,py}=plotLayout(width,height,plot,range);
 ctx.font='11px "Segoe UI",sans-serif';
 const xTarget=width<450?4:8;
 const xs=plot.logAxes?decadeTicks(xmin,xmax):plot.logX?logarithmicFrequencyTicks(xmin,xmax,xTarget):
  plot.xTicks?.filter(x=>x>=xmin&&x<=xmax)??(plot.grid?gridTicks(xmin,xmax,plot.grid[0]):
  ticks(xmin,xmax,plot.integerX?Math.min(xTarget,Math.max(1,Math.floor(xmax-xmin))):xTarget));
 const ys=plot.logAxes?decadeTicks(ymin,ymax):plot.yTicks?.filter(y=>y>=ymin&&y<=ymax)??
  (plot.grid?gridTicks(ymin,ymax,plot.grid[1]):ticks(ymin,ymax,5));
 for(const [i,x] of xs.entries()){
  const mark=px(x);
  ctx.strokeStyle=plot.grid&&xmin<0&&x===0?'#4c726d':'#294748';ctx.beginPath();ctx.moveTo(mark,top);ctx.lineTo(mark,bottom);ctx.stroke();
  if((plot.grid||plot.xTicks)&&right-left<430&&i%2!==0&&i!==xs.length-1)continue;
  ctx.fillStyle='#bad6d3';ctx.textAlign='center';ctx.textBaseline='top';
  ctx.fillText(format(x,plot.xPrecision??6),clamp(mark,left,right-3),bottom+5);
 }
 for(const y of ys){
  const mark=py(y);
  ctx.strokeStyle=y===0?'#4c726d':'#294748';ctx.beginPath();ctx.moveTo(left,mark);ctx.lineTo(right,mark);ctx.stroke();
  ctx.fillStyle='#bad6d3';ctx.textAlign='right';ctx.textBaseline='middle';
  ctx.fillText(format(y,plot.precision??6),left-5,mark,Math.max(20,labelSpace-20));
 }
 ctx.strokeStyle='#527674';ctx.strokeRect(left,top,right-left,bottom-top);
 ctx.fillStyle='#d5ebe7';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText(plot.x,(right+left)/2,bottom+29,right-left);
 ctx.save();ctx.translate(left-labelSpace+10,(bottom+top)/2);ctx.rotate(-Math.PI/2);ctx.fillText(plot.y,0,0,bottom-top-4);ctx.restore();
 ctx.save();ctx.beginPath();ctx.rect(left-1,top-1,right-left+2,bottom-top+2);ctx.clip();
 if(typeof options.sweep==='number'){
  const sweep=left+options.sweep*(right-left);
  const trail=ctx.createLinearGradient(sweep-25,0,sweep,0);
  trail.addColorStop(0,'rgba(153,235,206,0)');trail.addColorStop(1,'rgba(153,235,206,.22)');
  ctx.fillStyle=trail;ctx.fillRect(sweep-25,top,25,bottom-top);
  ctx.strokeStyle='#95ebcc';ctx.globalAlpha=.6;ctx.beginPath();ctx.moveTo(sweep,top);ctx.lineTo(sweep,bottom);ctx.stroke();ctx.globalAlpha=1;
 }
 const regions=plot.regions??(plot.region?[{points:plot.region,color:'rgba(147,237,207,.23)'}]:[]);
 for(const {points,color} of regions){
  ctx.fillStyle=color;
  ctx.beginPath();
  points.forEach(([x,y],i)=>{
   if(i)ctx.lineTo(px(x),py(y));
   else ctx.moveTo(px(x),py(y));
  });
  ctx.closePath();
  ctx.fill();
 }
 plot.data.forEach(({points,mode,color},i)=>{
  ctx.strokeStyle=ctx.fillStyle=color||palette[i%palette.length];
  ctx.lineWidth=mode==='dash'?1.5:2;
  ctx.setLineDash(mode==='dash'?[5,4]:[]);
  if(mode==='point'||mode==='stem'){
   const radius=points.length>120?2.1:points.length>25?2.7:4;
   if(mode==='stem'){
    ctx.beginPath();
    for(const point of points)if(hasPlotPoint(point)){
     const [x,y]=point;
     ctx.moveTo(px(x),py(clamp(0,ymin,ymax)));ctx.lineTo(px(x),py(y));
    }
    ctx.stroke();
   }
   for(const point of points)if(hasPlotPoint(point)){
    const [x,y]=point;
    ctx.beginPath();ctx.arc(px(x),py(y),mode==='stem'?2:radius,0,tau);ctx.fill();
   }
  }else{
   ctx.beginPath();
   let previous=null;
   for(const point of points){
    if(!hasPlotPoint(point)){
     previous=null;
     continue;
    }
    const [x,y]=point;
    if(previous){
     if(mode==='step')ctx.lineTo(px(x),py(previous[1]));
     ctx.lineTo(px(x),py(y));
    }else ctx.moveTo(px(x),py(y));
    previous=point;
   }
   ctx.stroke();
  }
 });
 const {marker,anchor}=options;
 const visibleMarker=marker&&hasPlotPoint(marker)&&!outsidePlot(marker,range);
 const visibleAnchor=anchor&&!outsidePlot(anchor,range);
 const coincident=visibleAnchor&&visibleMarker&&anchor[0]===marker[0]&&anchor[1]===marker[1];
 if(visibleAnchor){
  const ax=px(anchor[0]),ay=py(anchor[1]);
  ctx.strokeStyle='#ffcb82';ctx.lineWidth=1.5;ctx.setLineDash([6,3]);
  if(visibleMarker&&!coincident){
   const mx=px(marker[0]),my=py(marker[1]);
   ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(mx,ay);ctx.lineTo(mx,my);ctx.stroke();
  }
  ctx.setLineDash([]);ctx.beginPath();ctx.arc(ax,ay,coincident?8:5,0,tau);
  ctx.fillStyle='#102a2a';ctx.fill();ctx.stroke();
 }
 const guide=visibleMarker?marker[0]:options.abscissa;
 if(visibleMarker||Number.isFinite(guide)&&guide>=xmin&&guide<=xmax){
  const mx=px(guide);
  ctx.setLineDash([3,5]);ctx.strokeStyle=visibleMarker?'#e2f5ee':'#a2c3bc';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(mx,top);ctx.lineTo(mx,bottom);
  if(visibleMarker){
   const my=py(marker[1]);
   ctx.moveTo(left,my);ctx.lineTo(right,my);ctx.stroke();
   ctx.setLineDash([]);ctx.beginPath();ctx.arc(mx,my,5,0,tau);ctx.fillStyle='#102a2a';ctx.fill();
   ctx.lineWidth=2;ctx.stroke();
  }else ctx.stroke();
  ctx.setLineDash([]);
 }
 if(anchor){
  ctx.font='bold 11px "Segoe UI",sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';
  if(visibleAnchor){
   ctx.fillStyle='#ffcb82';
   ctx.fillText(coincident?'P1 · P2':'P1',clamp(px(anchor[0])+8,left+2,right-(coincident?37:16)),clamp(py(anchor[1])-9,top+7,bottom-7));
  }
  if(visibleMarker&&!coincident){
   ctx.fillStyle='#e2f5ee';
   ctx.fillText('P2',clamp(px(marker[0])+8,left+2,right-16),clamp(py(marker[1])+9,top+7,bottom-7));
  }
 }
 ctx.restore();
}

const plotLegend=plot=>plot.data.map(({label,mode,color},i)=>'<span><i class="trace-'+mode+'" style="--trace:'+(color||palette[i%palette.length])+'"></i>'+esc(label)+'</span>').join('');

function drawBrandMark(){
 const canvas=byId('brand-mark'),wave=byId('brand-sine');
 const ctx=canvas.getContext('2d'),signal=wave.getContext('2d');
 if(!ctx||!signal)return;
 ctx.scale(2,2);
 const housing=ctx.createLinearGradient(0,0,128,128);
 housing.addColorStop(0,'#2c6758');
 housing.addColorStop(.55,'#163d35');
 housing.addColorStop(1,'#0e2424');
 ctx.beginPath();ctx.roundRect(2,2,124,124,26);ctx.fillStyle=housing;ctx.fill();
 ctx.strokeStyle='#4d7f6d';ctx.lineWidth=1.5;ctx.stroke();
 ctx.beginPath();ctx.roundRect(12,13,104,102,17);ctx.fillStyle='#102928';ctx.fill();
 ctx.strokeStyle='#487367';ctx.lineWidth=1.2;ctx.stroke();

 ctx.lineWidth=1;
 ctx.strokeStyle='#274b44';
 ctx.beginPath();
 for(let x=20;x<=108;x+=11){ctx.moveTo(x,64);ctx.lineTo(x,108);}
 for(const y of [64,75,86,97,108]){ctx.moveTo(20,y);ctx.lineTo(108,y);}
 ctx.stroke();
 ctx.font='800 38px "Segoe UI",sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';
 ctx.fillStyle='#eefcf5';ctx.fillText('MI',64,58);

 // The strip spans two visible widths. A shift of 37.5% moves it by one full period.
 const period=wave.width/2*.375;
 const amplitude=x=>22-13*Math.sin(tau*x/period-.4);
 signal.scale(2,2);
 signal.lineWidth=3.5;signal.lineJoin='round';signal.lineCap='round';
 signal.strokeStyle='#9ff2cd';signal.shadowColor='#69f2b298';signal.shadowBlur=8;
 signal.beginPath();signal.moveTo(0,amplitude(0));
 for(let x=1;x<=wave.width/2;x++)signal.lineTo(x,amplitude(x));
 signal.stroke();

 const snapshot=document.createElement('canvas');
 snapshot.width=canvas.width;snapshot.height=canvas.height;
 const preview=snapshot.getContext('2d');
 preview.drawImage(canvas,0,0);
 preview.drawImage(wave,0,0,wave.width/2,wave.height,40,128,wave.width/2,wave.height);
 const icon=document.createElement('link');
 icon.rel='icon';icon.href=snapshot.toDataURL('image/png');document.head.append(icon);
}
drawBrandMark();

const heroEcg=ecgAcquisition(ecgPreviewSettings);
const heroAxes=[0,heroEcg.duration,-265,265];
const heroChart=traces=>chart('t (s)','U (mV)',traces,heroAxes);
const heroStages=[
 {label:'Electrozi',preset:'prezentare-intrare',description:'Electrozii captează o diferență mică de potențial. Deriva deplasează linia de bază.',
  readout:'Derivă '+format(ecgPreviewSettings.drift)+' mV',
  plot:chart('t (s)','U (mV)',[series('Intrare cu derivă',heroEcg.input),series('Undă de referință',heroEcg.clean,'dash')],[0,heroEcg.duration,-1.7,1.7])},
 {label:'Câștig',preset:'prezentare-ina',description:'Amplificatorul de instrumentație (INA) din etajul de achiziție mărește diferența utilă. Rejecția finită lasă un reziduu de 50 Hz.',
  readout:'Câștig '+format(ecgPreviewSettings.gain)+' V/V',
  plot:heroChart([series('Ieșire INA',heroEcg.amplified),series('Ieșire fără reziduu',heroEcg.ideal,'dash')])},
 {label:'Filtrare',preset:'prezentare-filtre',description:'Filtrele atenuează deriva lentă și oscilațiile rapide. Compară semnalul înainte și după filtrarea analogică din model.',
  readout:'Reziduu 50 Hz · '+format(heroEcg.residue,1)+' → '+format(heroEcg.after50,1)+' mV',
  plot:heroChart([series('După filtre',heroEcg.filtered),series('Înaintea filtrelor',heroEcg.amplified,'dash')])},
 {label:'ADC',preset:'prezentare-adc',description:'Convertorul citește semnalul la momente discrete și atribuie fiecărei citiri un nivel de tensiune.',
  readout:format(ecgPreviewSettings.fs)+' eșantioane/s · '+format(ecgPreviewSettings.bits)+' biți',
  plot:heroChart([series('Niveluri cuantizate',heroEcg.digital,'point'),series('Semnal la intrarea ADC',heroEcg.filtered,'dash')])},
 {label:'Afișare',preset:'prezentare-adc',description:'Ecranul reprezintă aceleași eșantioane. Traseul le unește ca să poți urmări evoluția semnalului.',
  readout:format(heroEcg.digital.length)+' eșantioane în '+format(heroEcg.duration)+' s',
  plot:heroChart([series('Traseu afișat',heroEcg.digital)])}
];
let heroIndex=0;
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let motion=!reducedMotion.matches,animation=0,lastFrame=-Infinity,active='';
function showHeroPlot(){
 const stage=heroStages[heroIndex];
 byId('hero-caption').textContent=stage.description;
 byId('hero-readout').textContent=stage.readout;
 byId('hero-legend').innerHTML=plotLegend(stage.plot);
 byId('hero-chart').setAttribute('aria-label',stage.label+'. '+stage.plot.data.map(trace=>trace.label).join('. ')+'.');
 byId('hero-experiment').href=simDestination('ecg',stage.preset,'acasa');
 for(const button of byId('hero-stages').querySelectorAll('button'))button.setAttribute('aria-pressed',String(Number(button.dataset.stage)===heroIndex));
 paintHero();
}
function paintHero(now){
 if(active!=='acasa'||byId('home-index').hidden)return;
 draw(byId('hero-chart'),heroStages[heroIndex].plot,typeof now==='number'&&motion?{sweep:(now%3200)/3200}:{});
}
function animate(now){
 animation=0;
 if(!motion||active!=='acasa'||byId('home-index').hidden||document.hidden)return;
 if(now-lastFrame>=30){paintHero(now);lastFrame=now;}
 animation=requestAnimationFrame(animate);
}
function setMotion(value){
 motion=value;
 const button=byId('motion');
 button.textContent=motion?'Oprește animația':'Pornește animația';
 byId('brand-sine').classList.toggle('is-running',motion&&!document.hidden);
 cancelAnimationFrame(animation);animation=0;
 const running=motion&&active==='acasa'&&!byId('home-index').hidden&&!document.hidden;
 byId('hero-stages').classList.toggle('is-running',running);
 if(running)animation=requestAnimationFrame(animate);
 else paintHero();
}
const heroButton=i=>'<button type="button" data-stage="'+i+'">'+esc(heroStages[i].label)+'</button>';
const heroHop=i=>'<span class="scope-hop" aria-hidden="true" style="--hop-delay:'+i*240+'ms">→</span>';
byId('hero-stages').innerHTML=heroButton(0)+heroHop(0)+
 '<div class="scope-acquisition" role="group" aria-labelledby="scope-acquisition-label">'+
 '<span id="scope-acquisition-label">Etaj de achiziție (AFE)</span><div class="scope-checkpoints">'+
 heroButton(1)+heroHop(1)+heroButton(2)+heroHop(2)+heroButton(3)+'</div></div>'+heroHop(3)+heroButton(4);
byId('hero-stages').addEventListener('click',event=>{
 const button=event.target.closest('button');
 if(!button)return;
 heroIndex=Number(button.dataset.stage);showHeroPlot();
});
byId('motion').addEventListener('click',()=>setMotion(!motion));
reducedMotion.addEventListener('change',()=>setMotion(!reducedMotion.matches));
document.addEventListener('visibilitychange',()=>setMotion(motion));


const guides=[
 ['Capitole','Înțelege câte un concept printr-o schemă și un exemplu rezolvat, apoi verifică-l în simulare.','capitole'],
 ['Laboratoare','Deschide scenariile din pașii lucrării, compară măsurările și descarcă fișa de observații.','laboratoare'],
 ['Simulări','Reglează parametrii, compară două configurații pe aceeași scară și exportă valorile ca CSV.','simulari'],
 ['Aplicații biomedicale','Analizează lanțuri de măsurare pentru ECG, EEG, pulsoximetrie, ecografie și alte aplicații.','bio'],
 ['Autoevaluare','Lucrează pe teme, verifică răspunsurile și reprodu explicația în scenariul fiecărei întrebări.','verificare'],
 ['Bibliotecă','Găsește instrumente, seturi de date și lecturi, cu simulări asociate care se deschid offline.','biblioteca']
];
function quizAnchor(question,i){
 return 'intrebare-'+(question[5]||i+1);
}
const quizLink=(id,label='Verifică răspunsul')=>'<a href="#intrebare-'+esc(id)+'">'+esc(label)+'</a>';
const chapterLink=(n,label=chapters[n-1][0])=>'<a href="#tema-'+n+'">'+esc(label)+'</a>';
const labLink=id=>'<a href="#lab-'+id+'">'+esc(labs.find(lab=>lab[0]===id)[1])+'</a>';
const scenarioLink=([id,preset],origin)=>'<a href="'+esc(simDestination(id,preset,origin))+'">'+esc(modelPresets[id][preset][0])+'</a>';
const learningPathAnchor=id=>'traseu-'+id;
const learningPathLink=(path,label=path.title)=>'<a href="#'+learningPathAnchor(path.id)+'">'+esc(label)+'</a>';
const applicationLink=({id,title})=>'<a href="#caz-'+esc(id)+'">'+esc(title)+'</a>';
function relatedLearningPaths(items){
 return items.length?'<p class="related-paths"><strong>Trasee de învățare</strong> '+
  items.map(item=>learningPathLink(item)).join(' · ')+'</p>':'';
}
byId('paths').innerHTML=paths.map(({id,title,goal})=>
 '<a class="card route-card" id="traseu-card-'+id+'" href="#'+learningPathAnchor(id)+'" aria-labelledby="traseu-nume-'+id+
 '" aria-describedby="traseu-scop-'+id+' traseu-progres-'+id+'"><h3 id="traseu-nume-'+id+'">'+esc(title)+'</h3>'+
 '<p id="traseu-scop-'+id+'">'+esc(goal)+'</p><p class="route-card-progress" id="traseu-progres-'+id+'" data-path-summary hidden></p>'+
 '<span class="route-open" aria-hidden="true">→</span></a>'
).join('');
byId('path-list').innerHTML=paths.map(({id,title,goal,flow,chapter,sims,lab,check,applications=[]})=>{
 const anchor=learningPathAnchor(id),labTitle=labs.find(entry=>entry[0]===lab)[1];
 const scenes=sims.map(([action,simulation,preset])=>'<li>'+scenarioLink([simulation,preset],anchor)+'<p>'+esc(action)+'</p></li>').join('');
 const question=quiz.find(entry=>entry[5]===check)[0];
 const cases=applications.map(application=>applicationLink(bio.find(item=>item.id===application)));
 return '<article class="learning-path" id="'+anchor+'" hidden><header class="page-head"><h1 tabindex="-1">'+esc(title)+'</h1><p>'+esc(goal)+'</p></header>'+
  drawFlow(flow)+'<ol class="path-steps">'+
  '<li><section><h2>Înțelege principiul</h2><p>Pornește de la schema și exemplul rezolvat din capitol.</p>'+chapterLink(chapter)+
  (cases.length?'<p class="path-cases-label">Aplicații biomedicale</p><ul class="path-cases">'+lists(cases)+'</ul>':'')+'</section></li>'+
  '<li><section><h2>Experimentează</h2><ol class="path-scenarios">'+scenes+'</ol></section></li>'+
  '<li><section><h2>Aplică în laborator</h2><p>'+esc(labTitle)+'</p><div class="path-lab-progress">'+
  '<progress aria-label="Pași de laborator bifați" value="0" max="1"></progress><span data-path-lab-progress></span></div>'+
  '<a class="button plain" data-path-lab href="#lab-'+lab+'">Deschide laboratorul</a></section></li>'+
  '<li><section><h2>Verifică explicația</h2><p data-path-quiz-progress class="path-quiz-progress"></p>'+
  quizLink(check,question)+'</section></li></ol></article>';
}).join('');
const learningPathCards=[...byId('path-list').children];
function updateLearningPathProgress(){
 const quizLabels={unanswered:'Întrebare neverificată',retry:'Întrebare de reluat',correct:'Întrebare rezolvată'};
 for(const {id,lab,check} of paths){
  const steps=labs.find(entry=>entry[0]===lab)[3];
  const done=steps.map((_,index)=>Boolean(labNotes[lab]?.checks?.[index]));
  const count=done.filter(Boolean).length;
  const status=quizStatus(quiz.findIndex(entry=>entry[5]===check));
  const article=byId(learningPathAnchor(id));
  const bar=article.querySelector('progress'),summary=byId('traseu-card-'+id).querySelector('[data-path-summary]');
  bar.max=steps.length;bar.value=count;
  article.querySelector('[data-path-lab-progress]').textContent=count+' din '+steps.length+' pași bifați';
  const review=article.querySelector('[data-path-quiz-progress]');
  review.textContent=quizLabels[status];
  review.dataset.review=status;
  const next=done.indexOf(false)+1,resume=article.querySelector('[data-path-lab]');
  resume.href='#lab-'+lab+(count===0?'':next?'-pas-'+next:'-fisa');
  resume.textContent=count===0?'Deschide laboratorul':next?'Continuă cu pasul '+next:'Vezi fișa de observații';
  summary.hidden=count===0&&status==='unanswered';
  summary.textContent=summary.hidden?'':'Laborator '+count+'/'+steps.length+' · '+quizLabels[status].toLowerCase();
 }
}
byId('guide').innerHTML=guides.map(([title,desc,id])=>'<article class="card"><h3><a href="#'+id+'">'+esc(title)+'</a></h3><p>'+esc(desc)+'</p></article>').join('');
function chapterScenario(scenarios,origin){
 const links=scenarios.map(([id,preset])=>'<a class="button plain" href="'+esc(simDestination(id,preset,origin))+'">'+
  esc(modelPresets[id][preset][0])+' <span aria-hidden="true">→</span></a>');
 return '<div class="worked-scenarios"><strong>Verifică în simulare</strong><div class="actions">'+links.join('')+'</div></div>';
}
function instrumentTransformerDiagram(current){
 const primary=current?'Primar în serie cu circuitul':'Primar în paralel cu circuitul';
 const secondary=current?'Sarcina secundară a TC':'Voltmetru pe secundarul TT';
 const leftPath=current?'M29 36H120 M120 94H29':'M24 36H142 M24 94H142';
 const instrument=current?
  '<path d="M253 36V52M253 78V94"/><rect x="245" y="52" width="16" height="26" rx="2"/><text x="281" y="69">R_b</text>':
  '<path d="M253 36V50M253 80V94"/><circle cx="253" cy="65" r="15"/><text x="253" y="70">V</text>';
 return `<svg class="study-schematic" viewBox="0 0 320 128" role="img" aria-label="${primary}. ${secondary}.">
  <text x="76" y="17">${current?'Curent primar':'Tensiune primară'}</text>
  <text x="243" y="17">${current?'Curent secundar':'Tensiune secundară'}</text>
  <g class="schematic-primary">
    <path d="${leftPath} M120 36V43q15 5.5 0 11q15 5.5 0 11q15 5.5 0 11q15 5.5 0 11V94"/>
    <circle cx="29" cy="36" r="2.7"/><circle cx="29" cy="94" r="2.7"/>
    ${current?'':'<circle cx="120" cy="36" r="2.7"/><circle cx="120" cy="94" r="2.7"/>'}
  </g>
  <path class="schematic-core" d="M157 44V86 M163 44V86"/>
  <g class="schematic-secondary">
    <path d="M198 36H253 M198 94H253 M198 36V43q-15 5.5 0 11q-15 5.5 0 11q-15 5.5 0 11q-15 5.5 0 11V94"/>
    ${instrument}
  </g>
  <text x="76" y="118">${current?'Serie în primar':'Paralel în primar'}</text>
  <text x="243" y="118">${current?'Sarcină R_b':'Citire Uₛ'}</text>
 </svg>`;
}
function measurementInputGuide(){
 return `<section class="study-module" aria-labelledby="input-converters-title">
  <h2 id="input-converters-title">Transformatoare de măsurare și izolare</h2>
  <div class="study-grid">
    <article class="study-tile"><h3>Transformator de curent (TC)</h3>${instrumentTransformerDiagram(true)}
      <p>Curentul circuitului trece prin primar. Curentul secundar se citește cu un instrument sau se transformă în tensiune pe o sarcină de măsurare.</p>
      <p class="study-result">Raport 100 A / 5 A · 30 A primar → 1,5 A secundar, ideal.</p>
      <p class="study-caution">Cu curent în primar, secundarul TC rămâne conectat conform instrucțiunilor echipamentului. Un secundar deschis poate dezvolta o tensiune periculoasă.</p>
    </article>
    <article class="study-tile"><h3>Transformator de tensiune (TT)</h3>${instrumentTransformerDiagram(false)}
      <p>Primarul se conectează între cele două puncte a căror tensiune o măsori. Instrumentul citește o tensiune scalată la secundar.</p>
      <p class="study-result">Raport 400 V / 100 V · 360 V primar → 90 V secundar, ideal.</p>
      <p>Exemplele folosesc valori eficace și rapoarte ideale în c.a. Sarcina, frecvența și clasa aparatului contează în măsurarea reală.</p>
    </article>
  </div>
  <article class="study-tile study-isolation">
    <h3>Unde trece bariera de izolare într-un exemplu ECG</h3>
    <div class="isolation-flow" role="group" aria-label="Datele merg de la ADC către procesor. În acest exemplu energia circulă în sens invers prin sursa izolată.">
      <div class="isolation-side"><strong>Domeniul electrozilor</strong><span>Electrozi → AFE → ADC</span><span>Alimentarea etajului de intrare</span></div>
      <div class="isolation-barrier"><strong>Barieră</strong><span>Date →</span><span>← Energie</span></div>
      <div class="isolation-side"><strong>Domeniul sistemului</strong><span>Procesor → afișaj</span><span>Sursă pentru convertorul izolat</span></div>
    </div>
    <p>În această arhitectură, un izolator transmite datele digitale, iar un convertor izolat livrează energie către etajul de intrare fără a uni galvanic masele celor două domenii. Scopul izolării diferă de CMRR, care descrie rejecția semnalului comun la intrările amplificatorului.</p>
    <p>Simulatorul ECG explorează semnale sintetice și efectele amplificării, filtrării și conversiei. Evaluarea protecției electrice cere echipament și proceduri dedicate.</p>
  </article>
  <nav class="tags" aria-label="Surse despre transformatoare și izolare">
    ${external('Alegerea unui TC sau TT · Schneider Electric','https://www.se.com/us/en/faqs/FA335683/')}
    ${external('Secundarul TC · Schneider Electric','https://www.se.com/us/en/faqs/FA125574/')}
    ${external('Exemplu de izolare ECG · Texas Instruments','https://www.ti.com/lit/an/sloa285a/sloa285a.pdf#page=3')}
  </nav>
 </section>`;
}
function adcArchitectureGuide(){
 return `<section class="study-module" aria-labelledby="adc-architectures-title">
  <h2 id="adc-architectures-title">Cum obține ADC-ul un cod</h2>
  <p>Compară SAR și flash pe același exemplu ideal, cu 2 biți, domeniu 0–4 V și intrare de 2,6 V. La ΔΣ, urmărește cum se schimbă rata datelor pe traseu.</p>
  <div class="study-grid adc-architecture-grid">
    <article class="study-tile"><h3>SAR · praguri succesive</h3>
      <ol class="adc-steps" aria-label="Ordinea comparațiilor SAR">
        <li><span>Probă 1</span><strong>2,6 V ≥ 2 V</strong><span>Păstrează bitul superior</span></li>
        <li><span>Probă 2</span><strong>2,6 V &lt; 3 V</strong><span>Respinge bitul inferior</span></li>
      </ol>
      <p class="study-result">Interval [2 V, 3 V) → cod 10₂</p>
      <p>Un comparator reutilizat și un DAC intern restrâng intervalul de la bitul cel mai semnificativ spre cel mai puțin semnificativ. Exemplul cere două comparații succesive.</p>
      ${chapterScenario([['sar','cod-123']],'tema-10')}
    </article>
    <article class="study-tile"><h3>Flash · praguri paralele</h3>
      <ul class="adc-steps adc-steps-parallel" aria-label="Rezultatele celor trei comparatoare flash, în ordinea pragurilor">
        <li><span>Prag 1 V</span><strong>1</strong></li><li><span>Prag 2 V</span><strong>1</strong></li><li><span>Prag 3 V</span><strong>0</strong></li>
      </ul>
      <p class="study-result">Comparatoare 1 1 0 → cod 10₂</p>
      <p>Toate cele trei praguri sunt testate în același timp, apoi un codificator formează ieșirea binară. În varianta flash clasică, numărul de comparatoare este 2ᴺ − 1.</p>
    </article>
    <article class="study-tile"><h3>ΔΣ · supraeșantionare</h3>
      <ol class="adc-steps" aria-label="Ordinea prelucrărilor delta-sigma">
        <li><strong>Modulator</strong><span>Flux rapid · zgomot de cuantizare redistribuit</span></li>
        <li><strong>Filtru digital și decimare</strong><span>Bandă utilă păstrată · rată de ieșire mai mică</span></li>
      </ol>
      <p>Etajul digital atenuează zgomotul din afara benzii utile și reduce rata fluxului de ieșire. Pentru o intrare care se schimbă brusc, contează și timpul de stabilizare al filtrului digital.</p>
    </article>
  </div>
  <p class="study-result">În exemplul de 2 biți, SAR și flash indică același interval. Diferența se vede în ordinea comparațiilor și în numărul de comparatoare folosite.</p>
  <nav class="tags" aria-label="Sursă despre arhitecturi ADC">${external('Comparație între arhitecturi ADC · Analog Devices','https://www.analog.com/en/resources/analog-dialogue/articles/analog-to-digital-converter-architectures-and-choices.html')}</nav>
 </section>`;
}
function comparisonMethodsGuide(){
 return `<section class="study-module" aria-labelledby="comparison-methods-title">
  <h2 id="comparison-methods-title">Măsurarea prin comparație</h2>
  <p>Un etalon poate înlocui valoarea necunoscută sau poate fi folosit pentru a măsura diferența față de ea. Într-o punte, detectorul arată când cele două tensiuni sunt egale.</p>
  <div class="study-grid three">
   <article class="study-tile"><h3>Substituție</h3>${drawFlow(['Rezistență necunoscută','Înlocuire cu etalon reglabil','Aceeași indicație'])}
    <p>Păstrezi montajul și excitația. Reglezi etalonul până când aparatul arată aceeași valoare. În exemplul ideal, dacă indicația coincide la 330 Ω, estimezi Rₓ = 330 Ω.</p></article>
   <article class="study-tile"><h3>Diferență</h3>${drawFlow(['Etalon de 330 Ω','Diferență măsurată de +2 Ω','Rezultat de 332 Ω'])}
    <p>Aduci etalonul aproape de valoarea măsurată și citești abaterea cu un detector calibrat. Semnul este stabilit prin convenția ΔR = Rₓ − R<sub>ref</sub>.</p></article>
   <article class="study-tile"><h3>Metoda de nul</h3>${drawFlow(['Două ramuri ale punții','Detector la nul','Calcul din raportul brațelor'])}
    <p>Reglezi un braț până la ΔU = 0. Calculezi Rₓ din valorile rezistențelor la echilibru.</p></article>
  </div>
  ${chapterScenario([['punte','echilibru-330']],'tema-6')}
 </section>`;
}
function integratedSensorGuide(){
 return `<section class="study-module" aria-labelledby="integrated-sensor-title">
  <h2 id="integrated-sensor-title">De la element sensibil la senzor integrat</h2>
  ${drawFlow(['Temperatură','Element sensibil','Conversie și prelucrare integrate','Registru de temperatură','Citire prin I²C'])}
  <p>În lanțul Pt100, excitația, condiționarea și conversia sunt ușor de urmărit ca blocuri separate. Un senzor digital precum TMP117 integrează măsurarea și conversia și transmite temperatura printr-o interfață digitală. Poate semnala depășirea unor praguri configurate. La alegerea unui senzor verifică exactitatea în domeniul necesar, timpul de răspuns în montaj și rata de actualizare.</p>
  <p class="study-sources">${external('Texas Instruments · Exemplu de senzor digital de temperatură','https://www.ti.com/product/TMP117')}</p>
 </section>`;
}
function metrologyTermsGuide(){
 return `<section class="study-module" aria-labelledby="metrology-terms-title">
  <h2 id="metrology-terms-title">Etalonare, ajustare și verificare</h2>
  <div class="study-grid three">
   <article class="study-tile"><h3>Etalonare</h3><p>Leagă indicațiile de valorile etaloanelor, în condiții definite și cu incertitudini asociate. Relația obținută permite calculul unui rezultat pornind de la indicație.</p></article>
   <article class="study-tile"><h3>Ajustare</h3><p>Modifică sistemul de măsurare, de exemplu reglajul de zero sau de câștig, pentru a obține indicațiile prescrise.</p></article>
   <article class="study-tile"><h3>Verificare</h3><p>Adună dovezi că sunt îndeplinite cerințele specificate. Pentru o decizie de conformitate, stabilești toleranța și regula de decizie înainte de a interpreta rezultatul.</p></article>
  </div>
  <p>În simulatorul de presiune, urmărește cum se obține relația de calibrare. În simulatorul de conformitate, aplică regula unei citiri și incertitudinii sale.</p>
  ${chapterScenario([['calibrare-presiune','curbura'],['conformitate','citire-interna']],'tema-14')}
  <p class="study-sources">${external('JCGM · Etalonare','https://jcgm.bipm.org/vim/en/2.39.html')} ${external('JCGM · Verificare','https://jcgm.bipm.org/vim/en/2.44.html')}</p>
 </section>`;
}
const chapterGuides={6:comparisonMethodsGuide,8:measurementInputGuide,10:adcArchitectureGuide,12:integratedSensorGuide,14:metrologyTermsGuide};

byId('chapter-index-groups').innerHTML=chapterGroups.map(([key,title,numbers])=>
 '<section class="chapter-index-group" aria-labelledby="chapter-group-'+esc(key)+'">'+
 '<h2 id="chapter-group-'+esc(key)+'">'+esc(title)+'</h2><ul role="list">'+
 numbers.map(number=>{
  const label=chapters[number-1][0],example=chapterExamples[number-1][0];
  return '<li><a href="#tema-'+number+'" aria-labelledby="chapter-label-'+number+'" aria-describedby="chapter-example-'+number+'">'+
   '<strong id="chapter-label-'+number+'">'+esc(label)+'</strong><span id="chapter-example-'+number+'">'+esc(example)+'</span></a></li>';
 }).join('')+'</ul></section>').join('');
byId('chapter-list').innerHTML=chapters.map(([title,body,terms,ids],i)=>{
 const [exampleTitle,exampleBody,scenarios]=chapterExamples[i];
 const chapterId='tema-'+(i+1);
 const relatedLabs=labs.filter(([id])=>labChapters[id].includes(i+1)).map(([id])=>labLink(id));
 const relatedPaths=paths.filter(path=>path.chapter===i+1).map(path=>learningPathLink(path));
 const previous=i>0?chapterLink(i,'← '+chapters[i-1][0]):'';
 const next=i<chapters.length-1?chapterLink(i+2,chapters[i+1][0]+' →'):'';
 return '<article class="chapter chapter-topic" id="'+chapterId+'" hidden><h1 tabindex="-1">'+esc(title)+'</h1>'+
  drawFlow(chapterFlows[i])+'<p>'+esc(body)+'</p><p class="formula">'+esc(terms)+'</p>'+
  '<section class="worked"><h2>Exemplu rezolvat</h2><h3>'+esc(exampleTitle)+'</h3><p>'+esc(exampleBody)+'</p>'+chapterScenario(scenarios,chapterId)+'</section>'+
  (chapterGuides[i+1]?.()??'')+
  '<section class="chapter-simulations"><h2>Simulări asociate</h2>'+simLinks(ids,chapterId)+'</section>'+
  '<section class="study-links"><h2>Continuă cu un laborator</h2><div class="tags">'+relatedLabs.join('')+'</div></section>'+
  (relatedPaths.length?'<section class="study-links"><h2>Trasee de învățare</h2><div class="tags">'+relatedPaths.join('')+'</div></section>':'')+
  '<nav class="chapter-neighbors" aria-label="Capitole alăturate">'+previous+next+'</nav></article>';
}).join('');

const labNotes=getSaved('laboratoare')||{};
const readingFields=[['setup','Configurație și parametri'],['result','Valori măsurate și unități'],['reference','Valoare calculată sau de referință']];
const readingSlots=['a','b'];
function compareHead(label){
 return '<thead><tr><th scope="col">'+esc(label)+'</th><th scope="col">A · Referință</th><th scope="col">B · Curent</th></tr></thead>';
}
function compareTableRows(rows){
 return rows.map(([name,a,b])=>'<tr><th scope="row">'+esc(name)+'</th><td>'+esc(a??'—')+'</td><td'+
  (a!==b?' class="compare-changed"':'')+'>'+esc(b??'—')+'</td></tr>').join('');
}
function labComparisonMarkup({title,step,parameters,metrics},index){
 return '<details class="compare-values notebook-comparison"><summary>'+esc((index+1)+'. '+title+(step?' · Pasul '+step:''))+'</summary>'+
  '<table>'+compareHead('Indicator')+'<tbody>'+compareTableRows(metrics)+'</tbody></table>'+
  '<details class="comparison-parameters"><summary>Parametrii celor două configurații</summary>'+
  '<table>'+compareHead('Parametru')+'<tbody>'+compareTableRows(parameters)+'</tbody></table></details></details>';
}
function labIntervalRows({axes,points}){
 const [p1,p2]=points;
 return axes.map(([label,precision],i)=>[
  label,format(p1.coordinates[i],precision),format(p2.coordinates[i],precision),
  signed(p2.coordinates[i]-p1.coordinates[i],precision)
 ]);
}
function labIntervalPoints({points}){
 return points.map(({index,label},i)=>'P'+(i+1)+' · Punctul '+index+(label?' · '+label:''));
}
function labIntervalTitle({title,step,series},index){
 return (index+1)+'. '+title+(step?' · Pasul '+step:'')+' · '+series;
}
function labIntervalMarkup(entry,index){
 const rows=labIntervalRows(entry).map(([axis,...values])=>'<tr><th scope="row">'+esc(axis)+'</th>'+
  values.map(value=>'<td>'+esc(value)+'</td>').join('')+'</tr>').join('');
 return '<details class="compare-values notebook-comparison notebook-interval"><summary>'+esc(labIntervalTitle(entry,index))+'</summary>'+
  '<p>'+esc(entry.configuration)+'</p><table><thead><tr><th scope="col">Axa</th><th scope="col">P1</th><th scope="col">P2</th>'+
  '<th scope="col">P2 − P1</th></tr></thead><tbody>'+rows+'</tbody></table>'+
  '<p>'+labIntervalPoints(entry).map(esc).join('<br>')+'</p>'+
  '<details class="comparison-parameters"><summary>Parametrii configurației</summary><dl>'+
  entry.parameters.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl></details></details>';
}
const labEvidence={
 intervals:{heading:'Măsurări între două puncte',noun:'Măsurarea',markup:labIntervalMarkup},
 comparisons:{heading:'Comparații din simulări',noun:'Comparația',markup:labComparisonMarkup}
};
function labEvidenceSection(kind,entries){
 const {heading,markup}=labEvidence[kind];
 entries=entries??[];
 return '<section class="notebook-evidence" data-evidence="'+kind+'"'+(entries.length?'':' hidden')+'><h2>'+heading+'</h2>'+
  entries.map(markup).join('')+'</section>';
}
function appendLabEvidence(labId,notes,kind,entry){
 const entries=notes[kind]??=[];
 const signature=JSON.stringify(entry);
 if(entries.some(item=>JSON.stringify(item)===signature))return false;
 entries.push(entry);
 const group=byId('lab-'+labId+'-fisa').querySelector('[data-evidence="'+kind+'"]');
 group.insertAdjacentHTML('beforeend',labEvidence[kind].markup(entry,entries.length-1));
 group.hidden=false;
 return true;
}
function storeLabEvidence(labId,kind,entry){
 const notes=labNotes[labId]??={};
 const {noun}=labEvidence[kind];
 if(!appendLabEvidence(labId,notes,kind,entry))return noun+' este deja în fișă.';
 const persisted=save('laboratoare',labNotes);
 return persisted?noun+' a fost salvată în fișa de observații.':noun+' este în fișă pentru această sesiune. Descarcă fișa ca să o păstrezi.';
}
function labNotebook(id,notes){
 const [first,second,examples]=labNotebookPrompts[id];
 const setups=[first,second];
 const comparison=readingSlots.map((slot,i)=>{
  const hintId='citire-'+id+'-'+slot;
  const fields=readingFields.map(([key,label])=>{
   const value=esc(notes.readings?.[slot]?.[key]??'');
   const optional=key==='reference'?' placeholder="Opțional"':'';
   const describedBy=key==='setup'?' aria-describedby="'+hintId+'"':'';
   const attrs=' data-reading="'+key+'"'+optional+describedBy;
   const input=key==='result'?'<textarea rows="3"'+attrs+'>\n'+value+'</textarea>':'<input type="text"'+attrs+' value="'+value+'">';
   return '<label>'+esc(label)+input+'</label>';
  }).join('');
  return '<fieldset class="notebook-reading" data-reading-slot="'+slot+'"><legend>Măsurarea '+(i+1)+'</legend>'+
   '<p class="reading-hint" id="'+hintId+'">'+esc(setups[i])+'</p>'+fields+'</fieldset>';
 }).join('');
 return '<details class="notebook" id="lab-'+esc(id)+'-fisa"><summary>Fișă de observații</summary>'+
  '<label>Predicție<textarea rows="2" data-note="prediction">\n'+esc(notes.prediction??'')+'</textarea></label>'+
  '<p class="notebook-values"><strong>Valori de urmărit</strong> '+esc(examples)+'</p><div class="notebook-readings">'+comparison+'</div>'+
  '<label>Observații și concluzie<textarea rows="3" data-note="observation">\n'+esc(notes.observation??'')+'</textarea></label>'+
  labEvidenceSection('intervals',notes.intervals)+labEvidenceSection('comparisons',notes.comparisons)+
  '<div class="notebook-actions"><button class="button plain" type="button" data-lab-export>Descarcă fișa (.txt)</button>'+
  '<small>Însemnările se păstrează în acest browser când stocarea locală este disponibilă.</small></div></details>';
}
function exportLab([id,title,goal,steps,,report],notes){
 const [first,second,examples]=labNotebookPrompts[id];
 const setups=[first,second];
 const recorded=value=>value?.trim()?value:'—';
 const readings=readingSlots.flatMap((slot,i)=>[
  '', 'Măsurarea '+(i+1)+' · '+setups[i],
  ...readingFields.map(([key,label])=>label+' — '+recorded(notes.readings?.[slot]?.[key]))
 ]);
 const comparisons=notes.comparisons||[];
 const compareLines=rows=>rows.map(([label,a,b])=>label+' · A = '+(a??'—')+' · B = '+(b??'—'));
 const comparisonEvidence=comparisons.length?[labEvidence.comparisons.heading,...comparisons.flatMap(({title,step,parameters,metrics},i)=>[
  (i+1)+'. '+title+(step?' · Pasul '+step:''),'Parametri',...compareLines(parameters),'Indicatori',...compareLines(metrics),''
 ])]:[];
 const intervals=notes.intervals||[];
 const intervalEvidence=intervals.length?[labEvidence.intervals.heading,...intervals.flatMap((entry,i)=>[
  labIntervalTitle(entry,i),entry.configuration,...labIntervalPoints(entry),
  ...labIntervalRows(entry).map(([axis,p1,p2,delta])=>axis+' · P1 = '+p1+' · P2 = '+p2+' · P2 − P1 = '+delta),
  'Parametrii configurației',...entry.parameters.map(([label,value])=>label+' — '+value),''
 ])]:[];
 const content=['Măsurări și Instrumentație · Fișă de observații',title,goal,'',
  'Ce notezi',report,'','Valori de urmărit',examples,'',
  'Predicție',recorded(notes.prediction),...readings,'',
  'Observații și concluzie',recorded(notes.observation),'',...intervalEvidence,...comparisonEvidence,'Pași de lucru',
  ...steps.map((step,i)=>'['+(notes.checks?.[i]?'x':' ')+'] '+(i+1)+'. '+step),''];
 downloadFile('mi-laborator-'+id+'.txt',['\ufeff',content.join('\n').replace(/\r?\n/g,'\r\n')],'text/plain;charset=utf-8');
}
function labGuide(id){
 const guide=labGuides[id];
 if(!guide)return '';
 const [sequence,setup,...sections]=guide;
 return '<div class="lab-schematic">'+drawFlow(sequence)+'</div>'+
  '<details class="procedure"><summary>Montaj și valori de control</summary>'+
  '<p>'+esc(setup)+'</p><dl>'+sections.map(([key,value])=>'<dt>'+esc(key)+'</dt><dd>'+esc(value)+'</dd>').join('')+'</dl></details>';
}
function meterConnectionDiagram(current){
 const label=current?'Ampermetrul este în serie. Curentul sursei trece prin aparat și sarcină.':
  'Voltmetrul este în paralel, între bornele sarcinii.';
 const top=current?'M38 43V26H97 M135 26H174V48':'M38 43V26H220V48';
 const bottom=current?'M38 79V96H174V74':'M38 79V96H220V74';
 const instrument=current?
  '<circle cx="116" cy="26" r="19"/><text x="116" y="31">A</text>':
  '<path d="M134 26V43M134 79V96"/><circle cx="134" cy="61" r="18"/><text x="134" y="66">V</text><circle cx="134" cy="26" r="2.8"/><circle cx="134" cy="96" r="2.8"/>';
 const loadX=current?174:220;
 return `<svg class="study-schematic" viewBox="0 0 270 113" role="img" aria-label="${label}">
  <g class="schematic-primary">
    <path d="${top} ${bottom}"/><circle cx="38" cy="61" r="18"/><text x="38" y="65">DC</text>
    <rect x="${loadX-8}" y="48" width="16" height="26" rx="2"/><text x="${loadX+22}" y="65">R</text>
  </g><g class="schematic-secondary">${instrument}</g>
 </svg>`;
}
function benchConnectionGuide(){
 return `<section class="study-module" aria-labelledby="bench-connection-title">
  <h2 id="bench-connection-title">Ghid de conectare</h2>
  <p>Schemele se referă la un circuit didactic de joasă tensiune. Configurează funcția, domeniul și bornele aparatului cu montajul nealimentat, conform instrucțiunilor din laborator.</p>
  <div class="study-grid">
    <article class="study-tile"><h3>Tensiune · în paralel</h3>${meterConnectionDiagram(false)}
      <p>Voltmetrul se leagă între cele două borne ale sarcinii. Rezistența lui de intrare poate influența tensiunea citită.</p>
    </article>
    <article class="study-tile"><h3>Curent · în serie</h3>${meterConnectionDiagram(true)}
      <p>Ampermetrul se introduce în ramura măsurată, cu borna și domeniul de curent adecvate. Curentul ramurii trece prin aparat.</p>
    </article>
  </div>
  <ul class="measurement-checklist">
    <li><strong>La osciloscop</strong> verifică referința sondei și legătura ei la pământ înainte de conectare. Păstrează împământarea de protecție a instrumentului și discută cu cadrul didactic alegerea sondei când punctul de referință al circuitului este flotant.</li>
    <li><strong>La semnale biomedicale</strong> lucrează în hub cu date sintetice. În montajele didactice folosește un simulator de semnal sau un generator aprobat pentru lucrare. Electrozii simulatorului ECG reprezintă surse din model.</li>
  </ul>
  <nav class="tags" aria-label="Surse despre conectarea aparatelor">
    ${external('Ghid de utilizare a multimetrului · Keysight','https://www.keysight.com/blogs/en/tech/bench/2022/06/14/how-to-use-a-digital-multimeter')}
    ${external('Referința și protecția osciloscopului · Tektronix','https://www.tek.com/en/documents/technical-brief/floating-oscilloscope-measurements-and-operator-protection')}
  </nav>
 </section>`;
}

byId('lab-index-groups').innerHTML=labGroups.map(([key,title,ids])=>
 '<section class="lab-index-group" aria-labelledby="lab-group-'+esc(key)+'">'+
 '<h2 id="lab-group-'+esc(key)+'">'+esc(title)+'</h2><div class="grid">'+
 ids.map(id=>{
  const [,title,goal,steps]=labs.find(lab=>lab[0]===id);
  return '<article class="card lab-index-card" id="fisa-'+esc(id)+'"><h3>'+
   '<a href="#lab-'+esc(id)+'">'+esc(title)+'</a></h3><p>'+esc(goal)+'</p>'+
   '<div class="lab-index-progress"><span class="lab-segments" aria-hidden="true">'+
   steps.map(()=>'<i></i>').join('')+'</span><span data-index-progress></span></div>'+
   '<a class="button plain lab-resume" data-resume hidden></a></article>';
 }).join('')+'</div></section>').join('');

function labProgress(id,card){
 const completed=[...card.querySelectorAll('.lab-step input')].map(input=>input.checked);
 const count=completed.filter(Boolean).length,total=completed.length;
 const progress=count+' din '+total+' pași';
 card.querySelector('[data-progress]').textContent=progress;
 const indexCard=byId('fisa-'+id);
 indexCard.querySelector('[data-index-progress]').textContent=progress;
 completed.forEach((value,i)=>indexCard.querySelector('.lab-segments').children[i].classList.toggle('is-done',value));
 const resume=indexCard.querySelector('[data-resume]');
 const next=completed.indexOf(false)+1;
 resume.hidden=count===0||next===0;
 if(!resume.hidden){
  resume.href='#lab-'+id+'-pas-'+next;
  resume.textContent='Continuă cu pasul '+next;
 }
}
const questionTitles=new Map(quiz.map((entry,i)=>[quizAnchor(entry,i).slice('intrebare-'.length),entry[0]]));
byId('lab-list').innerHTML=labs.map(([id,title,goal,steps,ids,report])=>{
 const saved=labNotes[id]||{};
 const labId='lab-'+id;
 const relatedSimulations='<section class="study-links"><h2>Simulări asociate</h2>'+simLinks(ids,labId)+'</section>';
 const theory='<section class="study-links"><h2>Recapitulează teoria</h2><div class="tags">'+
  labChapters[id].map(number=>chapterLink(number)).join('')+'</div></section>';
 const checks=labChecks[id].map(key=>quizLink(key,questionTitles.get(String(key))));
 const stepList=steps.map((step,i)=>{
  const stepId='lab-'+id+'-pas-'+(i+1);
  const scenarios=labScenarios[id]?.[i]||[];
  const links=scenarios.map(scenario=>scenarioLink(scenario,stepId));
  return '<li id="'+stepId+'" class="lab-step"><label class="lab-check"><input type="checkbox" data-index="'+i+'"'+(saved.checks?.[i]?' checked':'')+'> <span>'+esc(step)+'</span></label>'+
   (links.length?'<div class="tags lab-scenarios">'+links.join('')+'</div>':'')+'</li>';
 }).join('');
 const labTest='<section class="study-links"><h2>Verifică ce ai observat</h2><div class="tags">'+checks.join('')+'</div></section>';
 const designLinks=labDesignTasks.flatMap((task,i)=>task.practiceLab===id?[
  '<a href="#lab-'+designLab+'-pas-'+(i+1)+'">'+esc(task.title)+'</a>'
 ]:[]);
 const nextDesign=designLinks.length?'<section class="study-links"><h2>Continuă cu o probă de proiectare</h2><div class="tags">'+designLinks.join('')+'</div></section>':'';
 const path=paths.find(entry=>entry.lab===id);
 const relatedPath=path?'<section class="study-links"><h2>Traseul de învățare</h2><div class="tags">'+
  learningPathLink(path)+'</div></section>':'';
 return '<article class="lab-card" id="'+labId+'" hidden><div class="lab-header"><h1 tabindex="-1">'+esc(title)+'</h1><span data-progress></span></div><p>'+esc(goal)+'</p>'+labGuide(id)+(id==='pregatire'?benchConnectionGuide():'')+
  theory+'<ol>'+stepList+'</ol>'+relatedSimulations+'<p class="lab-report"><strong>Ce notezi</strong> '+esc(report)+'</p>'+labNotebook(id,saved)+labTest+nextDesign+relatedPath+'</article>';
}).join('');
for(const [id] of labs)labProgress(id,byId('lab-'+id));
byId('lab-list').addEventListener('input',event=>{
 const card=event.target.closest('.lab-card');
 if(!card)return;
 const id=card.id.slice(4),state=labNotes[id]||{};
 const {index,note,reading}=event.target.dataset;
 if(index!==undefined){
  (state.checks??=[])[Number(index)]=event.target.checked;
 }else if(note){
  state[note]=event.target.value;
 }else if(reading){
  const {readingSlot}=event.target.closest('[data-reading-slot]').dataset;
  const comparison=state.readings??={};
  (comparison[readingSlot]??={})[reading]=event.target.value;
 }else return;
 labNotes[id]=state;
 showProgressStorageNotice('laboratoare',save('laboratoare',labNotes),event.target.closest('label'));
 if(index!==undefined)labProgress(id,card);
});
byId('lab-list').addEventListener('click',event=>{
 const button=event.target.closest('[data-lab-export]');
 if(!button)return;
 const id=button.closest('.lab-card').id.slice(4);
 exportLab(labs.find(lab=>lab[0]===id),labNotes[id]||{});
});
function drawFlow(items,values=[]){
 return '<div class="diagram" role="group" aria-label="Schemă bloc">'+items.map((label,i)=>'<div>'+esc(label)+
  (values[i]?'<span>'+esc(values[i])+'</span>':'')+'</div>'+(i<items.length-1?'<b aria-hidden="true">→</b>':'')).join('')+'</div>';
}

byId('bio-index-groups').innerHTML=bioIndex.map(([key,title,items])=>
 '<section class="bio-index-group" aria-labelledby="bio-group-'+esc(key)+'">'+
 '<h2 id="bio-group-'+esc(key)+'">'+esc(title)+'</h2><ul role="list">'+
 items.map(([id,label,sequence])=>'<li><a href="#caz-'+esc(id)+'" aria-labelledby="bio-index-label-'+esc(id)+'" aria-describedby="bio-index-chain-'+esc(id)+'">'+
 '<strong id="bio-index-label-'+esc(id)+'">'+esc(label)+'</strong><span class="bio-index-chain" id="bio-index-chain-'+esc(id)+'">'+
 sequence.map((stage,i)=>'<span>'+esc(stage)+'</span>'+(i<sequence.length-1?'<b aria-hidden="true">→</b>':'')).join('')+
 '</span></a></li>').join('')+'</ul></section>').join('');

byId('bio-list').innerHTML=bio.map(item=>{
 const {id,title,blocks,description,steps,expected,limit,checks,chapter,source,nextExperiment,lab}=item;
 const caseId='caz-'+id;
 const stepsHtml=lists(steps.map(([label,text,scenarios])=>'<strong>'+esc(label)+'</strong><p>'+esc(text)+'</p>'+
  (scenarios?'<div class="tags bio-scenarios">'+scenarios.map(scenario=>scenarioLink(scenario,caseId)).join('')+'</div>':'')));
 const readings=expected.map(([label,value])=>'<dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd>').join('');
 const questions=checks.map(key=>quizLink(key,questionTitles.get(key))).join('');
 const nextLink=nextExperiment?'<a class="button plain" href="'+esc(simDestination(nextExperiment.sim,nextExperiment.preset,caseId))+'">'+esc(nextExperiment.label)+'</a>':'';
 const relatedPaths=paths.filter(path=>path.applications?.includes(id));
 return '<article class="bio-card" id="'+caseId+'" hidden><h1 tabindex="-1">'+esc(title)+'</h1>'+drawFlow(blocks)+
   '<p>'+esc(description)+'</p><p class="bio-theory">Capitol asociat · '+chapterLink(chapter)+'</p>'+
   relatedLearningPaths(relatedPaths)+
   '<ol class="bio-steps">'+stepsHtml+'</ol>'+
   '<details class="procedure"><summary>Ce ar trebui să observi</summary><dl>'+readings+'</dl></details>'+
   '<section class="study-links"><h2>Verifică ce ai observat</h2><div class="tags">'+questions+'</div></section>'+
   '<div class="bio-actions">'+nextLink+
   (lab?'<a class="button plain" href="#lab-'+esc(lab)+'">Deschide laboratorul ghidat</a>':'')+'</div>'+
   '<p class="bio-limit"><strong>Limitele modelului</strong> '+esc(limit)+'</p>'+
   (source?'<p class="bio-source">'+external(source[0]+' ↗',source[1])+'</p>':'')+'</article>';
}).join('');

function setupSearch({inputId,filterId,cardsId,countId,groups,items,render,empty,one,many,
 parseQuery=normalize,matches=(item,query)=>normalize(item.search).includes(query),toggle=null,facet=null,resetId=''}){
 const input=byId(inputId),filters=byId(filterId),cards=byId(cardsId);
 const switchControl=toggle?byId(toggle.id):null;
 const select=facet?byId(facet.id):null,reset=resetId?byId(resetId):null;
 for(const [key,label] of facet?.options||[])select.add(new Option(label,key));
 let selected='';
 filters.innerHTML=[['','Toate'],...groups].map(([key,title])=>'<button class="chip" type="button" data-filter="'+esc(key)+'" aria-pressed="'+(key===''?'true':'false')+'">'+esc(title)+'</button>').join('');
 function update(){
  const query=parseQuery(input.value);
  const filtered=items.filter(item=>(selected===''||item.group===selected)&&(!switchControl?.checked||toggle.accepts(item))&&
   (!select?.value||facet.accepts(item,select.value))&&matches(item,query));
  cards.innerHTML=filtered.length?filtered.map(render).join(''):'<p class="search-empty">'+esc(empty)+'</p>';
  byId(countId).textContent=filtered.length+' '+(filtered.length===1?one:many);
  if(reset)reset.hidden=!(selected||input.value||select?.value||switchControl?.checked);
 }
 function changeGroup(button){
  selected=button.dataset.filter;
  for(const chip of filters.children)chip.setAttribute('aria-pressed',String(chip===button));
  update();
 }
 filters.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(button)changeGroup(button);
 });
 input.addEventListener('input',update);
 switchControl?.addEventListener('change',update);
 select?.addEventListener('change',update);
 reset?.addEventListener('click',()=>{
  input.value='';
  if(select)select.value='';
  if(switchControl)switchControl.checked=false;
  changeGroup(filters.firstElementChild);
  input.focus();
 });
 update();
}

const catalogStopWords=new Set(['al','ale','cu','de','din','dupa','in','la','pentru','pe','si','sau','un','unei']);
function catalogWords(value){
 return normalize(value).replace(/(\d)(?=\p{L})/gu,'$1 ').match(/[\p{L}\p{N}]+/gu)||[];
}
function catalogIndexWords(value){
 const spacedCodes=value.replace(/(\p{L})(?=\d)/gu,'$1 ');
 return [...new Set([...catalogWords(value),...catalogWords(spacedCodes)])];
}
const catalogQuery=value=>catalogWords(value).filter(word=>!catalogStopWords.has(word));
const catalogMatches=(item,words)=>words.every(term=>item.searchWords.some(word=>term.length<=3?word===term:word.startsWith(term)));
const labSimulationById=new Map(labs.map(([key,,,,ids])=>{
 const scenarios=labScenarios[key]?.flatMap(step=>step.map(([id])=>id))||[];
 return [key,new Set([...ids,...scenarios])];
}));
const labSimulationIds=new Set([...labSimulationById.values()].flatMap(ids=>[...ids]));
const simulationItems=[...models.values()].map(item=>{
 const {id,title,description,group,blocks,fields}=item;
 const search=[id,title,description,units[group],...blocks,...fields.map(field=>field.label),
  ...Object.values(modelPresets[id]||{}).map(([label])=>label),simulationTerms[id]].join(' ');
 return {...item,searchWords:catalogIndexWords(search),hasLab:labSimulationIds.has(id)};
});
const simulationPreviews={
 'anti-alias':['Semnal analogic','Filtrare și eșantionare','Frecvențe aparente'],
 indirect:['Rezistență necunoscută','Citiri cu voltmetrul și ampermetrul','Rezistență dedusă']
};
function simulationCard({group,title,description,id,blocks}){
 const center=Math.floor((blocks.length-1)/2);
 const flow=simulationPreviews[id]||(blocks.length>2?[blocks[0],blocks[center],blocks.at(-1)]:blocks);
 return '<article class="card sim-index-card"><p class="eyebrow">'+esc(units[group])+'</p><h3>'+esc(title)+'</h3>'+
  drawFlow(flow)+'<p>'+esc(description)+'</p><a href="#sim-'+esc(id)+'" class="button secondary" aria-label="'+
  esc('Deschide '+title)+'">Deschide simularea</a></article>';
}

setupSearch({
 inputId:'sim-search',filterId:'sim-filters',cardsId:'sim-cards',countId:'sim-count',
 groups:Object.entries(units),items:simulationItems,
 parseQuery:catalogQuery,
 matches:catalogMatches,
 toggle:{id:'sim-lab-only',accepts:item=>item.hasLab},
 render:simulationCard,
 empty:'Nu am găsit o simulare. Încearcă alt termen sau schimbă filtrele.',one:'simulare',many:'simulări'
});
function libraryCard({group,title,desc,url,id,preset,sourceLabel,simulationTitle,presetTitle}){
 const offlineLabel=group==='Date biomedicale'?'Simulare offline cu semnal sintetic':preset?'Scenariu offline':'Simulare offline';
 const onlineLink=url?'<div class="library-source"><span>Online</span>'+
  external(sourceLabel+' ↗',url,sourceLabel+' · '+title+' (online, filă nouă)')+'</div>':'';
 return '<article class="card library-card"><p class="eyebrow">'+esc(group)+'</p><h3>'+esc(title)+'</h3><p>'+esc(desc)+'</p>'+
  '<div class="library-actions"><a class="library-simulation" href="'+esc(simDestination(id,preset,'biblioteca'))+'">'+
  '<small>'+offlineLabel+'</small><span><strong>'+esc(presetTitle||simulationTitle)+'</strong><span aria-hidden="true">→</span></span>'+
  (preset?'<small>'+esc(simulationTitle)+'</small>':'')+'</a>'+onlineLink+'</div></article>';
}
const libraryItems=resources.map(([group,title,desc,url,destination,sourceLabel='Deschide sursa'])=>{
 const [id,preset='']=Array.isArray(destination)?destination:[destination];
 const {title:simulationTitle,group:topic}=models.get(id),presetTitle=preset?modelPresets[id][preset][0]:'';
 const isbn=desc.match(/\bISBN ([\d-]+)/)?.[1]?.replaceAll('-','')||'';
 const searchText=[group,title,desc,id,simulationTitle,presetTitle,units[topic],simulationTerms[id],isbn].join(' ');
 return {group,title,desc,url,id,preset,sourceLabel,simulationTitle,presetTitle,topic,searchWords:catalogIndexWords(searchText)};
});
setupSearch({
 inputId:'library-search',filterId:'library-filters',cardsId:'resources',countId:'library-count',
 groups:[...new Set(resources.map(([category])=>category))].map(category=>[category,category]),
 items:libraryItems,
 facet:{id:'library-topic',options:Object.entries(units).filter(([key])=>libraryItems.some(item=>item.topic===key)),
  accepts:(item,topic)=>item.topic===topic},
 resetId:'library-reset',
 parseQuery:catalogQuery,
 matches:catalogMatches,
 render:libraryCard,
 empty:'Nu am găsit o resursă. Încearcă alt termen sau șterge filtrele.',one:'resursă',many:'resurse'
});

let answers=getSaved('autoevaluare')||{};
const quizList=byId('quiz-list'),quizTopic=byId('quiz-topic'),quizState=byId('quiz-state');
const quizThemes=quiz.map(entry=>models.get(entry[4]).group);
const quizGroups=Object.entries(units).filter(([group])=>quizThemes.includes(group));
const quizReview=byId('quiz-review'),quizReset=byId('quiz-reset'),quizThemeProgress=byId('quiz-theme-progress');
for(const [group,label] of quizGroups)quizTopic.add(new Option(label,group));
function quizFeedback(i){
 const answer=answers[i],correct=quiz[i][2],box=byId('qfeedback-'+i),form=box.closest('form');
 const selected=form.querySelector('input:checked');
 const pending=selected&&answer!==undefined&&Number(selected.value)!==answer;
 const status=quizStatus(i);
 const result=answer!==undefined&&!pending;
 for(const option of form.querySelectorAll('.quiz-choice')){
  const index=Number(option.querySelector('input').value);
  const state=result?(index===correct?'correct':index===answer?'retry':''):'';
  option.dataset.result=state;
  const mark=option.querySelector('.quiz-choice-mark');
  mark.textContent=state==='correct'?'Răspuns corect':state==='retry'?'Răspunsul tău':'';
  mark.hidden=!state;
 }
 box.className='quiz-message';
 form.querySelector('.quiz-sim-hint').hidden=answer===undefined;
 if(pending){box.textContent='Verifică opțiunea selectată pentru a actualiza rezultatul.';return;}
 if(answer===undefined){box.textContent='';return;}
 box.classList.add(status);
 box.textContent=(status==='correct'?'Corect. ':'De reluat. ')+quiz[i][3];
}
function quizStatus(i){
 if(answers[i]===undefined)return 'unanswered';
 return answers[i]===quiz[i][2]?'correct':'retry';
}
const quizCounts=()=>({correct:0,retry:0,unanswered:0});
function quizProgressText({correct,retry,unanswered}){
 return correct+(correct===1?' corectă':' corecte')+' · '+retry+' de reluat · '+unanswered+(unanswered===1?' neverificată':' neverificate');
}
function quizScore(){
 const progress=quizCounts();
 const byTheme=new Map(quizGroups.map(([group])=>[group,quizCounts()]));
 quiz.forEach((_,i)=>{
  const status=quizStatus(i);
  progress[status]++;
  byTheme.get(quizThemes[i])[status]++;
 });
 const {correct,retry}=progress;
 byId('quiz-bar-correct').style.width=(100*correct/quiz.length)+'%';
 byId('quiz-bar-retry').style.width=(100*retry/quiz.length)+'%';
 byId('quiz-count').textContent=quizProgressText(progress);
 quizReview.hidden=!retry;
 quizReset.disabled=correct+retry===0;
 quizThemeProgress.innerHTML=quizGroups.map(([group,label])=>{
  const counts=byTheme.get(group),total=counts.correct+counts.retry+counts.unanswered;
  return '<li><button type="button" class="quiz-theme-button" data-topic="'+esc(group)+'">'+esc(label)+'</button>'+
   '<div class="quiz-bar" aria-hidden="true"><span style="width:'+(100*counts.correct/total)+'%"></span>'+
   '<span style="width:'+(100*counts.retry/total)+'%"></span></div><p>'+quizProgressText(counts)+'</p></li>';
 }).join('');
}
quizList.innerHTML=quiz.map((entry,i)=>{
 const [question,choices,,,id,key,[preset,hint]]=entry;
 const questionId=quizAnchor(entry,i);
 const path=key&&paths.find(item=>item.check===key);
 const experiment='<div class="quiz-experiment"><a href="'+esc(simDestination(id,preset,questionId))+'">'+
  'Verifică în simulare · '+esc(modelPresets[id][preset][0])+'</a>'+
  '<p class="quiz-sim-hint" hidden>'+esc(hint)+'</p>'+
  (path?'<p class="quiz-path">'+learningPathLink(path,'Revino la traseu · '+path.title)+'</p>':'')+'</div>';
 const options=choices.map((choice,j)=>'<label class="quiz-choice"><input required name="answer" type="radio" value="'+j+'"'+
  (answers[i]===j?' checked':'')+'><span>'+esc(choice)+'</span><span class="quiz-choice-mark" hidden></span></label>').join('');
 return '<form class="chapter quiz" id="'+questionId+'" data-index="'+i+'"><p class="quiz-theme">'+esc(units[quizThemes[i]])+
  '</p><fieldset><legend tabindex="-1">'+esc(question)+'</legend>'+options+'</fieldset><button type="submit" class="button secondary">'+
  'Verifică răspunsul</button><p class="quiz-message" id="qfeedback-'+i+'" aria-live="polite" aria-atomic="true"></p>'+experiment+'</form>';
}).join('');
const quizForms=[...quizList.children];
let quizMode=getSaved('autoevaluare-afisare')==='single'?'single':'list',quizCurrent=null;
const quizDisplay=byId('quiz-display'),quizPager=byId('quiz-pager');
const quizPrevious=byId('quiz-previous'),quizNext=byId('quiz-next');
function quizTarget(link,form){
 if(form)link.href='#'+form.id;
 else link.removeAttribute('href');
 link.setAttribute('aria-disabled',String(!form));
}
function showQuizSelection(requested=null){
 const topic=quizTopic.value,state=quizState.value,single=quizMode==='single';
 const selected=quizForms.filter((form,i)=>{
  const status=quizStatus(i);
  return (!topic||quizThemes[i]===topic)&&(state==='all'||state===status||(state==='practice'&&status!=='correct'));
 });
 const current=requested||(single?(quizCurrent||selected[0]):null);
 quizCurrent=current||null;
 const position=selected.indexOf(current);
 const extra=Boolean(current&&position<0);
 const selection=new Set(selected);
 for(const form of quizForms)form.hidden=single?form!==current:!selection.has(form)&&form!==current;
 const total=selected.length;
 byId('quiz-results').textContent=total?(total===1?'O întrebare corespunde selecției.':total+' întrebări corespund selecției.'):'Nicio întrebare nu corespunde selecției.';
 byId('quiz-extra').hidden=!extra;
 quizList.classList.toggle('quiz-single',single);
 quizPager.hidden=!(single&&current);
 if(single&&current){
  const currentIndex=Number(current.dataset.index);
  quizTarget(quizPrevious,selected.findLast(form=>Number(form.dataset.index)<currentIndex));
  quizTarget(quizNext,selected.find(form=>Number(form.dataset.index)>currentIndex));
  byId('quiz-position').textContent=extra?'În afara selecției':'Întrebarea '+(position+1)+' din '+total;
 }
 for(const button of quizDisplay.children)button.setAttribute('aria-pressed',String(button.dataset.quizDisplay===quizMode));
}
function changeQuizFilter(){
 if(location.hash.startsWith('#intrebare-'))history.replaceState(null,'','#verificare');
 quizCurrent=null;
 showQuizSelection();
}
quizDisplay.addEventListener('click',event=>{
 const button=event.target.closest('button[data-quiz-display]');
 if(!button||quizMode===button.dataset.quizDisplay)return;
 quizMode=button.dataset.quizDisplay;
 save('autoevaluare-afisare',quizMode);
 const hash=location.hash.slice(1).split('?',1)[0];
 showQuizSelection(hash.startsWith('intrebare-')?byId(hash):null);
});
quizTopic.addEventListener('change',changeQuizFilter);
quizState.addEventListener('change',changeQuizFilter);
quizReview.addEventListener('click',()=>{
 quizTopic.value='';
 quizState.value='retry';
 changeQuizFilter();
 focusAndScroll(byId('quiz-results'),'center');
});
quizThemeProgress.addEventListener('click',event=>{
 const button=event.target.closest('button[data-topic]');
 if(!button)return;
 quizTopic.value=button.dataset.topic;
 changeQuizFilter();
 focusAndScroll(byId('quiz-results'),'center');
});
quiz.forEach((_,i)=>quizFeedback(i));quizScore();
quizList.addEventListener('change',event=>{
 const form=event.target.closest('.quiz');
 if(form)quizFeedback(Number(form.dataset.index));
});
quizList.addEventListener('submit',event=>{
 event.preventDefault();
 const i=Number(event.target.dataset.index);
 const selected=new FormData(event.target).get('answer');
 if(selected===null)return;
 answers[i]=Number(selected);
 const persisted=save('autoevaluare',answers);
 quizFeedback(i);quizScore();
 showProgressStorageNotice('autoevaluare',persisted,event.target.querySelector('.quiz-message'));
 showQuizSelection(event.target);
});
quizReset.addEventListener('click',()=>{
 if(!window.confirm('Ștergi toate răspunsurile de autoevaluare salvate în acest browser?'))return;
 answers={};save('autoevaluare',answers);
 byId('progres-sesiune-autoevaluare')?.remove();
 for(const input of quizList.querySelectorAll('input'))input.checked=false;
 quiz.forEach((_,i)=>quizFeedback(i));quizScore();
 quizState.value='all';changeQuizFilter();
 focusAndScroll(byId('quiz-results'),'center');
});

let renderedBenchVisit=null,paintBench=()=>{};
const savedParameters={};
const editFormat=new Intl.NumberFormat('ro-RO',{useGrouping:false,maximumFractionDigits:8});

function fieldMarkup(field){
 const label='<label for="control-'+field.key+'">'+esc(field.label)+'</label>';
 if(field.options)return '<div class="control">'+label+'<select id="control-'+field.key+'" name="'+field.key+'">'+field.options.map(option=>'<option>'+esc(option)+'</option>').join('')+'</select></div>';
 if(field.text){
  const {help,rows}=field.text,key=field.key;
  const attrs=' class="measurement-entry" id="control-'+key+'" autocomplete="off" spellcheck="false" aria-describedby="hint-'+key+' eroare-'+key+'"';
  return '<div class="control">'+label+
   (rows>1?'<textarea rows="'+rows+'" wrap="off"'+attrs+'></textarea>':'<input type="text" inputmode="decimal"'+attrs+'>')+
   '<p class="measurement-hint" id="hint-'+key+'">'+esc(help)+'</p><p id="eroare-'+key+'" class="exact-error" aria-live="polite"></p></div>';
 }
 const editLabel=field.label+' · valoare numerică'+(field.unit?' ('+field.unit+')':'');
 return '<div class="control">'+label+'<input id="control-'+field.key+'" type="range" min="'+field.min+'" max="'+field.max+'" step="'+field.step+'" name="'+field.key+'">'+
  '<div class="control-readout"><input id="valoare-'+field.key+'" data-exact="'+field.key+'" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="'+
  esc(editLabel)+'" aria-describedby="exact-help eroare-'+field.key+'">'+(field.unit?'<span aria-hidden="true">'+esc(field.unit)+'</span>':'')+'</div>'+
  '<p id="eroare-'+field.key+'" class="exact-error" aria-live="polite"></p></div>';
}
function exportCsv(model,result){
 const quote=value=>'"'+String(value).replace(/"/g,'""')+'"';
 const measurementCsv=(suffix,rows)=>{
  const width=rows[0].length;
  const csv=rows.map(row=>Array.from({length:width},(_,i)=>{
   const value=row[i];
   return typeof value==='number'?String(value).replace('.',','):quote(value??'');
  }).join(';'));
  downloadFile('mi-'+model.id+'-'+suffix+'.csv',['\ufeff',csv.join('\r\n')],'text/csv;charset=utf-8');
 };
 if(result.adcSettling){
  const {slots,step,cycle}=result.adcSettling;
  measurementCsv('capturi',[
   ['Slot','Început (µs)','Captură (µs)','Sfârșit (µs)','Țintă (V)','Inițială (V)','Capturată (V)','Eroare RC (V)',
    'Cod','Cod ideal','Eroare de cuantizare (V)','Abatere totală (V)','Citire transmisă','Pas ADC (V)','Durata unui tur (µs)'],
   ...slots.map(s=>[s.id,s.start,s.capture,s.end,s.target,s.initial,s.voltage,s.error,s.code,s.idealCode,s.quantization,s.total,
    s.kept?'Da':'Nu',step,cycle])
  ]);
  return;
 }
 if(result.lowResistance){
  const {captures,indications,includedLead}=result.lowResistance;
  measurementCsv('citiri',[
   ['Etapă','Detaliu','Timp (s)','Curent (mA)','Cădere ohmică (µV)','Termoelectrică (µV)','Tensiune citită (µV)','Rezistență (mΩ)'],
   ...captures.map(({time,current,resistive,thermal,voltage},i)=>['Captură',lowResistanceCaptureLabels[i],time,current,resistive,thermal,voltage,'']),
   ['Montaj','Rezistența firelor inclusă în căderea citită','','','','','',includedLead],
   ...lowResistanceMethods.map((label,i)=>['Estimare',label,'','','','','',indications[i]])
  ]);
  return;
 }
 if(result.conformity){
  const {reading,standard,factor,tolerance,measurement,guard,expanded,margin,verdicts}=result.conformity;
  const intervalRows=(label,limits)=>limits?
   [[label,limits[0],limits[1],'','V','']]:[[label,'','','','V','Interval vid']];
  measurementCsv('decizie',[
   ['Element','Limita inferioară','Limita superioară','Valoare','Unitate','Rezultat'],
   ['Valoarea măsurată','','',reading,'V',''],
   ['Incertitudinea standard combinată','','',standard,'mV',''],
   ['Factor de acoperire k','','',factor,'',''],
   ['Incertitudine extinsă U','','',expanded,'V',''],
   ['Marja minimă a intervalului față de toleranță','','',margin,'V',''],
   ...intervalRows('Toleranță',tolerance),
   ...intervalRows('Intervalul rezultatului',measurement),
   ...intervalRows('Acceptare cu bandă de gardă',guard),
   ...conformityRules.map((label,i)=>[label,'','','','',conformityVerdictLabels[verdicts[i]]])
  ]);
  return;
 }
 if(result.ntcCalibration){
  const {anchors,used,selected,current,status,coefficients,checkPoints,curve}=result.ntcCalibration;
  const readingRows=(label,reading)=>reading.estimated.map((value,i)=>[
   label,ntcCalMethods[i],i===selected?'Metoda aleasă':'',reading.temperature,reading.code,reading.resistance,
   reading.inputResistance,value,value-reading.temperature
  ]);
  measurementCsv('date',[
   ['Tip','Metodă','Rol','Referință (°C)','Cod ADC','R ideală (Ω)','R folosită (Ω)','Indicație (°C)','Abatere (°C)','A (K⁻¹)','B (K⁻¹)','C (K⁻¹)'],
   ...coefficients.map(({a,b,c},i)=>['Coeficienți',ntcCalMethods[i],i===selected?'Metoda aleasă':'','','','','','','',a,b,c]),
   ...anchors.map((r,i)=>['Punct de calibrare',ntcCalMethods[selected],used.includes(i)?'Folosit':'Disponibil',r.temperature,r.code,r.resistance,r.inputResistance]),
   ...readingRows(status,current),
   ...checkPoints.flatMap(r=>readingRows('Verificare separată',r)),
   ...curve.flatMap(r=>readingRows('Curbă',r))
  ]);
  return;
 }
 if(result.ppgTia){
  const {red,ir,offset}=result.ppgTia;
  const capture=(p,phase,label,index)=>[index+1,label,phase==='on'?'Aprins':'Stins',
   p[phase].time*1000,p[phase].current,offset,p[phase].net,p[phase].requested,p[phase].tia,
   p[phase].tiaClipped?'Da':'Nu',p[phase].adcClipped?'Da':'Nu',p[phase].code,p[phase].mid,
   phase==='on'?p.recovered:'',phase==='on'?p.expected:''
  ];
  measurementCsv('capturi',[
   ['Cadru','Canal','LED','Timp (ms)','Curent fotodiodă (µA)','Curent DAC retras (µA)','Curent net (µA)',
    'Ieșire cerută (V)','Ieșire TIA (V)','Limitare TIA','Limitare ADC','Cod ADC','Mijlocul intervalului ADC (V)',
    'Diferență din coduri (µA)','Diferență ideală (µA)'],
   ...red.pairs.flatMap((p,i)=>[
    capture(p,'on',ppgTiaChannels[0],i),capture(p,'off',ppgTiaChannels[0],i),
    capture(ir.pairs[i],'on',ppgTiaChannels[1],i),capture(ir.pairs[i],'off',ppgTiaChannels[1],i)
   ])
  ]);
  return;
 }
 if(result.ppgTiming){
  const {phases,pairs}=result.ppgTiming;
  measurementCsv('cronograma',[
   ['Tip','Fază sau canal','Început (ms)','Sfârșit (ms)','Captură (ms)','Țintă TIA (V)','Captură TIA (V)','Cod ADC',
    'Mijloc interval ADC (V)','Abatere la captură (mV)','Abatere relativă (%)','Curent ideal (µA)','Curent din tensiuni (µA)',
    'Curent din coduri (µA)','Abatere de așezare (µA)','Abatere de cuantizare (µA)'],
   ...phases.map(p=>['Captură',p.label,p.start,p.end,p.start+p.delay,p.target,p.captured,p.code,p.mid,
    1000*(p.captured-p.target),100*p.residual]),
   ...pairs.map(p=>['Diferență',p.label,'','','','','','','','','',p.current,p.analog,p.fromCodes,p.settlingError,p.quantizationError])
  ]);
  return;
 }
 if(result.thermocouple){
  const r=result.thermocouple;
  measurementCsv('conversie',[
   ['Etapă','Mărime','Valoare','Unitate'],
   ['Referință','Temperatură joncțiune',r.junction,'°C'],
   ['Referință','Temperatură reală borne',r.terminal,'°C'],
   ['Referință','E joncțiune față de 0 °C',r.junctionEmf,'mV'],
   ['Referință','E borne față de 0 °C',r.terminalEmf,'mV'],
   ['Semnal','Tensiune diferențială',r.measured,'mV'],
   ['ADC','Tensiune la intrare',r.voltage,'V'],
   ['ADC','Cod',r.code,''],
   ['ADC','Stare',r.clipped?'Limitat':'În domeniu',''],
   ['Calcul','Tensiune reconstruită la borne',r.reconstructed,'mV'],
   ['Calcul','Corecție adăugată',r.correction,'mV'],
   ['Calcul','E estimată față de 0 °C',r.corrected,'mV'],
   ['Rezultat','Temperatură indicată',r.indication,'°C'],
   ['Rezultat','Abatere din compensare',r.compensationError,'°C'],
   ['Rezultat','Abatere din cuantizare',r.quantizationError,'°C']
  ]);
  return;
 }
 if(result.staticLoop){
  const {branches,domain,samples,current,requested,span,slope,maxGap,maxResidual}=result.staticLoop;
  const sampleRow=(type,index,{x,up,down,gap,mean,line,residual})=>[
   type,'Deplasare',index,x,'mm',up.voltage,down.voltage,up.measured?'Măsurată':'Interpolată',
   down.measured?'Măsurată':'Interpolată',gap,mean,line,residual
  ];
  const rows=[
   ['Tip','Element','Indice','Valoare','Unitate','U la creștere (V)','U la scădere (V)','Sursă creștere','Sursă scădere',
    'Diferență (V)','Curba medie (V)','Dreapta prin capete (V)','Abaterea curbei medii (V)'],
   ...branches[0].map(([x,y],i)=>['Citire la creștere','Deplasare',i+1,x,'mm',y,'','Măsurată']),
   ...branches[1].map(([x,y],i)=>['Citire la scădere','Deplasare',i+1,x,'mm','',y,'','Măsurată']),
   ...samples.map((sample,i)=>sampleRow('Domeniu comun',i+1,sample))
  ];
  if(domain)rows.push(['Domeniu','Deplasare minimă','',domain[0],'mm'],['Domeniu','Deplasare maximă','',domain[1],'mm'],
   ['Rezultat','Histerezis maxim','',Math.abs(maxGap.gap),'V'],
   ['Rezultat','Locul histerezisului maxim','',maxGap.x,'mm'],
   ['Rezultat','Abatere maximă a curbei medii','',Math.abs(maxResidual.residual),'V'],
   ['Rezultat','Locul abaterii maxime a curbei medii','',maxResidual.x,'mm'],
   ['Rezultat','Sensibilitate între capete','',slope,'V/mm'],
   ['Rezultat','Variația curbei medii între capete','',span,'V'],
   ['Rezultat','Histerezis raportat la variația între capete','',span>0?100*Math.abs(maxGap.gap)/span:null,'%']);
  else rows.push(['Domeniu','Stare','','Domeniu comun de lățime zero','']);
  if(requested!==null)rows.push(['Intrare','Deplasare cerută pentru inspecție','',requested,'mm']);
  if(current)rows.push(sampleRow('Citire la cursor','',current));
  measurementCsv('masurari',rows);
  return;
 }
 if(result.measuredBode){
  const {rows:data,kind,phaseMode,pass,passDb,target,cutoff,equivalentTau,crossings,status,referenceTau,referenceCutoff}=result.measuredBode;
  const rawUnit=phaseMode===measuredPhaseModes[1]?'ms':'°';
  const rows=[
   ['Tip','Element','Indice','Valoare','Unitate','Amplitudine intrare (V)','Amplitudine ieșire (V)',
    'Câștig (V/V)','Câștig (dB)','Coloana 4 ('+rawUnit+')','Fază normalizată (°)'],
   ...data.map(({f,input,output,gain,db,phaseInput,phase},i)=>['Citire','Frecvență',i+1,f,'Hz',input,output,gain,db,phaseInput,phase]),
   ['Intrare','Tip de filtru','',kind,''],
   ['Intrare','Câștig de bandă','',pass,'V/V'],
   ['Calcul','Câștig de bandă','',passDb,'dB'],
   ['Calcul','Prag de tăiere','',target,'dB'],
   ['Rezultat','Frecvență de tăiere estimată','',cutoff,'Hz'],
   ['Rezultat','τ echivalent pentru ordinul I','',equivalentTau,'s'],
   ['Rezultat','Starea estimării','',status,'']
  ];
  crossings.forEach(({start,end,bracket,direction},i)=>{
   rows.push(['Prag','Începutul contactului',i+1,start,'Hz'],['Prag','Sfârșitul contactului',i+1,end,'Hz'],
    ['Prag','Marginea inferioară a segmentului',i+1,bracket[0],'Hz'],['Prag','Marginea superioară a segmentului',i+1,bracket[1],'Hz'],
    ['Prag','Sensul contactului',i+1,direction<0?'Descrescător':direction>0?'Crescător':'Fără trecere','']);
  });
  if(referenceTau!==null)rows.push(['Referință','Constanta τ','',referenceTau,'s'],['Referință','Frecvență de tăiere','',referenceCutoff,'Hz']);
  measurementCsv('masurari',rows);
  return;
 }
 if(result.stepIdentification){
  const {points,post,origin,start,finish,threshold,logarithm,methods,selected}=result.stepIdentification;
  const postByTime=new Map(post.map(row=>[row.time,row.fraction]));
  const logByTime=new Map(logarithm.used.map(row=>[row.time,row.z]));
  const [direct,log]=methods;
  const predicted=(time,tau)=>tau===null?null:stepVoltage(time,origin,start,finish,tau);
  const rows=[
   ['Tip','Element','Indice','Valoare','Unitate','Tensiune măsurată (V)','Fracția q','z folosit la regresie',
    'Model prin prag (V)','Reziduu prag (V)','Model prin regresie (V)','Reziduu regresie (V)'],
   ...points.map(([time,voltage],i)=>{
    const a=predicted(time,direct.tau),b=predicted(time,log.tau);
    return ['Citire','Timp',i+1,time,'s',voltage,postByTime.get(time),logByTime.get(time),
     a,a===null?null:voltage-a,b,b===null?null:voltage-b];
   }),
   ['Intrare','Momentul treptei','',origin,'s'],
   ['Intrare','Nivel inițial','',start,'V'],
   ['Intrare','Nivel final','',finish,'V'],
   ['Calcul','Nivelul pragului de 63,2%','',start+(finish-start)*stepFraction,'V'],
   ['Calcul','Momentul interpolat al pragului','',threshold.time,'s'],
   ['Calcul','Puncte folosite la regresie','',logarithm.used.length,''],
   ['Rezultat','Metoda urmărită','',methods[selected].name,'']
  ];
  methods.forEach(({name,tau,rms,issue})=>{
   rows.push(['Rezultat',name+' · constanta τ','',tau,'s'],['Rezultat',name+' · RMS după treaptă','',rms,'V']);
   if(issue)rows.push(['Rezultat',name+' · stare','',issue,'']);
  });
  measurementCsv('masurari',rows);
  return;
 }
 if(result.pressureCalibration){
  const {points,fits,selected,domain,voltageDomain,voltage,estimate,reference,error,reason,prediction}=result.pressureCalibration;
  const [regression,endpoints]=fits,fit=fits[selected];
  const rows=[
   ['Tip','Element','Indice','Valoare','Unitate','Tensiune măsurată (V)','Reziduu regresie (V)','Reziduu dreaptă prin capete (V)'],
   ...points.map(([x,y],i)=>['Calibrare','Presiune de referință',i+1,x,'kPa',y,regression.residuals[i],endpoints.residuals[i]]),
   ...fits.flatMap(({name,slope,offset,rms,maxResidual})=>[
    ['Model',name+' · offset b','',offset,'V'],
    ['Model',name+' · sensibilitate S','',slope,'V/kPa'],
    ['Model',name+' · RMS reziduuri','',rms,'V'],
    ['Model',name+' · reziduu maxim în modul','',maxResidual,'V']
   ]),
   ['Conversie','Metodă selectată','',fit.name,''],
   ['Conversie','Presiune minimă de calibrare','',domain[0],'kPa'],
   ['Conversie','Presiune maximă de calibrare','',domain[1],'kPa'],
   ['Conversie','Tensiune minimă pe dreapta selectată','',voltageDomain[0],'V'],
   ['Conversie','Tensiune maximă pe dreapta selectată','',voltageDomain[1],'V'],
   ['Verificare','Tensiune de verificare','',voltage,'V'],
   ['Verificare','Presiune estimată','',estimate,'kPa']
  ];
  if(reference!==null)rows.push(['Verificare','Presiune aplicată','',reference,'kPa'],['Verificare','Abatere față de verificare','',error,'kPa']);
  if(reason)rows.push(['Verificare','Stare','',reason,'']);
  if(prediction?.issue)rows.push(['Inversie','Starea intervalului','',prediction.issue,'']);
  else if(prediction){
   const {count,df,residualSd,critical,intervals,clipped,fitSd,repeatSd}=prediction;
   rows.push(['Inversie','Nivel nominal','',95,'%'],['Inversie','Citiri la verificare','',count,''],
    ['Inversie','Grade de libertate','',df,''],['Inversie','Cuantila Student t','',critical,''],
    ['Inversie','Abatere standard reziduală','',residualSd,'V'],
    ['Inversie','Contribuția dreptei la presiunea estimată','',fitSd,'V'],
    ['Inversie','Contribuția mediei de verificare','',repeatSd,'V'],
    ['Inversie','Starea intervalului','',clipped?'Atinge limita domeniului măsurat':
     intervals.length?'În interiorul domeniului măsurat':'Fără intersecție în domeniu','']);
   intervals.forEach(([a,b],i)=>rows.push(['Inversie','Limită inferioară',i+1,a,'kPa'],['Inversie','Limită superioară',i+1,b,'kPa']));
  }
  measurementCsv('masurari',rows);
  return;
 }
 const budget=result.uncertainty;
 if(budget?.entered){
  const {data,calibration,limit,stepMv,k,rawMean,mean,sd,a,b,resolution,combined,expanded}=budget;
  const rows=[
   ['Tip','Element','Indice','Valoare','Unitate'],
   ...data.map(([i,value])=>['Citire','Serie de măsurare',i,value,'V']),
   ['Intrare','Semilățimea limitei de instrument','',limit,'V'],
   ['Intrare','Pas de afișare','',stepMv,'mV'],
   ['Intrare','Factor de acoperire k','',k,''],
   ['Indicator','Media citirilor','',rawMean,'V'],
   ['Indicator','Abatere standard experimentală','',sd,'V'],
   ['Contribuție','Tip A · repetabilitatea mediei','',a,'V'],
   ['Contribuție','Tip B · limită','',b,'V'],
   ['Contribuție','Tip B · rezoluție','',resolution,'V']
  ];
  if(calibration){
   rows.push(...calibration.data.map(([i,value])=>['Citire','Serie la etalon',i,value,'V']),
    ['Intrare','Valoare de referință','',calibration.referenceValue,'V'],
    ['Contribuție','Tip B · certificat etalon','',calibration.reference,'V'],
    ['Contribuție','Tip A · repetabilitate la etalon','',calibration.repeat,'V'],
    ['Indicator','Media la etalon','',calibration.mean,'V'],
    ['Indicator','Corecție c','',calibration.correction,'V'],
    ['Indicator','Incertitudine standard a corecției','',calibration.combined,'V'],
    ['Indicator','Media corectată','',mean,'V'],
    ...data.map(([i,value])=>['Citire corectată','Serie de măsurare',i,value+calibration.correction,'V']));
  }
  rows.push(['Rezultat','Incertitudine standard combinată','',combined,'V'],
   ['Rezultat','Incertitudine extinsă','',expanded,'V'],
   ['Rezultat','Raportare','',reportedMeasurement(mean,expanded),'']);
  measurementCsv('citiri',rows);
  return;
 }
 const numeric=value=>Number(value.toPrecision(10)).toString().replace('.',',');
 const labels=result.plot.pointLabels;
 const header=['Serie',result.plot.x,result.plot.y,...(labels?['Perechi de electrozi']:[])];
 const rows=[header.map(quote).join(';')];
 for(const trace of result.plot.data){
  for(const [x,y] of trace.points)if(Number.isFinite(x)){
   rows.push([quote(trace.label),numeric(x),Number.isFinite(y)?numeric(y):'',...(labels?[quote(labels[x-1]||'')]:[])].join(';'));
  }
 }
 downloadFile('mi-'+model.id+'.csv',['\ufeff',rows.join('\r\n')],'text/csv;charset=utf-8');
}
function downloadFile(filename,parts,type){
 const url=URL.createObjectURL(new Blob(parts,{type})),link=document.createElement('a');
 link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function samePlotAxes(a,b){
 return a.x===b.x&&a.y===b.y&&Boolean(a.square)===Boolean(b.square)&&Boolean(a.logAxes)===Boolean(b.logAxes)&&Boolean(a.logX)===Boolean(b.logX);
}
function nearestPlotPoint(canvas,event,plot,range){
 const {clientWidth:width,clientHeight:height}=canvas;
 const bounds=canvas.getBoundingClientRect();
 const {left,right,top,bottom,px,py}=plotLayout(width,height,plot,range);
 const x=(event.clientX-bounds.left)*width/bounds.width,y=(event.clientY-bounds.top)*height/bounds.height;
 if(x<left||x>right||y<top||y>bottom)return null;
 let nearest=null,distance=Infinity,nearestMarked=false;
 plot.data.forEach(({points,mode},series)=>points.forEach((point,index)=>{
  if(!hasPlotPoint(point)||outsidePlot(point,range))return;
  const squared=(px(point[0])-x)**2+(py(point[1])-y)**2;
  if(!Number.isFinite(squared))return;
  const marked=mode==='point'||mode==='stem';
  if(squared<distance||(squared===distance&&marked&&!nearestMarked)){
   nearest={series,index};
   distance=squared;
   nearestMarked=marked;
  }
 }));
 return nearest;
}
function samePlotCoordinate(a,b){
 return Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=8*Number.EPSILON*Math.max(Math.abs(a),Math.abs(b));
}
function ordinateAt(trace,x){
 if(!trace)return 'Seria lipsește';
 let ordinate=null,found=false;
 for(const [sampleX,y] of trace.points){
  if(!samePlotCoordinate(sampleX,x))continue;
  found=true;
  if(!Number.isFinite(y))continue;
  if(ordinate!==null&&!samePlotCoordinate(ordinate,y))return 'Mai multe valori la această abscisă';
  ordinate=y;
 }
 return ordinate??(found?'Valoare indisponibilă':'Fără punct la această abscisă');
}
function makePlotReader(){
 const inspector=byId('plot-reader'),traceSelect=byId('plot-series'),index=byId('plot-index');
 const result=byId('plot-coordinates'),canvas=byId('bench-chart');
 const scale=byId('plot-scale'),rangeText=byId('plot-scale-range'),warning=byId('plot-scale-warning');
 const pair=byId('plot-pair'),referencePane=byId('plot-reference'),currentLabel=byId('plot-current-label');
 const referenceCanvas=byId('reference-chart'),axesMessage=byId('plot-reference-axes');
 const configuration=byId('plot-configuration'),configurationField=byId('plot-configuration-field');
 const aligned=byId('plot-aligned'),alignedAxis=byId('plot-aligned-axis'),alignedOrdinate=byId('plot-aligned-ordinate');
 const alignedA=byId('plot-aligned-a'),alignedB=byId('plot-aligned-b'),alignedDelta=byId('plot-aligned-delta');
 const pin=byId('plot-pin'),clearPin=byId('plot-clear-pin'),pinStatus=byId('plot-pin-status');
 const interval=byId('plot-interval-readings'),deltaX=byId('plot-interval-x'),deltaY=byId('plot-interval-y');
 const saveInterval=byId('plot-save-interval'),intervalActions=byId('plot-interval-actions'),openIntervalNotebook=byId('plot-interval-notebook');
 const selections={a:{name:'',index:0},b:{name:'',index:0}};
 let plot=null,point=null,range=null,referencePlot=null,compareCurves=false,paired=null;
 let anchor=null,pinNotice='';
 const activePlot=()=>configuration.value==='a'?referencePlot:plot;
 const activeTrace=()=>activePlot().data[Number(traceSelect.value)||0];
 const sameCurve=()=>anchor?.side===configuration.value&&anchor.name===activeTrace().label;
 const canSaveInterval=()=>sameCurve()&&hasPlotPoint(point)&&anchor.index!==selections[anchor.side].index;
 function checkAnchor(side,previous,next){
  if(anchor?.side!==side)return;
  const nextPoint=next?.data.find(trace=>trace.label===anchor.name)?.points[anchor.index];
  if(nextPoint&&samePlotAxes(previous,next)&&nextPoint.every((value,i)=>value===anchor.point[i])&&
     next.pointLabels?.[nextPoint[0]-1]===anchor.pointLabel)return;
  anchor=null;
  pinNotice='P1 a fost șters la actualizarea graficului. Alege un punct pentru o nouă măsurare.';
 }
 function updateRange(){
  compareCurves=Boolean(referencePlot&&samePlotAxes(plot,referencePlot));
  pair.classList.toggle('has-reference',compareCurves);
  referencePane.hidden=!compareCurves;
  currentLabel.hidden=!compareCurves;
  configurationField.hidden=!compareCurves;
  aligned.hidden=!compareCurves;
  if(!compareCurves)configuration.value='b';
  const needsMatchingView=referencePlot&&!compareCurves;
  const axesNote=needsMatchingView?'Pentru a compara curbele, selectează din nou graficul A · '+referencePlot.y+' în funcție de '+referencePlot.x+'.':'';
  if(axesMessage.textContent!==axesNote)axesMessage.textContent=axesNote;
  if(scale.value!=='locked'){
   const fit=scale.value==='fit';
   range=plotRange(plot,fit);
   if(compareCurves){
    const a=plotRange(referencePlot,fit);
    range=[Math.min(range[0],a[0]),Math.max(range[1],a[1]),Math.min(range[2],a[2]),Math.max(range[3],a[3])];
   }
  }
  const [xmin,xmax,ymin,ymax]=range.map((value,i)=>format(value,(i<2?plot.xPrecision:plot.precision)??6));
  rangeText.textContent='Orizontală '+xmin+' … '+xmax+' · Verticală '+ymin+' … '+ymax;
  const outside=(view,prefix='')=>view.data.filter(trace=>trace.points.some(point=>outsidePlot(point,range))).map(trace=>prefix+trace.label);
  const clipped=compareCurves?[...outside(referencePlot,'A · '),...outside(plot,'B · ')]:outside(plot);
  const message=clipped.length?'În afara scării afișate · '+clipped.join(', '):'';
  if(warning.textContent!==message)warning.textContent=message;
 }
 function paint(){
  if(!plot)return;
  const marker=inspector.open?point:null,readingReference=configuration.value==='a';
  const abscissa=compareCurves?marker?.[0]:undefined;
  const companion=marker&&paired?(readingReference?paired.b:paired.a):null;
  const fixed=marker&&sameCurve()?anchor.point:null;
  if(compareCurves)draw(referenceCanvas,referencePlot,{range,abscissa,marker:readingReference?marker:companion,anchor:readingReference?fixed:null});
  draw(canvas,plot,{range,abscissa,marker:readingReference?companion:marker,anchor:readingReference?null:fixed});
 }
 function updateInterval(view){
  const valid=hasPlotPoint(point),measuring=sameCurve();
  const canRead=measuring&&valid;
  pin.disabled=!valid;
  clearPin.hidden=!anchor;
  pin.textContent=anchor?'Mută P1 aici':'Fixează P1 aici';
  interval.hidden=!canRead;
  if(saveInterval){
   saveInterval.hidden=!canSaveInterval();
   intervalActions.hidden=saveInterval.hidden&&openIntervalNotebook.hidden;
  }
  let message=pinNotice||'Fixează P1, apoi alege P2 pe aceeași serie.';
  if(anchor&&!measuring){
   message=anchor.side==='a'&&!compareCurves?'P1 este în referința A. Revino la o vizualizare cu aceleași axe.':
    'P1 este pe seria '+anchor.name+(compareCurves?' din graficul '+anchor.side.toUpperCase():'')+'. Alege din nou acea serie pentru a citi intervalul.';
  }
  if(measuring){
   const [x,y]=anchor.point;
   message='P1 · '+view.x+' = '+format(x,view.xPrecision??8)+' · '+view.y+' = '+format(y,view.precision??8);
   if(anchor.pointLabel)message+=' · '+anchor.pointLabel;
   if(outsidePlot(anchor.point,range))message+=' · P1 în afara scării afișate.';
   if(!valid)message+=' · P2 indisponibil la punctul selectat.';
   if(canRead){
    message+=' · Diferențe P2 − P1';
    byId('plot-interval-x-axis').textContent='Δx · '+view.x;
    byId('plot-interval-y-axis').textContent='Δy · '+view.y;
    deltaX.textContent=signed(point[0]-x,view.xPrecision??8);
    deltaY.textContent=signed(point[1]-y,view.precision??8);
   }
  }
  if(pinStatus.textContent!==message)pinStatus.textContent=message;
 }
 function compareAt(trace,x){
  paired=null;
  if(!compareCurves)return;
  const onReference=configuration.value==='a';
  const view=activePlot(),other=onReference?plot:referencePlot;
  const otherTrace=other.data.find(item=>item.label===trace.label);
  const own=hasPlotPoint(point)?ordinateAt(trace,x):'Valoare indisponibilă';
  const sameLabel=view.pointLabels?.[x-1]===other.pointLabels?.[x-1];
  const counterpart=sameLabel?ordinateAt(otherTrace,x):'Altă pereche la acest indice';
  const a=onReference?own:counterpart,b=onReference?counterpart:own;
  const numeric=Number.isFinite(a)&&Number.isFinite(b);
  if(numeric)paired={a:[x,a],b:[x,b]};
  alignedAxis.textContent=trace.label+' · '+view.x+' = '+format(x,view.xPrecision??8)+
   (view.pointLabels?.[x-1]?' · '+view.pointLabels[x-1]:'');
  alignedA.textContent=Number.isFinite(a)?format(a,referencePlot.precision??8):a;
  alignedB.textContent=Number.isFinite(b)?format(b,plot.precision??8):b;
  alignedDelta.textContent=numeric?signed(b-a,Math.max(referencePlot.precision??8,plot.precision??8)):'—';
  alignedOrdinate.textContent=view.y;
 }
 function read(requestedIndex=Number(index.value)-1){
  const view=activePlot(),trace=activeTrace();
  const count=trace.points.length;
  const i=clamp(requestedIndex||0,0,count-1);
  index.max=String(count);index.value=String(i+1);index.disabled=count===1;
  selections[configuration.value]={name:trace.label,index:i};
  point=trace.points[i];
  const [x,y]=point;
  index.setAttribute('aria-valuetext',(i+1)+' din '+count);
  const outside=outsidePlot(point,range);
  const ordinate=hasPlotPoint(point)?format(y,view.precision??8):'indisponibilă la acest punct';
  const configLabel=compareCurves?configuration.selectedOptions[0].textContent+' · ':'';
  result.textContent=configLabel+trace.label+' · '+(i+1)+' din '+count+' · '+view.x+' = '+format(x,view.xPrecision??8)+' · '+view.y+' = '+ordinate+
   (view.pointLabels?.[x-1]?' · '+view.pointLabels[x-1]:'')+
   (outside?' · Punctul este în afara scării afișate.':'');
  compareAt(trace,x);
  updateInterval(view);
  paint();
 }
 function showSelection(picked=null){
  const view=activePlot(),{name,index:pointIndex}=selections[configuration.value];
  const oldNames=[...traceSelect.options].map(option=>option.textContent);
  if(oldNames.length!==view.data.length||view.data.some((trace,i)=>trace.label!==oldNames[i])){
   traceSelect.replaceChildren(...view.data.map((trace,i)=>new Option(trace.label,String(i))));
  }
  const series=picked?.series??view.data.findIndex(trace=>trace.label===name);
  traceSelect.value=String(Math.max(0,series));
  read(picked?.index??(series<0?0:pointIndex));
 }
 function pick(canvas,side,event){
  const view=side==='a'?referencePlot:plot;
  if(!view||side==='a'&&!compareCurves)return;
  const nearest=nearestPlotPoint(canvas,event,view,range);
  if(!nearest)return;
  configuration.value=side;
  inspector.open=true;
  showSelection(nearest);
 }
 scale.addEventListener('change',()=>{updateRange();read();});
 configuration.addEventListener('change',()=>showSelection());
 traceSelect.addEventListener('change',()=>read(0));
 index.addEventListener('input',()=>read());
 pin.addEventListener('click',()=>{
  if(!hasPlotPoint(point))return;
  const side=configuration.value;
  anchor={side,name:activeTrace().label,index:selections[side].index,point,pointLabel:activePlot().pointLabels?.[point[0]-1]};
  pinNotice='';
  read();
 });
 clearPin.addEventListener('click',()=>{
  anchor=null;pinNotice='';
  read();
  (pin.disabled?traceSelect:pin).focus({preventScroll:true});
 });
 canvas.addEventListener('click',event=>pick(canvas,'b',event));
 referenceCanvas.addEventListener('click',event=>pick(referenceCanvas,'a',event));
 inspector.addEventListener('toggle',paint);
 return {paint,intervalMeasurement(){
  if(!canSaveInterval())return null;
  const view=activePlot();
  return {
   side:anchor.side,series:anchor.name,axes:[[view.x,view.xPrecision??8],[view.y,view.precision??8]],
   points:[
    {index:anchor.index+1,coordinates:[...anchor.point],label:anchor.pointLabel},
    {index:selections[anchor.side].index+1,coordinates:[...point],label:view.pointLabels?.[point[0]-1]}
   ]
  };
 },setReference(next){
  checkAnchor('a',referencePlot,next);
  referencePlot=next;
  if(next){
   referenceCanvas.setAttribute('aria-label','A · Referință. '+next.y+' în funcție de '+next.x+'. '+next.data.map(trace=>trace.label).join('. ')+'.');
   byId('reference-legend').innerHTML=plotLegend(next);
  }
  updateRange();
  showSelection();
 },update(next){
  checkAnchor('b',plot,next);
  if(scale.value==='locked'&&plot&&!samePlotAxes(plot,next))scale.value='model';
  plot=next;
  updateRange();
  showSelection();
 }};
}

const simulationOrigins=[
 ['.learning-path','Înapoi la traseu'],
 ['.lab-step','Înapoi la pasul din laborator'],
 ['.lab-card','Înapoi la laborator'],
 ['.chapter-topic','Înapoi la capitol'],
 ['.bio-card','Înapoi la aplicație'],
 ['.quiz','Înapoi la întrebare'],
 ['#biblioteca','Înapoi la bibliotecă'],
 ['#acasa','Înapoi la prezentare']
];
function designAccepts(value,operator,limit){
 const margin=operator==='≥'?value-limit:limit-value;
 const tolerance=8*Number.EPSILON*Math.max(1,Math.abs(value),Math.abs(limit));
 return Number.isFinite(value)&&margin>=-tolerance;
}
function designChecks(task,values){
 return task.criteria.map(([key,label,unit,operator,limit,digits])=>{
  const value=values[key];
  return {label,value,operator,limit,pass:designAccepts(value,operator,limit),
   expected:operator+' '+format(limit)+' '+unit,actual:Number.isFinite(value)?format(value,digits)+' '+unit:'Indisponibil'};
 });
}
const designText=check=>check.actual+' · '+(check.pass?'Îndeplinit':'De reglat');
const designSummaryText=check=>designText(check)+(check.condition?' · '+check.condition:'');

function designEvaluation(task,state,values){
 if(!task.cases)return {checks:designChecks(task,values),conditions:[]};
 const definitions=[{label:task.nominal,overrides:{}},...task.cases];
 const conditions=definitions.map(({label,overrides})=>({label,
  checks:designChecks(task,task.evaluate({...state,...overrides})).map(check=>({...check,condition:label}))
 }));
 const checks=conditions[0].checks.map((first,i)=>{
  const direction=first.operator==='≥'?1:-1;
  const worst=conditions.slice(1).reduce((worst,{checks})=>{
   const next=checks[i];
   if(!Number.isFinite(worst.value))return worst;
   return !Number.isFinite(next.value)||direction*next.value<direction*worst.value?next:worst;
  },first);
  return conditions.every(({checks})=>checks[i].value===worst.value)?{...worst,condition:''}:worst;
 });
 return {checks,conditions};
}

function drawDesignPrf(prf,[nyquist,echo]){
 const low=Math.max(dopplerMinPrf,prf-nyquist.value+nyquist.limit);
 const high=Math.min(dopplerMaxPrf,prf+echo.value-echo.limit);
 const hasWindow=designAccepts(high,'≥',low);
 const rates=dopplerPrfOptions.filter(rate=>designAccepts(rate,'≥',low)&&designAccepts(rate,'≤',high));
 const position=rate=>100*(rate-dopplerMinPrf)/(dopplerMaxPrf-dopplerMinPrf);
 const band=hasWindow?'<span class="design-prf-band" style="left:'+position(low)+'%;width:'+
  Math.max(0,position(high)-position(low))+'%"></span>':'';
 const ticks=dopplerPrfOptions.map(rate=>{
  const style=(rates.includes(rate)?' is-available':'')+(rate===prf?' is-selected':'');
  return '<span class="design-prf-tick'+style+'" style="left:'+position(rate)+'%"></span>';
 }).join('');
 const interval=hasWindow?'Interval admis ['+format(low,3)+'–'+format(high,3)+'] kHz.':'Marjele cerute lasă intervalul comun gol.';
 const choices=rates.length?'Trepte utilizabile '+rates.map(rate=>format(rate)).join(' · ')+' kHz.':'Nicio treaptă utilizabilă.';
 return '<h3>Fereastra comună de PRF</h3><div class="design-prf-scale" aria-hidden="true"><div class="design-prf-track">'+band+ticks+
  '</div><div><span>'+dopplerMinPrf+' kHz</span><span>'+dopplerMaxPrf+' kHz</span></div></div>'+
  '<p>'+interval+' '+choices+' <strong>PRF aleasă '+format(prf)+' kHz.</strong></p>';
}

function designPanel(task){
 const options=task.cases?[task.nominal,...task.cases.map(item=>item.label)]:[];
 const table=task.cases?
  '<div class="design-case-toolbar"><label for="design-case">Condiție afișată în simulator</label><select id="design-case">'+
  options.map((label,i)=>'<option value="'+i+'">'+esc((i===0?'Nominal · ':'')+label)+'</option>').join('')+'</select></div>'+
  '<p class="design-case-note">Graficul și schema urmăresc condiția aleasă. Criteriile rezumă toate condițiile.</p>'+
  '<details class="design-matrix"><summary>Toate condițiile evaluate</summary>'+
  scrollCircuit('<table class="design-matrix-table" role="table" style="--criteria-columns:'+task.criteria.length+'"><thead><tr><th scope="col">Condiție</th>'+
   task.criteria.map(([,label])=>'<th scope="col">'+esc(label)+'</th>').join('')+
   '</tr></thead><tbody id="design-matrix" role="rowgroup"></tbody></table>','Tabelul condițiilor de lucru')+'</details>':'';
 return '<section class="design-panel" aria-labelledby="design-title">'+
  '<header><div><h2 id="design-title" tabindex="-1">'+esc(task.title)+'</h2><p>'+esc(task.context)+'</p></div>'+
  '<p id="design-status" class="design-status" role="status"></p></header>'+
  '<div class="design-criteria" id="design-criteria"></div>'+
  (task.model==='doppler'?'<div class="design-prf" id="design-prf"></div>':'')+table+
  '<p class="design-optional"><a href="'+esc(simDestination(task.model,'','lab-'+designLab))+'">Deschide simulatorul cu toți parametrii</a></p></section>';
}

function benchLearningPath(modelId,presetKey,sourceId){
 const included=paths.filter(path=>path.sims.some(([,id])=>id===modelId));
 const path=included.find(item=>learningPathAnchor(item.id)===sourceId);
 const index=path?.sims.findIndex(([,id,preset])=>id===modelId&&preset===presetKey)??-1;
 if(index<0)return relatedLearningPaths(included);
 const stages=path.sims.map(([,id,preset],i)=>'<li>'+(i===index?
  '<span aria-current="step">'+esc(modelPresets[id][preset][0])+'</span>':
  scenarioLink([id,preset],sourceId))+'</li>').join('');
 return '<nav class="bench-path" aria-label="Scenarii din traseu"><p><strong>'+esc(path.title)+'</strong><span>Scenariul '+
  (index+1)+' din '+path.sims.length+'</span></p><ol role="list">'+stages+'</ol><p>'+esc(path.sims[index][0])+'</p></nav>';
}
function benchQuizPrompt(modelId,presetKey,source){
 if(!source?.classList.contains('quiz'))return '';
 const index=Number(source.dataset.index),[question,,,,id,,[preset,hint]]=quiz[index];
 if(id!==modelId||preset!==presetKey)return '';
 return '<section class="bench-quiz" aria-labelledby="bench-quiz-title"><h2 id="bench-quiz-title">Întrebarea din autoevaluare</h2><p>'+
  esc(question)+'</p><p class="bench-quiz-hint" id="bench-quiz-hint" data-question="'+index+'" hidden>'+esc(hint)+'</p></section>';
}
function showBench(model,presetKey,sourceId,visit){
 if(renderedBenchVisit===visit)return;
 renderedBenchVisit=visit;
 const source=byId(sourceId);
 const origin=source&&simulationOrigins.find(([selector])=>source.matches(selector));
 const originHref=origin?'#'+source.id:'';
 const presets=modelPresets[model.id]||{};
 const preset=Object.hasOwn(presets,presetKey)?presets[presetKey]:null;
 const defaults=()=>Object.fromEntries(model.fields.map(field=>[field.key,field.v]));
 const fromLab=source?.closest('.lab-card');
 const fromStep=source?.classList.contains('lab-step')?Number(source.querySelector('input').dataset.index)+1:null;
 const task=fromLab?.id==='lab-'+designLab?labDesignTasks[fromStep-1]:null;
 const designTask=task?.model===model.id&&task.preset===presetKey?task:null;
 const displayState=parameters=>{
  const overrides=designTask?.cases?.[(visit.designCase??0)-1]?.overrides;
  return overrides?{...parameters,...overrides}:parameters;
 };
 const initialState=()=>({...defaults(),...(preset?.[1]??savedParameters[model.id])});
 let state=visit.parameters||initialState();
 const detail=byId('sim-detail');
 const labRefs=labs.filter(([id])=>labSimulationById.get(id).has(model.id));
 const labLinks=labRefs.length?'<p class="bench-lab-links">Activități de laborator</p><div class="tags">'+labRefs.map(([id])=>labLink(id)).join('')+'</div>':'';
 const chapterLinks=chapters.flatMap(([title,,,ids],i)=>ids.includes(model.id)?[chapterLink(i+1)]:[]);
 const caseLinks=bio.filter(item=>item.nextExperiment?.sim===model.id||
  item.steps.some(([, ,scenarios])=>scenarios?.some(([id])=>id===model.id)))
  .map(applicationLink);
 const checks=quiz.flatMap((q,i)=>q[4]===model.id?['<a href="#'+quizAnchor(q,i)+'">'+esc(q[0])+'</a>']:[]);
 const related=(label,links)=>links.length?'<div class="bench-related"><strong>'+label+'</strong><div class="tags">'+links.join('')+'</div></div>':'';
 const presetButtons=Object.entries(presets).map(([id,[label]])=>'<button type="button" class="chip" data-set="'+id+'">'+esc(label)+'</button>').join('');
 const presetRow=presetButtons&&!designTask?'<div class="bench-presets" id="bench-presets"><strong>Scenarii de lucru</strong><div class="chips">'+presetButtons+'</div></div>':'';
 const flow=model.id==='ecg'&&!designTask?'<div class="diagram stage-flow" role="group" aria-label="Alege etapa pe care vrei să o observi">'+model.blocks.map((label,i)=>
  '<button class="chip" type="button" data-ecg-stage="'+i+'" aria-pressed="false">'+esc(label)+'</button>'+(i<model.blocks.length-1?'<b aria-hidden="true">→</b>':'')).join('')+'</div>':drawFlow(model.blocks);
 const comparisonActions=fromLab?'<div class="bench-notebook-actions"><button type="button" class="button secondary" id="compare-save">Adaugă A/B în fișă</button>'+
  '<a class="button plain" id="compare-open-notebook" href="#'+esc(fromLab.id)+'-fisa" hidden>Vezi fișa de observații →</a>'+
  '<span id="compare-save-status" role="status"></span></div>':'';
 const intervalActions=fromLab?'<div class="bench-notebook-actions" id="plot-interval-actions" hidden>'+
  '<button type="button" class="button secondary" id="plot-save-interval" hidden>Adaugă măsurarea în fișă</button>'+
  '<a class="button plain" id="plot-interval-notebook" href="#'+esc(fromLab.id)+'-fisa" hidden>Vezi fișa de observații →</a>'+
  '<span id="plot-interval-save-status" role="status"></span></div>':'';
 const returnLink=origin?'<a class="button secondary" href="'+esc(originHref)+'">← '+esc(origin[1])+'</a>':'';
 const sarActions=model.id==='sar'?'<div class="sar-actions actions" id="sar-actions" role="group" aria-label="Parcurge conversia">'+
  '<button class="button secondary" type="button" data-sar-step="start">Reia de la captură</button>'+
  '<button class="button secondary" type="button" data-sar-step="previous" aria-label="Comparația anterioară">← Înapoi</button>'+
  '<button class="button" type="button" data-sar-step="next" aria-label="Următoarea comparație">Continuă →</button>'+
  '<span role="status" id="sar-progress"></span></div>':'';
 const sarTable=model.id==='sar'?'<details class="procedure sar-decisions" open><summary>Deciziile pe biți</summary>'+
  '<table aria-label="Comparațiile succesive ale convertorului SAR"><thead><tr><th scope="col">Bit</th><th scope="col">Probă DAC</th>'+
  '<th scope="col">Decizie</th><th scope="col">Registru</th></tr></thead><tbody id="sar-decisions"></tbody></table></details>':'';
 const parameterHelp=model.fields.some(field=>!field.options&&!field.text)?'Reglează glisorul sau scrie valoarea și apasă Enter.':
  'Editează valorile direct. Rezultatul se actualizează automat.';
 detail.innerHTML='<header class="lab-top">'+returnLink+'<a class="button plain" href="#simulari">← Toate simulările</a><h1 tabindex="-1" id="bench-title">'+esc(model.title)+
  '</h1><p>'+esc(model.description)+'</p></header>'+benchQuizPrompt(model.id,presetKey,source)+benchLearningPath(model.id,presetKey,sourceId)+
  '<div id="bench-flow">'+flow+'</div>'+presetRow+
  (designTask?designPanel(designTask):'')+
  '<div class="bench"><aside class="panel"><p id="exact-help" class="exact-help" tabindex="-1">'+esc(parameterHelp)+'</p><button type="button" class="button plain bench-jump" data-jump="plot-title">Vezi graficul ↓</button><div class="controls" id="bench-controls">'+model.fields.map(fieldMarkup).join('')+
  '</div><div class="actions bench-actions"><button type="button" class="button secondary" id="bench-reset">'+
  (designTask?'Restabilește reglajele probei':'Restabilește parametrii')+'</button><button type="button" class="button plain" id="bench-export">Descarcă datele CSV</button>'+
  (designTask?'<button type="button" class="button plain" data-jump="design-title">Vezi criteriile ↑</button>':'')+'</div></aside>'+
  '<div class="panel">'+sarActions+'<div id="bench-circuit"></div><p class="formula" id="bench-formula">'+esc(model.formula)+'</p>'+
  '<p id="measurement-validation" class="measurement-validation" role="status"></p><div class="plot"><p class="plot-title" id="plot-title" tabindex="-1"></p>'+
  '<div class="plot-scale"><label for="plot-scale">Scară grafic</label><select id="plot-scale" aria-describedby="plot-scale-range">'+
  '<option value="model">Scara modelului</option><option value="fit">Încadrează toate curbele</option><option value="locked">Păstrează scara curentă</option></select>'+
  '<span id="plot-scale-range"></span></div>'+
  '<div class="plot-comparison-tools"><button type="button" class="button secondary" id="plot-capture">Reține configurația A</button>'+
  '<button type="button" class="button secondary" id="plot-clear-reference" hidden>Șterge referința</button></div>'+
  '<p id="plot-reference-axes" class="plot-scale-warning" role="status"></p>'+
  '<div id="plot-pair" class="plot-pair"><div class="plot-pane" id="plot-reference" hidden><p>A · Referință</p>'+
  '<canvas id="reference-chart" role="img"></canvas><div class="legend" id="reference-legend"></div></div>'+
  '<div class="plot-pane"><p id="plot-current-label" hidden>B · Configurația curentă</p><canvas id="bench-chart" role="img"></canvas><div class="legend" id="legend"></div></div></div>'+
  '<p id="plot-scale-warning" class="plot-scale-warning" role="status"></p>'+
  '<p class="plot-pick-help">Apasă pe grafic pentru coordonatele celui mai apropiat punct.</p></div>'+
  '<details id="plot-reader" class="plot-reader"><summary>Măsoară pe grafic</summary><div class="plot-reader-fields">'+
  '<div id="plot-configuration-field" class="plot-configuration-field" hidden><label for="plot-configuration">Grafic</label>'+
  '<select id="plot-configuration"><option value="b">B · Configurația curentă</option><option value="a">A · Referință</option></select></div>'+
  '<label for="plot-series">Serie</label><select id="plot-series"></select><label for="plot-index">Punct din serie</label><input id="plot-index" type="range" min="1" value="1" step="1"></div>'+
  '<output id="plot-coordinates" aria-live="polite"></output>'+
  '<section class="plot-readings plot-interval" aria-labelledby="plot-interval-title"><h2 id="plot-interval-title">Interval între două puncte</h2>'+
  '<div class="plot-interval-actions"><button type="button" class="button secondary" id="plot-pin">Fixează P1 aici</button>'+
  '<button type="button" class="button plain" id="plot-clear-pin" hidden>Șterge P1</button></div>'+
  '<p id="plot-pin-status" role="status"></p><dl id="plot-interval-readings" aria-live="polite" hidden>'+
  '<div><dt id="plot-interval-x-axis">Δx</dt><dd id="plot-interval-x"></dd></div>'+
  '<div><dt id="plot-interval-y-axis">Δy</dt><dd id="plot-interval-y"></dd></div></dl>'+intervalActions+'</section>'+
  '<section id="plot-aligned" class="plot-readings" aria-labelledby="plot-aligned-title" hidden><h2 id="plot-aligned-title">Citiri la aceeași abscisă</h2>'+
  '<p id="plot-aligned-axis"></p><dl aria-live="polite"><div><dt>A · Referință</dt><dd id="plot-aligned-a"></dd></div>'+
  '<div><dt>B · Curent</dt><dd id="plot-aligned-b"></dd></div><div><dt>Diferență B − A</dt><dd id="plot-aligned-delta"></dd></div></dl>'+
  '<p><span id="plot-aligned-ordinate"></span> · Citiri din serie, fără interpolare.</p></section>'+
  '</details><button type="button" class="button plain bench-jump" data-jump="exact-help">Înapoi la parametri ↑</button>'+
  '<p id="bench-note" class="bench-note" hidden></p><div id="bench-analysis"></div><dl class="metrics" id="metrics"></dl>'+sarTable+
  '<details class="procedure compare-values" id="compare-values" hidden><summary>Compară parametrii și indicatorii</summary>'+
  '<p id="compare-changes"></p><table id="compare-table">'+compareHead('Indicator')+
  '<tbody id="compare-rows"></tbody></table>'+comparisonActions+'</details>'+
  (designTask?'':'<p><strong>De verificat</strong> '+esc(model.task)+'</p>')+
  related('Întrebări de autoevaluare',checks)+related('Capitole și aplicații',chapterLinks.concat(caseLinks))+labLinks+'</div></div>';

 const controls=byId('bench-controls'),reader=makePlotReader();
 const capture=byId('plot-capture'),clearReference=byId('plot-clear-reference');
 const exportButton=byId('bench-export'),validation=byId('measurement-validation');
 const plotPanel=byId('plot-title').closest('.plot'),plotReader=byId('plot-reader');
 const plotJump=detail.querySelector('[data-jump="plot-title"]');
 const values=byId('compare-values'),compareTable=byId('compare-table'),compareRows=byId('compare-rows');
 const runReference=()=>({...model.run(displayState(visit.reference)),state:visit.reference});
 let currentResult,reference=visit.reference?runReference():null,currentDesign;
 paintBench=reader.paint;
 const saveComparison=byId('compare-save');
 const status=byId('compare-save-status'),openNotebook=byId('compare-open-notebook');
 const designStatus=byId('design-status'),designCriteria=byId('design-criteria');
 const designCase=byId('design-case'),designMatrix=byId('design-matrix');
 const designPrf=byId('design-prf');
 const configValue=(field,parameters)=>{
  if(field.when&&!field.when(parameters))return null;
  const value=parameters[field.key];
  if(['pairs','sweep','upBranch','downBranch'].includes(field.key))return value.trim().replaceAll('\t',';').replace(/\s*[\r\n]+\s*/g,' | ');
  if(field.text)return value.trim().replace(/\s*[;\r\n]+\s*/g,' · ');
  return field.options?value:format(value,8)+(field.unit?' '+field.unit:'');
 };
 if(designCase){
  const details=designMatrix.closest('details');
  details.open=visit.designMatrixOpen??false;
  details.addEventListener('toggle',()=>visit.designMatrixOpen=details.open);
  designCase.value=String(visit.designCase??0);
  designCase.addEventListener('change',()=>{
   visit.designCase=Number(designCase.value);
   if(reference){
    reference=runReference();
    reader.setReference(reference.plot);
   }
   update(false);
  });
 }
 function updateDesign(){
  currentDesign=designEvaluation(designTask,state,currentResult.design);
  const {checks,conditions}=currentDesign;
  const count=checks.filter(check=>check.pass).length;
  const summary=count===checks.length?'Toate criteriile sunt îndeplinite':count+' din '+checks.length+' criterii îndeplinite';
  if(designStatus.textContent!==summary)designStatus.textContent=summary;
  designStatus.classList.toggle('is-pass',count===checks.length);
  designCriteria.innerHTML=checks.map(check=>'<div class="design-criterion'+(check.pass?' is-pass':'')+'">'+
   '<strong>'+esc(check.label)+'</strong><span>Țintă '+esc(check.expected)+'</span><b>'+esc(designText(check))+'</b>'+
   (check.condition?'<span>Caz critic · '+esc(check.condition)+'</span>':'')+'</div>').join('');
  if(designPrf)designPrf.innerHTML=drawDesignPrf(state.prf,checks);
  if(designMatrix)designMatrix.innerHTML=conditions.map(({label,checks},i)=>
   '<tr role="row"'+(i===(visit.designCase??0)?' aria-current="true"':'')+'><th scope="row">'+
   (i===0?'Nominal · ':'')+esc(label)+'</th>'+checks.map(check=>'<td class="'+(check.pass?'is-pass':'is-retry')+'">'+
    '<span class="design-matrix-cell-label" aria-hidden="true">'+esc(check.label)+'</span>'+esc(check.actual)+
    '<small>'+(check.pass?'Îndeplinit':'De reglat')+'</small></td>').join('')+'</tr>').join('');
 }
 function comparisonData(){
  const displayedA=displayState(reference.state),displayedB=displayState(state);
  const parameters=model.fields.map(field=>[field.label,configValue(field,displayedA),configValue(field,displayedB)])
   .filter(([,a,b])=>a!==null||b!==null);
  const a=new Map(reference.metrics),b=new Map(currentResult.metrics);
  const metrics=[...new Set([...a.keys(),...b.keys()])].map(name=>[name,a.get(name)??null,b.get(name)??null]);
  if(designTask){
   const before=designEvaluation(designTask,reference.state,reference.design);
   before.checks.forEach((check,i)=>metrics.push([check.label+' · țintă '+check.expected,designSummaryText(check),designSummaryText(currentDesign.checks[i])]));
   before.conditions.forEach(({label,checks},i)=>{
    const report=items=>items.map(check=>check.label+' '+designText(check)).join(' | ');
    metrics.push(['Condiție · '+label,report(checks),report(currentDesign.conditions[i].checks)]);
   });
  }
  return {parameters,metrics};
 }
 function updateComparison(){
  if(!reference)return;
  const {parameters,metrics}=comparisonData();
  const differences=parameters.filter(([,a,b])=>a!==b).map(([label,a,b])=>
   label+(Math.max(a?.length??0,b?.length??0)>100?' · serie actualizată':' · '+(a??'—')+' → '+(b??'—')));
  byId('compare-changes').textContent=differences.length?differences.join(' | '):'Configurațiile au aceiași parametri.';
  compareTable.hidden=!metrics.length;
  compareRows.innerHTML=compareTableRows(metrics);
  if(status)status.textContent='';
 }
 saveComparison?.addEventListener('click',()=>{
  if(!reference||currentResult.inputIssues)return;
  status.textContent=storeLabEvidence(fromLab.id.slice(4),'comparisons',{
   title:model.title,step:fromStep,...comparisonData()
  });
  openNotebook.hidden=false;
 });
 byId('plot-save-interval')?.addEventListener('click',()=>{
  if(currentResult.inputIssues)return;
  const measure=reader.intervalMeasurement();
  if(!measure)return;
  const {side,...reading}=measure;
  const parameters=displayState(side==='a'?reference.state:state);
  const snapshot=model.fields.map(field=>[field.label,configValue(field,parameters)]).filter(([,value])=>value!==null);
  const configuration=side==='a'?'A · Referință':'Configurația curentă';
  byId('plot-interval-save-status').textContent=storeLabEvidence(fromLab.id.slice(4),'intervals',{
   title:model.title,step:fromStep,configuration,parameters:snapshot,...reading
  });
  byId('plot-interval-notebook').hidden=false;
 });
 function showReference(){
  reader.setReference(reference.plot);
  capture.textContent='Actualizează referința A';
  clearReference.hidden=false;
  values.hidden=false;
 }
 capture.addEventListener('click',()=>{
  if(currentResult.inputIssues)return;
  visit.reference={...state};
  reference={state:visit.reference,plot:currentResult.plot,metrics:currentResult.metrics,design:currentResult.design};
  showReference();
  values.open=true;
  updateComparison();
 });
 clearReference.addEventListener('click',()=>{
  visit.reference=reference=null;
  reader.setReference(null);
  values.hidden=true;
  clearReference.hidden=true;
  capture.textContent='Reține configurația A';
  capture.focus();
 });
 function update(sync){
  for(const field of model.fields){
   const element=byId('control-'+field.key),previous=state[field.key];
   if(field.maxFor)element.max=String(field.maxFor(state));
   if(sync)element.value=state[field.key];
   state[field.key]=field.options||field.text?element.value:element.valueAsNumber;
   if(!field.options&&!field.text){
    const val=format(state[field.key],8)+(field.unit?' '+field.unit:'');
    const exact=byId('valoare-'+field.key);
    if(sync||state[field.key]!==previous){
     exact.value=editFormat.format(state[field.key]);
     exact.removeAttribute('aria-invalid');
     byId('eroare-'+field.key).textContent='';
    }
    element.setAttribute('aria-valuetext',val);
   }
  }
  for(const field of model.fields)if(field.when||designTask){
   byId('control-'+field.key).closest('.control').hidden=Boolean(field.when&&!field.when(state))||
    Boolean(designTask&&!designTask.adjustable.includes(field.key));
  }
  if(model.id==='calibrare-presiune')byId('exact-help').textContent=byId('control-probeCount').closest('.control').hidden?
   'Editează valorile direct. Rezultatul se actualizează automat.':
   'Păstrează tensiunea medie și compară intervalul pentru numere diferite de citiri.';
  visit.parameters=state;
  const displayed=displayState(state);
  savedParameters[model.id]=displayed;
  currentResult=model.run(displayed);
  const invalid=Boolean(currentResult.inputIssues);
  for(const field of model.fields)if(field.text){
   const input=byId('control-'+field.key),message=byId('eroare-'+field.key);
   const issue=currentResult.inputIssues?.[field.key]??'';
   if(issue)input.setAttribute('aria-invalid','true');
   else input.removeAttribute('aria-invalid');
   if(message.textContent!==issue)message.textContent=issue;
  }
  const validationText=invalid?'Completează câmpurile marcate pentru a calcula rezultatul și a afișa graficul.':'';
  if(validation.textContent!==validationText)validation.textContent=validationText;
  exportButton.disabled=capture.disabled=plotJump.disabled=invalid;
  plotPanel.hidden=plotReader.hidden=invalid;
  values.hidden=invalid||!reference;
  exportButton.textContent=['calibrare-presiune','ntc-calibrare'].includes(model.id)?'Descarcă calibrarea CSV':
   ['identificare-tau','bode-masurat','histerezis-masurat'].includes(model.id)?'Descarcă măsurările CSV':
    currentResult.uncertainty?.entered||invalid?'Descarcă bugetul CSV':'Descarcă datele CSV';
  if(designTask)updateDesign();
  if(currentResult.flowValues){
   const flow=byId('bench-flow');
   flow.classList.add('measurement-flow');
   flow.innerHTML=drawFlow(model.blocks,currentResult.flowValues);
  }
  const note=byId('bench-note');
  note.hidden=!currentResult.note;
  note.textContent=currentResult.note||'';
  const circuit=byId('bench-circuit');
  const analysis=byId('bench-analysis');
  const prediction=currentResult.pressureCalibration?.prediction;
  byId('bench-formula').hidden=Boolean(prediction);
  byId('metrics').innerHTML=currentResult.metrics.map(([label,value])=>'<div class="metric"><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join('');
  if(invalid){
   circuit.replaceChildren();
   analysis.replaceChildren();
   return;
  }
  for(const button of detail.querySelectorAll('[data-ecg-stage]')){
   button.setAttribute('aria-pressed',String(ecgStages[Number(button.dataset.ecgStage)]===state.stage));
  }
  const benchPlot=currentResult.plot;
  const scrollLeft=circuit.querySelector('.circuit-scroll')?.scrollLeft??0;
  const assumptionsOpen=circuit.querySelector('.pressure-interval-method')?.open;
  circuit.innerHTML=prediction?drawPressureInterval(prediction):drawCircuit(model.id,displayed,currentResult);
  const assumptions=assumptionsOpen&&circuit.querySelector('.pressure-interval-method');
  if(assumptions)assumptions.open=true;
  if(currentResult.pressureCalibration)analysis.innerHTML=prediction?drawPressureCalibration(currentResult.pressureCalibration):'';
  if(currentResult.ntcCalibration)analysis.innerHTML=drawNtcCalibrationTables(currentResult.ntcCalibration);
  if(currentResult.ppgTiming)analysis.innerHTML=drawPpgTimingPairs(currentResult.ppgTiming);
  if(currentResult.thermocouple)analysis.innerHTML=drawThermocoupleConversion(displayed,currentResult.thermocouple);
  if(currentResult.lvdt)analysis.innerHTML=drawLvdtDemodulation(displayed,currentResult.lvdt);
  const scroll=circuit.querySelector('.circuit-scroll');
  if(scroll) scroll.scrollLeft=scrollLeft;
  byId('plot-title').textContent=benchPlot.y+' în funcție de '+benchPlot.x;
  byId('bench-chart').setAttribute('aria-label','Grafic. '+byId('plot-title').textContent+'. Serii: '+benchPlot.data.map(series=>series.label).join(', ')+'.');
  byId('legend').innerHTML=plotLegend(benchPlot);
  if(currentResult.sar){
   const {decisions,n,complete}=currentResult.sar;
   byId('sar-progress').textContent=complete?'Cod final disponibil':n+' din '+state.bits+' comparații';
   for(const button of byId('sar-actions').querySelectorAll('button')){
    button.setAttribute('aria-disabled',String(button.dataset.sarStep==='next'?complete:n===0));
   }
   byId('sar-decisions').innerHTML=decisions.map(({bit,trial,voltage,keeps,code},i)=>
    '<tr'+(i===n-1?' aria-current="step"':'')+'><th scope="row">b'+bit+'</th><td><code>'+sarBinary(trial,state.bits)+
    '</code><br>'+format(voltage,8)+' V</td><td>'+(keeps?'Păstrat':'Șters')+'</td><td><code>'+
    sarBinary(code,state.bits)+'</code></td></tr>').join('');
  }
  reader.update(benchPlot);
  if(reference&&clearReference.hidden)showReference();
  updateComparison();
 }
 function commitExact(input){
  const key=input.dataset.exact,field=model.fields.find(item=>item.key===key);
  const text=input.value.trim().replace('−','-').replace(',','.');
  const result=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)?Number(text):NaN;
  const message=byId('eroare-'+key),max=field.maxFor?field.maxFor(state):field.max;
  if(!Number.isFinite(result)||result<field.min||result>max){
   input.setAttribute('aria-invalid','true');
   message.textContent='Introdu o valoare între '+editFormat.format(field.min)+' și '+editFormat.format(max)+'.';
   return;
  }
  const slider=byId('control-'+key);
  slider.value=String(result);
  update(false);
  input.value=editFormat.format(slider.valueAsNumber);
  input.removeAttribute('aria-invalid');
  const adjusted=Math.abs(slider.valueAsNumber-result)>1e-10*Math.max(1,Math.abs(result));
  message.textContent=adjusted?'Valoare rotunjită la pasul de '+editFormat.format(field.step)+'.':'';
 }
 controls.addEventListener('input',event=>{
  if(!event.target.matches('[data-exact]'))update(false);
 });
 controls.addEventListener('focusout',event=>{
  if(event.target.matches('[data-exact]')&&event.target.value!==editFormat.format(byId('control-'+event.target.dataset.exact).valueAsNumber))commitExact(event.target);
 });
 controls.addEventListener('keydown',event=>{
  if(event.key!=='Enter'||!event.target.matches('[data-exact]'))return;
  event.preventDefault();
  commitExact(event.target);
 });
 for(const button of detail.querySelectorAll('.bench-jump')){
  button.addEventListener('click',()=>{
   focusAndScroll(byId(button.dataset.jump));
  });
 }
 byId('bench-presets')?.addEventListener('click',event=>{
  const button=event.target.closest('button[data-set]');
  if(!button)return;
  state={...defaults(),...presets[button.dataset.set][1]};
  update(true);
 });
 detail.querySelector('.stage-flow')?.addEventListener('click',event=>{
  const button=event.target.closest('button[data-ecg-stage]');
  if(!button)return;
  state.stage=ecgStages[Number(button.dataset.ecgStage)];
  update(true);
 });
 byId('sar-actions')?.addEventListener('click',event=>{
  const button=event.target.closest('button[data-sar-step]');
  if(!button||button.getAttribute('aria-disabled')==='true')return;
  const direction=button.dataset.sarStep;
  state.step=direction==='start'?0:clamp(state.step+(direction==='next'?1:-1),0,state.bits);
  update(true);
 });
 byId('bench-reset').addEventListener('click',()=>{state=designTask?initialState():defaults();update(true);});
 exportButton.addEventListener('click',()=>{if(!currentResult.inputIssues)exportCsv(model,currentResult);});
 values.addEventListener('toggle',()=>visit.comparisonOpen=values.open);
 update(true);
 if(reference)values.open=visit.comparisonOpen??true;
}

const pages=[...document.querySelectorAll('[data-page]')];
const navigation=[...document.querySelectorAll('[data-nav]')];
const bioCards=[...byId('bio-list').children];
const labCards=[...byId('lab-list').children];
const chapterCards=[...byId('chapter-list').children];
const progressFormat='mi-learning-hub-progress';
const progressVersion=1;
const progressStatus=byId('progress-message'),progressFile=byId('progress-file');
const isRecord=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
byId('progress-download').addEventListener('click',()=>{
 const responses=quiz.flatMap(([question,choices],i)=>{
  const option=choices[answers[i]];
  return typeof option==='string'?[{id:quizForms[i].id,intrebare:question,optiune:option}]:[];
 });
 const backup={format:progressFormat,version:progressVersion,laboratoare:labNotes,raspunsuri:responses};
 downloadFile('mi-progres.json',[JSON.stringify(backup,null,2)],'application/json;charset=utf-8');
 progressStatus.textContent='Fișierul mi-progres.json a fost pregătit pentru descărcare.';
});

function importThreeColumnRows(rows){
 if(!Array.isArray(rows))return false;
 return rows.every(row=>Array.isArray(row)&&row.length===3&&typeof row[0]==='string'&&
  row.slice(1).every(value=>value===null||typeof value==='string'));
}
function importLabInterval(item,validStep){
 if(!isRecord(item))return null;
 const {title,step,configuration,parameters,series,axes,points}=item;
 if(![title,configuration,series].every(value=>typeof value==='string'&&value.trim())||!validStep(step))return null;
 if(!Array.isArray(parameters)||!parameters.every(row=>Array.isArray(row)&&row.length===2&&row.every(value=>typeof value==='string')))return null;
 if(!Array.isArray(axes)||axes.length!==2||!axes.every(axis=>Array.isArray(axis)&&axis.length===2&&
  typeof axis[0]==='string'&&Number.isInteger(axis[1])&&axis[1]>=0&&axis[1]<=20))return null;
 if(!Array.isArray(points)||points.length!==2||!points.every(value=>isRecord(value)&&
  Number.isSafeInteger(value.index)&&value.index>=1&&Array.isArray(value.coordinates)&&value.coordinates.length===2&&
  hasPlotPoint(value.coordinates)&&(value.label===undefined||typeof value.label==='string')))return null;
 if(points[0].index===points[1].index)return null;
 return {title,step,configuration,parameters,series,axes,points:points.map(({index,coordinates,label})=>({index,coordinates,label}))};
}
function importLabProgress(id,steps,incoming){
 if(!isRecord(incoming))return false;
 const notes=labNotes[id]||{},card=byId('lab-'+id);
 let changed=false;
 function fill(field,target,key,value){
  if(typeof value!=='string'||!value.trim()||target[key]?.trim())return;
  field.value=target[key]=value;
  changed=true;
 }
 for(const field of card.querySelectorAll('[data-note]')){
  const key=field.dataset.note;
  fill(field,notes,key,incoming[key]);
 }
 for(const field of card.querySelectorAll('[data-reading]')){
  const slot=field.closest('[data-reading-slot]').dataset.readingSlot;
  const key=field.dataset.reading;
  const value=incoming.readings?.[slot]?.[key];
  if(typeof value!=='string'||!value.trim())continue;
  const readings=notes.readings??={};
  fill(field,readings[slot]??={},key,value);
 }
 if(Array.isArray(incoming.checks)){
  for(const field of card.querySelectorAll('.lab-step input')){
   const index=Number(field.dataset.index);
   if(incoming.checks[index]!==true||field.checked)continue;
   (notes.checks??=[])[index]=true;
   field.checked=true;
   changed=true;
  }
 }
 const validStep=step=>step===null||(Number.isInteger(step)&&step>=1&&step<=steps.length);
 if(Array.isArray(incoming.comparisons)){
  for(const item of incoming.comparisons){
   if(!isRecord(item))continue;
   const {title,step,parameters,metrics}=item;
   if(typeof title!=='string'||!title.trim()||!validStep(step)||
    !importThreeColumnRows(parameters)||!importThreeColumnRows(metrics))continue;
   if(appendLabEvidence(id,notes,'comparisons',{title,step,parameters,metrics}))changed=true;
  }
 }
 if(Array.isArray(incoming.intervals)){
  for(const item of incoming.intervals){
   const entry=importLabInterval(item,validStep);
   if(entry&&appendLabEvidence(id,notes,'intervals',entry))changed=true;
  }
 }
 if(changed){
  labNotes[id]=notes;
  labProgress(id,card);
 }
 return changed;
}

function importQuizProgress(responses){
 const byQuestion=new Map(quizForms.map((form,i)=>[form.id,i]));
 let added=0;
 for(const response of responses){
  if(!isRecord(response))continue;
  const index=byQuestion.get(response.id);
  if(index===undefined||answers[index]!==undefined)continue;
  const [question,choices]=quiz[index];
  if(response.intrebare!==question)continue;
  const choice=choices.indexOf(response.optiune);
  if(choice===-1)continue;
  answers[index]=choice;
  quizForms[index].querySelector('input[value="'+choice+'"]').checked=true;
  quizFeedback(index);
  added++;
 }
 if(added){
  quizScore();
  showQuizSelection(quizCurrent);
 }
 return added;
}

byId('progress-import').addEventListener('click',()=>progressFile.click());
progressFile.addEventListener('change',async()=>{
 const file=progressFile.files[0];
 if(!file)return;
 progressFile.value='';
 let backup;
 try{
  backup=JSON.parse((await file.text()).replace(/^\ufeff/,''));
 }catch{
  progressStatus.textContent='Fișierul nu poate fi citit ca JSON. Alege o copie de progres descărcată din hub.';
  return;
 }
 if(!isRecord(backup)||backup.format!==progressFormat||backup.version!==progressVersion||
  !isRecord(backup.laboratoare)||!Array.isArray(backup.raspunsuri)){
  progressStatus.textContent='Formatul fișierului nu este compatibil cu această versiune a hubului.';
  return;
 }
 const labCount=labs.filter(([id,,,steps])=>importLabProgress(id,steps,backup.laboratoare[id])).length;
 const answerCount=importQuizProgress(backup.raspunsuri);
 const labsSaved=!labCount||save('laboratoare',labNotes);
 const answersSaved=!answerCount||save('autoevaluare',answers);
 const results=[
  labCount&&(labCount===1?'o fișă actualizată':labCount+' fișe actualizate'),
  answerCount&&(answerCount===1?'un răspuns adăugat':answerCount+' răspunsuri adăugate')
 ].filter(Boolean);
 if(!results.length){
  progressStatus.textContent='Fișierul nu conține progres nou care să poată fi adăugat.';
  return;
 }
 const result='Import reușit cu '+results.join(' și ')+'.';
 updateLearningPathProgress();
 progressStatus.textContent=result+(labsSaved&&answersSaved?'':' Progresul nou este disponibil în această sesiune. Descarcă o copie actualizată pentru a-l păstra.');
});

const utilityLinks=new Set(['continut','contact','progres-local']);
function utilityTarget(id){
 const target=byId(id);
 if(id!=='progres-local')return target;
 target.open=true;
 return target.querySelector('summary');
}
const benchVisits=new Map();
let benchVisitCount=0,activeBenchVisit=null,pendingSimulatorLink=null;
function benchVisit(launcher){
 const key=history.state?.miBenchVisit;
 const existing=benchVisits.get(key);
 if(existing)return existing;
 // A hash opened from a link starts a new visit. Back and Forward reuse their own visit.
 const id=performance.timeOrigin+':'+(++benchVisitCount);
 const visit={launcher:launcher?.href===location.hash?launcher:null};
 history.replaceState({...history.state,miBenchVisit:id},'');
 benchVisits.set(id,visit);
 return visit;
}
function focusAndScroll(target,block='start'){
 target.focus({preventScroll:true});
 target.scrollIntoView({block});
}
document.addEventListener('click',event=>{
 if(event.defaultPrevented||event.button!==0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
 const link=event.target.closest('a[href^="#"]');
 if(!link)return;
 const href=link.getAttribute('href');
 const targetId=href.slice(1);
 if(utilityLinks.has(targetId)){
  event.preventDefault();
  focusAndScroll(utilityTarget(targetId));
  return;
 }
 pendingSimulatorLink=null;
 if(href.startsWith('#sim-')&&href!==location.hash){
  const origin=new URLSearchParams(href.split('?',2)[1]).get('din');
  if(origin){
   const pathLink=link.closest('.bench-path')&&[...byId(origin).querySelectorAll('.path-scenarios a')].find(
    anchor=>anchor.getAttribute('href')===href);
   pendingSimulatorLink={href,from:location.hash,origin,link:pathLink||link};
  }
 }
});
function route(initial=false){
 const [hash,query]=location.hash.slice(1).split('?',2);
 const pageHash=hash||'acasa';
 const special=utilityLinks.has(hash);
 if(special&&active){
  focusAndScroll(utilityTarget(hash));
  return;
 }
 const launcher=activeBenchVisit?.launcher;
 const launchLink=launcher&&(launcher.from===location.hash||launcher.origin===hash)?launcher.link:null;
 const pendingLaunch=pendingSimulatorLink;
 pendingSimulatorLink=null;
 const model=hash.startsWith('sim-')?models.get(hash.slice(4)):null;
 const learningPath=hash.startsWith('traseu-')?learningPathCards.find(card=>card.id===hash):null;
 const learningPathIndex=hash==='trasee'?byId('trasee'):null;
 const topic=hash.startsWith('tema-')?byId(hash):null;
 const labTarget=hash.startsWith('lab-')?byId(hash):null;
 const labCard=labTarget?.closest('.lab-card');
 const lab=labCard?labTarget:null;
 const labStep=lab?.classList.contains('lab-step');
 const notebook=lab?.matches('details.notebook');
 const labSubsection=labStep||notebook;
 const application=hash.startsWith('caz-')?byId(hash):null;
 const checkpoint=hash.startsWith('intrebare-')?byId(hash):null;
 active=model?'simulari':topic?'capitole':lab?'laboratoare':application?'bio':checkpoint?'verificare':
  pages.some(page=>page.id===pageHash)?pageHash:'acasa';
 pages.forEach(page=>{page.hidden=page.id!==active;});
 for(const link of navigation){
  if(link.dataset.nav===active)link.setAttribute('aria-current','page');
  else link.removeAttribute('aria-current');
 }
 byId('sim-index').hidden=Boolean(model);
 byId('sim-detail').hidden=!model;
 byId('home-index').hidden=Boolean(learningPath);
 byId('path-detail').hidden=!learningPath;
 for(const card of learningPathCards)card.hidden=card!==learningPath;
 if(active==='acasa')updateLearningPathProgress();
 byId('chapter-index').hidden=Boolean(topic);
 byId('chapter-detail').hidden=!topic;
 for(const card of chapterCards)card.hidden=card!==topic;
 byId('lab-index').hidden=Boolean(lab);
 byId('lab-detail').hidden=!lab;
 for(const card of labCards)card.hidden=card!==labCard;
 byId('bio-index').hidden=Boolean(application);
 byId('bio-detail').hidden=!application;
 for(const card of bioCards)card.hidden=card!==application;
 activeBenchVisit=model?benchVisit(pendingLaunch):null;
 if(model){
  const params=new URLSearchParams(query);
  showBench(model,params.get('scenariu')||'',params.get('din')||'',activeBenchVisit);
  const quizHint=byId('bench-quiz-hint');
  if(quizHint)quizHint.hidden=quizStatus(Number(quizHint.dataset.question))==='unanswered';
  paintBench();
 }
 if(active==='verificare')showQuizSelection(checkpoint);
 const anchor=learningPath||learningPathIndex||topic||lab||application||checkpoint;
 if(notebook)lab.open=true;

 if(!initial&&launchLink?.getClientRects().length){
  focusAndScroll(launchLink,'center');
 }else if(anchor){
  const scrollTarget=learningPath?byId('path-detail'):topic?byId('chapter-detail'):application?byId('bio-detail'):lab&&!labSubsection?byId('lab-detail'):anchor;
  scrollTarget.scrollIntoView();
  if(!initial)anchor.querySelector(learningPathIndex?'h2':labStep?'input':notebook?'summary':learningPath||topic||lab||application?'h1':'legend')?.focus({preventScroll:true});
 }else{
  window.scrollTo(0,0);
  if(!initial){
   const heading=model?byId('bench-title'):byId(active).querySelector('h1');
   heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});
  }
 }
 setMotion(motion);
 if(special)utilityTarget(hash).scrollIntoView();
}
window.addEventListener('hashchange',()=>route());
window.addEventListener('resize',()=>{
 paintHero();
 if(active==='simulari'&&!byId('sim-detail').hidden)paintBench();
});
showHeroPlot();route(true);

