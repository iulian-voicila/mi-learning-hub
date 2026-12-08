const tau=2*Math.PI;
const format=(v,d=4)=>Number.isFinite(v)?new Intl.NumberFormat('ro-RO',{maximumFractionDigits:d,signDisplay:'negative'}).format(v):'—';
const signed=(v,d=4)=>Number.isFinite(v)?new Intl.NumberFormat('ro-RO',{maximumFractionDigits:d,signDisplay:'exceptZero'}).format(v):'—';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const meter=(label,v,unit='',digits=4)=>[label,typeof v==='string'?v:format(v,digits)+(unit?' '+unit:'')];
const control=(key,label,min,max,step,v,unit='')=>({key,label,min,max,step,v,unit});
const select=(key,label,v,options)=>({key,label,v,options});
const sample=(start,end,fn,n=241)=>Array.from({length:n},(_,i)=>{const t=start+(end-start)*i/(n-1);return [t,fn(t)];});
const series=(label,points,mode='line')=>({label,points,mode});
const chart=(x,y,data,range=null)=>({x,y,data,range});
const models=new Map();
function add(id,group,title,description,formula,blocks,fields,run,task){
 models.set(id,{id,group,title,description,formula,blocks,fields,run,task});
}
function signal(kind,f,t,phase=0){
 const x=t*f+phase/360;
 const frac=x-Math.floor(x);
 if(kind==='Dreptunghiular')return frac<.5?1:-1;
 if(kind==='Triunghiular')return 1-4*Math.abs(frac-.5);
 return Math.sin(tau*x);
}
function fftMagnitude(values){
 const size=values.length,re=values.slice(),im=Array(size).fill(0);
 for(let i=1,j=0;i<size;i++){
  let bit=size>>1;
  for(;j&bit;bit>>=1)j^=bit;
  j^=bit;
  if(i<j)[re[i],re[j]]=[re[j],re[i]];
 }
 for(let length=2;length<=size;length*=2){
  const half=length/2;
  for(let offset=0;offset<size;offset+=length){
   for(let j=0;j<half;j++){
    const a=offset+j,b=a+half,angle=-tau*j/length;
    const c=Math.cos(angle),s=Math.sin(angle),u=re[b]*c-im[b]*s,v=re[b]*s+im[b]*c;
    re[b]=re[a]-u;im[b]=im[a]-v;re[a]+=u;im[a]+=v;
   }
  }
 }
 return re.slice(0,size/2+1).map((value,k)=>Math.hypot(value,im[k])*(k===0||k===size/2?1:2)/size);
}
const waves=['Sinusoidal','Dreptunghiular','Triunghiular'];
const units={signals:'Semnale',circuit:'Circuite și aparate',conditioning:'Condiționare',digital:'Achiziție digitală',quality:'Metrologie',medical:'Senzori și aplicații'};

function scopeWave(s,t,phase=0){
 if(s.kind!=='Dreptunghiular')return signal(s.kind,s.f,t,phase);
 const x=t*s.f+phase/360;
 return x-Math.floor(x)<s.duty/100?1:-1;
}
add('osciloscop','signals','Osciloscop cu două canale',
 'În baza de timp, compară urmele și folosește cursoare pentru Δt și ΔU. În X–Y, CH1 controlează axa orizontală și CH2 axa verticală. Un defazaj pozitiv înseamnă că CH2 este înaintea CH1.',
 'u₁(t) = A sin(2πft) + U₀   ·   T = 1/f   ·   Δt de fază = φ/(360°·f)',
 ['Generator','CH1 / CH2','Bază de timp sau X–Y','Ecran'],
 [select('view','Vizualizare','Bază de timp',['Bază de timp','X–Y']),select('kind','Formă','Sinusoidal',waves),
  control('a','Amplitudine CH1',.1,3,.1,1,'V'),control('a2','Amplitudine CH2',.1,3,.1,.7,'V'),control('f','Frecvență',25,500,5,100,'Hz'),
  {...control('duty','Factor de umplere',10,90,1,50,'%'),when:s=>s.kind==='Dreptunghiular'},
  control('offset','Offset CH1',-1,1,.1,0,'V'),control('phase','Defazaj CH2',-180,180,5,90,'°'),
  {...control('window','Fereastră afișată',5,50,5,25,'ms'),when:s=>s.view==='Bază de timp'},
  {...select('cursor','Cursoare','Timp',['Timp','Tensiune','Ascunse']),when:s=>s.view==='Bază de timp'},
  {...control('t1','Cursor t₁ · poziție în fereastră',0,100,1,20,'%'),when:s=>s.view==='Bază de timp'&&s.cursor==='Timp'},
  {...control('t2','Cursor t₂ · poziție în fereastră',0,100,1,60,'%'),when:s=>s.view==='Bază de timp'&&s.cursor==='Timp'},
  {...control('v1','Cursor U₁',-4,4,.05,-1,'V'),when:s=>s.view==='Bază de timp'&&s.cursor==='Tensiune'},
  {...control('v2','Cursor U₂',-4,4,.05,1,'V'),when:s=>s.view==='Bază de timp'&&s.cursor==='Tensiune'}],
 s=>{
  const c1=t=>s.offset+s.a*scopeWave(s,t/1000),c2=t=>s.a2*scopeWave(s,t/1000,s.phase);
  const metrics=[meter('Perioadă de referință',1000/s.f,'ms'),meter('Vpp CH1',2*s.a,'V'),meter('Minim / maxim CH1',format(s.offset-s.a)+' / '+format(s.offset+s.a)+' V'),meter('Avans CH2',s.phase/360/s.f*1000,'ms')];
  if(s.kind==='Dreptunghiular')metrics.push(meter('Durata nivelului superior',10*s.duty/s.f,'ms'));
  const voltageDiv=1;
  if(s.view==='X–Y'){
   metrics.push(meter('Scară CH1',voltageDiv,'V/div'),meter('Scară CH2',voltageDiv,'V/div'));
   const points=Array.from({length:501},(_,i)=>{const t=1000*i/(500*s.f);return [c1(t),c2(t)];});
   return {plot:{...chart('CH1 (V)','CH2 (V)',[series('Trasă X–Y',points,s.kind==='Dreptunghiular'?'point':'line')],[-4,4,-4,4]),grid:[8,8],square:true},metrics};
  }
  metrics.push(meter('Scară orizontală',s.window/10,'ms/div'),meter('Scară verticală',voltageDiv,'V/div'));
  const traces=[series('CH1',sample(0,s.window,c1,1001)),series('CH2',sample(0,s.window,c2,1001))];
  if(s.cursor==='Timp'){
   const a=s.window*s.t1/100,b=s.window*s.t2/100,dt=Math.abs(b-a);
   traces.push(series('Cursor t₁',[[a,-4],[a,4]],'dash'),series('Cursor t₂',[[b,-4],[b,4]],'dash'));
   metrics.push(meter('t₁ / t₂',format(a)+' / '+format(b)+' ms'),meter('|Δt| între cursoare',dt,'ms'),meter('1 / |Δt|',dt>0?format(1000/dt)+' Hz':'—'));
  }
  if(s.cursor==='Tensiune'){
   traces.push(series('Cursor U₁',[[0,s.v1],[s.window,s.v1]],'dash'),series('Cursor U₂',[[0,s.v2],[s.window,s.v2]],'dash'));
   metrics.push(meter('|ΔU| între cursoare',Math.abs(s.v2-s.v1),'V'));
  }
  return {plot:{...chart('t (ms)','U (V)',traces,[0,s.window,-4,4]),grid:[10,8]},metrics};
 },'Cu 100 Hz și o fereastră de 25 ms, aliniază cursoarele de timp la două maxime consecutive ale CH1. Compară cu perioada de referință, apoi treci în X–Y și modifică defazajul.');

const fftWindows=['Dreptunghiulară','Hann'];
const fftViews=['Spectru','Detaliu în jurul fundamentalei','Semnal în timp'];
add('spectru','signals','Semnal în timp și spectru',
 'Urmărește ce se întâmplă cu 256 de eșantioane capturate în 250 ms. În spectru, liniile FFT sunt la multipli de 4 Hz. Cu un sinus poți muta frecvența între două linii ca să vezi scurgerea spectrală.',
 'Tₒᵦₛ = N/fₛ   ·   Δf = fₛ/N   ·   A[k] = 2|X[k]|/Σw[n] pentru 0 < k < N/2, cu X = FFT(x·w)',
 ['Generator','Eșantionare','Fereastră de analiză','FFT unilaterală'],
 [select('kind','Formă','Dreptunghiular',waves),control('bin','Indicele liniei FFT de referință',1,12,1,5),
  {...control('detune','Abatere față de linia de referință',-.5,.5,.05,0,'× Δf'),when:s=>s.kind===waves[0]},
  control('a','Amplitudinea semnalului',.2,2,.1,1,'V'),select('window','Fereastră FFT',fftWindows[0],fftWindows),
  select('view','Vizualizare',fftViews[0],fftViews)],
 s=>{
  const n=256,fs=1024,df=fs/n,duration=1000*n/fs,reference=s.bin;
  const detune=s.kind===waves[0]?s.detune:0,cycles=reference+detune,f=cycles*df;
  const hann=s.window===fftWindows[1];
  const weights=Array.from({length:n},(_,i)=>hann ? .5*(1-Math.cos(tau*i/n)) : 1);
  const gain=weights.reduce((sum,w)=>sum+w,0)/n;
  const data=weights.map((_,i)=>s.a*signal(s.kind,f,i/fs,.1));
  const weighted=data.map((value,i)=>value*weights[i]);
  const spectrum=fftMagnitude(weighted).slice(0,65).map((value,k)=>[k*df,value/gain]);
  const peak=spectrum.reduce((max,bin)=>bin[1]>max[1]?bin:max);
  const rows=spectrum.slice(Math.max(0,reference-2),reference+3);
  const metrics=[meter('Fundamentală',f,'Hz'),meter('Perioade în fereastră',cycles),
   meter('Pas în frecvență',df,'Hz'),meter('Frecvența maximului FFT',peak[0],'Hz'), meter('Amplitudinea maximului FFT',peak[1],'V',5)];
  if(detune===0)metrics.push(meter('Armonica a 3-a',spectrum[3*reference][1],'V'));
  let plot;
  if(s.view===fftViews[2]){
   const inTime=values=>values.map((v,i)=>[1000*i/fs,v]);
   const traces=[series('Eșantioane capturate',inTime(data))];
   if(hann)traces.push(series('Eșantioane ponderate cu Hann',inTime(weighted)));
   plot=chart('t (ms)','U (V)',traces,[0,duration,-2.2,2.2]);
  }else if(s.view===fftViews[1]){
   const first=Math.max(0,reference-4),last=reference+4,visible=spectrum.slice(first,last+1);
   const traces=[series('Linii FFT',visible,'stem')];
   if(detune!==0)traces.push({...series('Frecvența sinusului',[[f,0],[f,2.65]],'dash'),color:'#d2bde9'});
   plot={...chart('f (Hz)','Amplitudine la vârf (V)',traces,[first*df,last*df,0,2.65]),xTicks:visible.map(([freq])=>freq)};
  }else{
   plot=chart('f (Hz)','Amplitudine la vârf (V)',[series('Linii FFT',spectrum,'stem')],[0,256,0,2.65]);
  }
  const note=hann?'Hann reduce contribuțiile din liniile îndepărtate pentru un ton între linii și lărgește lobul principal. Împărțirea la media ponderilor corectează amplitudinea unui sinus centrat pe o linie FFT.':
   detune!==0?'Sinusul are un număr fracționar de perioade în fereastră. Contribuția sa apare în mai multe linii FFT. Compară cu Hann și urmărește liniile mai îndepărtate de ton.':
   s.kind===waves[0]?'Fereastra conține un număr întreg de perioade. Cu fereastra dreptunghiulară, amplitudinea sinusului se regăsește pe linia FFT corespunzătoare.':
   'Forma semnalului produce armonici. Compară amplitudinea la 3f₀ pentru cele trei forme de undă, la același f₀ și același vârf.';
  return {plot,metrics,note,spectral:{f,rows,peak},
   flowValues:[format(f)+' Hz',n+' probe · '+format(fs)+' probe/s',s.window+' · '+format(duration)+' ms', 'Δf = '+format(df)+' Hz']};
 },'Compară formele la 20 Hz. Apoi vezi ce se întâmplă la 22 Hz și schimbă fereastra între dreptunghiulară și Hann. Urmărește și eșantioanele în timp.');

const foldFrequency=(f,fs)=>f-Math.round(f/fs)*fs;

add('alias','signals','Eșantionare și aliasing',
 'Compară semnalul analogic și punctele păstrate prin eșantionare. Linia întreruptă reprezintă un sinus echivalent la eșantioane.',
 'f_alias = |f − rotunjire(f/fₛ)·fₛ|   ·   f_N = fₛ/2',
 ['Semnal analogic','Ceas de eșantionare','Eșantioane','Semnal aparent'],
 [control('f','Frecvența de intrare',10,240,5,90,'Hz'),control('fs','Frecvența de eșantionare',50,400,5,100,'Hz'),control('phase','Fază inițială',0,180,15,0,'°')],
 s=>{
  const fa=foldFrequency(s.f,s.fs);
  const atDc=fa===0,atNyquist=Math.abs(fa)===s.fs/2;
  const phaseTerm=s.phase===180?0:Math.sin(s.phase*Math.PI/180);
  const points=Array.from({length:Math.floor(s.fs*.12)+1},(_,i)=>{
   const y=atDc?phaseTerm:atNyquist?(i%2?-phaseTerm:phaseTerm):signal('Sinusoidal',s.f,i/s.fs,s.phase);
   return [1000*i/s.fs,y];
  });
  const note=atDc?'Toate eșantioanele au aceeași valoare. Faza inițială stabilește nivelul constant.':
   atNyquist?'La două eșantioane pe perioadă, valorile alternează între +sin(φ) și −sin(φ). La 0° sau 180° toate cad pe zero. Schimbă faza și urmărește punctele.':
    'Frecvența aparentă descrie un sinus compatibil cu eșantioanele. La 90 Hz și 100 eșantioane/s, același șir corespunde unui sinus de 10 Hz cu faza ajustată.';
  return {plot:chart('t (ms)','U (V)',[series('Semnal analogic',sample(0,120,t=>signal('Sinusoidal',s.f,t/1000,s.phase),801)),series('Sinus echivalent',sample(0,120,t=>signal('Sinusoidal',fa,t/1000,s.phase),401),'dash'),series('Eșantioane',points,'point')],[0,120,-1.2,1.2]),
   note,metrics:[meter('Frecvență aparentă',Math.abs(fa),'Hz'),meter('Frecvență Nyquist',s.fs/2,'Hz'),
    meter('Regim',s.f<s.fs/2?'Sub Nyquist':s.f===s.fs/2?'La limită':'Cu aliasing'),
    ...(atDc||atNyquist?[meter(atDc?'Nivelul eșantioanelor':'Modulul eșantioanelor',atDc?phaseTerm:Math.abs(phaseTerm),'V')]:[])]};
 },'Setează 90 Hz și 100 Hz. Compară punctele cu sinusul aparent de 10 Hz.');

const aliasStages=['Fără filtru','FTJ înainte de ADC','FTJ după ADC'];
const aliasViews=['Spectru eșantionat','Spectru analogic','Semnal la intrarea ADC','Eșantioane în timp','Harta de repliere'];
const aliasUsefulFrequency=12;
const aliasColors={useful:'#93edcf',interference:'#ffab91',spectrum:'#a8ccff',input:'#f3d577'};

function aliasLowpass(tone,ratio,order){
 return {...tone,amplitude:tone.amplitude/Math.hypot(1,ratio)**order,phase:tone.phase-order*Math.atan(ratio)};
}
function aliasSpectrum(tones){
 const components=new Map();
 for(const {f,amplitude,phase} of tones){
  const [re,im]=components.get(f)||[0,0];
  components.set(f,[re+amplitude*Math.cos(phase),im+amplitude*Math.sin(phase)]);
 }
 return [...components].sort(([first],[second])=>first-second).map(([f,[re,im]])=>[f,Math.hypot(re,im)]);
}

function antiAliasReading(s){
 const nyquist=s.fs/2,analog=s.filter===aliasStages[1],digital=s.filter===aliasStages[2];
 const raw=[{f:aliasUsefulFrequency,amplitude:1,phase:0},{f:s.f,amplitude:s.amp,phase:s.phase*Math.PI/180}];
 const before=analog?raw.map(tone=>aliasLowpass(tone,tone.f/s.fp,s.order)):raw;
 const sampled=before.map(tone=>{
  const signedFrequency=foldFrequency(tone.f,s.fs),f=Math.abs(signedFrequency);
  const phase=signedFrequency<0?-tone.phase:tone.phase;
  if(f===0||f===nyquist){
   const real=tone.amplitude*Math.cos(phase);
   const amplitude=Math.abs(real)<4*Number.EPSILON*tone.amplitude?0:Math.abs(real);
   return {f,amplitude,phase:real<0?Math.PI:0};
  }
  return {...tone,f,phase};
 });
 const after=digital?sampled.map(tone=>{
  if(tone.f===nyquist)return {...tone,amplitude:0,phase:0};
  const ratio=Math.tan(Math.PI*tone.f/s.fs)/Math.tan(Math.PI*s.fp/s.fs);
  return aliasLowpass(tone,ratio,s.order);
 }):sampled;
 const collision=after[1].f===after[0].f&&s.amp>0;
 return {raw,before,sampled,after,nyquist,analog,digital,collision,spectrum:aliasSpectrum(after)};
}

function antiAliasFoldingPlot(s,reading){
 const {raw,sampled,nyquist}=reading,max=180;
 const points=new Set([0,max,...raw.map(tone=>tone.f)]);
 for(let f=nyquist;f<max;f+=nyquist)points.add(f);
 const curve=[...points].sort((a,b)=>a-b).map(f=>[f,Math.abs(foldFrequency(f,s.fs))]);
 return chart('Frecvență la intrarea ADC (Hz)','Frecvență aparentă (Hz)',[
  {...series('Replierea frecvențelor',curve),color:aliasColors.spectrum},
  {...series('Frecvența Nyquist',[[0,nyquist],[max,nyquist]],'dash'),color:aliasColors.input},
  ...(reading.collision?[{...series('Aceeași frecvență aparentă · '+format(sampled[0].f)+' Hz',
   [[raw[0].f,sampled[0].f],[raw[1].f,sampled[1].f]],'dash'),color:'#e9aee7'}]:[]),
  {...series('Ton util',[[raw[0].f,sampled[0].f]],'point'),color:aliasColors.useful},
  {...series('Ton perturbator',[[raw[1].f,sampled[1].f]],'point'),color:aliasColors.interference}
 ],[0,185,0,125]);
}

function antiAliasPlot(s,reading){
 const {raw,before,sampled,after,analog,digital,spectrum}=reading;
 const [useful,interference]=after,{useful:green,interference:coral,spectrum:blue}=aliasColors;
 const waveform=({amplitude,f,phase},t)=>amplitude*Math.cos(tau*f*t/1000+phase);
 const total=(tones,t)=>waveform(tones[0],t)+waveform(tones[1],t);
 const trace=(label,points,mode,color)=>({...series(label,points,mode),color});
 const samples=tones=>Array.from({length:Math.floor(s.fs/4)+1},(_,i)=>{
  const t=1000*i/s.fs;
  return [t,total(tones,t)];
 });
 switch(s.view){
  case aliasViews[4]:
   return antiAliasFoldingPlot(s,reading);
  case aliasViews[1]:
   return chart('Frecvență (Hz)','Amplitudine (V)',[
    trace('Componente analogice înainte de filtru',raw.map(tone=>[tone.f,tone.amplitude]),'stem',blue),
    trace('Util la intrarea ADC',[[before[0].f,before[0].amplitude]],'point',green),
    trace('Perturbație la intrarea ADC',[[before[1].f,before[1].amplitude]],'point',coral)
   ],[0,185,0,1.65]);
  case aliasViews[2]:
   return chart('t (ms)','U (V)',[
    trace('Semnal plus perturbație',sample(0,250,t=>total(raw,t),1201),analog?'dash':'line',blue),
    ...(analog?[trace('După FTJ analogic',sample(0,250,t=>total(before,t),1201),'line',green)]:[]),
    trace('Eșantioane înainte de filtrul digital',samples(sampled),'point',coral)
   ],[0,250,-2.55,2.55]);
  case aliasViews[3]:
   return chart('t (ms)','U (V)',[
    trace('Util la aceeași etapă',sample(0,250,t=>waveform(useful,t)),'dash',green),
    ...(digital?[trace('Eșantioane înainte de FTJ digital',samples(sampled),'point',blue)]:[]),
    trace('Eșantioane la ieșire',samples(after),'point',coral)
   ],[0,250,-2.55,2.55]);
  default:
   return chart('Frecvență discretă (Hz)','Amplitudine (V)',[
    trace(digital?'Spectru înainte de FTJ digital':'Spectrul semnalului discret',digital?aliasSpectrum(sampled):spectrum,'stem',blue),
    ...(digital?[trace('Spectru după FTJ digital',spectrum,'stem',aliasColors.input)]:[]),
    trace('Contribuția utilă din model',[[useful.f,useful.amplitude]],'point',green),
    trace('Contribuția perturbatoare din model',[[interference.f,interference.amplitude]],'point',coral)
   ],[0,125,0,2.6]);
 }
}

add('anti-alias','digital','Filtrarea anti-aliasing înainte de ADC',
 'Urmărește un cosinus de 12 Hz și o perturbație reglabilă de-a lungul lanțului. Compară locul filtrului, frecvența aparentă și amplitudinile după eșantionare. Modelul folosește un eșantionator ideal în regim staționar.',
 'f_alias = |f − rotunjire(f/fₛ)·fₛ|   ·   FTJ analogic: H = (1 + j·f/fp)⁻ᵐ   ·   FTJ digital: f/fp se înlocuiește cu tan(π·f/fₛ)/tan(π·fp/fₛ)',
 ['Semnal analogic','Filtru analogic','Eșantionare','Filtru digital','Frecvențe la ieșire'],
 [select('view','Grafic',aliasViews[0],aliasViews),select('filter','Filtrare',aliasStages[0],aliasStages),
  control('f','Frecvența perturbației',35,180,1,88,'Hz'),control('fs','Frecvența de eșantionare',50,240,5,100,'Hz'),
  control('amp','Amplitudinea perturbației',0,1.5,.05,.8,'V'),control('phase','Faza inițială a perturbației',0,360,5,0,'°'),
  {...control('fp','Frecvența polului',4,24,1,20,'Hz'),when:s=>s.filter!==aliasStages[0]},
  {...control('order','Ordinul FTJ',1,2,1,2),when:s=>s.filter!==aliasStages[0]}],
 s=>{
  const reading=antiAliasReading(s),{after,nyquist,analog,digital,collision}=reading,[useful,unwanted]=after;
  const ratio=unwanted.amplitude/useful.amplitude;
  const note=s.amp===0?'Perturbația are amplitudine zero. Mărește-i amplitudinea ca să urmărești contribuția ei.':
   collision?'Ambele contribuții apar la 12 Hz și se adună ținând cont de fază. Punctele colorate separă contribuțiile cunoscute în model. Un filtru digital aplică același răspuns ambelor.':
   'Componentele ocupă frecvențe distincte după eșantionare. Un filtru digital poate atenua perturbația dacă frecvența ei aparentă cade în afara benzii utile.';
  const filterLabel=format(s.fp)+' Hz · ordin '+s.order;
  return {plot:antiAliasPlot(s,reading),antiAlias:reading,note,
   design:{useful:useful.amplitude,interferencePercent:100*ratio},
   flowValues:['12 Hz + '+format(s.f)+' Hz',analog?filterLabel:'Ocolit',format(s.fs)+' eșantioane/s',digital?filterLabel:'Ocolit',
    s.amp===0?'12 Hz':collision?'12 Hz · suprapunere':'12 Hz și '+format(unwanted.f)+' Hz'],
   metrics:[meter('Frecvență Nyquist',nyquist,'Hz'),meter('Frecvența perturbatoare la intrare',s.f,'Hz'),
    meter('Frecvența perturbatoare în eșantioane',unwanted.f,'Hz'),meter('Amplitudine utilă la ieșire',useful.amplitude,'V',5),
    meter('Amplitudine perturbatoare la ieșire',unwanted.amplitude,'V',5),meter('Perturbație / util la ieșire',100*ratio,'%',3)]};
 },'Pornește cu 88 Hz și 100 eșantioane/s. Compară raportul perturbație/util fără filtru, cu FTJ analogic și cu FTJ digital. Apoi mărește frecvența de eșantionare la 200 Hz și urmărește frecvența aparentă.');

const rmsPulse='Impulsuri bipolare';
const rmsViews=['Compară indicațiile','Redresare și mediere','Pătrare și mediere'];
const rmsSineScale=Math.PI/(2*Math.SQRT2);
const rmsFactors={'Sinusoidal':[.5,2/Math.PI],'Dreptunghiular':[1,1],'Triunghiular':[1/3,.5]};
function rmsValues(s){
 const fraction=s.duty/100;
 const [squareFactor,absoluteFactor]=s.kind===rmsPulse?[fraction,fraction]:rmsFactors[s.kind];
 const meanSquare=s.a**2*squareFactor,meanAbsolute=s.a*absoluteFactor;
 const rms=Math.sqrt(meanSquare),indicated=rmsSineScale*meanAbsolute;
 return {meanSquare,meanAbsolute,rms,indicated,error:100*(indicated/rms-1),crest:s.a/rms};
}
function rmsInput(s){
 const pulse=s.kind===rmsPulse;
 if(!pulse&&s.kind!=='Dreptunghiular')return sample(0,2,t=>s.a*signal(s.kind,1,t),801);
 const points=[];
 for(let half=0;half<4;half++){
  const t=half/2;
  points.push([t,half%2?-s.a:s.a]);
  if(pulse&&s.duty<100)points.push([t+s.duty/200,0]);
 }
 points.push([2,s.a]);
 return points;
}
function rmsPlot(s,r){
 const input=rmsInput(s),mode=s.kind===rmsPulse||s.kind==='Dreptunghiular'?'step':'line';
 const level=(label,value)=>series(label,[[0,value],[2,value]],'dash');
 if(s.view===rmsViews[0]){
  return chart('t/T','U (V)',[series('Semnal',input,mode),level('Valoare RMS',r.rms),
   level('Indicație după redresare și scalare',r.indicated)],[0,2,-4.7,4.7]);
 }
 const squared=s.view===rmsViews[2];
 const trace=input.map(([t,u])=>[t,squared?u*u:Math.abs(u)]);
 const ymax=squared?17:4.5;
 return {...chart('t/T',squared?'U² (V²)':'|U| (V)',[
  series(squared?'Semnal la pătrat':'Semnal redresat',trace,mode),
  level(squared?'Media pătratului':'Media după redresare',squared?r.meanSquare:r.meanAbsolute)
 ],[0,2,0,ymax]),region:[[0,0],[0,ymax],[1,ymax],[1,0]]};
}
add('rms','circuit','RMS și aparat cu redresare medie',
 'Compară două metode ideale de măsurare a tensiunii alternative. Alege forma de undă, apoi urmărește cum fiecare metodă prelucrează același semnal.',
 'U_RMS = √medie(u²)   ·   U_ind = π/(2√2) · medie(|u|)',
 ['Semnal alternativ','Medie pe o perioadă','Indicație în volți'],
 [select('kind','Formă','Dreptunghiular',[...waves,rmsPulse]),select('view','Vizualizare',rmsViews[0],rmsViews),
  control('a','Amplitudine de vârf',.2,4,.1,2,'V'),
  {...control('duty','Fracțiune activă din perioadă',10,100,1,25,'%'),when:s=>s.kind===rmsPulse}],
 s=>{
  const r=rmsValues(s);
  const note=s.view!==rmsViews[0]?'Zona colorată marchează o perioadă completă de mediere. Linia punctată arată media semnalului transformat.':
   s.kind===rmsPulse?'Impulsurile pozitive și negative au aceeași durată. Fracțiunea activă însumează ambele impulsuri dintr-o perioadă.':
    'Valoarea RMS este tensiunea continuă care ar disipa aceeași putere într-o rezistență. Indicația aparatului cu redresare medie folosește un factor stabilit pentru sinus.';
  return {plot:rmsPlot(s,r),note,metrics:[meter('Valoare RMS',r.rms,'V'),meter('Indicație scalată',r.indicated,'V'),
   meter('Eroare relativă',r.error,'%'),meter('Factor de creastă',r.crest),meter('Media după redresare',r.meanAbsolute,'V'),
   meter('Media pătratului',r.meanSquare,'V²')]};
 },'Păstrează același vârf și compară sinusul, dreptunghiul și impulsurile bipolare de 25%. Urmărește semnul erorii aparatului cu redresare medie.');

const indirectViews=['Modulul erorii','Rezistență indicată'];
const indirectLimits=[10,10000];
const indirectAvalError=(rx,rv)=>-100*rx/(rx+rv);
const indirectAmonteError=(rx,ra)=>100*ra/rx;

function indirectReading(s,mode=s.mode){
 const rv=s.rv*1000,aval=mode==='Aval';
 const parallel=s.rx*rv/(s.rx+rv);
 const currentA=s.vs/(s.ra+(aval?parallel:s.rx));
 const voltageA=currentA*s.ra,voltageV=aval?s.vs-voltageA:s.vs;
 const currentV=voltageV/rv,currentX=aval?currentA-currentV:currentA;
 const apparent=voltageV/currentA;
 const corrected=aval?voltageV/(currentA-currentV):apparent-s.ra;
 const error=aval?indirectAvalError(s.rx,rv):indirectAmonteError(s.rx,s.ra);
 return {currentA,currentV,currentX,voltageA,voltageV,sourceCurrent:currentX+currentV,apparent,corrected,error};
}

function indirectErrorPlot(s,aval,amonte,crossover){
 const [low,high]=indirectLimits,rv=s.rv*1000;
 const readings=sample(Math.log10(low),Math.log10(high),x=>10**x);
 const avalColor='#99ebce',amonteColor='#ffb096';
 const traces=[
  {...series('Aval',readings.map(([,r])=>[r,-indirectAvalError(r,rv)])),color:avalColor},
  {...series('Amonte',readings.map(([,r])=>[r,indirectAmonteError(r,s.ra)]),'dash'),color:amonteColor},
  {...series('Aval la Rₓ ales',[[s.rx,-aval.error]],'point'),color:avalColor},
  {...series('Amonte la Rₓ ales',[[s.rx,amonte.error]],'point'),color:amonteColor}
 ];
 if(crossover>=low&&crossover<=high)traces.push(series('Erori egale în modul',[[crossover,indirectAmonteError(crossover,s.ra)]],'point'));
 return {...chart('Rₓ (Ω)','Modulul erorii (%)',traces,[low,high,.0001,200]),logAxes:true};
}

add('indirect','circuit','Rezistență prin metoda voltmetru–ampermetru',
 'Compară cele două poziții ale voltmetrului pentru aceeași rezistență necunoscută. Schema și tabelul arată cum rezistențele interne ale aparatelor modifică raportul U/I.',
 'Aval: R_ind = Rₓ ∥ Rᵥ   ·   Amonte: R_ind = Rₓ + Rₐ',
 ['Sursă de c.c.','Citiri la V și A','Raport U/I','Corecție cu Rₐ sau Rᵥ'],
 [select('mode','Montaj afișat','Aval',['Aval','Amonte']),select('view','Grafic',indirectViews[0],indirectViews),
  control('rx','Rezistență necunoscută',...indirectLimits,10,1000,'Ω'),
  control('ra','Rezistența ampermetrului',.05,10,.05,1,'Ω'),control('rv','Rezistența voltmetrului',1,100,1,10,'kΩ'),
  control('vs','Tensiune sursă',1,12,.5,5,'V')],
 s=>{
  const aval=indirectReading(s,'Aval'),amonte=indirectReading(s,'Amonte');
  const chosen=s.mode==='Aval'?aval:amonte,rv=s.rv*1000;
  // Rₓ² = Rₐ(Rₓ + Rᵥ) la egalitatea modulelor celor două erori.
  const crossover=(s.ra+Math.sqrt(s.ra*s.ra+4*s.ra*rv))/2;
  const showError=s.view!==indirectViews[1];
  const span=s.rx*1.35;
  const plot=showError?indirectErrorPlot(s,aval,amonte,crossover):chart('Rₓ (Ω)','R indicată (Ω)',[
   series('Ideal',[[0,0],[span,span]],'dash'),series('Aval',sample(0,span,r=>r*rv/(r+rv))),
   series('Amonte',sample(0,span,r=>r+s.ra)),series('Măsurare',[[s.rx,chosen.apparent]],'point')
  ]);
  const note=showError?'Ambele axe sunt logaritmice. Sub pragul de egalitate, aval are eroarea de metodă mai mică în modul. Peste prag, amonte are eroarea mai mică. Semnele se văd în tabel.':
   'Raportul U/I subestimează Rₓ în aval și supraestimează Rₓ în amonte. Linia ideală corespunde raportului neafectat de aparate.';
  return {plot,note,flowValues:[format(s.vs)+' V',format(chosen.voltageV)+' V · '+format(chosen.currentA*1000)+' mA',
   format(chosen.apparent)+' Ω',format(chosen.corrected)+' Ω'],
   metrics:[meter('U citită',chosen.voltageV,'V'),meter('I citit',chosen.currentA*1000,'mA'),
    meter('R indicată',chosen.apparent,'Ω'),meter('R corectată',chosen.corrected,'Ω'),
    meter('Eroare relativă',signed(chosen.error,4)+' %'),meter('Prag de egalitate al erorilor în modul',crossover,'Ω',2)]};
 },'Compară aval și amonte la 100 Ω și la 8 kΩ cu aceleași aparate. Schimbă montajul și urmărește ce parte din circuit contribuie la citirea fiecărui aparat.');

const dividerModes=['Sarcină conectată','Ieșire în gol'];
const dividerViews=['Transfer în tensiune','Caracteristică în sarcină'];
function dividerReading(s){
 const connected=s.mode===dividerModes[0];
 const seriesR=s.r1+s.rSource,parallel=s.r2*s.load/(s.r2+s.load);
 const leg=connected?parallel:s.r2;
 const gain=leg/(seriesR+leg),withLoad=parallel/(seriesR+parallel),openGain=s.r2/(seriesR+s.r2);
 const current=s.vin/(seriesR+leg),voltage=s.vin*gain,input=s.vin-current*s.rSource;
 const rTh=seriesR*s.r2/(seriesR+s.r2),uTh=s.vin*openGain;
 return {connected,leg,gain,withLoad,openGain,current,voltage,input,rTh,uTh,
  currentR2:voltage/s.r2,currentLoad:connected?voltage/s.load:0,shortCurrent:s.vin/seriesR};
}
function dividerPlot(s,d){
 const chosen=series('Punct ales',[[s.view===dividerViews[0]?s.vin:d.currentLoad,d.voltage]],'point');
 if(s.view===dividerViews[1]){
  return chart('Curent prin sarcină (mA)','Uₒ (V)',[
   series('Uₒ = U_Th − I_sarcină · R_Th',[[0,d.uTh],[d.shortCurrent,0]]),
   series('Punct în gol',[[0,d.uTh]],'point'),chosen
  ],[0,d.shortCurrent>0?1.05*d.shortCurrent:1,0,Math.max(.5,1.08*d.uTh)]);
 }
 return chart('Uₛ (V)','Uₒ (V)',[
  series('Cu sarcina aleasă',[[0,0],[10,10*d.withLoad]],d.connected?'line':'dash'),
  series('Fără sarcină',[[0,0],[10,10*d.openGain]],d.connected?'dash':'line'),chosen
 ],[0,10,0,10]);
}
add('divizor','circuit','Divizor rezistiv și sarcină',
 'Conectează sarcina în paralel cu R₂ și urmărește cum se împarte curentul. Compară tensiunea sursei Uₛ, tensiunea la intrarea divizorului Uᵢ și tensiunea de ieșire Uₒ.',
 'Uᵢ = Uₛ − I₁·R_g   ·   Uₒ = Uᵢ·R_eq/(R₁+R_eq)   ·   Cu sarcină: R_eq = R₂ ∥ R_L',
 ['Sursă de tensiune','Rezistență serie','Ramuri la ieșire','Tensiune de ieșire'],
 [select('mode','Montaj',dividerModes[0],dividerModes),select('view','Vizualizare',dividerViews[0],dividerViews),
  control('r1','R₁',.1,10,.1,1,'kΩ'),control('r2','R₂',.1,10,.1,1,'kΩ'),control('load','Rezistența sarcinii R_L',.1,100,.1,10,'kΩ'),
  control('vin','Tensiunea sursei Uₛ',0,10,.1,5,'V'),control('rSource','Rezistența internă a sursei R_g',0,10,.1,0,'kΩ')],
 s=>{
  const d=dividerReading(s);
  const note=s.view===dividerViews[0]?
   'La rezistențe fixe, Uₒ este proporțională cu Uₛ. Conectarea sarcinii reduce panta. Când R_g = 0, Uᵢ este egală cu Uₛ.':
   'Dreapta Thévenin leagă tensiunea în gol de regimul în sarcină. Modifică R_L ca să deplasezi punctul pe dreaptă, la aceeași tensiune a sursei.';
  return {plot:dividerPlot(s,d),note,flowValues:['Uₛ = '+format(s.vin)+' V','Uᵢ = '+format(d.input,4)+' V',
    d.connected?'I₁ = I₂ + I_L':'I₁ = I₂','Uₒ = '+format(d.voltage,5)+' V'],
   metrics:[meter('Ieșire',d.voltage,'V',6),meter('Intrarea divizorului Uᵢ',d.input,'V',6),meter('Factor de transfer K (Uₒ/Uₛ)',d.gain,'',6),
    meter('R₂ echivalentă',d.leg,'kΩ',6),meter('Curent prin R₁',d.current,'mA',6),meter('Curent prin R₂',d.currentR2,'mA',6),
    meter('Curent prin sarcină',d.currentLoad,'mA',6),meter('Tensiune în gol U_Th',d.uTh,'V',6),meter('Rezistență Thévenin R_Th',d.rTh,'kΩ',6)]};
 },'Cu R₁ = R₂ = R_L = 1 kΩ și R_g = 0, compară ieșirea cu sarcină și în gol. Dublează Uₛ la același montaj și verifică dacă Uₒ se dublează.');

const analogMeterModes=['Ampermetru cu șunt','Voltmetru cu rezistență adițională'];
const analogMeterInputs=['Procent din domeniu','Mărime aplicată'];

function analogMeterRange(s){
 const ammeter=s.mode===analogMeterModes[0],unit=ammeter?'mA':'V',fullScale=ammeter?s.i:s.v;
 const fixedInput=s.inputMode===analogMeterInputs[1];
 const applied=fixedInput?(ammeter?s.appliedI:s.appliedU):fullScale*s.level/100;
 const fraction=applied/fullScale,fullScaleVoltage=s.rm*s.im/1000;
 return {
  ammeter,unit,fullScale,applied,fraction,overRange:applied>fullScale,
  shunt:s.rm*s.im/(s.i-s.im),seriesR:s.v/(s.im/1000)-s.rm,
  inputResistance:ammeter?s.rm*s.im/s.i:s.v/(s.im/1000),
  fullScaleVoltage,mechanismCurrent:s.im*fraction,shuntCurrent:(s.i-s.im)*fraction,
  mechanismVoltage:fullScaleVoltage*fraction,seriesVoltage:(s.v-fullScaleVoltage)*fraction
 };
}

function analogMeterPlot(s,a){
 const {ammeter,fullScale,applied}=a,edge=Math.max(fullScale,applied),plotLimit=edge*1.08;
 const fullScaleParts=ammeter?[s.im,s.i-s.im]:[a.fullScaleVoltage,s.v-a.fullScaleVoltage];
 const names=ammeter?['Curent total','Curent prin mecanism','Curent prin șunt']:
  ['Tensiune aplicată','Tensiune pe mecanism','Tensiune pe rezistența adițională'];
 const maximums=[fullScale,...fullScaleParts];
 const traces=names.map((label,i)=>series(label,[[0,0],[edge,edge*maximums[i]/fullScale]],i===0?'dash':'line'));
 traces.push({...series('Capăt de scară',[[fullScale,0],[fullScale,plotLimit]],'dash'),color:'#d2bde9'},
  series('Puncte la intrarea aleasă',maximums.map(maximum=>[applied,a.fraction*maximum]),'point'));
 return chart(ammeter?'Curent aplicat (mA)':'Tensiune la intrare (V)',ammeter?'Curent (mA)':'Tensiune (V)',traces,[0,plotLimit,0,plotLimit]);
}

add('aparate','circuit','Extinderea domeniului unui aparat analogic',
 'Urmărește acul și mărimile din circuitul cu șunt sau cu rezistență adițională. În modul Mărime aplicată poți păstra aceeași intrare când schimbi domeniul.',
 'Rș = Rm·Iₘ,FS/(I_d−Iₘ,FS)   ·   Ra = U_d/Iₘ,FS−Rm   ·   fracție din scară = Iₘ/Iₘ,FS',
 ['Intrare','Șunt în paralel sau rezistență în serie','Indicație'],
 [select('mode','Montaj',analogMeterModes[0],analogMeterModes),
  control('rm','Rezistența mecanismului',10,500,10,100,'Ω'),
  control('im','Curent la capăt de scară',.1,3,.1,1,'mA'),
  {...control('i','Domeniu ampermetru',5,100,1,20,'mA'),when:s=>s.mode===analogMeterModes[0]},
  {...control('v','Domeniu voltmetru',2,30,1,10,'V'),when:s=>s.mode===analogMeterModes[1]},
  select('inputMode','Reglajul intrării',analogMeterInputs[0],analogMeterInputs),
  {...control('level','Procent din domeniul extins',0,100,1,100,'%'),when:s=>s.inputMode===analogMeterInputs[0]},
  {...control('appliedI','Curent aplicat',0,120,.1,5,'mA'),when:s=>s.inputMode===analogMeterInputs[1]&&s.mode===analogMeterModes[0]},
  {...control('appliedU','Tensiune aplicată',0,36,.1,8,'V'),when:s=>s.inputMode===analogMeterInputs[1]&&s.mode===analogMeterModes[1]}],
 s=>{
  const a=analogMeterRange(s);
  const metrics=a.ammeter?[
   meter('Rezistență șunt',a.shunt,'Ω'),meter('Curent total',a.applied,'mA'),meter('Curent prin mecanism',a.mechanismCurrent,'mA'),
   meter('Curent prin șunt',a.shuntCurrent,'mA'),meter('Tensiune la borne',1000*a.mechanismVoltage,'mV')
  ]:[
   meter('Rezistență adițională',a.seriesR,'Ω'),meter('Tensiune aplicată',a.applied,'V'),meter('Tensiune pe mecanism',a.mechanismVoltage,'V'),
   meter('Tensiune pe rezistența adițională',a.seriesVoltage,'V'),meter('Curent în serie',a.mechanismCurrent,'mA')
  ];
  const indication=a.overRange?'Peste domeniu':format(a.applied)+' '+a.unit;
  metrics.push(meter('Rezistență la intrarea aparatului',a.inputResistance,'Ω'),
   meter('Indicație pe scară',a.overRange?'Peste domeniu':format(100*a.fraction,2)+' %'));
  const note=a.overRange?'Intrarea depășește domeniul. Acul este desenat la capătul scării, iar graficul continuă calculul electric ideal al curenților și tensiunilor.':
   a.ammeter?'Curentul se împarte între cele două ramuri, care au aceeași tensiune la borne. Rș se dimensionează pentru I_d și Iₘ,FS.':
    'Același curent trece prin rezistența adițională și mecanism. În formula pentru Ra, exprimă curentul Iₘ,FS în amperi.';
  return {plot:analogMeterPlot(s,a),note,metrics,analogMeter:a,
   flowValues:[format(a.applied)+' '+a.unit,a.ammeter?'Rș = '+format(a.shunt)+' Ω':'Ra = '+format(a.seriesR)+' Ω',indication]};
 },'Păstrează curentul de 5 mA și compară domeniile de 10 și 20 mA. Apoi păstrează tensiunea de 8 V și compară domeniile de 5 și 10 V.');

const dmmViews=['Trepte de afișare','Termenii specificației'];
const dmmInputStep=.0001;

function dmmReading(s){
 const span=Number(s.n==='6000'?s.range6000:s.range),n=Number(s.n);
 const countsPerVolt=n/span,decimalPlaces=Math.log10(countsPerVolt),step=1/countsPerVolt;
 // Intrarea se reglează în trepte de 0,1 mV. Calculăm și pragurile în aceste unități întregi.
 const inputTicks=Math.round(Math.abs(s.v)/dmmInputStep),codeTicks=Math.round(step/dmmInputStep);
 const code=Math.floor((inputTicks+codeTicks/2)/codeTicks);
 const count=s.v<0&&code!==0?-code:code,ok=code<n,indication=count/countsPerVolt;
 const percentage=s.p*Math.abs(indication)/100,digits=s.d*step;
 const formatted=ok?indication.toLocaleString('ro-RO',{minimumFractionDigits:decimalPlaces,maximumFractionDigits:decimalPlaces}):'OL';
 return {span,n,step,count,ok,indication,percentage,digits,limit:percentage+digits,
  formatted,threshold:(n-.5)/countsPerVolt,maxReading:(n-1)/countsPerVolt};
}

function dmmStepsPlot(s,reading){
 const {n,step,count,threshold,ok,indication}=reading,maxCount=n-1;
 const center=clamp(count,-maxCount,maxCount),first=Math.max(-maxCount,center-4),last=Math.min(maxCount,center+4);
 const points=[];
 for(let code=first;code<=last;code++){
  points.push([(code-.5)*step,code*step],[(code+.5)*step,code*step]);
 }
 const atNegativeLimit=first===-maxCount,atPositiveLimit=last===maxCount;
 const xmin=atNegativeLimit?-threshold-2*step:points[0][0];
 const xmax=atPositiveLimit?threshold+2*step:points.at(-1)[0];
 const ymin=(first-1)*step,ymax=(last+1)*step;
 const traces=[series('Indicație în trepte',points)];
 if(ok)traces.push(series('Punct măsurat',[[s.v,indication]],'point'));
 if(atNegativeLimit)traces.push(series('Prag OL negativ',[[-threshold,ymin],[-threshold,ymax]],'dash'));
 if(atPositiveLimit)traces.push(series('Prag OL pozitiv',[[threshold,ymin],[threshold,ymax]],'dash'));
 return chart('Intrare (V)','Indicație (V)',traces,[xmin,xmax,ymin,ymax]);
}

function dmmSpecificationPlot(s,reading){
 const {digits,maxReading,ok,indication,limit}=reading;
 const slope=1000*s.p/100,digitsMv=1000*digits;
 const percentageAtMax=slope*maxReading,totalAtMax=percentageAtMax+digitsMv;
 const traces=[
  series('Termen procentual',[[0,0],[maxReading,percentageAtMax]]),
  series('Termen din cifre',[[0,digitsMv],[maxReading,digitsMv]],'dash'),
  series('Limită totală ±',[[0,digitsMv],[maxReading,totalAtMax]])
 ];
 const crossing=digitsMv/slope;
 if(crossing<=maxReading)traces.push(series('Termeni egali',[[crossing,digitsMv]],'point'));
 if(ok)traces.push(series('Limita la citirea curentă',[[Math.abs(indication),1000*limit]],'point'));
 return chart('Modulul indicației (V)','Modulul limitei (mV)',traces,[0,maxReading,0,1.08*totalAtMax]);
}

add('multimetru','circuit','Multimetru digital și domeniu',
 'Compară două multimetre didactice de c.c. Numărul de counts și domeniul ales stabilesc pasul afișajului. În model, OL apare când rotunjirea cere un cod al cărui modul depășește maximul.',
 'Pas = domeniu/counts   ·   Limită = p·|indicație|/100 + d·pas',
 ['Intrare','Domeniu','Cuantizare afișaj','Indicație'],
 [select('view','Grafic',dmmViews[0],dmmViews),select('n','Număr de counts','2000',['2000','6000']),
  {...select('range','Domeniu nominal (V)','20',['2','20','200']),when:s=>s.n==='2000'},
  {...select('range6000','Domeniu nominal (V)','60',['6','60','600']),when:s=>s.n==='6000'},
  control('v','Tensiune aplicată',-24,24,dmmInputStep,1.2345,'V'),
  control('p','Termen procentual',.1,2,.1,.5,'%'),control('d','Cifre la ultima poziție',1,10,1,2)],
 s=>{
  const reading=dmmReading(s),{ok,formatted,step,limit,n,threshold}=reading;
  const specification=s.view===dmmViews[1];
  const note=specification?'Cifrele adaugă aceeași contribuție pe domeniul ales. Termenul procentual crește odată cu modulul indicației. Cele două contribuții se adună.':
   'Graficul mărește zona din jurul citirii sau al pragului OL. La jumătate de pas, indicația se rotunjește către codul cu modul mai mare.';
  return {plot:specification?dmmSpecificationPlot(s,reading):dmmStepsPlot(s,reading),note,
   metrics:[meter('Indicație',ok?formatted+' V':'OL'),meter('Pas de afișare',step,'V',3),
    meter('Limită ±',ok?format(limit,6)+' V':'—'),meter('Ultimul cod (modul)',n-1),meter('Prag OL (modulul intrării)',threshold,'V',4)]};
 },'La 4,7 V, compară domeniile de 2 V și 20 V pentru 2000 de counts, apoi domeniul de 6 V pentru 6000 de counts. Alege graficul specificației și urmărește ce termen se schimbă atunci când modifici tensiunea.');

const rlcViews=['Modulul impedanței','Raportul Uᵣ/Uₛ în frecvență','Urme de osciloscop'];
const rlcProbeModes=['Reglaj manual','Exact la rezonanță'];
const rlcFrequencyLimits=[50,2500];
const rlcBandLevel=Math.SQRT1_2;

function rlcImpedance(resistance,inductance,capacitance,f,f0){
 const omega=tau*f,inductive=omega*inductance;
 const capacitive=f===f0?-inductive:-1/(omega*capacitance);
 const reactive=inductive+capacitive,phase=Math.atan2(reactive,resistance)*180/Math.PI;
 return {inductive,capacitive,reactive,phase,magnitude:Math.hypot(resistance,reactive)};
}

function rlcFrequencyPlot(s,rlc){
 const {at,f,f0,z,edges}=rlc,[min,max]=rlcFrequencyLimits;
 const responseOnR=s.view===rlcViews[1];
 const low=responseOnR?0:min;
 const plotValue=responseOnR?f=>f===0?0:s.r/at(f).magnitude:f=>at(f).magnitude;
 const frequencies=new Set([...sample(low,max,x=>x).map(([x])=>x),f,f0]);
 const visibleEdges=edges.filter(edge=>edge<=max);
 if(responseOnR)visibleEdges.forEach(edge=>frequencies.add(edge));
 const curve=[...frequencies].sort((a,b)=>a-b).map(freq=>[freq,plotValue(freq)]);
 const traces=[series(responseOnR?'Raportul amplitudinilor':'Impedanță',curve)];
 if(responseOnR){
  traces.push(series('Nivelul la −3 dB',[[low,rlcBandLevel],[max,rlcBandLevel]],'dash'));
  traces.push(series('Limite de bandă',visibleEdges.map(freq=>[freq,rlcBandLevel]),'point'));
 }
 traces.push(series('Rezonanță',[[f0,responseOnR?1:s.r]],'point'));
 if(f!==f0)traces.push(series('Frecvență sondată',[[f,responseOnR?s.r/z.magnitude:z.magnitude]],'point'));
 if(!responseOnR)return chart('f (Hz)','|Z| (Ω)',traces);
 const bandRight=Math.min(max,edges[1]);
 return {...chart('f (Hz)','|Uᵣ/Uₛ| (V/V)',traces,[low,max,0,1.1]),
  region:[[edges[0],0],[edges[0],rlcBandLevel],[bandRight,rlcBandLevel],[bandRight,0]]};
}

function rlcTimePlot(s,rlc){
 const {f,z}=rlc,points=Math.max(241,Math.ceil(24*f*s.timeSpan/1000)+1);
 const sine=(t,phase=0)=>signal(waves[0],f,t/1000,phase);
 return chart('t (ms)','U (V)',[
  {...series('CH2 · tensiunea pe R, Uᵣ',sample(0,s.timeSpan,t=>s.r/z.magnitude*sine(t,-z.phase),points)),color:'#ffab91'},
  {...series('CH1 · tensiunea sursei Uₛ',sample(0,s.timeSpan,t=>sine(t),points),'dash'),color:'#93edcf'}
 ],[0,s.timeSpan,-1.1,1.1]);
}

const lowResistanceWiring=['Două fire','Patru fire (Kelvin)'];
const lowResistanceViews=['Cronograma capturilor','Eroarea în funcție de al doilea interval'];
const lowResistanceCaptureLabels=['V₁ (+I)','V₂ (−I)','V₃ (+I)'];
const lowResistanceMethods=['Citire unică','Inversare în două puncte','Delta · intervale presupuse egale','Delta cu interpolare în timp'];
function lowResistanceReading(s){
 const includedLead=s.wiring===lowResistanceWiring[0]?2*s.wire:0;
 const effective=s.resistance+includedLead;
 const emf=t=>s.offset+s.drift*t+s.curvature*t*t;
 const ohmic=effective*s.current;
 const captures=[0,s.gap1,s.gap1+s.gap2].map((time,i)=>{
  const sign=i===1?-1:1,thermal=emf(time),resistive=sign*ohmic;
  return {time,current:sign*s.current,thermal,resistive,voltage:resistive+thermal};
 });
 const [v1,v2,v3]=captures.map(reading=>reading.voltage);
 const fraction=s.gap1/(s.gap1+s.gap2);
 const estimatedPositive=v1+fraction*(v3-v1);
 const indications=[v1/s.current,(v1-v2)/(2*s.current),(v1-2*v2+v3)/(4*s.current),(estimatedPositive-v2)/(2*s.current)];
 return {emf,ohmic,includedLead,captures,indications,fraction,estimatedPositive};
}
function lowResistancePlot(s,r){
 const trace=(label,points,color,mode='line')=>({...series(label,points,mode),color});
 const colors=['#d7c7f1','#f4bd87','#a7c7ff','#9ce4d0'];
 if(s.view===lowResistanceViews[1]){
  const at=t=>lowResistanceReading({...s,gap2:t}).indications.map(value=>value-s.resistance);
  const sweep=sample(.1,1.2,at);
  const max=Math.max(.4,...r.indications.map(value=>Math.abs(value-s.resistance)),
   ...sweep.flatMap(([,errors])=>errors.map(Math.abs)))*1.18;
  return chart('Intervalul Δt₂ (s)','Abaterea față de Rₓ (mΩ)',[
   trace('Eroare zero',[[.1,0],[1.2,0]],'#b9c9d6','dash'),
   ...lowResistanceMethods.map((label,i)=>trace(label,sweep.map(([t,errors])=>[t,errors[i]]),colors[i],i<2?'dash':'line')),
   ...lowResistanceMethods.map((label,i)=>trace('Configurația aleasă · '+label,[[s.gap2,r.indications[i]-s.resistance]],colors[i],'point'))
  ],[.1,1.2,-max,max]);
 }
 const start=-.1,end=2.5;
 const switchTimes=[start,s.gap1/2,s.gap1+s.gap2/2,end];
 const pieces=f=>switchTimes.slice(0,-1).flatMap((t,i)=>sample(t,switchTimes[i+1],x=>f(x,i===1?-1:1),101));
 const thermal=sample(start,end,r.emf,261);
 const max=Math.max(50,r.ohmic+Math.max(...thermal.map(([,value])=>Math.abs(value)),
  ...r.captures.map(reading=>Math.abs(reading.thermal))))*1.14;
 const active=r.captures[lowResistanceCaptureLabels.indexOf(s.capture)];
 return chart('Timp (s)','Tensiune (µV)',[
  trace('Cădere ohmică',pieces((_,sign)=>sign*r.ohmic),'#a7c7ff','dash'),
  trace('Tensiune termoelectrică',thermal,'#f4bd87','dash'),
  trace('Tensiune măsurată',pieces((t,sign)=>sign*r.ohmic+r.emf(t)),'#9ce4d0'),
  trace('Cele trei capturi',r.captures.map(({time,voltage})=>[time,voltage]),'#f4f6fb','point'),
  trace('Captura selectată',[[active.time,active.voltage]],'#f5cd96','point')
 ],[start,end,-max,max]);
}
add('rezistenta-kelvin','circuit','Rezistențe mici · Kelvin, inversarea curentului și metoda delta',
 'Compară traseele de curent și de tensiune. Citește trei capturi +I, −I, +I și urmărește ce se întâmplă cu abaterea dacă deriva se schimbă sau capturile sunt inegal distanțate.',
 'V = I·R_citire + E(t)   ·   R₂ = (V₁ − V₂)/(2I)   ·   R_Δ = (V₁ − 2V₂ + V₃)/(4I)',
 ['Sursă de curent reversibilă','Rezistență și fire','Capturi +I, −I, +I','Estimarea rezistenței'],
 [select('wiring','Conexiune',lowResistanceWiring[1],lowResistanceWiring),
  select('view','Vizualizare',lowResistanceViews[0],lowResistanceViews),
  select('capture','Captură evidențiată',lowResistanceCaptureLabels[0],lowResistanceCaptureLabels),
  control('resistance','Rezistență de referință',1,100,1,10,'mΩ'),
  control('wire','Rezistența fiecărui fir de curent',0,50,1,20,'mΩ'),
  control('current','Modulul curentului de test',1,100,1,20,'mA'),
  control('offset','Tensiune termoelectrică la t = 0',-500,500,5,80,'µV'),
  control('drift','Panta inițială a derivei',-200,200,5,0,'µV/s'),
  control('curvature','Coeficientul termenului în t²',-100,100,5,0,'µV/s²'),
  control('gap1','Intervalul Δt₁ dintre V₁ și V₂',.1,1.2,.05,.5,'s'),
  control('gap2','Intervalul Δt₂ dintre V₂ și V₃',.1,1.2,.05,.5,'s')],
 s=>{
  const r=lowResistanceReading(s),capture=r.captures[lowResistanceCaptureLabels.indexOf(s.capture)];
  return {plot:lowResistancePlot(s,r),lowResistance:r,
   note:'Model cu rezistență constantă, sursă de curent ideală și voltmetru cu impedanță infinită. Tensiunea termoelectrică este E(t) = E₀ + b·t + c·t². Citirile sunt stabilizate la momentele alese. Metoda cu interpolare estimează tensiunea de la +I la momentul capturii V₂ din V₁ și V₃.',
   flowValues:[signed(capture.current)+' mA · '+s.capture,format(s.resistance)+' mΩ · fire incluse '+format(r.includedLead)+' mΩ',
    r.captures.map(point=>signed(point.voltage,4)).join(' / ')+' µV',format(r.indications[3],6)+' mΩ · interpolare'],
   metrics:[meter('Rezistența firelor inclusă în căderea citită',r.includedLead,'mΩ'),
    ...r.captures.map((point,i)=>meter(lowResistanceCaptureLabels[i]+' la '+format(point.time)+' s',signed(point.voltage,6)+' µV')),
    ...r.indications.map((value,i)=>meter(lowResistanceMethods[i],value,'mΩ',6)),
    meter('Abaterea estimării cu interpolare',signed(r.indications[3]-s.resistance,6)+' mΩ')]};
 },'Începe cu montajul Kelvin și E₀ = 80 µV. Activează apoi deriva liniară și mărește numai Δt₂. Verifică de ce media simplă a capturilor pozitive și interpolarea duc la rezultate diferite.');

const frequencyCounterMethods=['Numărare directă','Măsurare reciprocă'];
const frequencyCounterViews=['Cronogramă','Indicație în funcție de fază'];
const frequencyCounterClock=100000;
const counterCeil=x=>Math.ceil(x-1e-9);
function counterEdges(cycles,phase){
 return counterCeil(cycles+phase)-counterCeil(phase);
}
function counterReading(s){
 const reciprocal=s.method===frequencyCounterMethods[1];
 const clock=frequencyCounterClock*(1+s.clockOffset*1e-6);
 const duration=reciprocal?s.periods/s.input:s.gate*frequencyCounterClock/clock;
 const countedFrequency=reciprocal?clock:s.input,cycleCount=duration*countedFrequency;
 const indication=n=>reciprocal?s.periods*frequencyCounterClock/n:n/s.gate;
 const phase=s.phase/100,edges=counterEdges(cycleCount,phase);
 const lower=Math.floor(cycleCount+1e-9),upper=counterCeil(cycleCount);
 const frequency=indication(edges),unrounded=indication(cycleCount);
 return {reciprocal,clock,duration,countedFrequency,cycleCount,phase,edges,lower,upper,frequency,unrounded,indication};
}
function counterWave(frequency,phase,start,end,level){
 const first=Math.floor(start*frequency+phase)*2,last=Math.ceil(end*frequency+phase)*2;
 const highAt=x=>((Math.floor((x*frequency+phase)*2+1e-9)%2+2)%2===0? .7:0)+level;
 const points=[[start,highAt(start)]];
 for(let i=first;i<=last;i++){
  const edge=(i/2-phase)/frequency;
  if(edge<=start||edge>=end)continue;
  points.push([edge,points.at(-1)[1]],[edge,((i%2+2)%2===0?.7:0)+level]);
 }
 points.push([end,points.at(-1)[1]]);
 return points.map(([t,y])=>[t*1000,y]);
}
function counterPlot(s,r){
 const trace=(label,points,color,mode='line')=>({...series(label,points,mode),color});
 if(s.view===frequencyCounterViews[1]){
  const low=r.indication(r.lower)-s.input,high=r.indication(r.upper)-s.input;
  const threshold=100*(1-(r.cycleCount-r.lower));
  const selected=r.frequency-s.input;
  const span=Math.max(Math.abs(low),Math.abs(high),.00001)*1.12;
  const response=r.lower===r.upper?[[0,low],[100,low]]:[[0,low],[threshold,low],[threshold,high],[100,high]];
  return chart('Avans la deschiderea porții (% din perioadă)','Indicație minus referință (Hz)',[
   trace('Eroare zero',[[0,0],[100,0]],'#a7c7ff','dash'),
   trace('Eroare numai din baza de timp',[[0,r.unrounded-s.input],[100,r.unrounded-s.input]],'#f4bd87','dash'),
   trace('Eroare cu numărare întreagă',response,'#9ce4d0'),
   trace('Avans ales',[[s.phase,selected]],'#f4f6fb','point'),
   ...(r.lower===r.upper?[]:[trace('Front inclus la avans 0%',[[0,high]],'#9ce4d0','point')])
  ],[0,100,-span,span]);
 }
 const start=-r.duration*.12,end=r.duration*1.12,width=r.duration*1000;
 const wave=(f,phase,level,label,color)=>f*(end-start)<=26?
  [trace(label,counterWave(f,phase,start,end,level),color)]:
  [trace(label+' · nivel inferior',[[start*1000,level],[end*1000,level]],color,'dash'),
   trace(label+' · nivel superior',[[start*1000,level+.7],[end*1000,level+.7]],color,'dash')];
 const input=wave(s.input,r.reciprocal?0:r.phase,2,'Semnal de intrare','#a7c7ff');
 const clock=r.reciprocal?wave(r.clock,r.phase,0,'Ceas de referință','#f4bd87'):[];
 const admitted=r.edges<=26?Array.from({length:r.edges},(_,i)=>
  [(counterCeil(r.phase)+i-r.phase)*1000/r.countedFrequency,(r.reciprocal?0:2)+.7]):[];
 return chart('Timp față de deschiderea porții (ms)','Nivel logic · benzi decalate pentru vizibilitate',[
  trace('Poartă activă',[[start*1000,1],[0,1],[0,1.7],[width,1.7],[width,1],[end*1000,1]],'#9ce4d0'),
  ...input,...clock,...(admitted.length?[trace('Fronturi numărate',admitted,'#f4f6fb','point')]:[])
 ],[start*1000,end*1000,-.2,2.95]);
}

add('frecventmetru','circuit','Frecvențmetru digital · poartă și bază de timp',
 'Compară numărarea fronturilor într-o poartă fixă cu măsurarea timpului pentru un număr de perioade. Schimbă avansul semnalului și abaterea ceasului de referință.',
 'Direct: f_ind = N_in/T_poartă,nom   ·   Reciproc: f_ind = M·f_ref,nom/N_ref',
 ['Semnal și fronturi','Deschiderea porții','Numărător','Calculul frecvenței'],
 [select('method','Metoda',frequencyCounterMethods[0],frequencyCounterMethods),
  select('view','Vizualizare',frequencyCounterViews[0],frequencyCounterViews),
  control('input','Frecvența de referință a semnalului',1,5000,1,23,'Hz'),
  {...control('gate','Durata nominală a porții',.1,2,.1,.1,'s'),when:s=>s.method===frequencyCounterMethods[0]},
  {...control('periods','Perioade de intrare măsurate',1,10,1,1),when:s=>s.method===frequencyCounterMethods[1]},
  control('phase','Avans la deschiderea porții',0,99,1,25,'%'),
  control('clockOffset','Abaterea bazei de timp',-2000,2000,50,0,'ppm')],
 s=>{
  const r=counterReading(s);
  const low=r.indication(r.lower),high=r.indication(r.upper);
  const possible=[Math.min(low,high),Math.max(low,high)];
  return {plot:counterPlot(s,r),counter:r,
   note:'Numărătorul include frontul de la deschidere și exclude frontul de la închidere. Avansul este fracția din perioada semnalului numărat, respectiv intrarea la metoda directă și ceasul la metoda reciprocă. Ceasul are nominal 100 kHz. Modelul folosește fronturi ideale și o abatere constantă a ceasului.',
   flowValues:[format(s.input)+' Hz',format(r.duration*1000,6)+' ms',format(r.edges)+(r.reciprocal?' fronturi de ceas':' fronturi de intrare'),format(r.frequency,7)+' Hz'],
   metrics:[meter('Frecvența indicată',r.frequency,'Hz',7),meter('Fronturi numărate',r.edges),
    meter('Durata efectivă a porții',r.duration*1000,'ms',6),meter('Ceasul efectiv',r.clock,'Hz',4),
    meter('Indicații posibile la schimbarea avansului',r.lower===r.upper?format(possible[0],7)+' Hz':possible.map(f=>format(f,7)).join(' / ')+' Hz'),
    meter('Eroare din baza de timp',signed(r.unrounded-s.input,7)+' Hz'),
    meter('Eroare din numărarea întreagă',signed(r.frequency-r.unrounded,7)+' Hz'),
    meter('Eroare totală',signed(r.frequency-s.input,7)+' Hz')]};
 },'Pentru 23 Hz și poartă de 0,1 s, compară avansurile de 25% și 85%. Modifică apoi durata porții sau metoda și urmărește ce se întâmplă cu cele două contribuții la eroare.');

add('impedanta','circuit','Impedanța unui circuit RLC serie',
 'Urmărește compensarea reactanțelor în planul complex, apoi compară la osciloscop tensiunea sursei cu tensiunea pe rezistor. Uᵣ este proporțională cu curentul și are aceeași fază cu acesta.',
 'Z = R + j(ωL−1/(ωC))  ·  f₀ = 1/(2π√LC)  ·  |Uᵣ/Uₛ| = R/|Z|  ·  Δf la −3 dB = R/(2πL)',
 ['Generator ideal','Ramură RLC serie','Citire pe R'],
 [control('r','Rezistență',10,300,5,50,'Ω'),control('l','Inductanță',5,100,5,20,'mH'),control('c','Capacitate',1,100,1,10,'µF'),
  select('probe','Frecvență de probă',rlcProbeModes[0],rlcProbeModes),
  {...control('f','Frecvență manuală',rlcFrequencyLimits[0],rlcFrequencyLimits[1],5,355,'Hz'),when:s=>s.probe===rlcProbeModes[0]},
  select('view','Vizualizare',rlcViews[0],rlcViews),
  {...control('timeSpan','Fereastră de timp',2,20,1,10,'ms'),when:s=>s.view===rlcViews[2]}],
 s=>{
  const inductance=s.l/1000,capacitance=s.c/1e6;
  const f0=1/(tau*Math.sqrt(inductance*capacitance)),f=s.probe===rlcProbeModes[1]?f0:s.f;
  const at=freq=>rlcImpedance(s.r,inductance,capacitance,freq,f0),z=at(f);
  const bandwidth=s.r/(tau*inductance),high=Math.hypot(f0,bandwidth/2)+bandwidth/2;
  const edges=[f0**2/high,high];
  const rlc={at,z,f,f0,edges},time=s.view===rlcViews[2],responseOnR=s.view===rlcViews[1];
  const phaseNote=z.reactive<0?'Regim capacitiv. Curentul și Uᵣ sunt în avans față de Uₛ.':
   z.reactive>0?'Regim inductiv. Curentul și Uᵣ sunt în întârziere față de Uₛ.':
   'La rezonanță, reactanțele se compensează. Uₛ și Uᵣ sunt în fază, iar curentul este maxim pentru aceeași tensiune a sursei.';
  const notes=[phaseNote];
  const metrics=[meter('Frecvență sondată',f,'Hz'),meter('Rezonanță',f0,'Hz'),meter('Impedanță',z.magnitude,'Ω'),
   meter('Fază Z (Uₛ față de I)',z.phase,'°'),meter('Curent efectiv',1000*Math.SQRT1_2/z.magnitude,'mA')];
  if(responseOnR){
   notes.push('În banda colorată, amplitudinea Uᵣ este cel puțin 1/√2 din maxim, iar puterea în R este cel puțin jumătate din maxim.');
   if(high>rlcFrequencyLimits[1])notes.push('Limita superioară a benzii depășește domeniul desenat.');
   metrics.push(meter('Limită inferioară la −3 dB',edges[0],'Hz'),meter('Limită superioară la −3 dB',high,'Hz'),
    meter('Lățime de bandă Δf',bandwidth,'Hz'),meter('Factor de calitate Q',f0/bandwidth));
  }else if(time){
   metrics.push(meter('Fază CH2 față de CH1',-z.phase,'°'),meter('Vârf CH2',s.r/z.magnitude,'V'));
  }else{
   metrics.push(meter('Reactanță inductivă',z.inductive,'Ω'),meter('Reactanță capacitivă',z.capacitive,'Ω'),
    meter('Reactanță rezultantă',z.reactive,'Ω'));
  }
  return {plot:time?rlcTimePlot(s,rlc):rlcFrequencyPlot(s,rlc),metrics,note:notes.join(' '),
   rlc:{f,z},flowValues:[format(f)+' Hz · 1 V vârf','|Z| = '+format(z.magnitude,2)+' Ω','Uᵣ = '+format(s.r/z.magnitude,4)+' V vârf']};
 },'Compară urmele la 100 Hz, exact la rezonanță și la 1 kHz. Apoi păstrează L și C și compară lățimea de bandă la 10 și 50 Ω.');

const wheatstoneViews=['Reglaj R₂','Detaliu la nul (R₂)','Variația lui Rₓ'];
const wheatstoneDetectors=['Ideal','Rezistență finită'];
const wheatstoneArmLimits=[100,2000];

function wheatstoneReading(s){
 const leftSum=s.r1+s.r2,rightSum=s.r3+s.rx;
 const leftOpen=s.v*s.r2/leftSum,rightOpen=s.v*s.rx/rightSum;
 const leftResistance=s.r1*s.r2/leftSum,rightResistance=s.r3*s.rx/rightSum;
 // Produsul brațelor dă diferența în gol și păstrează zero exact la egalitate.
 const openVoltage=s.v*(s.r2*s.r3-s.r1*s.rx)/(leftSum*rightSum);
 const thevenin=leftResistance+rightResistance;
 const finite=s.detector===wheatstoneDetectors[1];
 const current=finite?openVoltage/(s.rd+thevenin):0;
 return {left:leftOpen-current*leftResistance,right:rightOpen+current*rightResistance,
  voltage:finite?current*s.rd:openVoltage,openVoltage,current,finite,thevenin,
  balanceRx:s.r2*s.r3/s.r1,balanceR2:s.r1*s.rx/s.r3};
}

function wheatstoneSigned(value){
 return signed(value,value!==0&&Math.abs(value)<.0001?7:4);
}

function wheatstonePlot(s,reading){
 const sweepRx=s.view===wheatstoneViews[2],detail=s.view===wheatstoneViews[1];
 const key=sweepRx?'rx':'r2',label=sweepRx?'Rₓ':'R₂';
 const nullAt=sweepRx?reading.balanceRx:reading.balanceR2;
 const [min,max]=wheatstoneArmLimits,center=clamp(nullAt,min,max);
 const low=detail?Math.max(min,center-10):min,high=detail?Math.min(max,center+10):max;
 const visibleNull=nullAt>=low&&nullAt<=high;
 const xs=new Set(sample(low,high,x=>x).map(([x])=>x));
 if(visibleNull)xs.add(nullAt);
 if(s[key]>=low&&s[key]<=high)xs.add(s[key]);
 const curve=[...xs].sort((a,b)=>a-b).map(x=>[x,wheatstoneReading({...s,[key]:x})]);
 const idealPoints=curve.map(([x,point])=>[x,1000*point.openVoltage]);
 const traces=[series('ΔV = 0',[[low,0],[high,0]],'dash'),
  series('Detector ideal',idealPoints,reading.finite?'dash':'line')];
 if(reading.finite)traces.push(series('Detector cu Rᴅ finită',curve.map(([x,point])=>[x,1000*point.voltage])));
 if(visibleNull)traces.push(series('Echilibru teoretic',[[nullAt,0]],'point'));
 traces.push(series('Valoarea reglată',[[s[key],1000*reading.voltage]],'point'));
 const first=idealPoints[0][1],last=idealPoints.at(-1)[1];
 const yMin=Math.min(0,first,last),yMax=Math.max(0,first,last),margin=.08*(yMax-yMin);
 const plot=chart(label+' (Ω)','Diferență la detector (mV)',traces,[low,high,yMin-margin,yMax+margin]);
 let note=sweepRx?'Păstrează R₂ fixă. Pe măsură ce Rₓ crește, tensiunea din nodul drept crește și ΔV scade.':
  'Păstrează Rₓ fixă. La reglarea lui R₂, echilibrul apare unde diferența traversează zero.';
 if(!visibleNull)note+=' Valoarea teoretică pentru nul este în afara domeniului de reglaj.';
 if(detail)note+=' Fereastra de detaliu rămâne fixă în timp ce reglezi R₂.';
 return {plot,note};
}

add('punte','circuit','Punte Wheatstone',
 'Excitația alimentează două divizoare. Reglează R₂ până când potențialele nodurilor mediane coincid. Poți compara un detector ideal cu unul care preia curent din punte.',
 'ΔV = Vst − Vdr   ·   La nul: R₂·R₃ = R₁·Rₓ   ·   Rₓ = R₂·R₃/R₁',
 ['Excitație Vexc','Braț stâng → Vst','Braț drept → Vdr','Detector ΔV'],
 [select('view','Grafic',wheatstoneViews[0],wheatstoneViews),
  control('v','Excitație',1,10,.1,5,'V'),
  control('r1','R₁',...wheatstoneArmLimits,1,350,'Ω'),control('r2','R₂ reglabil',...wheatstoneArmLimits,1,350,'Ω'),
  control('r3','R₃',...wheatstoneArmLimits,1,350,'Ω'),control('rx','Rₓ',...wheatstoneArmLimits,1,351,'Ω'),
  select('detector','Detector',wheatstoneDetectors[0],wheatstoneDetectors),
  {...control('rd','Rezistența detectorului',50,10000,10,350,'Ω'),when:s=>s.detector===wheatstoneDetectors[1]}],
 s=>{
  const reading=wheatstoneReading(s);
  const {left,right,voltage,current,finite,thevenin,balanceRx,balanceR2}=reading;
  const difference=wheatstoneSigned(voltage*1000)+' mV';
  const metrics=[meter('Vst',left,'V',6),meter('Vdr',right,'V',6),meter('Diferență',difference),
   meter('Rₓ dedusă la nul pentru R₂ setată',balanceRx,'Ω'),meter('R₂ necesară pentru nul',balanceR2,'Ω')];
  if(finite)metrics.push(meter('Curent prin detector',wheatstoneSigned(current*1e6)+' µA'),meter('Rezistența Thévenin a punții',thevenin,'Ω'));
  return {...wheatstonePlot(s,reading),flowValues:[format(s.v)+' V',format(left,6)+' V',format(right,6)+' V',difference],metrics};
 },'Deschide scenariul Rₓ = 420 Ω și reglează R₂ în jurul valorii de 420 Ω. Compară răspunsul detectorului ideal cu cel de 350 Ω, apoi verifică dacă echilibrul apare la aceeași setare.');

const pressureGainPerKpa=20e-6;
const pressureExcitationNominal=5;
const pressureReferenceNominal=2.5;
const pressureModes=['Fixă','Proporțională cu excitația'];
const pressureViews=['Indicația în kPa','Intrarea normalizată a ADC','Abaterea în funcție de temperatură'];
const pressureCompensations=['Dezactivată','Activată'];
const pressureThermalCoefficient=5e-6;

function pressureBridge(p,temperature){
 const imbalance=pressureGainPerKpa*p+pressureThermalCoefficient*(temperature-25);
 const low=350*(1-imbalance),high=350*(1+imbalance);
 return {r1:low,r2:high,r3:high,rx:low,imbalance};
}

function pressureReading(s,excitation=s.excitation,temperature=s.temperature,mode=s.reference){
 const ratiometric=mode===pressureModes[1];
 const {imbalance}=pressureBridge(s.p,temperature);
 const bridge=excitation*imbalance;
 const amplified=s.gain*bridge;
 const reference=ratiometric?excitation/2:pressureReferenceNominal;
 const ratio=ratiometric?2*s.gain*imbalance:amplified/reference;
 const {code,mid,step}=digitize(1+ratio,2,s.bits);
 const clipped=adcOutOfRange(ratio,-1,1);
 const nominalSlope=s.gain*pressureExcitationNominal*pressureGainPerKpa/pressureReferenceNominal;
 const scale=ratiometric?1:excitation/pressureExcitationNominal;
 const excitationError=s.p*(scale-1);
 const thermalError=scale*pressureThermalCoefficient*(temperature-25)/pressureGainPerKpa;
 const raw=clipped?null:(mid-1)/nominalSlope;
 const correction=s.compensation===pressureCompensations[1]?-thermalError:0;
 const indication=clipped?null:raw+correction;
 return {bridge,amplified,reference,ratio,code,clipped,indication,stepKpa:step/nominalSlope,
  excitationError,thermalError,correction,quantizationError:clipped?null:(mid-1-ratio)/nominalSlope};
}

function pressureDesign(s,reading=pressureReading(s)){
 const {ratio,clipped,excitationError,thermalError,correction,stepKpa}=reading;
 return {headroom:100*(1-Math.abs(ratio)),stepKpa,
  errorBound:clipped?null:Math.abs(excitationError+thermalError+correction)+stepKpa/2};
}

function pressureTemperaturePlot(s,chosen){
 const readings=sample(5,65,temperature=>pressureReading(s,s.excitation,temperature));
 const uncompensated=readings.map(([temperature,{excitationError,thermalError,quantizationError}])=>
  [temperature,quantizationError===null?null:excitationError+thermalError+quantizationError]);
 const compensated=readings.map(([temperature,{excitationError,quantizationError}])=>
  [temperature,quantizationError===null?null:excitationError+quantizationError]);
 const traces=[
  {...series('Fără compensarea termică',uncompensated,'line'),color:'#ffab91'},
  {...series('Cu compensare termică',compensated,'line'),color:'#93edcf'},
  {...series('Abatere zero',[[5,0],[65,0]],'dash'),color:'#a8ccff'}
 ];
 if(chosen.indication!==null)traces.push({...series('Citirea aleasă',[[s.temperature,chosen.indication-s.p]],'point'),color:'#f3d577'});
 const bounds=[...uncompensated,...compensated].map(([,value])=>value).filter(value=>value!==null);
 return chart('Temperatura senzorului (°C)','Abaterea presiunii indicate (kPa)',traces,
  [5,65,Math.min(-2,...bounds)-1,Math.max(2,...bounds)+1]);
}

function pressureExcitationPlot(s,chosen){
 const ratioView=s.view===pressureViews[1];
 const y=reading=>ratioView?reading.ratio:reading.indication;
 const traces=pressureModes.flatMap((mode,i)=>{
  const points=sample(3,6,excitation=>y(pressureReading(s,excitation,s.temperature,mode)))
   .filter(([,value])=>value!==null);
  const color=i===0?'#93edcf':'#ffab91';
  return points.length?[{...series('Referință '+mode.toLocaleLowerCase('ro-RO'),points,points.length===1?'point':'line'),color}]:[];
 });
 if(ratioView){
  traces.push({...series('Limită superioară · +1',[[3,1],[6,1]],'dash'),color:'#a8ccff'});
  traces.push({...series('Limită inferioară · −1',[[3,-1],[6,-1]],'dash'),color:'#a8ccff'});
 }else{
  traces.push({...series('Presiunea de referință',[[3,s.p],[6,s.p]],'dash'),color:'#a8ccff'});
 }
 if(y(chosen)!==null)traces.push({...series('Citirea aleasă',[[s.excitation,y(chosen)]],'point'),color:'#f3d577'});
 const axis=ratioView?'Intrare / referință ADC':'Presiune indicată (kPa)';
 const range=ratioView?[3,6,-1.15,2]:[3,6,-10,140];
 return chart('Excitația punții (V)',axis,traces,range);
}

add('presiune-lant','medical','Lanț piezorezistiv de măsurare a presiunii',
 'O membrană deformează cele patru elemente ale unei punți complete. La presiune constantă, modifică excitația și urmărește ieșirea punții, tensiunea amplificată și indicația. Ambele configurații folosesc aceeași pantă nominală la 5 V și 25 °C.',
 'Vd = Vst − Vdr = Vexc·d   ·   d = 20·10⁻⁶ kPa⁻¹·p + 5·10⁻⁶ °C⁻¹·(T − 25 °C)   ·   x_ADC = G·Vd/Vref',
 ['Presiune de referință','Punte piezorezistivă','Amplificare diferențială','ADC bipolar','Indicație'],
 [select('view','Grafic',pressureViews[0],pressureViews),control('p','Presiune diferențială',0,100,.1,50,'kPa'),
  control('excitation','Excitația punții',3,6,.1,4,'V'),select('reference','Referința ADC',pressureModes[0],pressureModes),
  control('temperature','Temperatura senzorului',5,65,1,25,'°C'),control('gain','Câștig diferențial',50,350,10,200,'V/V'),
  control('bits','Rezoluție ADC',6,14,1,12,'biți'),
  select('compensation','Compensarea termică',pressureCompensations[0],pressureCompensations)],
 s=>{
  const chosen=pressureReading(s);
  const plot=s.view===pressureViews[2]?pressureTemperaturePlot(s,chosen):pressureExcitationPlot(s,chosen);
  const pressure=chosen.clipped?'—':format(chosen.indication,3)+' kPa';
  const voltage=format(1000*chosen.bridge,3)+' mV';
  const note=chosen.clipped?'Intrarea a atins sau a depășit limita superioară a ADC-ului. Codul este limitat, iar indicația de presiune este indisponibilă.':
   'Referința fixă este 2,5 V. Cea proporțională este Vexc/2 și anulează efectul variației excitației. Compensarea termică folosește temperatura și coeficientul cunoscut al punții pentru a corecta digital indicația.';
  const plotNote=s.view===pressureViews[2]?' Graficul folosește referința ADC aleasă pentru ambele curbe.':'';
  return {plot,note:note+plotNote,design:pressureDesign(s,chosen),pressureDiagnosis:{...chosen,pressure:s.p,referenceMode:s.reference},
   flowValues:[format(s.p)+' kPa',voltage,format(chosen.amplified,4)+' V',String(chosen.code),pressure],
   metrics:[meter('Ieșirea punții',voltage),meter('Ieșire nominală la 100 kPa','2 mV/V'),
    meter('Intrare ADC',chosen.amplified,'V'),meter('Limite de intrare ADC','±'+format(chosen.reference)+' V'),
    meter('Intrare / referință ADC',chosen.ratio),meter('Cod ADC',String(chosen.code)),
    meter('Presiune indicată',pressure),meter('Abatere față de referință',chosen.clipped?'—':signed(chosen.indication-s.p,3)+' kPa'),
    meter('Pas echivalent în indicație',chosen.stepKpa,'kPa',5),
    meter('Corecție termică aplicată',chosen.clipped?'—':signed(chosen.correction,4)+' kPa')]};
 },'Ține presiunea la 50 kPa și compară 4 V cu 5 V. Comută referința ADC, apoi treci temperatura de la 25 la 45 °C. În graficul normalizat identifică intrarea care trece de +1.');


const spirometrySensitivity=100;
const spirometryDuration=12,spirometryRate=100;
const spirometryModes=['Fără corecție','Zero măsurat fără debit'];
const spirometryViews=['Volum integrat','Debit','Presiune diferențială','Arii sub curba debitului'];
const spirometryWindows=['De la început','Ultimele 2 s','Ultimele 4 s'];
function spirometryFlowAt(t,amplitude){
 return t>2&&t<10&&(t-2)%2!==0?amplitude*Math.sin(tau*(t-2)/4):0;
}
function spirometrySample(s,t,zero){
 const flow=spirometryFlowAt(t,s.amplitude);
 const pressure=spirometrySensitivity*flow;
 const raw=pressure+s.offset;
 return {t,flow,pressure,raw,corrected:raw-zero,indicated:(raw-zero)/s.sensitivity};
}

function spirometryAreas(readings,start,end){
 const regions=[],area={positive:0,negative:0};
 let region;
 function addSegment(a,b){
  if(a[1]===0&&b[1]===0){region=null;return;}
  const sign=a[1]+b[1]>0?'positive':'negative';
  area[sign]+=(a[1]+b[1])*(b[0]-a[0])/2;
  if(region?.sign!==sign){
   region={sign,points:[a,b]};
   regions.push(region);
  }else region.points.push(b);
 }
 for(let i=start+1;i<=end;i++){
  const earlier=readings[i-1],later=readings[i];
  const a=[earlier.t,earlier.indicated],b=[later.t,later.indicated];
  if(a[1]*b[1]<0){
   const crossing=[a[0]+(b[0]-a[0])*a[1]/(a[1]-b[1]),0];
   addSegment(a,crossing);
   addSegment(crossing,b);
  }else addSegment(a,b);
 }
 return {...area,regions:regions.map(({sign,points})=>({
  color:sign==='positive'?'rgba(147,237,207,.32)':'rgba(255,171,145,.40)',
  points:[[points[0][0],0],...points,[points.at(-1)[0],0]]
 }))};
}

function spirometryRun(s){
 // Primul interval al modelului are debit nul, deci media celor 100 citiri măsoară offsetul.
 const zero=s.zero===spirometryModes[1]?Array.from({length:spirometryRate},(_,i)=>
  spirometrySample(s,i/spirometryRate,0).raw).reduce((sum,p)=>sum+p,0)/spirometryRate:0;
 const readings=[];
 let idealVolume=0,volume=0;
 for(let i=0;i<=spirometryDuration*spirometryRate;i++){
  const reading=spirometrySample(s,i/spirometryRate,zero);
  if(i){
   const previous=readings[i-1];
   idealVolume+=(reading.flow+previous.flow)/(2*spirometryRate);
   volume+=(reading.indicated+previous.indicated)/(2*spirometryRate);
  }
  readings.push({...reading,idealVolume,volume});
 }
 const selectedIndex=Math.round(s.time*spirometryRate),selected=readings[selectedIndex],last=readings.at(-1);
 const traces=(label,key,reference=false)=>({...series(label,readings.map(p=>[p.t,p[key]]),reference?'dash':'line'),
  color:reference?'#a8ccff':'#93edcf'});
 const views={
  'Volum integrat':{axis:'Variație de volum (L)',range:[0,12,-2.5,4.5],key:'volume',data:[
   traces('Volum estimat','volume'),traces('Volum de referință','idealVolume',true)]},
  'Debit':{axis:'Debit (L/s)',range:[0,12,-2.5,2.5],key:'indicated',data:[
   traces('Debit estimat','indicated'),traces('Debit de referință','flow',true)]},
  'Presiune diferențială':{axis:'Diferență de presiune (Pa)',range:[0,12,-175,175],key:'corrected',data:[
   ...(s.zero===spirometryModes[1]?[{...traces('Citire brută','raw'),color:'#ffab91'}]:[]),
   traces(s.zero===spirometryModes[1]?'Citire după corecție':'Citire brută','corrected'),
   traces('Diferență de presiune de referință','pressure',true)]}
 };
 const areaView=s.view===spirometryViews[3];
 const {axis,range,key,data}=views[areaView?spirometryViews[1]:s.view];
 data.push({...series('Momentul ales',[[selected.t,selected[key]]],'point'),color:'#f3d577'});
 const plot=chart('Timp (s)',axis,data,range);
 let spirometryIntegration;
 if(areaView){
  const seconds=[spirometryDuration,2,4][spirometryWindows.indexOf(s.window)];
  const start=Math.max(0,selectedIndex-seconds*spirometryRate),first=readings[start];
  const {positive,negative,regions}=spirometryAreas(readings,start,selectedIndex);
  plot.regions=regions;
  const markers=first.t===selected.t?[first.t]:[first.t,selected.t];
  for(const [index,time] of markers.entries()){
   data.push({...series(index?'Sfârșitul intervalului':'Începutul intervalului',[[time,range[2]],[time,range[3]]],'dash'),color:'#f3d577'});
  }
  spirometryIntegration={from:first.t,to:selected.t,positive,negative,net:positive+negative,reference:selected.idealVolume-first.idealVolume};
 }
 return {plot,spirometryIntegration,
  note:'Debitul este pozitiv la expirație și negativ la inspirație. Între 0–2 s și 10–12 s debitul de referință este zero. Modelul eșantionează la 100 Hz. Volumul afișat este variația față de începutul înregistrării.',
  flowValues:[format(selected.flow,3)+' L/s',format(selected.pressure,2)+' Pa',format(selected.raw,2)+' Pa',
   format(selected.indicated,3)+' L/s',format(selected.volume,3)+' L'],
  metrics:[meter('Zero scăzut din citire',zero,'Pa',2),meter('Presiune după corecție la momentul ales',selected.corrected,'Pa',2),
   meter('Debit de referință la momentul ales',selected.flow,'L/s',3),meter('Debit estimat la momentul ales',selected.indicated,'L/s',3),
   meter('Volum de referință la momentul ales',selected.idealVolume,'L',3),meter('Volum estimat la momentul ales',selected.volume,'L',3),
   meter('Debit estimat în repaus',last.indicated,'L/s',3),
   meter('Abatere de volum la 12 s',Math.abs(last.volume-last.idealVolume)<1e-10?0:last.volume-last.idealVolume,'L',3),
   ...(spirometryIntegration?[
    meter('Arie pozitivă în interval',spirometryIntegration.positive,'L',4),
    meter('Arie negativă în interval',spirometryIntegration.negative,'L',4),
    meter('Variație netă estimată în interval',spirometryIntegration.net,'L',4),
    meter('Variație netă de referință în interval',spirometryIntegration.reference,'L',4)
   ]:[])]};
}

add('spirometrie','medical','Spirometrie · de la presiune la volum',
 'Două prize de presiune măsoară căderea de presiune pe o rezistență pneumatică. Din ea estimezi debitul, apoi însumezi în timp ariile sub curba debitului. Urmărește ce se întâmplă dacă aparatul indică debit și când aerul stă pe loc.',
 'Δp = K · Q   ·   Q estimat = (Δp citit − zero)/Kcal   ·   ΔV ≈ Σ[(Qₖ + Qₖ₋₁)/2] · Δt',
 ['Debit de referință','Cădere de presiune','Citire brută Δp','Debit estimat','Volum integrat'],
 [select('view','Grafic',spirometryViews[0],spirometryViews),
  control('time','Moment urmărit',0,12,.05,12,'s'),control('amplitude','Amplitudinea debitului',0,1.5,.05,1,'L/s'),
  control('offset','Offsetul senzorului',-15,15,1,10,'Pa'),select('zero','Corecția de zero',spirometryModes[0],spirometryModes),
  control('sensitivity','Pantă folosită la conversie',75,125,1,100,'Pa/(L/s)'),
  {...select('window','Interval integrat',spirometryWindows[0],spirometryWindows),when:s=>s.view===spirometryViews[3]}],
 spirometryRun,'Cu +10 Pa offset și K_cal = 100 Pa/(L/s), caută debitul indicat după 10 s. Activează corecția de zero, apoi aplică scenariul Pantă greșită și urmărește volumul la 4 s.');

const acBridgeViews=['Componente în funcție de frecvență','Plan complex','Semnale în timp'];
const acBridgeColors={left:'#93edcf',right:'#a8ccff',delta:'#f3d577'};
const hayBalanceView='Bobina compatibilă cu nulul';
const hayCoils=['Compatibilă la frecvența aleasă','Reglabilă'];

function hayBalance(s,f=s.f){
 const w=tau*f,capacitance=s.cs/1e6,timeConstant=s.rs*capacitance,loss=w*timeConstant;
 const inductance=s.r2*s.r3*capacitance/(1+loss*loss);
 return {lx:1000*inductance,rx:w*inductance*loss,q:1/loss};
}

function hayCoil(s,balance=hayBalance(s)){
 return s.coil===hayCoils[1]?{lx:s.lx,rx:s.rx}:balance;
}

add('hay','circuit','Punte Hay pentru inductanță',
 'Studiază o bobină cu rezistență serie, folosind un etalon Rs–Cs în serie. Poți calcula bobina compatibilă cu nulul sau urmări semnalul detectorului pentru o bobină dată.',
 'Lₓ = R₂R₃Cs/(1+(ωRsCs)²)   ·   Rₓ = ω²Lₓ·RsCs   ·   Q la nul = 1/(ωRsCs)',
 ['Sursă de c.a.','Bobină Rₓ + jωLₓ','Etalon Rs–Cs serie','Detector ΔV'],
 [select('view','Grafic',hayBalanceView,[hayBalanceView,...acBridgeViews]),select('coil','Bobina testată',hayCoils[0],hayCoils),
  {...control('lx','Inductanța bobinei',.1,2000,.1,25,'mH'),when:s=>s.coil===hayCoils[1]},
  {...control('rx','Rezistența serie a bobinei',.1,2000,.1,10,'Ω'),when:s=>s.coil===hayCoils[1]},
  control('r2','R₂',100,2000,20,500,'Ω'),control('r3','R₃',100,2000,20,500,'Ω'),
  control('rs','Etalon Rs',20,500,5,100,'Ω'),control('cs','Etalon Cs',.01,.5,.01,.1,'µF'),
  control('v','Excitație efectivă',.5,5,.5,2,'V'),control('f','Frecvență',100,2000,25,1000,'Hz')],
 s=>{
  const equilibrium=hayBalance(s),coil=hayCoil(s,equilibrium);
  const at=f=>acBridgeReading(s,'Hay',f,coil),reading=at(s.f),balanceView=s.view===hayBalanceView;
  const plot=balanceView?chart('f (Hz)','Lₓ la echilibru (mH)',[
   series('Inductanță compatibilă',sample(100,2000,f=>hayBalance(s,f).lx)),
   series('La frecvența aleasă',[[s.f,equilibrium.lx]],'point')
  ]):acBridgePlot(s,at,2000);
  const note=balanceView?'Curba calculează Lₓ necesară pentru nul la fiecare frecvență, cu etalonul fix.':
   acBridgeNote(s)+(s.coil===hayCoils[1]?' Bobina rămâne fixă la modificarea frecvenței.':
    ' Bobina compatibilă se calculează la frecvența aleasă și rămâne fixă de-a lungul baleiajului grafic.');
  return {plot,note,flowValues:[acExcitation(s),format(coil.lx,4)+' mH · '+format(coil.rx,4)+' Ω',
   format(s.rs)+' Ω · '+format(s.cs)+' µF',format(1000*reading.magnitude,4)+' mV'],
   metrics:[...acBridgeMetrics(reading),
    meter('Lₓ compatibilă cu nulul',equilibrium.lx,'mH'),meter('Rₓ compatibilă cu nulul',equilibrium.rx,'Ω'),
    meter('Factor Q la nul',equilibrium.q)]};
 },'Compară bobina de 25 mH și 10 Ω cu bobina compatibilă calculată la 1 kHz. Urmărește componentele diferenței în planul complex și în funcție de frecvență.');

const staticViews=['Caracteristică și tangentă','Abateri față de dreapta prin capete'];
const staticDirections=['Intrare în creștere','Intrare în scădere'];
function staticReading(s,x){
 const center=s.offset+s.gain*x+s.q*x*x;
 const gap=s.h*(1-x*x);
 const rise=center-gap/2,fall=center+gap/2;
 const reference=s.offset+s.q+s.gain*x;
 const rising=s.direction===staticDirections[0],value=rising?rise:fall;
 const sensitivity=s.gain+(2*s.q+(rising?s.h:-s.h))*x;
 return {center,gap,rise,fall,reference,value,sensitivity};
}
function staticPlot(s,p){
 const deviation=s.view===staticViews[1],rising=s.direction===staticDirections[0];
 const display=(reading,key)=>reading[key]-(deviation?reading.reference:0);
 const up=sample(-1,1,x=>display(staticReading(s,x),'rise'));
 const down=sample(-1,1,x=>display(staticReading(s,x),'fall'));
 const curves=[
  series('Creșterea intrării · −1 → +1',up,rising?'line':'dash'),
  series('Scăderea intrării · +1 → −1',down,rising?'dash':'line')
 ];
 if(deviation){
  curves.push(series('Curba medie',sample(-1,1,x=>display(staticReading(s,x),'center')),'dash'));
  curves.push(series('Dreapta prin capete · abatere zero',[[-1,0],[1,0]],'dash'));
 }else{
  curves.push(series('Transfer nominal y = x',[[-1,-1],[1,1]],'dash'));
  curves.push(series('Dreapta prin capete',[-1,1].map(x=>[x,staticReading(s,x).reference]),'dash'));
  const tangent=[Math.max(-1,s.x-.28),Math.min(1,s.x+.28)].map(x=>[x,p.value+p.sensitivity*(x-s.x)]);
  curves.push(series('Tangentă locală',tangent));
 }
 if(p.gap>0)curves.push({...series('Histerezis la intrarea aleasă',[[s.x,display(p,'rise')],[s.x,display(p,'fall')]],'dash'),color:'#e2f5ee'});
 curves.push({...series('Punct ales',[[s.x,display(p,'value')]],'point'),color:'#f3d577'});
 const range=deviation?[-1,1,-.75,.75]:[-1,1,-3,3];
 return {...chart('Intrare (u.a.)',deviation?'Abatere (V)':'Ieșire (V)',curves,range),
  region:s.h>0?[...up,...[...down].reverse()]:null};
}
add('static','quality','Caracteristică statică',
 'Mută punctul de măsurare și alege sensul de parcurgere. Compară panta locală, curbura și diferența dintre citirile obținute la aceeași intrare.',
 'y = b + Sx + qx² ± h(1−x²)/2   ·   y_ref = b + q + Sx',
 ['Intrare x','Conversie statică','Ieșire y'],
 [select('view','Vizualizare',staticViews[0],staticViews),select('direction','Sens de parcurgere',staticDirections[0],staticDirections),
  control('gain','Sensibilitate în origine',.5,2,.05,1,'V/u.a.'),control('offset','Offsetul curbei medii',-.5,.5,.05,.15,'V'),
  control('q','Termen pătratic',-.35,.35,.01,.12,'V/u.a.²'),control('h','Histerezis maxim',0,.6,.02,.2,'V'),control('x','Intrare sondată',-1,1,.05,.5)],
 s=>{
  const p=staticReading(s,s.x),aberration=p.value-p.reference;
  const note=s.view===staticViews[1]?
   'Abaterile sunt calculate față de dreapta care unește capetele caracteristicii. Curba medie separă abaterea de linearitate de distanța dintre ramuri.':
   'Tangenta urmărește ramura aleasă. Pentru creșterea intrării, termenul de histerezis intră cu semn minus. Cele două ramuri se întâlnesc la capete și au separarea maximă la x = 0.';
  return {plot:staticPlot(s,p),note,
   flowValues:['x = '+format(s.x)+' u.a.','dy/dx = '+signed(p.sensitivity)+' V/u.a.','y = '+signed(p.value)+' V'],
   metrics:[meter('Ieșire la creștere',p.rise,'V'),meter('Ieșire la scădere',p.fall,'V'),
    meter('Sensibilitate locală pe ramura aleasă',p.sensitivity,'V/u.a.'),meter('Histerezis la intrarea aleasă',p.gap,'V'),
    meter('Abatere față de dreapta prin capete',signed(aberration)+' V'),
    meter('Abatere maximă a curbei medii',Math.abs(s.q),'V')]};
 },'Compară cele două sensuri la aceeași intrare. Cu h = 0, mută punctul și observă cum termenul pătratic schimbă panta tangentei.');

function secondStep(t,w,z){
 if(Math.abs(z-1)<1e-8)return 1-Math.exp(-w*t)*(1+w*t);
 if(z<1){const sq=Math.sqrt(1-z*z),wd=w*sq;return 1-Math.exp(-z*w*t)*(Math.cos(wd*t)+z/sq*Math.sin(wd*t));}
 const sq=Math.sqrt(z*z-1),p=w*(-z+sq),q=w*(-z-sq);
 return 1+(q*Math.exp(p*t)-p*Math.exp(q*t))/(p-q);
}
const dynamicViews=['Treaptă','Câștig în frecvență','Fază în frecvență'];
const dynamicCircuits=['Ordin 0 · bloc static','Ordin I · RC','Ordin II · RLC'];
const dynamicOrders=['Ordin 0','Ordin I','Ordin II'];
function dynamicComponents(s){
 const omega=tau*s.f,rcCap=100e-6,rlcInductance=1;
 return {omega,rcCap,rcResistance:s.t/rcCap,rlcInductance,
  rlcCap:1/(omega**2*rlcInductance),rlcResistance:2*s.z*omega*rlcInductance};
}
function dynamicFrequency(s,f){
 const r=tau*f*s.t,p=f/s.f,db=gain=>20*Math.log10(gain),phase=(im,re)=>-Math.atan2(im,re)*180/Math.PI;
 return [[db(s.g),0],[db(s.g/Math.hypot(1,r)),phase(r,1)],
  [db(s.g/Math.hypot(1-p*p,2*s.z*p)),phase(2*s.z*p,1-p*p)]];
}
function dynamicStep(s,t,omega){
 return [s.g,-s.g*Math.expm1(-t/s.t),t===0?0:s.g*secondStep(t,omega,s.z)];
}
function dynamicFrequencyPlot(s,focus,cutoff){
 const gain=s.view===dynamicViews[1],column=gain?0:1;
 const read=(f,i)=>dynamicFrequency(s,f)[i][column];
 const traces=dynamicOrders.map((label,i)=>series(label,sample(0,50,f=>read(f,i),601),i===focus?'line':'dash'));
 const reference=focus===1?cutoff:s.f;
 if(focus)traces.push(series(focus===1?'Frecvență de tăiere RC':'Frecvență naturală RLC',[[reference,read(reference,focus)]],'point'));
 traces.push({...series('Frecvență sondată · '+dynamicOrders[focus],[[s.probe,read(s.probe,focus)]],'point'),color:'#f3d577'});
 return chart('f (Hz)',gain?'Câștig (dB)':'Fază (°)',traces,gain?[0,50,-80,19]:[0,50,-185,5]);
}
function dynamicTimePlot(s,focus,omega,peak){
 const end=s.span,cursor=end*s.cursor/100,start=-.05*end;
 const y=(t,i)=>dynamicStep(s,t,omega)[i];
 const traces=[
  series('Ordin 0',[[start,0],[0,0],[0,s.g],[end,s.g]],focus===0?'line':'dash'),
  series('Ordin I',[[start,0],...sample(0,end,t=>y(t,1),601)],focus===1?'line':'dash'),
  series('Ordin II',[[start,0],...sample(0,end,t=>y(t,2),Math.max(601,Math.ceil(28*s.f*end)+1))],focus===2?'line':'dash')
 ];
 if(s.t<=end)traces.push(series('RC la t = τ',[[s.t,y(s.t,1)]],'point'));
 if(peak!==null&&peak<=end)traces.push(series('RLC la primul maxim',[[peak,y(peak,2)]],'point'));
 traces.push({...series('Citire la cursor · '+dynamicOrders[focus],[[cursor,y(cursor,focus)]],'point'),color:'#e9faf3'});
 const lower=.98*s.g,upper=1.02*s.g;
 return {...chart('Timp (s)','Ieșire (V)',traces,[start,end,0,2.9]),
  region:[[0,lower],[0,upper],[end,upper],[end,lower]]};
}
add('dinamic','conditioning','Răspuns de ordin 0, I și II',
 'Compară un bloc static, un RC trece-jos și un RLC serie cu ieșire pe condensator. Schema și cursorul urmăresc circuitul ales. Un etaj ideal stabilește câștigul comun K.',
 'Ordin 0: H = K   ·   Ordin I: H(s) = K/(1+sτ)   ·   Ordin II: H(s) = Kωₙ²/(s²+2ζωₙs+ωₙ²)',
 ['Intrare de test','Circuit vizualizat','Punct sondat','Ieșire'],
 [select('view','Vizualizare',dynamicViews[0],dynamicViews),select('focus','Circuit vizualizat',dynamicCircuits[1],dynamicCircuits),
  control('g','Câștig K',.3,1.5,.05,1),control('t','Constanta de timp τ',.02,.5,.01,.15,'s'),
  control('f','Frecvența naturală RLC',1,12,.5,3,'Hz'),control('z','Amortizare ζ',.1,2,.05,.35),
  {...control('span','Fereastră după aplicarea treptei',.25,8,.25,2,'s'),when:s=>s.view===dynamicViews[0]},
  {...control('cursor','Cursor în fereastra de timp',0,100,1,25,'%'),when:s=>s.view===dynamicViews[0]},
  {...control('probe','Frecvență sondată',.5,50,.5,3,'Hz'),when:s=>s.view!==dynamicViews[0]}],
 s=>{
  const focus=dynamicCircuits.indexOf(s.focus),{omega}=dynamicComponents(s),step=s.view===dynamicViews[0];
  const cutoff=1/(tau*s.t),overshoot=s.z<1?100*Math.exp(-Math.PI*s.z/Math.sqrt(1-s.z*s.z)):0;
  const peak=s.z<1?Math.PI/(omega*Math.sqrt(1-s.z*s.z)):null;
  const regime=s.z<1?'Subamortizat':s.z===1?'Critic':'Supraamortizat';
  if(!step){
   const gain=s.view===dynamicViews[1],column=gain?0:1,unit=gain?'dB':'°',point=dynamicFrequency(s,s.probe);
   return {plot:dynamicFrequencyPlot(s,focus,cutoff),
    note:focus===1?'La f_c, amplitudinea RC este cu 3,01 dB sub câștigul de joasă frecvență, iar faza este −45°.':
     focus===2?'La fₙ, faza RLC este −90°. Poziția unui vârf de câștig depinde de amortizare.':
      'Blocul static păstrează același câștig și un defazaj nul la toate frecvențele.',
    flowValues:['Sinus',s.focus,'f = '+format(s.probe)+' Hz',format(point[focus][column])+' '+unit],
    metrics:[meter('f_c RC',cutoff,'Hz'),meter('Ordin I la f sondată',point[1][column],unit),
     meter('Ordin II la f sondată',point[2][column],unit),meter('fₙ ordin II',s.f,'Hz'),meter('Regim RLC',regime)]};
  }
  const time=s.span*s.cursor/100,atTime=dynamicStep(s,time,omega)[focus];
  return {plot:dynamicTimePlot(s,focus,omega,peak),
   note:'Banda colorată marchează ±2% în jurul valorii finale. Mărește fereastra de timp pentru răspunsurile lente.',
   flowValues:['Treaptă de 1 V',s.focus,'t = '+format(time,5)+' s',format(atTime,5)+' V'],
   metrics:[meter('Ieșire finală',s.g,'V'),meter('La t = τ, ordin I',s.g*(1-Math.exp(-1)),'V'),
    meter('Creștere 10–90%, ordin I',Math.log(9)*s.t,'s'),meter('Stabilizare la 2%, ordin I',-Math.log(.02)*s.t,'s'),
    meter('Regim RLC',regime),meter('Depășire ordin II',overshoot,'%'),
    meter('Timp până la primul maxim RLC',peak??'Fără maxim tranzitoriu','s',6),meter('Ieșire la cursor',atTime,'V',6)]};
 },'La τ = 0,10 s, mută cursorul la 0,10 s și citește ieșirea RC. Compară apoi RLC subamortizat, critic și supraamortizat.');

const filterNames={FTJ:'Trece-jos',FTS:'Trece-sus',FTB:'Trece-bandă',FOB:'Oprește-bandă'};
const bandFilter=kind=>kind==='FTB'||kind==='FOB';
const filterTimeView='Semnale în timp';
function filterTransfer(s,f){
 const r=f/s.fc,band=bandFilter(s.kind),real=band?1-r*r:1,imag=band?r/s.q:r;
 const [nr,ni]=s.kind==='FTJ'?[1,0]:s.kind==='FOB'?[real,0]:[0,imag];
 const magnitude=Math.hypot(nr,ni)/Math.hypot(real,imag);
 const phase=magnitude===0?null:(Math.atan2(ni,nr)-Math.atan2(imag,real))*180/Math.PI;
 return {magnitude,db:20*Math.log10(magnitude),phase};
}
function filterComponents(s){
 const band=bandFilter(s.kind),capacitance=band?10e-6:100e-9,omega0=tau*s.fc;
 return {capacitance,resistance:1/(omega0*capacitance*(band?s.q:1)),inductance:band?1/(omega0**2*capacitance):null};
}
function filterFrequencyPlot(s,bandEdges){
 const phaseView=s.view==='Fază',notch=s.kind==='FOB';
 const plotValue=f=>{
  const {db,phase}=filterTransfer(s,f);
  return phaseView?phase:Math.max(db,-60);
 };
 const frequencies=new Set([...Array.from({length:1000},(_,i)=>i+1),s.fc,s.fin,...bandEdges.filter(f=>f<=1000)]);
 const response=[...frequencies].sort((a,b)=>a-b).map(f=>[f,plotValue(f)]);
 const traces=phaseView&&notch?[
  series('FOB · sub f₀',[...response.filter(([f])=>f<s.fc),[s.fc-.001,plotValue(s.fc-.001)]]),
  series('FOB · peste f₀',[[s.fc+.001,plotValue(s.fc+.001)],...response.filter(([f])=>f>s.fc)])
 ]:[series(s.kind,response)];
 const reference=plotValue(s.fc),observed=plotValue(s.fin);
 if(reference!==null&&s.fc!==s.fin)traces.push(series('Frecvență de referință',[[s.fc,reference]],'point'));
 const visibleEdges=bandEdges.filter(f=>f<=1000);
 if(!phaseView&&visibleEdges.length)traces.push(series('Praguri la −3 dB',visibleEdges.map(f=>[f,plotValue(f)]),'point'));
 if(observed!==null)traces.push(series('Frecvență sondată',[[s.fin,observed]],'point'));
 return chart('f (Hz)',phaseView?'Fază (°)':'|H| (dB)',traces,phaseView?[0,1000,-100,100]:[0,1000,-60,2]);
}
function filterTimePlot(s,transfer){
 const count=Math.max(401,Math.ceil(24*s.fin*s.window/1000)+1);
 return chart('t (ms)','U (V)',[
  series('Intrare · 1 V vârf',sample(0,s.window,t=>signal('Sinusoidal',s.fin,t/1000),count),'dash'),
  series('Ieșire',sample(0,s.window,t=>transfer.magnitude*signal('Sinusoidal',s.fin,t/1000,transfer.phase??0),count))
 ],[0,s.window,-1.1,1.1]);
}
add('filtre','conditioning','Filtre analogice în timp și frecvență',
 'Compară filtre RC și RLC ideale. Mută frecvența sinusului de intrare și urmărește cum se schimbă amplitudinea și faza la ieșire în regim permanent.',
 'FTJ: H=1/(1+jr) · FTS: H=jr/(1+jr) · FTB: H=(jr/Q)/(1−r²+jr/Q) · FOB: H=(1−r²)/(1−r²+jr/Q) · r=f/f₀',
 ['Sinus de intrare','Circuit de filtrare','Sinus de ieșire'],
 [select('kind','Tip','FTJ',Object.keys(filterNames)),select('view','Vizualizare','Câștig',['Câștig','Fază',filterTimeView]),
  control('fc','Frecvență de referință',25,500,1,100,'Hz'),
  {...control('q','Q pentru FTB / FOB',.2,5,.1,1),when:s=>bandFilter(s.kind)},
  control('fin','Frecvență sondată',10,1000,1,200,'Hz'),
  {...control('window','Fereastră de timp',5,200,5,20,'ms'),when:s=>s.view===filterTimeView}],
 s=>{
  const time=s.view===filterTimeView,band=bandFilter(s.kind),notch=s.kind==='FOB';
  const selected=filterTransfer(s,s.fin),reference=filterTransfer(s,s.fc);
  const upperRatio=band?(Math.hypot(2,1/s.q)+1/s.q)/2:null;
  const bandEdges=band?[s.fc/upperRatio,s.fc*upperRatio]:[];
  const readDb=(label,value)=>meter(label,Number.isFinite(value)?value:'−∞ dB · nul ideal','dB');
  const metrics=[readDb('Câștig la f sondată',selected.db),readDb('Câștig la f₀',reference.db),
    meter('Fază la f sondată',selected.phase??'Nedefinită','°'),
    meter('Amplitudine la ieșire',selected.magnitude,'V vârf',5)];
  if(band)metrics.push(meter('Lățime la −3 dB',s.fc/s.q,'Hz'),
   meter('Praguri la −3 dB',bandEdges.map(edge=>format(edge,2)+' Hz').join(' · ')));
  const notes=[];
  if(time)notes.push('Semnalele sunt în regim permanent. Cu scara modelului, fereastra de timp și intervalul de tensiune rămân fixe când schimbi frecvența sondată.');
  if(notch)notes.push('La f₀, amplitudinea de ieșire este zero, iar faza este nedefinită.');
  if(notch&&s.view==='Câștig')notes.push('Graficul limitează afișarea la −60 dB.');
  if(!time&&bandEdges[1]>1000)notes.push('Pragul superior la −3 dB depășește domeniul graficului de 1000 Hz.');
  return {plot:time?filterTimePlot(s,selected):filterFrequencyPlot(s,bandEdges),metrics,note:notes.join(' '),
   flowValues:['1 V vârf · '+format(s.fin)+' Hz',filterNames[s.kind]+' · '+format(s.fc)+' Hz',format(selected.magnitude,5)+' V vârf']};
 },'La f₀, compară FTJ cu FTS. În timp, ieșirile au aceeași amplitudine, dar una rămâne în urmă și cealaltă este în avans. Apoi compară FTB și FOB la aceeași frecvență centrală.');

const aoModes=['Inversor','Neinversor','Repetor'];
const aoViews=['Intrare și ieșire în timp','Caracteristica de transfer'];
const aoInputMax=3;
const aoColors={input:'#93edcf',linear:'#e9aee7',output:'#a8ccff',limit:'#ffab91'};

function opAmpCircuit(s){
 const inverting=s.mode===aoModes[0],follower=s.mode===aoModes[2];
 const ratio=s.rf/s.rin,gain=follower?1:inverting?-ratio:1+ratio;
 const peak=Math.abs(gain)*s.amp,threshold=s.lim/Math.abs(gain);
 const clippingFraction=peak>s.lim?2*Math.acos(s.lim/peak)/Math.PI:0;
 return {inverting,follower,ratio,gain,peak,threshold,clippingFraction};
}

function opAmpPoint(s,input,circuit=opAmpCircuit(s)){
 const {inverting,follower,ratio,gain}=circuit;
 const linear=gain*input,output=clamp(linear,-s.lim,s.lim),limited=output!==linear;
 const plus=inverting?0:input;
 // În limitare, nodul inversor este dat de rețeaua pasivă conectată la ieșirea plafonată.
 const minus=!limited?plus:follower?output:(output+(inverting?ratio*input:0))/(1+ratio);
 return {input,linear,output,limited,plus,minus};
}

function opAmpProbe(s,circuit=opAmpCircuit(s)){
 return opAmpPoint(s,s.amp*Math.sin(tau*s.phase/360),circuit);
}

function opAmpPlot(s,circuit,probe){
 const transfer=s.view===aoViews[1];
 const extent=aoInputMax*1.1,cursor=s.phase/360;
 const low=transfer?-extent:0,high=transfer?extent:2;
 const rails=[
  {...series('Limita pozitivă',[[low,s.lim],[high,s.lim]],'dash'),color:aoColors.limit},
  {...series('Limita negativă',[[low,-s.lim],[high,-s.lim]],'dash'),color:aoColors.limit}
 ];
 const trace=(label,points,mode,color)=>({...series(label,points,mode),color});
 let traces;
 if(transfer){
  const breakpoints=[low,high];
  const thresholds=circuit.threshold<=extent?[-circuit.threshold,circuit.threshold]:[];
  breakpoints.splice(1,0,...thresholds);
  traces=[
   trace('Dreapta câștigului liniar',[[low,circuit.gain*low],[high,circuit.gain*high]],'dash',aoColors.linear),
   ...rails,trace('Caracteristica limitată',breakpoints.map(input=>[input,opAmpPoint(s,input,circuit).output]),'line',aoColors.output),
   trace('Punctul la cursor',[[probe.input,probe.output]],'point',aoColors.output)
  ];
  if(thresholds.length){
   const points=thresholds.map(input=>[input,opAmpPoint(s,input,circuit).output]);
   traces.splice(traces.length-1,0,trace('Praguri de limitare',points,'point','#f3d577'));
  }
 }else{
  const coordinates=new Set(sample(low,high,t=>t).map(([t])=>t));
  coordinates.add(cursor);
  if(circuit.clippingFraction>0){
   const first=Math.asin(s.lim/circuit.peak)/tau;
   for(const period of [0,1])for(const offset of [first,.5-first,.5+first,1-first])coordinates.add(period+offset);
  }
  const points=[...coordinates].sort((a,b)=>a-b).map(t=>[t,opAmpPoint(s,s.amp*Math.sin(tau*t),circuit)]);
  traces=[
   trace('Intrare',points.map(([t,p])=>[t,p.input]),'line',aoColors.input),
   trace('Ieșire calculată în regim liniar',points.map(([t,p])=>[t,p.linear]),'dash',aoColors.linear),
   ...rails,trace('Ieșire cu limitare',points.map(([t,p])=>[t,p.output]),'line',aoColors.output),
   series('Citiri la '+format(s.phase)+'°',[[cursor,probe.input],[cursor,probe.output]],'point')
  ];
 }
 return chart(transfer?'Tensiune de intrare (V)':'Timp normalizat t/T','Tensiune (V)',traces,[low,high,-15,15]);
}

add('ao','conditioning','Amplificator operațional și saturație',
 'Compară inversorul, neinversorul și repetorul pentru aceeași sinusoidă. Urmărește reacția negativă și citește valorile din noduri atunci când ieșirea este în regim liniar sau atinge limita.',
 'Inversor: G = −Rf/Rin   ·   Neinversor: G = 1 + Rf/Rin   ·   Repetor: G = 1   ·   Prag de intrare = limita / |G|',
 ['Intrare','Rețea de reacție','Ieșire calculată','Ieșire disponibilă'],
 [select('mode','Configurație',aoModes[0],aoModes),select('view','Grafic',aoViews[0],aoViews),
  control('phase','Cursor pe două perioade',0,720,1,90,'°'),
  {...control('rin','Rin',1,20,1,10,'kΩ'),when:s=>s.mode!==aoModes[2]},
  {...control('rf','Rf',1,100,.1,50,'kΩ'),when:s=>s.mode!==aoModes[2]},
  control('amp','Amplitudine de intrare',0,aoInputMax,.05,.8,'V'),control('lim','Excursie maximă',1,12,.25,3,'V')],
 s=>{
  const circuit=opAmpCircuit(s),probe=opAmpProbe(s,circuit);
  const {gain,peak,threshold,clippingFraction}=circuit;
  const note=s.view===aoViews[1]?'Panta în zona centrală este câștigul cu semn. La |Uᵢ| > limita / |G|, ieșirea rămâne la unul dintre cele două plafoane.':
   'Cursorul arată același moment pe schemă și pe grafic. O perioadă corespunde la 360°. În modelul ideal, V₊ și V₋ sunt egale cât timp ieșirea poate urmări valoarea calculată.';
  return {plot:opAmpPlot(s,circuit,probe),note,
   flowValues:[signed(probe.input,4)+' V',format(gain)+' V/V',signed(probe.linear,4)+' V',signed(probe.output,4)+' V'],
   metrics:[meter('Câștig',gain,'V/V'),meter('Vârf cerut',peak,'V'),
    meter('Ieșire vârf-la-vârf',2*Math.min(peak,s.lim),'V'),meter('Excursie',s.lim,'V'),
    meter('Prag de intrare pentru limitare',threshold,'V'),meter('Parte din perioadă cu limitare',100*clippingFraction,'%',2),
    meter('Regim',clippingFraction>0?'Saturație':'Liniar')]};
 },'În scenariul cu intrare de 0,4 V la vârf, mută cursorul de la 0° la 90°. Citește schimbarea nodului inversor și găsește punctul unde ieșirea începe să se plafoneze.');

const inaViews=['Ieșire','Intrări V₊ și V₋','Diferență extrasă','Reziduu de mod comun'];
const inaLimitMv=2000;
function inaCommonGain(s){return s.gain/10**(s.cmrr/20);}
function inaPoint(s,t){
 const difference=s.diff*Math.sin(tau*2*t),common=s.cm*1000*Math.sin(tau*11*t);
 const plus=common+difference/2,minus=common-difference/2;
 const useful=s.gain*difference,residue=inaCommonGain(s)*common,ideal=useful+residue;
 return {plus,minus,difference,common,useful,residue,ideal,output:clamp(ideal,-inaLimitMv,inaLimitMv)};
}
function inaPlot(s,points,probeTime,probe,limited){
 let axis,range,divisor,traces;
 switch(s.view){
  case inaViews[1]:
   axis='Intrări (V)';range=2.1;divisor=1000;
   traces=[['V₊','plus','dash'],['V₋','minus','line']];
   break;
  case inaViews[2]:
   axis='Diferență (mV)';range=8.5;divisor=1;
   traces=[['V₊ − V₋ la intrare','difference','line']];
   break;
  case inaViews[3]:
   axis='Reziduu (mV)';range=60;divisor=1;
   traces=[['Contribuție de mod comun înainte de limitare','residue','line']];
   break;
  default:
   axis='U la ieșire (V)';range=2.1;divisor=1000;
   traces=[['Diferențial util','useful','dash'],['Ieșire totală','output','line']];
   if(limited)traces.push(['Sumă înainte de limitare','ideal','dash']);
 }
 const data=traces.map(([label,key,style])=>series(label,points.map(([t,p])=>[t,p[key]/divisor]),style));
 data.push(series('Citiri la '+format(s.probe)+' ms',traces.map(([,key])=>[probeTime,probe[key]/divisor]),'point'));
 return chart('Timp (s)',axis,data,[0,1,-range,range]);
}
add('ina','conditioning','Amplificator de instrumentație și CMRR',
 'Urmărește un semnal diferențial de 2 Hz suprapus peste o perturbație de mod comun de 11 Hz. Mută cursorul și citește valorile instantanee în schemă și pe grafic.',
 'Vd = V₊ − V₋   ·   Vcm = (V₊ + V₋)/2   ·   Suma înainte de limitare: Ad·Vd + Acm·Vcm   ·   Acm = Ad/10^(CMRR/20)',
 ['Intrări V₊ și V₋','Diferență și mod comun','Amplificare și sumare','Ieșire limitată'],
 [select('view','Vizualizare',inaViews[0],inaViews),control('diff','Amplitudine diferențială',0,8,.1,1,'mV'),
  control('cm','Amplitudine de mod comun',0,2,.02,.5,'V'),control('gain','Câștig diferențial',10,500,10,100),
  control('cmrr','CMRR',30,120,5,60,'dB'),control('probe','Cursor temporal',0,1000,1,125,'ms')],
 s=>{
  const points=Array.from({length:1001},(_,i)=>[i/1000,inaPoint(s,i/1000)]);
  const probeTime=s.probe/1000,probe=inaPoint(s,probeTime);
  const limited=points.some(([,p])=>Math.abs(p.ideal)>inaLimitMv);
  const commonGain=inaCommonGain(s);
  const notes={
   [inaViews[1]]:'Când semnalul comun domină, urmele V₊ și V₋ aproape se suprapun. Comută pe Diferență extrasă pentru a vedea semnalul util în mV.',
   [inaViews[2]]:'Scăderea celor două intrări lasă semnalul diferențial de 2 Hz. Schimbă amplitudinea de mod comun și urmărește această urmă.',
   [inaViews[3]]:'Graficul arată contribuția de mod comun înainte de limitare, la scară fixă de ±60 mV. Dacă iese din grafic, selectează Încadrează toate curbele.',
   [inaViews[0]]:limited?'Suma ideală depășește excursia de ±2 V. Urmărește porțiunile plate ale ieșirii.':'Modelul folosește un CMRR constant și limitează ieșirea la ±2 V.'
  };
  return {plot:inaPlot(s,points,probeTime,probe,limited),note:notes[s.view],
   flowValues:['t = '+format(s.probe)+' ms','Vd = '+signed(probe.difference,4)+' mV','Ad = '+format(s.gain)+' · CMRR = '+format(s.cmrr)+' dB',
    'Vₒ = '+signed(probe.output,4)+' mV'],
   metrics:[meter('Vârf util ideal',s.diff*s.gain/1000,'V'),meter('Reziduu mod comun',s.cm*commonGain*1000,'mV',6),
    meter('Câștig de mod comun',commonGain,'V/V',8),meter('Limitare observată',limited?'Da':'Nu'),
    meter('Vₒ la cursor',probe.output,'mV',5)]};
 },'Păstrează câștigul diferențial și intrările. În vizualizarea Reziduu de mod comun, compară 60 și 80 dB folosind aceeași scară.');

function quantizationPosition(v,ref,bits){
 const position=v/ref*2**bits,nearest=Math.round(position);
 // Ignore only rounding error at an exact code threshold.
 return Math.abs(position-nearest)<=4*Number.EPSILON*Math.max(1,Math.abs(position))?nearest:position;
}
function digitize(v,ref,bits){
 const levels=2**bits,step=ref/levels;
 const code=clamp(Math.floor(quantizationPosition(v,ref,bits)),0,levels-1);
 return {code,step,mid:(code+.5)*step};
}
function adcOutOfRange(v,min,max){
 const tolerance=4*Number.EPSILON*Math.max(Math.abs(min),Math.abs(max),Math.abs(v));
 return v<min-tolerance||v>=max-tolerance;
}
const adcViews=['Semnal eșantionat','Intervalul codului la t = 0'];
add('adc','digital','ADC și cuantizare',
 'ADC-ul unipolar ideal împarte intervalul [0, Vref) în 2ᴺ zone. Urmărește semnalul, eșantioanele și reconstrucția în mijlocul fiecărei zone. Pentru o citire exactă, deschide intervalul codului atribuit la t = 0.',
 'Δ = Vref/2ᴺ   ·   cod = floor(Uᵢ/Δ) limitat la 0 … 2ᴺ−1   ·   U_reconstruită = (cod + ½)·Δ',
 ['Intrare','Eșantionare','Cuantizare','Cod binar'],
 [select('view','Grafic',adcViews[0],adcViews),control('bits','Rezoluție',2,12,1,4,'biți'),
  control('ref','Referință',1,5,.1,3.3,'V'),control('v','Nivel mediu',.1,4.5,.05,1.5,'V'),
  control('a','Amplitudine sinus',0,1.5,.05,.9,'V'),control('fs','Eșantioane pe perioadă',4,64,1,16)],
 s=>{
  const u=t=>s.v+s.a*Math.sin(tau*t),samples=[],clipped=[],steps=[];
  for(let i=0;i<=s.fs*2;i++){
   const t=i/s.fs,voltage=u(t),level=digitize(voltage,s.ref,s.bits).mid;
   (adcOutOfRange(voltage,0,s.ref)?clipped:samples).push([t,voltage]);
   steps.push([t,level],[Math.min(2,(i+1)/s.fs),level]);
  }
  const input=u(0),{code,step,mid}=digitize(input,s.ref,s.bits);
  const lower=code*step,upper=(code+1)*step,inside=!adcOutOfRange(input,0,s.ref);
  const label=code.toString(2).padStart(s.bits,'0');
  const limits='['+format(lower,8)+' V, '+format(upper,8)+' V)';
  const interval=s.view===adcViews[1];
  const plot=interval?{
   ...chart('Tensiune la intrare (V)','Nivel (V)',[
    series('Intervalul codului '+code,[[lower,mid],[upper,mid]]),
    series('Intrare la t = 0',[[input,input]],'point'),
    series('Mijlocul intervalului',[[mid,mid]],'point'),
    series('Prag inferior inclus',[[lower,lower],[lower,mid]],'dash'),
    series('Prag superior exclus',[[upper,mid],[upper,upper]],'dash')
   ]),
   region:[[lower,lower],[upper,lower],[upper,upper],[lower,upper]]
  }:chart('t/T','Tensiune (V)',[series('Intrare',sample(0,2,u,501)),series('Nivel cuantizat',steps),
   ...(samples.length?[series('Eșantioane în domeniu',samples,'point')]:[]),
   ...(clipped.length?[{...series('Eșantioane limitate',clipped,'point'),color:'#ffab91'}]:[]),
   series('Limita de jos',[[0,0],[2,0]],'dash'),series('Limita Vref',[[0,s.ref],[2,s.ref]],'dash')],[0,2,-1.5,6.2]);
  const note=interval?'Zona marcată arată intervalul ideal al codului. Pragul inferior aparține intervalului. Pragul superior începe intervalul următor sau domeniul de limitare.':
   'Punctele arată eșantioanele înainte de cuantizare. Treptele folosesc mijloacele intervalelor și păstrează nivelul până la eșantionul următor.';
  return {plot,note:note+(inside?'':' La t = 0 intrarea este în afara domeniului și primește codul extrem.'),
   flowValues:[format(input)+' V la t = 0',s.fs+' eșantioane/perioadă',format(step*1000,4)+' mV/LSB',label],
   metrics:[meter('LSB',1000*step,'mV'),meter('Cod la t = 0',code),meter('Binar la t = 0',label),
    meter('Intervalul ideal al codului',limits),meter('Nivel reconstruit la t = 0',mid,'V',8),
    meter('Diferență la t = 0',1000*(mid-input),'mV'),meter('Intrarea la t = 0',inside?'În domeniu':'În afara domeniului'),
    meter('Eșantioane în afara domeniului',clipped.length+' din '+(samples.length+clipped.length))]};
 },'Compară 2, 4 și 8 biți păstrând referința. Verifică lățimea intervalului codului. În graficul temporal, schimbă separat densitatea eșantioanelor și pragul Vref.');

const sarViews=['Probe DAC','Restrângerea intervalului'];
const sarMaxBits=10;

function sarReading(s){
 const levels=2**s.bits,lsb=s.ref/levels,n=clamp(s.step,0,s.bits);
 const position=quantizationPosition(s.v,s.ref,s.bits);
 let code=0,upper=levels;
 const decisions=[];
 for(let i=0;i<n;i++){
  const bit=s.bits-1-i,trial=code+2**bit,voltage=trial*lsb;
  const keeps=trial<=position;
  if(keeps)code=trial;
  else upper=trial;
  decisions.push({bit,trial,voltage,keeps,equal:trial===position,code,upper});
 }
 return {decisions,code,upper,lsb,n,complete:n===s.bits,clipped:adcOutOfRange(s.v,0,s.ref)};
}

const sarBinary=(value,bits)=>value.toString(2).padStart(bits,'0');
function sarInterval(reading){
 return '['+format(reading.code*reading.lsb,8)+' V, '+format(reading.upper*reading.lsb,8)+' V)';
}

function sarPlot(s,reading){
 const {decisions,lsb,n}=reading,input={...series('Intrare menținută',[[0,s.v],[s.bits+.5,s.v]],'dash'),color:'#f3d577'};
 const ticks=Array.from({length:s.bits+1},(_,i)=>i);
 let traces,region;
 if(s.view===sarViews[1]){
  const lower=[[0,0]],upper=[[0,s.ref]];
  for(const [i,p] of decisions.entries()){
   lower.push([i+1,lower.at(-1)[1]],[i+1,p.code*lsb]);
   upper.push([i+1,upper.at(-1)[1]],[i+1,p.upper*lsb]);
  }
  lower.push([n+.5,lower.at(-1)[1]]);
  upper.push([n+.5,upper.at(-1)[1]]);
  traces=[series('Limită inferioară inclusă',lower),series('Limită superioară exclusă',upper,'dash'),input];
  region=[...lower,...upper.slice().reverse()];
 }else{
  traces=[input];
  if(n>0)traces.push(series('Probă DAC',decisions.map((p,i)=>[i+1,p.voltage]),'stem'));
  traces.push(series('Nivel DAC păstrat',[[0,0],...decisions.map((p,i)=>[i+1,p.code*lsb])],'point'));
 }
 return {...chart('Comparații încheiate','Tensiune (V)',traces,[-.5,s.bits+.5,0,5.75]),xTicks:ticks,region};
}

add('sar','digital','Conversie SAR pas cu pas',
 'Circuitul S/H menține tensiunea de intrare pe durata conversiei. Registrul încearcă biții de la MSB la LSB, iar comparatorul stabilește dacă tensiunea produsă de DAC-ul intern este prea mare.',
 'V_DAC = cod·Vref/2ᴺ   ·   păstrează bitul dacă V_DAC ≤ Vᵢ',
 ['Ține eșantionul','Încearcă bitul','Compară','Actualizează codul'],
 [select('view','Grafic',sarViews[0],sarViews),
  control('v','Tensiune de intrare',0,5.5,.0001,2.11,'V'),control('ref','Referință',1,5,.1,3.3,'V'),
  control('bits','Rezoluție',3,sarMaxBits,1,6,'biți'),
  {...control('step','Comparații încheiate',0,sarMaxBits,1,6),maxFor:s=>s.bits}],
 s=>{
  const reading=sarReading(s),{decisions,code,lsb,complete,clipped,n}=reading,active=decisions.at(-1);
  const note=clipped?(complete?'Intrarea a atins sau a depășit Vref. Conversia completă dă codul maxim.':
   'Intrarea a atins sau a depășit Vref. Toate probele sunt acceptate până la codul maxim.'):
   complete?'Conversia este completă. Nivelul DAC păstrat este pragul inferior al intervalului ADC pentru acest cod.':
   n===0?'Eșantionul a fost capturat. Prima probă pune MSB la 1 și împarte intervalul la Vref/2.':
   'Registrul este provizoriu. Fiecare comparație păstrează o jumătate din intervalul anterior.';
  return {plot:sarPlot(s,reading),sar:reading,note,
   flowValues:[format(s.v,8)+' V',active?'b'+active.bit+' · '+sarBinary(active.trial,s.bits):'MSB urmează',
    active?(active.keeps?'Păstrează':'Șterge')+' b'+active.bit:'Așteaptă prima probă',sarBinary(code,s.bits)],
   metrics:[meter('Comparații',n+'/'+s.bits),meter('Registru',sarBinary(code,s.bits)),meter('Cod zecimal',code),
    meter('Nivel DAC păstrat',code*lsb,'V',8),meter('Pas de cuantizare',lsb,'V',8),meter('Interval cercetat',sarInterval(reading))]};
 },'Pornește de la zero comparații. Prezice decizia pentru următorul bit și verifică ce jumătate a intervalului rămâne după probă.');

function dacReading(s){
 const levels=2**s.bits,code=Math.min(s.code,levels-1),step=s.ref/levels;
 const contributions=Array.from({length:s.bits},(_,i)=>[i,((code>>i)&1)*step*2**i]);
 const output=contributions.reduce((sum,[,voltage])=>sum+voltage,0);
 return {code,step,contributions,output};
}
add('dac','digital','DAC cu ponderi binare și R–2R',
 'În scara R–2R, fiecare bit comută o ramură între 0 V și Vref. Graficul arată contribuția fiecărei ramuri la tensiunea de ieșire în gol a DAC-ului ideal.',
 'Vₒ = Vref·D/2ᴺ   ·   Contribuția bitului i: bᵢ·Vref·2ⁱ/2ᴺ',
 ['Cod digital','Ponderi binare','Sumare','Tensiune'],
 [control('bits','Rezoluție',2,8,1,5,'biți'),control('code','Cuvânt decimal',0,255,1,19),control('ref','Referință',1,5,.1,3.3,'V')],
 s=>{
  const {code,step,contributions,output}=dacReading(s);
  const note=code!==s.code?'Codul cerut '+s.code+' depășește domeniul la '+s.bits+' biți. Modelul aplică valoarea maximă '+code+'.':
   'Ieșirea este suma contribuțiilor biților activi. Cu același Vref și aceeași rezoluție, tensiunea este pragul inferior al intervalului cu același cod ADC.';
  return {plot:chart('Indice bit (0 = LSB)','Contribuție (V)',[series('Pondere activă',contributions,'stem')],[-.5,s.bits-.5,0,2.6]),
   note,flowValues:[code.toString(2).padStart(s.bits,'0'),format(step*1000,4)+' mV/LSB','Suma biților activi',format(output,8)+' V'],
   metrics:[meter('Cod aplicat',code),meter('Reprezentare',code.toString(2).padStart(s.bits,'0')),meter('Tensiune rezultată',output,'V',8),meter('Pas LSB',step,'V',8)]};
 },'Aplică un singur bit activ și compară LSB cu MSB. Codurile care depășesc domeniul sunt limitate la codul maxim.');


const measurementReference=10;
const measurementSeeds={'Seria A':127,'Seria B':611,'Seria C':1237};
const errorViews=['Citiri individuale','Media în funcție de n'];

function readings(n,average,sigma,seed=measurementSeeds['Seria A']){
 const next=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)+1)/4294967297;
 return Array.from({length:n},(_,i)=>[i+1,average+sigma*Math.sqrt(-2*Math.log(next()))*Math.cos(tau*next())]);
}
function estimate(points){
 const origin=points[0][1],n=points.length;
 const shift=points.reduce((sum,[,y])=>sum+(y-origin),0)/n;
 const variance=points.reduce((sum,[,y])=>sum+((y-origin)-shift)**2,0)/(n-1);
 return {mean:origin+shift,sd:Math.sqrt(variance)};
}
function eroriMeanPlot(s,data,meanError){
 const deviations=data.slice(3).map(([n])=>[n,estimate(data.slice(0,n)).mean-measurementReference]);
 const bounds=deviations.map(([n])=>[n,s.spread/Math.sqrt(n)]);
 const low=bounds.map(([n,u])=>[n,s.bias-u]),high=bounds.map(([n,u])=>[n,s.bias+u]);
 const traces=[
  series('Abatere zero',[[4,0],[60,0]],'dash'),
  series('Media primelor n citiri − referință',deviations),
  series('Punctul la n ales',[[s.n,meanError]],'point')
 ];
 if(s.bias!==0)traces.push(series('Deplasare aplicată',[[4,s.bias],[60,s.bias]],'dash'));
 if(s.spread>0)traces.push(series('Deplasare − σ/√n',low,'dash'),series('Deplasare + σ/√n',high,'dash'));
 return {...chart('Număr de citiri','Abaterea mediei (V)',traces,[4,60,-1.25,1.25]),region:[...low,...high.reverse()]};
}
add('erori','quality','Eroare sistematică și dispersie',
 'Compară serii sintetice repetabile. Reglează separat deplasarea centrului și dispersia. Graficul mediei arată cât se schimbă abaterea estimată pe măsură ce adaugi citiri.',
 'eᵢ = xᵢ − x_ref   ·   abatere estimată = x̄ − x_ref   ·   s² = Σ(xᵢ−x̄)²/(n−1)   ·   u_A = s/√n',
 ['Referință 10 V','Citiri repetate','Diferențe și medie','Estimarea erorii'],
 [select('view','Vizualizare',errorViews[0],errorViews),select('sequence','Serie reproductibilă','Seria A',Object.keys(measurementSeeds)),
  control('bias','Deplasare aplicată',-.8,.8,.05,.35,'V'),control('spread','Abatere standard a modelului',0,.35,.01,.11,'V'),control('n','Număr de citiri',4,60,1,16)],
 s=>{
  const cumulative=s.view===errorViews[1];
  const population=readings(cumulative?60:s.n,measurementReference+s.bias,s.spread,measurementSeeds[s.sequence]);
  const data=population.slice(0,s.n),{mean,sd}=estimate(data),error=mean-measurementReference;
  const individual=()=>chart('Citire','U (V)',[series('Citiri',data,'point'),
   series('Referință',[[1,measurementReference],[60,measurementReference]],'dash'),series('Medie',[[1,mean],[60,mean]])],[1,60,8,12]);
  const note=cumulative?'Fiecare punct folosește primele n citiri din aceeași serie. Banda din jurul deplasării are semilățimea σ/√n, abaterea standard a mediei în model. Schimbă seria ca să vezi o altă evoluție.':
   'Media poate rămâne departe de referință chiar când citirile sunt strâns grupate.';
  return {plot:cumulative?eroriMeanPlot(s,population,error):individual(),note,
   flowValues:[format(measurementReference)+' V',s.sequence+' · '+s.n+' citiri','x̄ = '+format(mean,5)+' V',signed(error,5)+' V'],
   metrics:[meter('Media citirilor',mean,'V'),meter('Eroarea medie',signed(error)+' V'),
    meter('Abatere standard experimentală',sd,'V'),meter('Incertitudine standard a mediei · tip A',sd/Math.sqrt(s.n),'V',6)]};
 },'Păstrează deplasarea și adaugă citiri. Schimbă seria A cu seria B. Compară abaterile mediei și vezi ce se întâmplă cu dispersia dacă modifici doar deplasarea.');

function reportedMeasurement(mean,uncertainty){
 if(uncertainty===0)return format(mean,11)+' V · U = 0 V în model';
 const rounded=Number(uncertainty.toPrecision(2));
 const digits=Math.max(0,1-Math.floor(Math.log10(rounded)));
 const reading=new Intl.NumberFormat('ro-RO',{minimumFractionDigits:digits,maximumFractionDigits:digits});
 return '('+reading.format(mean)+' ± '+reading.format(rounded)+') V';
}
const budgetViews=['Citiri și interval','Efectul repetării'];
const budgetCalibrationModes=['Fără corecție','Corectează cu etalonul'];
const budgetSources=['Serie simulată','Citiri introduse'];
const usesEnteredReadings=s=>s.inputMode===budgetSources[1];
const usesBudgetCalibration=s=>s.calibration===budgetCalibrationModes[1];
const measurementEntry=(key,label,help,{when,rows=1,value=''}={})=>({key,label,v:value,text:{help,rows},when});
function measurementNumber(value,maximum=1000){
 const raw=value.trim().replace('−','-').replace(',','.');
 if(!/^[+-]?(?:\d+(?:\.\d{1,9})?|\.\d{1,9})$/.test(raw))return NaN;
 const n=Number(raw);
 return Math.abs(n)<=maximum?n:NaN;
}
function readMeasurementPairs(text,max,min=3){
 const lines=text.length<=10000?text.split(/\r?\n/).filter(line=>line.trim()):[];
 const points=[];
 if(lines.length<min||lines.length>max)return {points,issue:'Introdu '+min+'–'+max+' de perechi, câte una pe rând.'};
 for(const [index,line] of lines.entries()){
  const pair=line.split(/[;\t]/).map(value=>measurementNumber(value));
  if(pair.length!==2||pair.some(value=>!Number.isFinite(value))){
   return {points,issue:'Rândul '+(index+1)+' din lista de perechi. Introdu două numere separate prin punct și virgulă sau tab. Valori admise între −1000 și 1000, cu cel mult 9 zecimale.'};
  }
  points.push(pair);
 }
 return {points,issue:''};
}
function enteredBudget(s){
 const issues={};
 function scalar(key,minimum=0){
  const value=measurementNumber(s[key]??'');
  if(!Number.isFinite(value)||value<minimum)issues[key]='Introdu un număr între '+minimum+' și 1000, cu cel mult 9 zecimale.';
  return value;
 }
 function readingsFrom(key){
  const raw=s[key]??'';
  if(raw.length>10000){
   issues[key]='Lista este prea lungă. Păstrează doar coloana cu citiri.';
   return [];
  }
  const parts=raw.split(/[\r\n;]+/).filter(part=>part.trim());
  if(parts.length<2||parts.length>200){
   issues[key]='Introdu între 2 și 200 de citiri.';
   return [];
  }
  const data=parts.map((part,i)=>[i+1,measurementNumber(part)]);
  const invalid=data.findIndex(([,value])=>!Number.isFinite(value));
  if(invalid!==-1)issues[key]='Citirea '+(invalid+1)+' trebuie să fie un număr între −1000 și 1000, cu cel mult 9 zecimale.';
  return data;
 }
 const data=readingsFrom('samples'),limit=scalar('enteredLimit'),stepMv=scalar('enteredStepMv');
 const calibration=usesBudgetCalibration(s)?{
  data:readingsFrom('calSamples'),referenceValue:scalar('certValue',-1000),reference:scalar('certUncertaintyMv')/1000
 }:null;
 return {data,limit,stepMv,calibration,issues};
}
function uncertaintyCalibration({data,referenceValue,reference}){
 const {mean,sd}=estimate(data);
 const repeat=sd/Math.sqrt(data.length);
 return {data,referenceValue,mean,correction:referenceValue-mean,repeat,reference,combined:Math.hypot(repeat,reference)};
}
function uncertaintyBudget(s,{data,limit,stepMv,calibration:reference}){
 const {mean:rawMean,sd}=estimate(data);
 const calibration=reference?uncertaintyCalibration(reference):null;
 const mean=rawMean+(calibration?.correction??0);
 const a=sd/Math.sqrt(data.length),b=limit/Math.sqrt(3),resolution=stepMv/1000/Math.sqrt(12);
 const fixed=Math.hypot(b,resolution,calibration?.combined??0),combined=Math.hypot(a,fixed);
 return {data,rawMean,mean,sd,a,b,resolution,calibration,fixed,combined,expanded:s.k*combined,limit,stepMv,k:s.k,entered:usesEnteredReadings(s)};
}
function uncertaintyPlot(s,budget){
 const {data,rawMean,mean,a,calibration,fixed,combined,expanded,entered}=budget;
 const n=data.length,end=entered?n:50;
 const axes=entered?{precision:11,integerX:true}:{};
 if(s.view===budgetViews[1]){
  const all=entered?data:readings(50,measurementReference+s.bias,s.repeat);
  const start=entered?2:3;
  const left=n===2?1.5:start,right=n===2?2.5:end;
  const repeated=all.slice(start-1).map(([count])=>{
   return [count,estimate(all.slice(0,count)).sd/Math.sqrt(count)];
  });
  const totals=repeated.map(([n,component])=>[n,Math.hypot(component,fixed)]);
  const ymax=Math.max(entered?1e-9:.001,1.15*Math.max(...totals.map(([,u])=>u)));
  const mode=n===2?'point':'line';
  return {...chart('Număr de citiri','Incertitudine standard (V)',[
   series('Tip A din seria de măsurare',repeated,mode),
   series('Combinată u_c',totals,mode),
   series('Contribuții fixe la variația lui n',[[left,fixed],[right,fixed]],'dash'),
   series('Configurația aleasă',[[n,a],[n,combined]],'point')
  ],[left,right,0,ymax]),...axes};
 }
 const low=mean-expanded,high=mean+expanded;
 const traces=[
  series(calibration?'Citiri corectate':'Citiri',calibration?data.map(([i,value])=>[i,value+calibration.correction]):data,'point'),
  series(calibration?'Medie corectată':'Medie',[[1,mean],[end,mean]]),
  series('Limita superioară a intervalului',[[1,high],[end,high]],'dash'),
  series('Limita inferioară a intervalului',[[1,low],[end,low]],'dash')
 ];
 if(calibration){
  traces.push({...series('Citiri brute',data,'point'),color:'#ffab91'},
   {...series('Medie brută',[[1,rawMean],[end,rawMean]],'dash'),color:'#ffab91'});
 }
 const values=traces.flatMap(trace=>trace.points.map(([,y])=>y));
 const min=Math.min(...values),max=Math.max(...values);
 const margin=Math.max(1e-9,(max-min)*.08);
 const range=entered?[1,end,min-margin,max+margin]:[1,end,Math.min(8,min-.1),Math.max(12,max+.1)];
 return {...chart('Citire','U (V)',traces,range),...axes,region:[[1,low],[1,high],[end,high],[end,low]]};
}
add('incertitudine','quality','Buget de incertitudine',
 'Construiește bugetul dintr-o serie simulată sau din citirile tale de tensiune, obținute în aceleași condiții. O serie separată de citiri la etalon poate furniza corecția. Modelul presupune observații și contribuții independente, cu sensibilități unitare.',
 'c = x_ref − x̄_etalon   ·   x̄_corectată = x̄ + c   ·   u_A = s/√n   ·   u_B = a/√3   ·   u_q = Δ/√12   ·   u_c = √(u_A² + u_B² + u_q² + u_corecție²)   ·   U = k·u_c',
 ['Citiri repetate','Medie și corecție','Combinare pătratică','Rezultat cu U'],
 [select('inputMode','Sursa citirilor',budgetSources[0],budgetSources),select('view','Vizualizare',budgetViews[0],budgetViews),
  measurementEntry('samples','Citiri de măsurare (V)','Lipește între 2 și 200 de valori, câte una pe rând sau separate prin punct și virgulă. Folosește virgulă ori punct zecimal, fără unități.',{when:usesEnteredReadings,rows:5}),
  {...control('n','Număr de citiri independente',3,50,1,12),when:s=>!usesEnteredReadings(s)},
  {...control('repeat','Abatere standard a modelului',0,.4,.01,.12,'V'),when:s=>!usesEnteredReadings(s)},
  {...control('bias','Deplasare comună simulată',-.8,.8,.05,0,'V'),when:s=>!usesEnteredReadings(s)},
  {...control('limit','Semilățimea limitei de instrument',0,.5,.01,.2,'V'),when:s=>!usesEnteredReadings(s)},
  {...control('stepMv','Pas de afișare inclus în buget (0 = exclus)',0,250,1,0,'mV'),when:s=>!usesEnteredReadings(s)},
  measurementEntry('enteredLimit','Semilățimea limitei de instrument (V)','Pentru o limită ±a, scrie a. Scrie 0 dacă excluzi această contribuție.',{when:usesEnteredReadings}),
  measurementEntry('enteredStepMv','Pasul de afișare (mV)','De exemplu, scrie 10 pentru un pas de 0,01 V. Scrie 0 dacă excluzi rezoluția.',{when:usesEnteredReadings}),
  control('k','Factor de acoperire',1,3,.1,2),
  select('calibration','Corecție',budgetCalibrationModes[0],budgetCalibrationModes),
  measurementEntry('calSamples','Citiri separate la etalon (V)','Folosește citirile obținute la măsurarea etalonului, în același regim de lucru.',{when:s=>usesEnteredReadings(s)&&usesBudgetCalibration(s),rows:4}),
  measurementEntry('certValue','Valoarea etalonului din certificat (V)','Introdu valoarea de referință atribuită etalonului.',{when:s=>usesEnteredReadings(s)&&usesBudgetCalibration(s)}),
  measurementEntry('certUncertaintyMv','Incertitudinea standard a etalonului (mV)','Dacă certificatul oferă incertitudinea extinsă U și factorul k, introdu U/k în mV.',{when:s=>usesEnteredReadings(s)&&usesBudgetCalibration(s)}),
  {...control('calN','Număr de citiri la etalon',3,50,1,16),when:s=>!usesEnteredReadings(s)&&usesBudgetCalibration(s)},
  {...control('calRepeat','Abatere standard a modelului la etalon',0,.4,.01,.04,'V'),when:s=>!usesEnteredReadings(s)&&usesBudgetCalibration(s)},
  {...control('refUncertaintyMv','Incertitudine standard din certificatul etalonului',0,250,1,20,'mV'),when:s=>!usesEnteredReadings(s)&&usesBudgetCalibration(s)}],
 s=>{
  const entered=usesEnteredReadings(s);
  const input=entered?enteredBudget(s):{
   data:readings(s.n,measurementReference+s.bias,s.repeat),limit:s.limit,stepMv:s.stepMv,
   calibration:usesBudgetCalibration(s)?{
    data:readings(s.calN,measurementReference+s.bias,s.calRepeat,2707),referenceValue:measurementReference,
    reference:s.refUncertaintyMv/1000
   }:null
  };
  if(entered&&Object.keys(input.issues).length)return {
   inputIssues:input.issues,metrics:[],flowValues:['Introdu valorile','În așteptare','În așteptare','În așteptare']
  };
  const budget=uncertaintyBudget(s,input),{data,rawMean,mean,sd,a,b,resolution,calibration,combined,expanded}=budget;
  const report=reportedMeasurement(mean,expanded);
  const context=s.view===budgetViews[1]?
   'Fiecare punct folosește primele n citiri din aceeași serie. Contribuțiile fixe rămân aceleași la fiecare n.'+
    (entered?' Graficul se oprește la ultima citire introdusă.':''):
   'Banda colorată reprezintă incertitudinea extinsă a rezultatului. Citirile individuale pot cădea și în afara benzii.';
  const resolutionNote=' Include limita și pasul separat când efectele lor sunt distincte de cele captate prin repetabilitate și etalonare.';
  const calibrationNote=calibration?' Modelul aplică o corecție aditivă, comună pentru citiri din același regim. Bugetul include repetabilitatea la etalon și incertitudinea standard a referinței.':
   !entered&&s.bias!==0?' Media este afișată înainte de corecție. Bugetul reprezintă contribuțiile selectate.':'';
  const digits=entered?11:6;
  const correctionMetrics=calibration?[
   meter('Media corectată',mean,'V',digits),meter('Corecție estimată',signed(calibration.correction,digits)+' V'),
   meter('Incertitudine standard a corecției',calibration.combined,'V',digits)
  ]:[];
  return {plot:uncertaintyPlot(s,budget),note:context+resolutionNote+calibrationNote,uncertainty:budget,
   flowValues:[data.length+' citiri · x̄ = '+format(rawMean,entered?digits:5)+' V',
    calibration?'c = '+signed(calibration.correction,entered?digits:5)+' V':'x̄ = '+format(mean,entered?digits:5)+' V',
    'u_c = '+format(combined,digits)+' V',report+' · k = '+format(s.k)],
   metrics:[meter('Media citirilor',rawMean,'V',digits),...correctionMetrics,meter('Abatere standard experimentală',sd,'V',entered?digits:4),meter('Tip A',a,'V',digits),
    meter('Tip B · limită',b,'V',digits),meter('Tip B · rezoluție',resolution,'V',digits),
    meter('u combinată',combined,'V',digits),meter('U extinsă',expanded,'V',digits),meter('Rezultat raportat',report),meter('Factor de acoperire',s.k)]};
 },'Compară media brută cu rezultatul corectat, apoi urmărește efectul repetării. Pentru citiri introduse, descarcă CSV-ul și verifică datele și contribuțiile folosite în calcul.');

const conformityViews=['Intervale la citirea curentă','Efectul incertitudinii'];
const conformityNominal=10;
const conformityRules=['Acceptare simplă','Acceptare cu bandă de gardă','Regulă cu trei rezultate'];
const conformityVerdictLabels={acceptat:'Acceptat',respins:'Neacceptat',conform:'Declarat conform',neconform:'Declarat neconform',nedeterminat:'Nedeterminat'};
function conformityReading(s){
 const microvolt=1e6;
 const nominal=conformityNominal*microvolt,value=Math.round(s.reading*microvolt);
 const halfWidth=s.tolerance*1000,expanded=Math.round(s.standard*s.factor*1000);
 const tolerance=[nominal-halfWidth,nominal+halfWidth];
 const measurement=[value-expanded,value+expanded];
 const guard=expanded<=halfWidth?[tolerance[0]+expanded,tolerance[1]-expanded]:null;
 const simple=value>=tolerance[0]&&value<=tolerance[1];
 const guarded=guard!==null&&value>=guard[0]&&value<=guard[1];
 const outside=measurement[1]<tolerance[0]||measurement[0]>tolerance[1];
 const verdicts=[simple?'acceptat':'respins',guarded?'acceptat':'respins',guarded?'conform':outside?'neconform':'nedeterminat'];
 return {reading:s.reading,standard:s.standard,factor:s.factor,
  tolerance:tolerance.map(v=>v/microvolt),measurement:measurement.map(v=>v/microvolt),guard:guard?.map(v=>v/microvolt)??null,
  expanded:expanded/microvolt,margin:(Math.min(value-tolerance[0],tolerance[1]-value)-expanded)/microvolt,verdicts};
}
const conformityInterval=interval=>interval?'['+interval.map(v=>format(v,6)).join(' ; ')+'] V':'Interval vid';
function conformityPlot(s,r){
 const trace=(label,points,color,mode='line')=>({...series(label,points,mode),color});
 const [lower,upper]=r.tolerance;
 if(s.view===conformityViews[1]){
  const width=s.tolerance;
  const maxU=Math.max(300,width+40,r.expanded*1000+40);
  const range=Math.max(width/1000,Math.abs(s.reading-conformityNominal),.12)*1.16;
  return {...chart('Incertitudine extinsă U (mV)','Valoare măsurată (V)',[
   trace('Limita de toleranță inferioară',[[0,lower],[maxU,lower]],'#b9c9d6','dash'),
   trace('Limita de toleranță superioară',[[0,upper],[maxU,upper]],'#b9c9d6','dash'),
   trace('Limita de acceptare inferioară',[[0,lower],[width,conformityNominal]],'#a7c7ff'),
   trace('Limita de acceptare superioară',[[0,upper],[width,conformityNominal]],'#9ce4d0'),
   trace('Citirea curentă',[[0,s.reading],[maxU,s.reading]],'#f4bd87','dash'),
   trace('Incertitudinea aleasă',[[r.expanded*1000,s.reading]],'#f4f6fb','point')
  ],[0,maxU,conformityNominal-range,conformityNominal+range]),
   regions:[{points:[[0,lower],[0,upper],[width,conformityNominal]],color:'rgba(147,237,207,.20)'}]};
 }
 const extent=Math.max(.22,s.tolerance/1000,Math.abs(s.reading-conformityNominal)+r.expanded)*1.15;
 const interval=(label,[left,right],level,color)=>trace(label,[[left,level],[right,level]],color,left===right?'point':'line');
 return {...chart('Tensiune (V)','Intervale pe aceeași scară',[
  trace('Limita de toleranță inferioară',[[lower,.7],[lower,3.35]],'#b9c9d6','dash'),
  trace('Limita de toleranță superioară',[[upper,.7],[upper,3.35]],'#b9c9d6','dash'),
  interval('Toleranță',r.tolerance,3,'#a7c7ff'),
  ...(r.guard?[interval('Acceptare cu gardă',r.guard,2,'#9ce4d0')]:[]),
  interval('Intervalul rezultatului y ± U',r.measurement,1,'#f4bd87'),
  trace('Valoarea măsurată y',[[s.reading,1]],'#f4f6fb','point')
 ],[conformityNominal-extent,conformityNominal+extent,.55,3.45]),yTicks:[]};
}
add('conformitate','quality','De la rezultat la decizia de conformitate',
 'Compară trei reguli pentru aceeași măsurare de tensiune. Mută citirea sau schimbă incertitudinea și urmărește cum se modifică zona de acceptare.',
 'U = k·u_c   ·   Intervalul rezultatului [y − U, y + U]   ·   Acceptare cu gardă [L + U, H − U]',
 ['Rezultat măsurat','Incertitudine extinsă','Limite de toleranță','Regula de decizie'],
 [select('view','Vizualizare',conformityViews[0],conformityViews),
  control('reading','Valoarea măsurată y',9.4,10.6,.005,10.16,'V'),
  control('tolerance','Toleranța ± față de 10 V',50,350,5,200,'mV'),
  control('standard','Incertitudinea standard combinată',0,250,1,40,'mV'),
  control('factor','Factorul de acoperire k',1,3,.1,2)],
 s=>{
  const r=conformityReading(s);
  const verdicts=r.verdicts.map(value=>conformityVerdictLabels[value]);
  return {plot:conformityPlot(s,r),conformity:r,note:'Exemplu didactic pentru o specificație bilaterală. Limitele de toleranță și de acceptare sunt incluse. La regula cu trei rezultate, un interval care doar atinge toleranța din exterior rămâne nedeterminat. Regula aleasă și rolul incertitudinii se stabilesc înainte de evaluare.',
   flowValues:[format(s.reading,6)+' V','U = '+format(r.expanded*1000,4)+' mV',conformityInterval(r.tolerance),verdicts[2]],
   metrics:[meter('Incertitudine extinsă U',r.expanded*1000,'mV',4),
    meter('Interval de toleranță',conformityInterval(r.tolerance)),
    meter('Intervalul rezultatului',conformityInterval(r.measurement)),
    meter('Interval de acceptare cu gardă',conformityInterval(r.guard)),
    meter('Marja minimă a intervalului față de toleranță',signed(r.margin*1000,4)+' mV'),
    ...conformityRules.map((label,i)=>meter(label,verdicts[i]))]};
 },'Păstrează citirea la 10,16 V. Pentru toleranța de ±200 mV și k = 2, găsește incertitudinea standard la care intervalul rezultatului atinge limita superioară din interior.');

const fitViews=['Curba de calibrare','Reziduuri','Interval din calibrare'];
const pressureFitMethods=['Regresie liniară','Dreaptă prin capete'];
const pressureFitExamples={
 linear:'0;0,10\n25;1,10\n50;2,10\n75;3,10\n100;4,10',
 curved:'0;0,20\n25;1,125\n50;2,10\n75;3,125\n100;4,20',
 scattered:'0;0,14\n10;0,48\n25;1,15\n40;1,67\n60;2,56\n80;3,27\n100;4,12'
};
// Two-sided 95% Student critical values for the supported 3–100 calibration pairs (1–98 degrees of freedom).
const pressureStudent95=[
 12.706204736,4.302652730,3.182446305,2.776445105,2.570581836,2.446911851,2.364624252,2.306004135,
 2.262157163,2.228138852,2.200985160,2.178812830,2.160368656,2.144786688,2.131449546,2.119905299,
 2.109815578,2.100922040,2.093024054,2.085963447,2.079613845,2.073873068,2.068657610,2.063898562,
 2.059538553,2.055529439,2.051830516,2.048407142,2.045229642,2.042272456,2.039513446,2.036933343,
 2.034515297,2.032244509,2.030107928,2.028094001,2.026192463,2.024394164,2.022690920,2.021075390,
 2.019540970,2.018081703,2.016692199,2.015367574,2.014103389,2.012895599,2.011740514,2.010634758,
 2.009575237,2.008559112,2.007583770,2.006646805,2.005745995,2.004879288,2.004044783,2.003240719,
 2.002465459,2.001717484,2.000995378,2.000297822,1.999623585,1.998971517,1.998340543,1.997729654,
 1.997137908,1.996564419,1.996008354,1.995468931,1.994945415,1.994437112,1.993943368,1.993463567,
 1.992997126,1.992543495,1.992102154,1.991672610,1.991254395,1.990847069,1.990450210,1.990063421,
 1.989686323,1.989318557,1.988959780,1.988609667,1.988267907,1.987934206,1.987608282,1.987289865,
 1.986978700,1.986674541,1.986377154,1.986086317,1.985801814,1.985523442,1.985251004,1.984984312,
 1.984723186,1.984467455
];
function readPressureFit(s){
 const issues={}, {points,issue}=readMeasurementPairs(s.pairs,100);
 if(issue)issues.pairs=issue;
 else if(new Set(points.map(([pressure])=>pressure)).size<3){
  issues.pairs='Include cel puțin trei presiuni de referință distincte.';
 }
 const probe=measurementNumber(s.probeVoltage);
 const reference=s.checkPressure.trim()?measurementNumber(s.checkPressure):null;
 if(!Number.isFinite(probe))issues.probeVoltage='Introdu o tensiune între −1000 și 1000 V, cu cel mult 9 zecimale.';
 if(reference!==null&&!Number.isFinite(reference))issues.checkPressure='Introdu o presiune între −1000 și 1000 kPa, cu cel mult 9 zecimale.';
 return {points,probe,reference,issues};
}
function pressureFits(points,low,high){
 const n=points.length;
 const average=rows=>rows.reduce((sum,value)=>sum+value,0)/rows.length;
 const centerX=average(points.map(([x])=>x)),centerY=average(points.map(([,y])=>y));
 const sxx=points.reduce((sum,[x])=>sum+(x-centerX)**2,0);
 const sxy=points.reduce((sum,[x,y])=>sum+(x-centerX)*(y-centerY),0);
 const meanAt=pressure=>average(points.filter(([x])=>x===pressure).map(([,y])=>y));
 const firstY=meanAt(low),lastY=meanAt(high);
 const coefficients=[[centerX,centerY,sxy/sxx],[low,firstY,(lastY-firstY)/(high-low)]];
 return coefficients.map(([x0,y0,slope],index)=>{
  const predict=x=>y0+slope*(x-x0);
  const residuals=points.map(([x,y])=>y-predict(x));
  const rms=Math.sqrt(average(residuals.map(residual=>residual**2)));
  return {name:pressureFitMethods[index],slope,offset:predict(0),predict,center:x0,sxx,
   invert:y=>x0+(y-y0)/slope,residuals,rms,maxResidual:Math.max(...residuals.map(Math.abs))};
 });
}
function pressurePrediction(calibration,count){
 const {points,fits,selected,domain:[lo,hi],voltage,estimate}=calibration;
 if(selected!==0)return {issue:'Alege regresia liniară pentru a calcula intervalul din calibrare.'};
 const {slope,center,sxx,rms,predict}=fits[0],n=points.length,df=n-2;
 const residualSd=rms*Math.sqrt(n/df),critical=pressureStudent95[df-1];
 const roundoff=16*Number.EPSILON*Math.max(...points.map(([,y])=>Math.abs(y)));
 if(residualSd<=roundoff)return {issue:'Perechile sunt coliniare la precizia de calcul. Folosește o serie care surprinde dispersia citirilor pentru a estima intervalul.'};
 const span=hi-lo,centerFraction=(center-lo)/span,spread=span/Math.sqrt(sxx);
 const rate=slope*span,delta=voltage-predict(lo),radius=critical*residualSd;
 const base=1/count+1/n;
 // The compatibility inequality is quadratic in the normalized pressure.
 // Split at its vertex so each monotone segment has at most one crossing.
 const denominator=rate**2-(radius*spread)**2;
 const vertex=denominator===0?Infinity:(delta*rate-(radius*spread)**2*centerFraction)/denominator;
 const cuts=vertex>0&&vertex<1?[0,vertex,1]:[0,1];
 const compatible=t=>Math.abs(delta-rate*t)<=radius*Math.sqrt(base+(spread*(t-centerFraction))**2);
 const unitIntervals=[];
 for(let i=1;i<cuts.length;i++){
  const left=cuts[i-1],right=cuts[i],leftInside=compatible(left),rightInside=compatible(right);
  if(!leftInside&&!rightInside)continue;
  let a=left,b=right;
  if(leftInside!==rightInside){
   for(let iteration=0;iteration<48;iteration++){
    const midpoint=(a+b)/2;
    if(compatible(midpoint)===leftInside)a=midpoint;
    else b=midpoint;
   }
  }
  const boundary=(a+b)/2;
  const start=leftInside?left:boundary,end=rightInside?right:boundary;
  if(unitIntervals.at(-1)?.[1]===start)unitIntervals.at(-1)[1]=end;
  else unitIntervals.push([start,end]);
 }
 const clipped=unitIntervals.some(([a,b])=>a===0||b===1);
 const intervals=unitIntervals.map(([a,b])=>[lo+span*a,lo+span*b]);
 const pressures=[...new Set([...sample(lo,hi,x=>x,121).map(([x])=>x),...intervals.flat()])].sort((a,b)=>a-b);
 const band=pressures.map(x=>{
  const mean=predict(x),margin=radius*Math.sqrt(base+(x-center)**2/sxx);
  return [x,mean-margin,mean+margin];
 });
 return {count,df,residualSd,critical,intervals,clipped,band,repeatSd:residualSd/Math.sqrt(count),
  fitSd:estimate===null?null:residualSd*Math.sqrt(1/n+(estimate-center)**2/sxx)};
}
function pressurePredictionPlot(calibration){
 const {points,domain:[lo,hi],voltage,estimate,prediction}=calibration;
 const {band,intervals}=prediction,predict=calibration.fits[0].predict;
 const lower=band.map(([x,y])=>[x,y]),upper=band.map(([x,,y])=>[x,y]);
 const min=Math.min(...lower.map(([,y])=>y),...points.map(([,y])=>y));
 const max=Math.max(...upper.map(([,y])=>y),...points.map(([,y])=>y));
 const pad=Math.max(1e-9,(max-min)*.09),base=min-pad,top=max+pad;
 const traces=[
  {...series('Regresie liniară',[[lo,predict(lo)],[hi,predict(hi)]]),color:'#a7c7ff'},
  {...series('Perechi de calibrare',points,'point'),color:'#f4f6fb'},
  {...series('Limită inferioară a benzii 95%',lower),color:'#9ce4d0'},
  {...series('Limită superioară a benzii 95%',upper),color:'#9ce4d0'}
 ];
 if(voltage>=base&&voltage<=top)traces.push({...series('Tensiunea de verificare',[[lo,voltage],[hi,voltage]],'dash'),color:'#f4bd87'});
 for(const [index,[a,b]] of intervals.entries()){
  const label='Presiuni compatibile'+(intervals.length>1?' · '+(index+1):'');
  traces.push({...series(label,[[a,base],[a,voltage],[b,voltage],[b,base]],'dash'),color:'#f4bd87'});
 }
 if(estimate!==null)traces.push({...series('Presiunea estimată',[[estimate,voltage]],'point'),color:'#a7c7ff'});
 const margin=(hi-lo)*.05;
 return {...chart('Presiune (kPa)','Tensiune (V)',traces,[lo-margin,hi+margin,base,top]),region:[...lower,...upper.reverse()],xPrecision:9,precision:9};
}
function pressureIntervalLabel(prediction){
 if(prediction.issue)return 'Indisponibil';
 return prediction.intervals.length?prediction.intervals.map(([a,b])=>'['+format(a,6)+' … '+format(b,6)+'] kPa').join(' ∪ '):
  'Fără intersecție în domeniu';
}
function pressureFitPlot(calibration,residualView){
 const {points,fits,selected,domain:[lo,hi],voltage,estimate,reference,referenceInside}=calibration;
 const current=fits[selected],other=fits[1-selected];
 const margin=(hi-lo)*.08,xmin=lo-margin,xmax=hi+margin;
 const colors=['#9ce4d0','#f4bd87'];
 if(residualView){
  const asPoints=fit=>points.map(([x],index)=>[x,fit.residuals[index]]);
  const maxCheck=referenceInside?Math.abs(voltage-current.predict(reference)):0;
  const max=Math.max(1e-8,current.maxResidual,other.maxResidual,maxCheck)*1.12*1000;
  const inMillivolts=fit=>asPoints(fit).map(([x,y])=>[x,1000*y]);
  const traces=[
   series('Reziduu zero',[[xmin,0],[xmax,0]],'dash'),
   {...series(current.name,inMillivolts(current),'stem'),color:colors[selected]},
   {...series(other.name,inMillivolts(other),'point'),color:colors[1-selected]}
  ];
  if(referenceInside)traces.push({...series('Verificare separată',[[reference,1000*(voltage-current.predict(reference))]],'point'),color:'#e4b7f4'});
  return {...chart('Presiune de referință (kPa)','Reziduu U − Û (mV)',traces,[xmin,xmax,-max,max]),xPrecision:9,precision:9};
 }
 const traces=[
  ...fits.map((fit,index)=>({...series(fit.name,[[lo,fit.predict(lo)],[hi,fit.predict(hi)]],index===selected?'line':'dash'),color:colors[index]})),
  {...series('Perechi de calibrare',points,'point'),color:'#f4f6fb'}
 ];
 if(referenceInside)traces.push({...series('Verificare separată',[[reference,voltage]],'point'),color:'#e4b7f4'});
 const values=traces.flatMap(trace=>trace.points.map(([,y])=>y));
 const min=Math.min(...values),max=Math.max(...values);
 const pad=Math.max(1e-9,(max-min)*.09),base=min-pad,top=max+pad;
 if(estimate!==null)traces.push(
  {...series('Citește presiunea de pe dreaptă',[[xmin,voltage],[estimate,voltage],[estimate,base]],'dash'),color:'#a7c7ff'},
  {...series('Presiune estimată',[[estimate,voltage]],'point'),color:'#a7c7ff'});
 return {...chart('Presiune (kPa)','Tensiune (V)',traces,[xmin,xmax,base,top]),xPrecision:9,precision:9};
}
add('calibrare-presiune','quality','Calibrarea unui traductor de presiune',
 'Aplică presiuni cunoscute și notează tensiunea traductorului după stabilizare. Înlocuiește perechile din exemplu cu măsurătorile tale, apoi compară două drepte și verifică estimarea la o citire separată.',
 'Û = b + S·p   ·   e_U = U − Û   ·   p_est = (U − b)/S   ·   e_p = p_est − p_ref',
 ['Presiuni de referință','Tensiuni măsurate','Coeficienții dreptei','Conversie U → p'],
 [select('method','Metodă',pressureFitMethods[0],pressureFitMethods),select('view','Vizualizare',fitViews[0],fitViews),
  {...control('probeCount','Citiri independente în media de verificare',1,25,1,1),
   when:s=>s.view===fitViews[2]&&s.method===pressureFitMethods[0]},
  measurementEntry('pairs','Perechi de calibrare (kPa și V)','Scrie câte o pereche pe rând, de exemplu 25;1,125, sau lipește două coloane din tabel. Folosește 3–100 de rânduri și cel puțin trei presiuni distincte.',{rows:6,value:pressureFitExamples.curved}),
  measurementEntry('probeVoltage','Tensiune de verificare (V)','Introdu o citire separată de seria de calibrare sau media citirilor separate.',{value:'2,504'}),
  measurementEntry('checkPressure','Presiune de verificare cunoscută (kPa)','Opțional. Introdu presiunea aplicată pentru a calcula și abaterea estimării.',{value:'60'})],
 s=>{
  const {points,probe,reference,issues}=readPressureFit(s);
  if(Object.keys(issues).length)return {inputIssues:issues,metrics:[],flowValues:['Introdu perechile','În așteptare','În așteptare','În așteptare']};
  const low=Math.min(...points.map(([x])=>x)),high=Math.max(...points.map(([x])=>x));
  const fits=pressureFits(points,low,high),selected=pressureFitMethods.indexOf(s.method);
  const {offset,slope,predict,invert,rms,maxResidual}=fits[selected];
  const endpoints=[predict(low),predict(high)];
  const voltLow=Math.min(...endpoints),voltHigh=Math.max(...endpoints);
  const tolerance=8*Number.EPSILON*Math.max(Math.abs(voltLow),Math.abs(voltHigh));
  const flat=slope===0||voltHigh-voltLow<=2*tolerance;
  const convertible=!flat&&probe>=voltLow-tolerance&&probe<=voltHigh+tolerance;
  const estimate=convertible?clamp(invert(probe),low,high):null;
  const referenceInside=reference!==null&&reference>=low&&reference<=high;
  const error=referenceInside&&estimate!==null?estimate-reference:null;
  const reason=flat?'Panta este prea mică pentru conversie.':
   !convertible?'Tensiunea este în afara domeniului acoperit de dreapta selectată.':'';
  const calibration={points,fits,selected,domain:[low,high],voltage:probe,estimate,reference,referenceInside,error,reason,
   voltageDomain:[voltLow,voltHigh]};
  const prediction=s.view===fitViews[2]?pressurePrediction(calibration,s.probeCount):null;
  calibration.prediction=prediction;
  const residualView=s.view===fitViews[1];
  const note=(prediction&&!prediction.issue?'Banda verde arată valorile de tensiune compatibile cu fiecare presiune. Ghidajul portocaliu marchează intersecția la tensiunea de verificare și o proiectează pe axa presiunii.':
   residualView?'Reziduuri pozitive înseamnă că tensiunea măsurată depășește valoarea ajustată. Un profil curbat sugerează că modelul liniar poate fi insuficient.':
   estimate===null?'Dreptele sunt afișate între cele două presiuni extreme din seria de calibrare.':
    'Urmărește ghidajul întrerupt de la tensiunea de verificare la dreapta aleasă, apoi spre axa presiunii.')+
   (reference!==null&&!referenceInside?' Presiunea de verificare introdusă este în afara domeniului de calibrare.':'');
  const predictionMetrics=prediction?[meter('Set de presiuni · 95%',pressureIntervalLabel(prediction)),
   ...(prediction.issue?[]:[meter('Abatere standard reziduală sᵣ',prediction.residualSd*1000,'mV',6)])]:[];
  return {plot:prediction&&!prediction.issue?pressurePredictionPlot(calibration):pressureFitPlot(calibration,residualView),pressureCalibration:calibration,note,
   flowValues:[format(low,9)+' … '+format(high,9)+' kPa',points.length+' perechi',
    'S = '+signed(slope,12)+' V/kPa',estimate===null?'Conversie indisponibilă':format(estimate,6)+' kPa'],
   metrics:[meter('Perechi de calibrare',points.length),meter('Offset b',offset,'V',9),
    meter('Sensibilitate S',slope,'V/kPa',12),meter('RMS al reziduurilor',rms*1000,'mV',6),
    meter('Reziduu maxim în modul',maxResidual*1000,'mV',6),
    meter('Presiune estimată',estimate===null?'—':format(estimate,6)+' kPa'),
    ...(reference===null?[]:[meter('Abatere față de verificare',error===null?'—':signed(error,6)+' kPa')]),...predictionMetrics]};
 },'Regresia folosește toate perechile. Dreapta prin capete folosește media tensiunilor la fiecare dintre cele două presiuni extreme. Compară reziduurile și verificarea separată. Regresia neponderată tratează presiunile de referință drept cunoscute și presupune dispersii similare ale indicației. Pentru a raporta o incertitudine, construiește și bugetul surselor relevante.');

const stepFitViews=['Răspuns la treaptă','Liniarizare logaritmică','Reziduuri în tensiune'];
const stepFitMethods=['Pragul de 63,2%','Regresie logaritmică'];
const stepFraction=-Math.expm1(-1);
const stepFitColor=['#f4bd87','#a7c7ff'];
const stepFitReading=new Intl.NumberFormat('ro-RO',{maximumSignificantDigits:6});
const formatStepFit=value=>Number.isFinite(value)?stepFitReading.format(value):'—';
function stepVoltage(time,origin,start,finish,tau){
 return start+(finish-start)*(-Math.expm1(-Math.max(0,time-origin)/tau));
}
const stepExampleTimes=[-.1,0,.05,.1,.15,.2,.3,.4,.6,.8,1];
function stepExample(times,start=.4,finish=2.4,origin=0){
 return times.map(t=>[t,stepVoltage(t,origin,start,finish,.2)].map(value=>
  String(Number(value.toFixed(7))).replace('.',',')).join(';')).join('\n');
}
const stepFitExamples={
 dense:stepExample(stepExampleTimes),
 sparse:stepExample([-.1,0,.1,.3,.6,1]),
 falling:stepExample(stepExampleTimes,2.4,.4),
 delayed:stepExample(stepExampleTimes,.4,2.4,.08)
};
function readStepFit(s){
 const {points,issue}=readMeasurementPairs(s.pairs,200),issues={};
 if(issue)issues.pairs=issue;
 else{
  const index=points.findIndex(([time],i)=>i>0&&time<=points[i-1][0]);
  if(index!==-1)issues.pairs='Timpul din rândul '+(index+1)+' trebuie să depășească timpul din rândul anterior.';
 }
 const [origin,start,finish]=['stepOrigin','stepInitial','stepFinal'].map(key=>{
  const value=measurementNumber(s[key]);
  if(!Number.isFinite(value))issues[key]='Introdu un număr între −1000 și 1000, cu cel mult 9 zecimale.';
  return value;
 });
 if(Number.isFinite(start)&&start===finish)issues.stepFinal='Nivelul final trebuie să difere de nivelul inițial.';
 if(!issues.pairs&&origin>=points.at(-1)[0])issues.stepOrigin='Momentul treptei trebuie să preceadă cel puțin o citire.';
 return {points,origin,start,finish,issues};
}
function stepThreshold(post,origin){
 const index=post.findIndex(row=>row.fraction>=stepFraction);
 if(index<0)return {tau:null,issue:'Seria se termină sub pragul de 63,2% din variație.'};
 const after=post[index];
 if(index===0){
  if(after.fraction===stepFraction&&after.time>origin)return {tau:after.time-origin,time:after.time,bracket:[after]};
  return {tau:null,issue:'Prima citire disponibilă este deja la prag sau dincolo de el. Începe captura mai aproape de treaptă.'};
 }
 const before=post[index-1],weight=(stepFraction-before.fraction)/(after.fraction-before.fraction);
 const elapsed=(before.time-origin)+weight*(after.time-before.time);
 return {tau:elapsed,time:origin+elapsed,bracket:[before,after]};
}
function stepLogFit(post,origin){
 const used=post.filter(({time,fraction})=>time>origin&&fraction>=.1-1e-14&&fraction<=.9+1e-14)
  .map(row=>({...row,elapsed:row.time-origin,z:-Math.log1p(-row.fraction)}));
 if(used.length<2)return {tau:null,used,issue:'Regresia cere cel puțin două citiri după treaptă, în intervalul 10–90% din variație.'};
 const sumTT=used.reduce((sum,row)=>sum+row.elapsed**2,0);
 const sumTZ=used.reduce((sum,row)=>sum+row.elapsed*row.z,0);
 return {tau:sumTT/sumTZ,used};
}
function stepFitPlot(experiment,view){
 const {points,post,origin,start,finish,threshold,logarithm,methods,selected}=experiment;
 const first=Math.min(points[0][0],origin),last=points.at(-1)[0];
 const shade=(trace,index)=>({...trace,color:stepFitColor[index]});
 if(view===stepFitViews[1]&&logarithm.used.length){
  const end=logarithm.used.at(-1).elapsed;
  const transformed=logarithm.used.map(({elapsed,z})=>[elapsed,z]);
  const zmax=Math.max(...transformed.map(([,y])=>y),logarithm.tau===null?0:end/logarithm.tau);
  const traces=[series('Citiri folosite · între 10 și 90%',transformed,'point')];
  if(logarithm.tau!==null)traces.push(shade(series('Regresie prin origine',[[0,0],[end,end/logarithm.tau]]),1));
  return {...chart('Timp de la treaptă (s)','z = −ln(1 − q)',traces,[0,end*1.08,0,zmax*1.09]),xPrecision:9,precision:9};
 }
 if(view===stepFitViews[2]&&methods.some(({tau})=>tau!==null)){
  const actual=methods.flatMap(({name,tau,residuals},index)=>tau===null?[]:
   [shade(series(name,residuals.map(([time,error])=>[time,1000*error]),index===selected?'stem':'point'),index)]);
  const limit=Math.max(1e-6,...actual.flatMap(trace=>trace.points.map(([,value])=>Math.abs(value))))*1.12;
  return {...chart('Timp (s)','Reziduu U − Û (mV)',[series('Reziduu zero',[[post[0].time,0],[last,0]],'dash'),...actual],
   [first,last,-limit,limit]),xPrecision:9,precision:9};
 }
 const goal=start+(finish-start)*stepFraction;
 const values=[start,finish,...points.map(([,voltage])=>voltage)],min=Math.min(...values),max=Math.max(...values);
 const pad=Math.max(1e-9,(max-min)*.08),base=min-pad,top=max+pad;
 const traces=[
  {...series('Momentul treptei t₀',[[origin,base],[origin,top]],'dash'),color:'#bccdca'},
  {...series('Nivel final U∞',[[first,finish],[last,finish]],'dash'),color:'#bccdca'},
  {...series('Nivelul la 63,2% din variație',[[origin,goal],[last,goal]],'dash'),color:stepFitColor[0]}
 ];
 const dense=sample(first,last,time=>time,161).map(([time])=>time);
 methods.forEach(({name,tau},index)=>{
  if(tau===null)return;
  const close=Array.from({length:60},(_,i)=>origin+i*tau/10).filter(time=>time>=first&&time<=last);
  const times=[...new Set([...dense,...close])].sort((a,b)=>a-b);
  traces.push(shade(series('Model · '+name,times.map(time=>[time,stepVoltage(time,origin,start,finish,tau)]),index===selected?'line':'dash'),index));
 });
 traces.push({...series('Citiri de tensiune',points,'point'),color:'#f4f6fb'});
 if(threshold.tau!==null){
  const bracket=threshold.bracket.map(({time,voltage})=>[time,voltage]);
  const axis=base+pad*.22;
  traces.push(shade(series('Intervalul τ, de la treaptă la prag',[[origin,axis],[threshold.time,axis],[threshold.time,goal]],'dash'),0));
  if(bracket.length>1)traces.push(shade(series('Segment pentru interpolare',bracket),0));
  traces.push(shade(series('Prag interpolat',[[threshold.time,goal]],'point'),0));
 }
 return {...chart('Timp (s)','Tensiune (V)',traces,[first,last,base,top]),xPrecision:9,precision:9};
}
add('identificare-tau','quality','Constanta de timp din măsurători',
 'Înregistrează tensiunea înainte și după o treaptă la intrare. Introdu perechile timp–tensiune, momentul treptei și nivelurile staționare. Compară citirea din grafic cu estimarea bazată pe mai multe puncte.',
 'q = (U − U₀)/(U∞ − U₀)   ·   q(t₀ + τ) = 1 − exp(−1) ≈ 63,2%   ·   z = −ln(1 − q) = (t − t₀)/τ',
 ['Treaptă aplicată la t₀','Citiri la ieșire','Prag sau ajustare','Model și reziduuri'],
 [select('method','Metoda urmărită',stepFitMethods[0],stepFitMethods),select('view','Vizualizare',stepFitViews[0],stepFitViews),
  measurementEntry('pairs','Perechi de măsurare (s și V)','Scrie câte o pereche pe rând, de exemplu 0,1;1,187. Poți lipi două coloane. Introdu 3–200 de perechi în ordinea strict crescătoare a timpului.',
   {rows:7,value:stepFitExamples.dense}),
  measurementEntry('stepOrigin','Momentul treptei la intrare t₀ (s)','Citește momentul de pe semnalul aplicat și folosește aceeași bază de timp.',{value:'0'}),
  measurementEntry('stepInitial','Nivel inițial U₀ (V)','Citește nivelul staționar de dinaintea treptei.',{value:'0,4'}),
  measurementEntry('stepFinal','Nivel final U∞ (V)','Citește nivelul după stabilizare. Dacă înregistrarea e scurtă, măsoară nivelul într-o captură mai lungă.',{value:'2,4'})],
 s=>{
  const {points,origin,start,finish,issues}=readStepFit(s);
  if(Object.keys(issues).length)return {inputIssues:issues,metrics:[],flowValues:['Introdu datele','În așteptare','În așteptare','În așteptare']};
  const post=points.filter(([time])=>time>=origin).map(([time,voltage])=>({time,voltage,fraction:(voltage-start)/(finish-start)}));
  const threshold=stepThreshold(post,origin),logarithm=stepLogFit(post,origin);
  const methods=[threshold,logarithm].map(({tau,issue},i)=>{
   const residuals=tau===null?[]:post.map(({time,voltage})=>[time,voltage-stepVoltage(time,origin,start,finish,tau)]);
   const rms=residuals.length?Math.sqrt(residuals.reduce((sum,[,error])=>sum+error**2,0)/residuals.length):null;
   return {name:stepFitMethods[i],tau,issue,residuals,rms};
  });
  const selected=stepFitMethods.indexOf(s.method),method=methods[selected];
  const experiment={points,post,origin,start,finish,threshold,logarithm,methods,selected};
  const note=s.view===stepFitViews[1]?(logarithm.used.length?
   'Graficul transformă numai citirile după treaptă din intervalul 10–90%. Reciproca pantei este τ. Aproape de nivelul final, logaritmul amplifică variațiile citirilor.':
   'Graficul afișează seria în volți. Liniarizarea cere citiri între 10% și 90% din variație.'):
   s.view===stepFitViews[2]?(methods.some(({tau})=>tau!==null)?
    'Reziduurile folosesc aceleași citiri în volți pentru ambele metode, de la momentul treptei. Un profil sistematic sugerează că modelul de ordin I fără întârziere poate fi insuficient.':
    'Datele curente permit afișarea seriei în volți. Reziduurile apar după estimarea unei constante de timp.') :
   'Pragul este la 63,2% din diferența dintre cele două niveluri. Marcajul de jos arată durata dintre treaptă și atingerea pragului, când seria o permite.';
  const tauText=method.tau===null?'—':formatStepFit(method.tau)+' s';
  return {plot:stepFitPlot(experiment,s.view),stepIdentification:experiment,note,
   flowValues:['t₀ = '+format(origin,9)+' s',points.length+' puncte',method.name,method.tau===null?'Estimare indisponibilă':'τ = '+tauText],
   metrics:[meter('Constanta de timp τ',tauText),meter('Nivelul de 63,2%',formatStepFit(start+(finish-start)*stepFraction)+' V'),
    meter('Puncte în ajustarea logaritmică',logarithm.used.length),
    meter('Timp 10–90% al modelului',method.tau===null?'—':formatStepFit(method.tau*Math.log(9))+' s'),
    meter('RMS al reziduurilor',method.rms===null?'—':format(method.rms*1000,6)+' mV')]};
 },'Compară mai întâi o captură densă cu una rară. Păstrează nivelurile și momentul treptei. În exemplul cu întârziere, caută pe grafic ce parte a răspunsului explică diferența dintre metode.');

const measuredBodeViews=['Câștig în dB','Fază'];
const measuredBodeKinds=['Trece-jos','Trece-sus'];
const measuredPhaseModes=['Unghi în grade','Decalaj în ms'];
function measuredBodeExample(kind,gain,delay,frequencies=[20,50,100,140,200,300,600,1000]){
 return frequencies.map((f,i)=>{
  const input=[1,.8,1.2][i%3],response=filterTransfer({kind,fc:1/(tau*.001)},f);
  const phase=delay?-1000*response.phase/(360*f):response.phase;
  return [f,input,input*gain*response.magnitude,phase].map(value=>String(Number(value.toFixed(7))).replace('.',',')).join(';');
 }).join('\n');
}
const measuredBodeExamples={
 low:measuredBodeExample('FTJ',1,false),
 high:measuredBodeExample('FTS',1,true),
 gain:measuredBodeExample('FTJ',2,false),
 short:measuredBodeExample('FTJ',1,false,[20,40,60]),
 multiple:'20;1;0,95\n80;1;0,65\n130;1;0,82\n250;1;0,52\n400;1;0,41'
};
function readBodeMeasurements(s){
 const issues={},lines=s.sweep.length<=14000?s.sweep.split(/\r?\n/).filter(line=>line.trim()):[];
 const rows=[];
 if(lines.length<2||lines.length>200)issues.sweep='Introdu 2–200 de măsurări, câte una pe rând.';
 else for(const [index,line] of lines.entries()){
  const fields=line.split(/[;\t]/);
  const [f,input,output]=fields.slice(0,3).map((value,i)=>measurementNumber(value,i===0?1e6:1000));
  const phaseInput=fields[3]?.trim()?measurementNumber(fields[3],1e6):null;
  if(fields.length<3||fields.length>4||!(f>0&&input>0&&output>0)||
     (phaseInput!==null&&!Number.isFinite(phaseInput))){
   issues.sweep='Rândul '+(index+1)+'. Folosește o frecvență pozitivă până la 1 000 000 Hz, două amplitudini pozitive până la 1000 V și, opțional, faza sau decalajul semnat.';
   break;
  }
  if(rows.length&&rows.at(-1).f>=f){
   issues.sweep='Frecvența din rândul '+(index+1)+' trebuie să depășească frecvența din rândul anterior.';
   break;
  }
  const gain=output/input,db=20*Math.log10(gain);
  const phi=s.phaseMode===measuredPhaseModes[1]&&phaseInput!==null?-360*f*phaseInput/1000:phaseInput;
  const phase=phi===null||phi>=-180&&phi<180?phi:((phi%360+540)%360)-180;
  rows.push({f,input,output,phaseInput,gain,db,phase});
 }
 const pass=measurementNumber(s.passGain);
 const referenceTau=s.bodeTau.trim()?measurementNumber(s.bodeTau):null;
 if(!(pass>0))issues.passGain='Introdu un câștig măsurat pozitiv până la 1000 V/V.';
 if(referenceTau!==null&&!(referenceTau>0))issues.bodeTau='Introdu o constantă de timp pozitivă până la 1000 s sau golește câmpul.';
 return {rows,issues,pass,referenceTau};
}
function measuredBodeCrossings(rows,target){
 const signs=rows.map(({db})=>Math.abs(db-target)<=1e-8?0:Math.sign(db-target));
 const events=[];
 for(let i=0;i<rows.length;i++){
  const a=rows[i],b=rows[i+1];
  if(signs[i]===0){
   let last=i;
   while(signs[last+1]===0)last++;
   const before=signs[i-1]??null,after=signs[last+1]??null;
   const direction=before===null?(after??0):after===null?-before:(after-before)/2;
   events.push({start:a.f,end:rows[last].f,bracket:[a.f,rows[last].f],direction,exact:true});
   i=last;
  }else if(b&&signs[i]*signs[i+1]<0){
   const fraction=(target-a.db)/(b.db-a.db),f=a.f*(b.f/a.f)**fraction;
   events.push({start:f,end:f,bracket:[a.f,b.f],direction:signs[i+1],exact:false});
  }
 }
 return events;
}
function measuredBodePlot(report,phaseView){
 const {rows,passDb,target,kind,crossings,cutoff,referenceCutoff}=report;
 const lo=rows[0].f,hi=rows.at(-1).f,phases=rows.filter(({phase})=>phase!==null);
 const showPhase=phaseView&&(phases.length||referenceCutoff!==null);
 const samples=referenceCutoff===null?[]:sample(Math.log(lo),Math.log(hi),log=>{
  const response=filterTransfer({kind,fc:referenceCutoff},Math.exp(log));
  return showPhase?response.phase:response.db+passDb;
 },161).map(([log,value])=>[Math.exp(log),value]);
 const traces=showPhase?[series('Fază zero',[[lo,0],[hi,0]],'dash')]:[
  series('Câștig în banda de trecere',[[lo,passDb],[hi,passDb]],'dash'),
  {...series('Pragul relativ de −3,01 dB',[[lo,target],[hi,target]],'dash'),color:'#f4bd87'},
  {...series('Segmente între măsurări',rows.map(({f,db})=>[f,db]),'dash'),color:'#9ce4d0'}
 ];
 if(samples.length)traces.push({...series('Referință ideală din τ',samples),color:'#a7c7ff'});
 if(showPhase&&phases.length)traces.push({...series('Fază măsurată',phases.map(({f,phase})=>[f,phase]),'point'),color:'#f4f6fb'});
 if(!showPhase){
  traces.push({...series('Câștig măsurat',rows.map(({f,db})=>[f,db]),'point'),color:'#f4f6fb'});
  if(crossings.length===1&&!crossings[0].exact){
   const points=crossings[0].bracket.map(f=>[f,rows.find(row=>row.f===f).db]);
   traces.push({...series('Segmentul folosit la interpolare',points),color:'#f4bd87'});
  }
  if(crossings.length){
   const contacts=crossings.flatMap(({start,end})=>start===end?[[start,target]]:[[start,target],[end,target]]);
   traces.push({...series('Contacte cu pragul',contacts,'point'),color:'#f4bd87'});
  }
 }
 const values=traces.flatMap(trace=>trace.points.map(([,y])=>y));
 const min=Math.min(...values),max=Math.max(...values),pad=Math.max(1,(max-min)*.09);
 if(cutoff!==null)traces.push({...series('Frecvența de tăiere estimată',[[cutoff,min-pad],[cutoff,showPhase?max+pad:target]],'dash'),color:'#f4bd87'});
 const factor=10**Math.max(.02,Math.log10(hi/lo)*.04);
 return {...chart('Frecvență (Hz, scară log)',showPhase?'Fază (°)':'Câștig (dB)',traces,[lo/factor,hi*factor,min-pad,max+pad]),logX:true,xPrecision:9,precision:5};
}
add('bode-masurat','conditioning','Diagrama Bode din măsurători',
 'Aplică sinusoide de frecvențe diferite. După stabilizare, citește pe osciloscop amplitudinile de intrare și ieșire în aceeași convenție, de exemplu ambele vârf-la-vârf. Poți adăuga și diferența de fază.',
 'G = A_ies/A_intr   ·   G_dB = 20·log₁₀(G)   ·   G_prag = G_bandă/√2   ·   φ = −360°·f·Δt, cu Δt în s',
 ['Generator sinusoidal','Filtru măsurat','Osciloscop · două canale','Bode și frecvență de tăiere'],
 [select('bodeKind','Tip de filtru analizat',measuredBodeKinds[0],measuredBodeKinds),
  select('view','Vizualizare',measuredBodeViews[0],measuredBodeViews),
  select('phaseMode','Coloana 4, opțională',measuredPhaseModes[0],measuredPhaseModes),
  measurementEntry('sweep','Frecvență, amplitudini și fază','Scrie valorile separate prin punct și virgulă sau lipește coloanele din tabel. Ordonează frecvențele crescător. Pentru decalaj, folosește Δt = t_ieșire − t_intrare între vârfuri echivalente, în ms.',
   {rows:7,value:measuredBodeExamples.low}),
  measurementEntry('passGain','Câștig măsurat în banda de trecere (V/V)','Estimează-l pe platoul din banda de trecere. Pragul se calculează relativ la acest câștig.',{value:'1'}),
  measurementEntry('bodeTau','τ pentru comparația ideală (s)','Opțional. Introdu τ dedus din măsurarea la treaptă sau calculat din RC.',{value:'0,001'})],
 s=>{
  const {rows,issues,pass,referenceTau}=readBodeMeasurements(s);
  if(Object.keys(issues).length)return {inputIssues:issues,metrics:[],flowValues:['Introdu datele','În așteptare','În așteptare','În așteptare']};
  const lowpass=s.bodeKind===measuredBodeKinds[0],kind=lowpass?'FTJ':'FTS';
  const passDb=20*Math.log10(pass),target=passDb-10*Math.log10(2);
  const crossings=measuredBodeCrossings(rows,target),event=crossings[0];
  const cutoff=crossings.length===1&&event.start===event.end&&event.direction===(lowpass?-1:1)?event.start:null;
  const referenceCutoff=referenceTau===null?null:1/(tau*referenceTau);
  const phaseCount=rows.filter(row=>row.phase!==null).length;
  const status=!event?'Pragul nu este atins în baleierea introdusă.':
   crossings.length>1?'Datele întâlnesc pragul de mai multe ori. Inspectează segmentele și platoul de referință.':
   event.start!==event.end?'Mai multe măsurări consecutive formează un platou la prag.':
   cutoff===null?'Citirile din jurul pragului au altă tendință decât tipul de filtru ales.':
   event.exact?'Prag atins la o frecvență măsurată.':'Tăiere estimată prin interpolare în dB pe axa logaritmică.';
  const equivalentTau=cutoff===null?null:1/(tau*cutoff);
  const report={rows,pass,passDb,target,kind,phaseMode:s.phaseMode,referenceTau,referenceCutoff,cutoff,equivalentTau,crossings,status};
  const phaseView=s.view===measuredBodeViews[1];
  const note=phaseView?(phaseCount||referenceCutoff!==null?
   'Faza este diferența ieșire minus intrare, exprimată între −180° și 180°. O întârziere pozitivă în coloana Δt produce o fază negativă înainte de reducerea la acest interval.':
   'Adaugă o coloană cu unghiuri sau decalaje pentru graficul fazei. Graficul afișat arată câștigul.'):
   'Axa frecvenței este logaritmică. La un câștig în bandă de 2 V/V, pragul apare în jur de +3,01 dB pe scara absolută.';
  return {plot:measuredBodePlot(report,phaseView),measuredBode:report,note,
   flowValues:[format(rows[0].f,9)+' … '+format(rows.at(-1).f,9)+' Hz',s.bodeKind,rows.length+' măsurări',
    cutoff===null?'Prag neconfirmat':'f_c ≈ '+formatStepFit(cutoff)+' Hz'],
   metrics:[meter('Măsurări în baleiere',rows.length),meter('Faze introduse',phaseCount),meter('Câștig în bandă',passDb,'dB',5),
    meter('Prag de tăiere',target,'dB',5),meter('Frecvență de tăiere estimată',cutoff===null?'—':formatStepFit(cutoff)+' Hz'),
    ...(equivalentTau===null?[]:[meter('τ echivalent pentru ordinul I',formatStepFit(equivalentTau)+' s')]),
    ...(referenceCutoff===null?[]:[meter('Frecvență de referință din τ',formatStepFit(referenceCutoff)+' Hz')])]};
 },'Compară frecvența de tăiere din baleiere cu 1/(2π·τ). Verifică semnul fazei în jurul tăierii. Dacă întâlnești pragul de mai multe ori, inspectează seria înainte de a alege un model de ordin I.');

const loopViews=['Ramuri și curbă medie','Diferență de histerezis','Abateri față de dreaptă'];
const loopColors={up:'#9ce4d0',down:'#f4bd87',mean:'#f4f6fb',cursor:'#a7c7ff'};
const loopExamples={
 symmetric:{upBranch:'0;0\n1;0,96\n2;1,94\n3;2,96\n4;4',downBranch:'4;4\n3;3,04\n2;2,06\n1;1,04\n0;0'},
 curved:{upBranch:'0;0,1\n1;0,92\n2;1,74\n3;2,77\n4;4,1',downBranch:'4;4,1\n3;2,77\n2;1,74\n1;0,92\n0;0,1'},
 unmatched:{upBranch:'0;0\n1;1\n2;2\n3;3\n4;4',downBranch:'4,5;4,5\n3,5;3,55\n2,5;2,68\n1,5;1,62\n0,5;0,55'},
 disjoint:{upBranch:'0;0\n1;1\n2;2',downBranch:'5;5,2\n4;4,2\n3;3,2'}
};
function readStaticLoop(s){
 const issues={};
 const branches=['upBranch','downBranch'].map((key,direction)=>{
  const {points,issue}=readMeasurementPairs(s[key],200,2);
  if(issue)issues[key]=issue;
  else{
   const i=points.findIndex(([x],i)=>i>0&&(direction?-1:1)*(x-points[i-1][0])<=0);
   if(i!==-1)issues[key]='În rândul '+(i+1)+', deplasarea trebuie să '+(direction?'scadă':'crească')+' față de rândul anterior.';
  }
  return points;
 });
 const cursor=s.loopCursor.trim()?measurementNumber(s.loopCursor):null;
 if(cursor!==null&&!Number.isFinite(cursor))issues.loopCursor='Introdu o deplasare între −1000 și 1000 mm, cu cel mult 9 zecimale.';
 return {branches,cursor,issues};
}
function interpolateStaticBranch(points,x){
 let lo=0,hi=points.length-1;
 while(hi-lo>1){
  const mid=Math.floor((lo+hi)/2);
  if(points[mid][0]<=x)lo=mid;
  else hi=mid;
 }
 const [a,u]=points[lo],[b,v]=points[hi];
 if(x===a)return {voltage:u,measured:true};
 if(x===b)return {voltage:v,measured:true};
 return {voltage:u+(x-a)/(b-a)*(v-u),measured:false};
}
function staticLoopResult(branches,cursor){
 const [inc,descending]=branches,dec=[...descending].reverse();
 const low=Math.max(inc[0][0],dec[0][0]),high=Math.min(inc.at(-1)[0],dec.at(-1)[0]);
 if(low>=high)return {branches,domain:null,samples:[],requested:cursor};
 const pointsAt=x=>{
  const up=interpolateStaticBranch(inc,x),down=interpolateStaticBranch(dec,x);
  return {x,up,down,mean:(up.voltage+down.voltage)/2,gap:down.voltage-up.voltage};
 };
 const a=pointsAt(low).mean,b=pointsAt(high).mean,span=Math.abs(b-a);
 const slope=(b-a)/(high-low);
 const at=x=>{
  const sample=pointsAt(x);
  const line=a+(b-a)*((x-low)/(high-low));
  return {...sample,line,residual:sample.mean-line};
 };
 const xs=[...new Set([low,high,...branches.flatMap(points=>points.map(([x])=>x)).filter(x=>x>low&&x<high)])].sort((a,b)=>a-b);
 const samples=xs.map(at);
 const maxGap=samples.reduce((best,row)=>Math.abs(row.gap)>Math.abs(best.gap)?row:best);
 const maxResidual=samples.reduce((best,row)=>Math.abs(row.residual)>Math.abs(best.residual)?row:best);
 const current=cursor===null?maxGap:cursor>=low&&cursor<=high?at(cursor):null;
 const coincident=inc[0][0]===dec[0][0]&&inc.at(-1)[0]===dec.at(-1)[0];
 return {branches,domain:[low,high],samples,requested:cursor,current,coincident,slope,span,maxGap,maxResidual};
}
function staticLoopPlot(result,view){
 const {branches,domain,samples,current,maxGap,maxResidual}=result;
 const [inc,dec]=branches,[lo,hi]=domain??[Math.min(inc[0][0],dec.at(-1)[0]),Math.max(inc.at(-1)[0],dec[0][0])];
 const xpad=(hi-lo)*.05;
 const colored=(label,points,color,mode='line')=>({...series(label,points,mode),color});
 const axes={xPrecision:9,precision:9};
 if(domain&&view!==loopViews[0]){
  const residualView=view===loopViews[2];
  const key=residualView?'residual':'gap',peak=residualView?maxResidual:maxGap;
  const traces=[
   series('Nivel zero',[[lo,0],[hi,0]],'dash'),
   colored(residualView?'Curba medie față de dreaptă':'Diferența între ramuri',samples.map(row=>[row.x,row[key]]),loopColors.mean),
   colored('Modul maxim',[[peak.x,peak[key]]],loopColors.down,'point')
  ];
  if(residualView)traces.push(
   colored('Creștere față de dreaptă',samples.map(row=>[row.x,row.up.voltage-row.line]),loopColors.up,'dash'),
   colored('Scădere față de dreaptă',samples.map(row=>[row.x,row.down.voltage-row.line]),loopColors.down,'dash'));
  if(current)traces.push(colored('Deplasare inspectată',[[current.x,current[key]]],loopColors.cursor,'point'));
  const ymax=Math.max(1e-8,...traces.flatMap(trace=>trace.points.map(([,y])=>Math.abs(y))))*1.12;
  return {...chart('Deplasare (mm)',residualView?'Abatere U − U_dreaptă (V)':'Histerezis U↓ − U↑ (V)',traces,
   [lo-xpad,hi+xpad,-ymax,ymax]),...axes};
 }
 const traces=[
  colored('Creștere →',inc,loopColors.up),colored('Scădere ←',dec,loopColors.down),
  colored('Citiri la creștere',inc,loopColors.up,'point'),colored('Citiri la scădere',dec,loopColors.down,'point')
 ];
 let region;
 if(domain){
  const band=[];
  samples.forEach((row,i)=>{
   const prior=samples[i-1];
   if(prior&&prior.gap*row.gap<0){
    const weight=prior.gap/(prior.gap-row.gap);
    const x=prior.x+weight*(row.x-prior.x);
    const voltage=prior.up.voltage+weight*(row.up.voltage-prior.up.voltage);
    band.push([x,voltage,voltage]);
   }
   band.push([row.x,Math.min(row.up.voltage,row.down.voltage),Math.max(row.up.voltage,row.down.voltage)]);
  });
  region=[...band.map(([x,y])=>[x,y]),...band.map(([x,,y])=>[x,y]).reverse()];
  traces.push(colored('Curba medie',samples.map(({x,mean})=>[x,mean]),loopColors.mean),
   colored('Dreapta prin capetele curbei medii',[[lo,samples[0].mean],[hi,samples.at(-1).mean]],loopColors.cursor,'dash'));
 }
 if(current)traces.push(colored('Diferență la deplasarea inspectată',[[current.x,current.up.voltage],[current.x,current.down.voltage]],loopColors.cursor));
 const xMin=Math.min(inc[0][0],dec.at(-1)[0]),xMax=Math.max(inc.at(-1)[0],dec[0][0]);
 const values=branches.flatMap(points=>points.map(([,y])=>y));
 const min=Math.min(...values),max=Math.max(...values);
 const pad=Math.max(1e-9,(max-min)*.09);
 return {...chart('Deplasare (mm)','Tensiune (V)',traces,[xMin-xpad,xMax+xpad,min-pad,max+pad]),...axes,region};
}
add('histerezis-masurat','quality','Histerezis din măsurători statice',
 'Modifică lent deplasarea, mai întâi crescător, apoi descrescător. Înregistrează tensiunea stabilizată la fiecare poziție și compară cele două ieșiri pentru aceeași deplasare.',
 'H(x) = U↓(x) − U↑(x)   ·   U_med = (U↑ + U↓)/2   ·   e_lin = U_med − U_dreaptă',
 ['Deplasare controlată','Tensiune la creștere și scădere','Comparație la aceeași poziție','Histerezis și liniaritate'],
 [select('view','Vizualizare',loopViews[0],loopViews),
  measurementEntry('upBranch','Ramura crescătoare (mm și V)','Scrie câte o deplasare și o tensiune pe rând, de exemplu 1;0,96. Poți lipi două coloane. Introdu între 2 și 200 de perechi, în ordinea măsurării.',{rows:5,value:loopExamples.symmetric.upBranch}),
  measurementEntry('downBranch','Ramura descrescătoare (mm și V)','Începe de la deplasarea mare și lipește seria în ordinea scăderii.',{rows:5,value:loopExamples.symmetric.downBranch}),
  measurementEntry('loopCursor','Deplasare de inspectat (mm)','Golește câmpul pentru a marca poziția cu histerezisul maxim.')],
 s=>{
  const {branches,cursor,issues}=readStaticLoop(s);
  if(Object.keys(issues).length)return {inputIssues:issues,metrics:[],flowValues:['Introdu datele','În așteptare','În așteptare','În așteptare']};
  const result=staticLoopResult(branches,cursor),{domain,current,span,maxGap,maxResidual,slope}=result;
  const note=!domain?'Cele două serii au nevoie de un interval comun pentru comparație. Graficul arată ramurile măsurate.':
   s.view===loopViews[2]?'Abaterile de pe ambele ramuri și abaterea curbei medii folosesc aceeași dreaptă, trasată prin capetele curbei medii.':
   s.view===loopViews[1]?'Semnul arată care ramură are tensiunea mai mare. Histerezisul maxim este modulul diferenței dintre cele două ramuri.':
   'Zona colorată arată separarea dintre ramuri în domeniul comun.'+
    (current?' Linia verticală marchează diferența la deplasarea inspectată.':'');
  const metrics=[meter('Perechi la creștere',branches[0].length),meter('Perechi la scădere',branches[1].length)];
  if(domain)metrics.push(meter('Histerezis maxim',Math.abs(maxGap.gap),'V',9),
   meter('Locul histerezisului maxim',maxGap.x,'mm',9),meter('Abatere maximă a curbei medii',Math.abs(maxResidual.residual),'V',9),
   meter('Sensibilitate între capete',slope,'V/mm',9),meter('Variația curbei medii între capete',span,'V',9),
   meter('Histerezis raportat la variația între capete',span>0?formatStepFit(100*Math.abs(maxGap.gap)/span)+' %':'—'),
   ...(current?[meter('Diferență la deplasarea inspectată',signed(current.gap,9)+' V')]:[]));
  return {plot:staticLoopPlot(result,s.view),staticLoop:result,note,metrics,
   flowValues:['Creștere → și scădere ←',branches[0].length+' + '+branches[1].length+' citiri',
    domain?domain.map(value=>format(value,9)).join(' … ')+' mm':'Domenii separate',
    domain?'H_max = '+format(Math.abs(maxGap.gap),9)+' V':'Comparație indisponibilă']};
 },'Compară exemplul cu histerezis și curba medie dreaptă cu exemplul în care ramurile coincid și sunt curbate. Pentru pozițiile care diferă între ramuri, simulatorul interpolează liniar. O evaluare experimentală cere stabilizare la fiecare punct și repetarea ciclului în aceleași condiții.');

const ntcViews=['Divizor și referință ADC','Abateri în funcție de temperatură','Autoîncălzire la schimbarea excitației'];
const ntcReferences=['Proporțională cu excitația','Fixă · excitație nominală','Fixă · excitație cunoscută'];
const ntcHeating=['Simulată','Neglijată'];
const ntcR25=10000,ntcBeta=3950,kelvinOffset=273.15,ntcT25=25+kelvinOffset,ntcNominalExcitation=3.3;
const ntcResistance=temperature=>ntcR25*Math.exp(ntcBeta*(1/(temperature+kelvinOffset)-1/ntcT25));
function ntcTemperature(ratio,resistor){
 if(ratio<=0||ratio>=1)return null;
 const resistance=resistor*ratio/(1-ratio);
 return 1/(1/ntcT25+Math.log(resistance/ntcR25)/ntcBeta)-kelvinOffset;
}
function ntcReading(s,ambient=s.temperature,excitation=s.excitation){
 const resistor=s.seriesK*1000;
 const powerAt=resistance=>1000*excitation**2*resistance/(resistor+resistance)**2;
 let body=ambient;
 if(s.heating===ntcHeating[0]){
  let low=ambient,high=ambient+1000*excitation**2/(4*resistor*s.dissipation);
  // The maximum divider power bounds the stationary temperature rise.
  for(let i=0;i<42;i++){
   const candidate=(low+high)/2;
   if(candidate-ambient<powerAt(ntcResistance(candidate))/s.dissipation)low=candidate;
   else high=candidate;
  }
  body=(low+high)/2;
 }
 const resistance=ntcResistance(body),division=resistance/(resistor+resistance);
 const voltage=excitation*division,power=powerAt(resistance),current=1000*excitation/(resistor+resistance);
 const ratiometric=s.reference===ntcReferences[0];
 const reference=ratiometric?excitation:ntcNominalExcitation;
 const assumedExcitation=s.reference===ntcReferences[1]?ntcNominalExcitation:excitation;
 const ratio=ratiometric?division:voltage/reference;
 const {code,step,mid}=digitize(ratio,1,s.bits);
 const clipped=adcOutOfRange(ratio,0,1);
 const ideal=clipped?null:ntcTemperature(voltage/assumedExcitation,resistor);
 const indication=clipped?null:ntcTemperature(mid*reference/assumedExcitation,resistor);
 const heating=body-ambient,excitationError=ideal===null?null:ideal-body;
 const quantization=ideal===null||indication===null?null:indication-ideal;
 const sensitivity=-1000*excitation*ntcBeta*division*(1-division)/(body+kelvinOffset)**2;
 return {ambient,excitation,body,resistance,voltage,power,current,sensitivity,
  reference,assumedExcitation,ratio,code,step:step*reference,mid:mid*reference,clipped,indication,
  heating,excitationError,quantization,total:indication===null?null:indication-ambient};
}
function ntcPlot(s,chosen){
 const color=(label,points,value,mode='line')=>({...series(label,points,mode),color:value});
 if(s.view===ntcViews[2]){
  const values=sample(.5,5,x=>ntcReading(s,s.temperature,x),121);
  return chart('Excitație (V)','Creșterea temperaturii (°C)',[
   series('Nivel fără autoîncălzire',[[.5,0],[5,0]],'dash'),
   color('Creșterea temperaturii termistorului',values.map(([x,reading])=>[x,reading.heating]),'#f4bd87'),
   color('Excitația aleasă',[[s.excitation,chosen.heating]],'#f4f6fb','point')
  ]);
 }
 const values=sample(0,60,t=>ntcReading(s,t),241);
 if(s.view===ntcViews[1]){
  const traces=[
   series('Abatere zero',[[0,0],[60,0]],'dash'),
   color('Autoîncălzire',values.map(([t,r])=>[t,r.heating]),'#f4bd87'),
   color('Ipoteza de excitație',values.map(([t,r])=>[t,r.excitationError]),'#a7c7ff','dash'),
   color('Abatere totală după ADC',values.map(([t,r])=>[t,r.total]),'#9ce4d0')
  ].filter(trace=>trace.points.some(([,value])=>Number.isFinite(value)));
  if(chosen.total!==null)traces.push(color('Punctul la temperatura aleasă',[[s.temperature,chosen.total]],'#f4f6fb','point'));
  return chart('Temperatura mediului (°C)','Abatere în temperatură (°C)',traces);
 }
 return chart('Temperatura mediului (°C)','Raportul U_ADC/Vref',[
  series('Limită superioară ADC',[[0,1],[60,1]],'dash'),
  color('Raport la intrarea ADC',values.map(([t,r])=>[t,r.ratio]),'#9ce4d0'),
  color(chosen.clipped?'Citirea aleasă · limitare':'Citirea aleasă',[[s.temperature,chosen.ratio]],chosen.clipped?'#ffab91':'#f4f6fb','point')
 ],[0,60,0,Math.max(1.1,1.08*values[0][1].ratio)]);
}
add('ntc-lant','medical','Termistor NTC · divizor, ADC și autoîncălzire',
 'Urmărește un NTC nominal de 10 kΩ la 25 °C cu β = 3950 K, montat în ramura inferioară a unui divizor. Separă temperatura mediului de temperatura corpului termistorului și de indicația numerică.',
 'R(T) = R₂₅·exp[β·(1/T − 1/T₂₅)]   ·   U = V_exc·R/(Rₛ + R)   ·   P = U²/R   ·   ΔT = P/δ la echilibru',
 ['Temperatura mediului','NTC și încălzire proprie','Divizor și ADC','Temperatură indicată'],
 [select('view','Vizualizare',ntcViews[0],ntcViews),control('temperature','Temperatura mediului',0,60,.5,25,'°C'),
  control('excitation','Excitația divizorului',.5,5,.1,3.3,'V'),
  control('seriesK','Rezistor serie Rₛ',1,33,.1,10,'kΩ'),
  select('reference','Referința ADC și conversia',ntcReferences[0],ntcReferences),
  control('bits','Rezoluția ADC',6,16,1,12,'biți'),
  select('heating','Autoîncălzire',ntcHeating[0],ntcHeating),
  {...control('dissipation','Factor de disipare δ',.6,5,.1,1,'mW/°C'),when:s=>s.heating===ntcHeating[0]}],
 s=>{
  const r=ntcReading(s);
  const indicated=r.clipped?'ADC limitat':r.indication===null?'Indicație indisponibilă':format(r.indication,5)+' °C';
  const note=s.view===ntcViews[2]?'Graficul păstrează temperatura mediului, rezistorul serie și disiparea. Modifică excitația pentru a urmări echilibrul termic.':
   s.view===ntcViews[1]?'Abaterea totală însumează autoîncălzirea, eroarea din excitația presupusă și cuantizarea. Porțiunile limitate ale ADC-ului întrerup curba indicației.':
    'ADC-ul unipolar acceptă rapoarte între 0 inclusiv și 1 exclusiv. Cu referință proporțională, fracția electrică depinde de raportul rezistențelor. Încălzirea poate schimba acest raport.';
  return {plot:ntcPlot(s,r),ntc:r,note,
   flowValues:[format(r.ambient,3)+' °C',format(r.body,4)+' °C · '+format(r.resistance/1000,4)+' kΩ',
    format(r.voltage,5)+' V · cod '+r.code,indicated],
   metrics:[meter('Temperatura corpului NTC',r.body,'°C',5),meter('Rezistența NTC',r.resistance/1000,'kΩ',6),
    meter('Curent prin termistor',r.current,'mA',6),meter('Putere disipată în NTC',r.power,'mW',6),
    meter('Sensibilitate față de T corp',r.sensitivity,'mV/°C',6),
    meter('Tensiunea la ADC',r.voltage,'V',6),meter('Cod ADC',r.code),meter('Temperatură indicată',indicated),
    meter('Abatere totală',r.total===null?'—':signed(r.total,5)+' °C')]};
 },'Compară mai întâi referințele cu autoîncălzirea neglijată. Activează apoi autoîncălzirea și schimbă tensiunea. Modelul beta folosește temperaturi absolute în kelvini și descrie echilibrul termic cu δ constant.');

const ntcThermalInputs=['Treaptă menținută','Impuls termic'];
const ntcThermalViews=['Temperaturi și eșantioane','Tensiune și eșantionare'];
const ntcThermalRates=['0,5 eșantioane/s','1 eșantion/s','2 eșantioane/s','4 eșantioane/s','10 eșantioane/s'];
const ntcThermalStart=25,ntcThermalEnd=32,ntcThermalHistory=-2,ntcThermalSeriesK=10;
function ntcThermalResponse(s){
 const initial=ntcThermalStart,rise=s.target-initial;
 const pulse=s.input===ntcThermalInputs[1],duration=pulse?s.duration:Infinity;
 const fs=[.5,1,2,4,10][ntcThermalRates.indexOf(s.rate)];
 const mediumAt=t=>t>=0&&t<duration?s.target:initial;
 const fractionAt=t=>t<=0?0:-Math.expm1(-Math.min(t,duration)/s.thermalTau)*Math.exp(-Math.max(0,t-duration)/s.thermalTau);
 const bodyAt=t=>initial+rise*fractionAt(t);
 const circuit={seriesK:ntcThermalSeriesK,excitation:ntcNominalExcitation,reference:ntcReferences[0],heating:ntcHeating[1],bits:s.bits};
 const readingAt=t=>ntcReading(circuit,bodyAt(t));
 const first=ntcThermalHistory*fs,last=ntcThermalEnd*fs;
 const sampleIndex=Math.floor(s.cursor*fs+1e-10);
 const entries=[];
 for(let k=first-s.window+1;k<=last;k++){
  const t=k/fs;
  const reading=readingAt(t);
  entries.push({t,reading});
 }
 const samples=entries.slice(s.window-1).map((entry,i)=>{
  const batch=entries.slice(i,i+s.window);
  return {...entry,display:batch.reduce((sum,e)=>sum+e.reading.indication,0)/s.window};
 });
 const active=samples[sampleIndex-first];
 const batch=entries.slice(sampleIndex-first,sampleIndex-first+s.window);
 const threshold=initial+rise*(-Math.expm1(-1));
 const crossingT=duration>=s.thermalTau?s.thermalTau:null;
 const displayedCrossing=samples.find(({t,display})=>t>=0&&display>=threshold)?.t??null;
 const peak=pulse?samples.reduce((best,e)=>e.t>=0&&e.display>best.display?e:best,samples[-first]):null;
 return {pulse,duration,fs,mediumAt,bodyAt,samples,active,batch,threshold,crossingT,displayedCrossing,peak,
  bodyPeak:pulse?bodyAt(duration):null,medium:mediumAt(s.cursor),body:bodyAt(s.cursor),groupDelay:(s.window-1)/(2*fs)};
}
function ntcThermalPlot(s,r){
 const trace=(label,points,color,mode='line')=>({...series(label,points,mode),color});
 const times=sample(ntcThermalHistory,ntcThermalEnd,t=>r.bodyAt(t),681);
 const cursor=(low,high)=>trace('Momentul observat',[[s.cursor,low],[s.cursor,high]],'#83939a','dash');
 if(s.view===ntcThermalViews[1]){
  const v=body=>{
   const resistance=ntcResistance(body);
   return ntcNominalExcitation*resistance/(ntcThermalSeriesK*1000+resistance);
  };
  const low=v(s.target)-.06,high=v(ntcThermalStart)+.06;
  return chart('Timp (s)','Tensiune la intrarea ADC (V)',[
   cursor(low,high),
   trace('Tensiunea divizorului',times.map(([t,body])=>[t,v(body)]),'#f4bd87'),
   trace('Capturi ADC',r.samples.map(({t,reading})=>[t,reading.voltage]),'#a7c7ff','point'),
   trace('Ultima captură la momentul ales',[[r.active.t,r.active.reading.voltage]],'#f4f6fb','point')
  ],[ntcThermalHistory,ntcThermalEnd,low,high]);
 }
 const medium=[[ntcThermalHistory,ntcThermalStart],[0,s.target],...(r.pulse?[[r.duration,ntcThermalStart]]:[]),[ntcThermalEnd,r.mediumAt(ntcThermalEnd)]];
 const low=ntcThermalStart-1,high=s.target+1;
 const traces=[
  cursor(low,high),
  trace('Temperatura mediului',medium,'#a7c7ff','step'),
  trace('Temperatura corpului NTC',times,'#f4bd87'),
  trace('Indicații brute la captură',r.samples.map(({t,reading})=>[t,reading.indication]),'#d5bcf2','point'),
  trace('Valoarea afișată',r.samples.map(({t,display})=>[t,display]),'#9ce4d0','step'),
  trace('Pragul de 63,2% din variația mediului',[[0,r.threshold],[ntcThermalEnd,r.threshold]],'#cbd6da','dash'),
  trace('Afișaj la momentul ales',[[s.cursor,r.active.display]],'#f4f6fb','point')
 ];
 if(r.crossingT!==null)traces.push(trace('Pragul atins de corpul sondei',[[r.crossingT,r.threshold]],'#f4bd87','point'));
 return chart('Timp (s)','Temperatură (°C)',traces,[ntcThermalHistory,ntcThermalEnd,low,high]);
}
add('ntc-dinamic','medical','Termistor NTC · răspuns în timp și afișare',
 'Aplică o treaptă de temperatură sau încălzește mediul pentru un interval scurt. Urmărește inerția sondei, momentele la care ADC-ul citește divizorul și efectul mediei mobile asupra afișajului.',
 'T_corp(t) = T₀ + ΔT·(1 − e⁻ᵗ/τ) pentru treaptă   ·   T_afișat[k] = (T[k] + … + T[k−N+1])/N',
 ['Temperatura mediului','Corpul termistorului','Divizor la ultima captură','Media ultimelor citiri'],
 [select('view','Vizualizare',ntcThermalViews[0],ntcThermalViews),
  select('input','Schimbarea din mediu',ntcThermalInputs[0],ntcThermalInputs),
  control('target','Temperatura în intervalul cald',30,55,.5,37,'°C'),
  {...control('duration','Durata impulsului',.5,16,.5,2,'s'),when:s=>s.input===ntcThermalInputs[1]},
  control('thermalTau','Constanta termică τ',.5,8,.5,4,'s'),
  select('rate','Rata ADC',ntcThermalRates[2],ntcThermalRates),
  control('bits','Rezoluția ADC',6,16,1,12,'biți'),
  control('window','Citiri în media mobilă',1,9,2,1,'citiri'),
  control('cursor','Momentul observat',0,ntcThermalEnd,.1,4,'s')],
 s=>{
  const r=ntcThermalResponse(s),{active}=r;
  const bodyDelay=r.body-r.medium,digitalDelay=active.display-r.body;
  return {plot:ntcThermalPlot(s,r),ntcDynamics:r,ntc:active.reading,
   note:'Corpul sondei urmează un model de ordinul I cu τ constant și autoîncălzire neglijată. ADC-ul eșantionează un divizor cu referință comună. Afișajul păstrează media calculată la ultima captură.',
   flowValues:[format(r.medium,3)+' °C',format(r.body,3)+' °C',format(active.reading.voltage,4)+' V · cod '+active.reading.code,format(active.display,3)+' °C'],
   metrics:[meter('Corpul sondei − mediu',signed(bodyDelay,4)+' °C'),
    meter('Afișaj − corpul sondei acum',signed(digitalDelay,4)+' °C'),
    meter('Afișaj − mediu acum',signed(bodyDelay+digitalDelay,4)+' °C'),
    meter('Întârzierea de grup a mediei mobile',r.groupDelay,'s',3),
    meter('Prag termic în exemplu',r.threshold,'°C',3),
    meter('Pragul atins de corp',r.crossingT===null?'Neatins':format(r.crossingT,3)+' s'),
    meter('Prima afișare la prag sau peste',r.displayedCrossing===null?'Neatinsă în fereastra de 32 s':format(r.displayedCrossing,3)+' s'),
    ...(r.peak?[meter('Maximul corpului sondei',r.bodyPeak,'°C',4),meter('Maximul afișat',format(r.peak.display,4)+' °C · '+format(r.peak.t,3)+' s')]:[])]};
 },'Compară τ și timpul afișajului la același prag. Aplică apoi un impuls de 2 s și urmărește cât din schimbarea mediului ajunge la afișaj.');

const ntcCalMethods=['Model nominal','β nominal · un punct','β ajustat · două puncte','Steinhart–Hart · trei puncte'];
const ntcCalSets=['15 · 25 · 45 °C','25 · 30 · 35 °C','0 · 25 · 60 °C'];
const ntcCalSources=['Rezistență ideală','Rezistență din cod ADC'];
const ntcCalSensors=['NTC cu curbură','NTC cu β constant'];
const ntcCalAnchors=[[],[1],[0,2],[0,1,2]];
const ntcCalColors=['#a7c7ff','#f4bd87','#9ce4d0','#dcc4f6'];
const ntcInverseTemperature=({a,b,c},x)=>a+b*x+c*x**3;
const ntcCalIndication=(coefficients,reading)=>1/ntcInverseTemperature(coefficients,Math.log(reading.inputResistance))-kelvinOffset;

function ntcCalRead(s,temperature){
 const logR25=Math.log(ntcR25*1.03),c=s.sensor===ntcCalSensors[0]?1.58e-7:0;
 // Match the same R25 and local beta for both synthetic sensors.
 const b=1/3820-3*c*logR25**2;
 const sensor={a:1/ntcT25-b*logR25-c*logR25**3,b,c};
 const inverse=1/(temperature+kelvinOffset);
 let lower=0,upper=Math.log(1e8);
 for(let i=0;i<42;i++){
  const middle=(lower+upper)/2;
  if(ntcInverseTemperature(sensor,middle)<inverse)lower=middle;
  else upper=middle;
 }
 const resistance=Math.exp((lower+upper)/2),ratio=resistance/(ntcR25+resistance);
 const excitation=ntcNominalExcitation,voltage=excitation*ratio;
 const {code,mid}=digitize(ratio,1,s.bits);
 const reconstructed=ntcR25*mid/(1-mid);
 return {temperature,resistance,code,voltage,excitation,reference:excitation,body:temperature,power:1000*voltage**2/resistance,
  reconstructed,inputResistance:s.source===ntcCalSources[0]?resistance:reconstructed};
}
function fitNtcCalibration(readings){
 const [x0,x1,x2]=readings.map(r=>Math.log(r.inputResistance));
 const [y0,y1,y2]=readings.map(r=>1/(r.temperature+kelvinOffset));
 const nominal=1/ntcBeta,twoPoint=(y2-y0)/(x2-x0);
 const firstSlope=(y1-y0)/(x1-x0),secondSlope=(y2-y1)/(x2-x1);
 // On each interval the secant of x³ is xᵢ² + xᵢxⱼ + xⱼ².
 const c=(secondSlope-firstSlope)/((x2-x0)*(x0+x1+x2));
 const b=firstSlope-c*(x0**2+x0*x1+x1**2);
 return [
  {a:1/ntcT25-nominal*Math.log(ntcR25),b:nominal,c:0},
  {a:y1-nominal*x1,b:nominal,c:0},
  {a:y0-twoPoint*x0,b:twoPoint,c:0},
  {a:y0-b*x0-c*x0**3,b,c}
 ];
}
function ntcCalibration(s){
 const temperatures=[[15,25,45],[25,30,35],[0,25,60]][ntcCalSets.indexOf(s.set)];
 const anchors=temperatures.map(t=>ntcCalRead(s,t));
 const coefficients=fitNtcCalibration(anchors);
 const read=t=>{
  const r=ntcCalRead(s,t);
  return {...r,estimated:coefficients.map(c=>ntcCalIndication(c,r))};
 };
 const current=read(s.temperature),selected=ntcCalMethods.indexOf(s.method);
 const used=ntcCalAnchors[selected];
 const fittedTemps=used.map(i=>temperatures[i]);
 const atAnchor=fittedTemps.includes(s.temperature);
 const outside=used.length>=2&&(s.temperature<fittedTemps[0]||s.temperature>fittedTemps.at(-1));
 const status=atAnchor?'Punct folosit la calibrare':outside?'Verificare prin extrapolare':
  used.length>=2?'Verificare prin interpolare':'Verificare la temperatură separată';
 const curve=sample(0,60,read,481).map(([,entry])=>entry);
 const checkPoints=[5,20,37,55].map(read);
 const worst=checkPoints.reduce((a,r)=>Math.abs(r.estimated[selected]-r.temperature)>Math.abs(a.estimated[selected]-a.temperature)?r:a);
 return {anchors,coefficients,current,selected,used,status,curve,checkPoints,worst};
}
function ntcCalibrationPlot({anchors,current,selected,used,curve,checkPoints}){
 const point=(reading,method)=>[reading.temperature,reading.estimated[method]-reading.temperature];
 const errorTraces=ntcCalMethods.map((label,method)=>({
  ...series(label,curve.map(r=>point(r,method)),method===selected?'line':'dash'),color:ntcCalColors[method]
 }));
 const fitted=used.map(i=>[anchors[i].temperature,0]);
 return chart('Temperatura de referință (°C)','Abaterea indicației (°C)',[
  {...series('Abatere zero',[[0,0],[60,0]],'dash'),color:'#bdc7ce'},
  ...errorTraces,
  ...(fitted.length?[{...series('Puncte folosite de metoda aleasă',fitted,'point'),color:'#ffd292'}]:[]),
  {...series('Verificări separate · metoda aleasă',checkPoints.map(r=>point(r,selected)),'point'),color:ntcCalColors[selected]},
  {...series('Citirea la temperatura aleasă',[point(current,selected)],'point'),color:'#f4f6fb'}
 ]);
}
add('ntc-calibrare','quality','Calibrarea termistorului NTC · de la rezistență la temperatură',
 'Calibrează un termistor sintetic și verifică indicația la alte temperaturi. Compară modelul nominal, ajustarea cu β și ecuația Steinhart–Hart.',
 'x = ln(R / 1 Ω)   ·   1/T = A + Bx + Cx³   ·   pentru modelul β, C = 0 și B = 1/β',
 ['Temperatura de referință','Divizor și ADC','Rezistență folosită','Temperatură indicată'],
 [select('method','Metoda urmărită',ntcCalMethods[2],ntcCalMethods),
  select('set','Temperaturile de calibrare',ntcCalSets[0],ntcCalSets),
  select('sensor','Caracteristica sondei',ntcCalSensors[0],ntcCalSensors),
  select('source','Rezistențele folosite în calcul',ntcCalSources[0],ntcCalSources),
  control('bits','Rezoluția ADC',8,16,1,12,'biți'),
  control('temperature','Temperatura de verificare',0,60,.5,37,'°C')],
 s=>{
  const r=ntcCalibration(s),{current,selected,worst}=r,estimated=current.estimated[selected];
  return {plot:ntcCalibrationPlot(r),ntcCalibration:r,ntc:current,
   note:'T este în kelvini în ecuația de calibrare. Montajul folosește un rezistor serie de 10 kΩ și o referință comună de 3,3 V. Sonda sintetică are 10,3 kΩ la 25 °C și β local de 3820 K. Sunt neglijate autoîncălzirea și incertitudinea referinței.',
   flowValues:[format(s.temperature,3)+' °C',format(current.voltage,4)+' V · cod '+current.code,
    format(current.inputResistance/1000,5)+' kΩ',format(estimated,5)+' °C'],
   metrics:[meter('Temperatura indicată',estimated,'°C',6),
    meter('Abaterea indicației',signed(estimated-s.temperature,6)+' °C'),
    meter('Statutul citirii',r.status),
    meter('Cea mai mare abatere în modul din cele patru verificări',
     format(Math.abs(worst.estimated[selected]-worst.temperature),6)+' °C la '+format(worst.temperature)+' °C')]};
 },'Potrivește întâi modelul pe punctele din tabel. Verifică apoi la 37 °C și la 55 °C. Comută între rezistența ideală și cea obținută din ADC pentru a urmări efectul cuantizării.');

const thermocoupleViews=['Tensiuni la schimbarea bornelor','Temperatura indicată','Caracteristica ITS-90'];
const thermocoupleModes=['Oprită','Activă'];
// NIST Monograph 175, Table 7.3.1, with coefficients converted from µV to mV.
const typeKBelow=[0,3.9450128025e-2,2.3622373598e-5,-3.2858906784e-7,-4.9904828777e-9,
 -6.7509059173e-11,-5.7410327428e-13,-3.1088872894e-15,-1.0451609365e-17,-1.9889266878e-20,-1.6322697486e-23];
const typeKAbove=[-1.7600413686e-2,3.8921204975e-2,1.8558770032e-5,-9.9457592874e-8,3.1840945719e-10,
 -5.6072844889e-13,5.6075059059e-16,-3.2020720003e-19,9.7151147152e-23,-1.2104721275e-26];
function typeKEmf(t){
 if(t===0)return 0;
 const coefficients=t<0?typeKBelow:typeKAbove;
 const polynomial=coefficients.reduceRight((sum,coefficient)=>sum*t+coefficient,0);
 return polynomial+(t<0?0:.1185976*Math.exp(-.0001183432*(t-126.9686)**2));
}
function typeKTemperature(millivolts){
 if(millivolts===0)return 0;
 // This monotone interval covers the possible reconstructed EMFs of the experiment.
 let low=-200,high=400;
 for(let i=0;i<42;i++){
  const middle=(low+high)/2;
  if(typeKEmf(middle)<millivolts)low=middle;
  else high=middle;
 }
 return (low+high)/2;
}
function thermocoupleReading(s,terminal=s.terminal){
 const junctionEmf=typeKEmf(s.junction),terminalEmf=typeKEmf(terminal);
 const measured=junctionEmf-terminalEmf,voltage=measured*s.gain/1000;
 const {code,step,mid}=digitize(voltage+s.span,2*s.span,s.bits);
 const clipped=adcOutOfRange(voltage,-s.span,s.span);
 const reconstructed=(mid-s.span)*1000/s.gain;
 const sensed=terminal+s.bias;
 const correction=s.compensation===thermocoupleModes[1]?typeKEmf(sensed):0;
 const corrected=clipped?null:reconstructed+correction;
 const indication=clipped?null:typeKTemperature(corrected);
 const beforeQuantization=clipped?null:typeKTemperature(measured+correction);
 const sensitivity=1000*(typeKEmf(s.junction+.01)-typeKEmf(s.junction-.01))/.02;
 return {junction:s.junction,terminal,sensed,junctionEmf,terminalEmf,measured,voltage,code,step,
  reconstructed:clipped?null:reconstructed,clipped,correction,corrected,indication,sensitivity,
  compensationError:clipped?null:beforeQuantization-s.junction,quantizationError:clipped?null:indication-beforeQuantization};
}
function thermocouplePlot(s,current){
 const trace=(label,points,color,mode='line')=>({...series(label,points,mode),color});
 if(s.view===thermocoupleViews[2])return chart('Temperatură (°C)','Tensiune față de 0 °C (mV)',[
  trace('Referință tip K · ITS-90',sample(-30,250,typeKEmf,281),'#9ce4d0'),
  trace('Aproximare liniară · 41 µV/°C',[[-30,-1.23],[250,10.25]],'#a7c7ff','dash'),
  trace('Temperatura joncțiunii de măsurare',[[s.junction,current.junctionEmf]],'#f4bd87','point'),
  trace('Temperatura bornelor',[[s.terminal,current.terminalEmf]],'#f4f6fb','point')
 ]);
 const bounds=value=>[[-10,value],[70,value]];
 const sweep=sample(-10,70,t=>thermocoupleReading(s,t),321);
 const points=key=>sweep.map(([t,r])=>[t,r[key]]);
 if(s.view===thermocoupleViews[1]){
  const traces=[trace('Temperatura joncțiunii de măsurare',bounds(s.junction),'#f4bd87','dash')];
  if(sweep.some(([,r])=>r.indication!==null))traces.push(trace('Temperatura indicată',points('indication'),'#9ce4d0'));
  if(current.indication!==null)traces.push(trace('Citirea la temperatura aleasă a bornelor',[[s.terminal,current.indication]],'#f4f6fb','point'));
  return chart('Temperatura bornelor (°C)','Temperatură (°C)',traces);
 }
 const traces=[
  trace('E(T joncțiune) față de 0 °C',bounds(current.junctionEmf),'#f4bd87','dash'),
  trace('Tensiunea între borne',points('measured'),'#a7c7ff'),
  trace('Corecție adăugată numeric',points('correction'),'#e4df9b','dash')
 ];
 if(sweep.some(([,r])=>r.corrected!==null))traces.push(trace('Tensiune pentru conversia în °C',points('corrected'),'#9ce4d0'));
 traces.push(trace('Tensiunea măsurată la bornele alese',[[s.terminal,current.measured]],'#f4f6fb','point'));
 return chart('Temperatura bornelor (°C)','Tensiune raportată la intrare (mV)',traces);
}
add('termocuplu-k','medical','Termocuplu tip K · compensarea joncțiunii reci',
 'Modifică temperatura joncțiunii de măsurare și temperatura bornelor instrumentului. Urmărește tensiunea termoelectrică înainte de amplificare, codul ADC și indicația după compensare.',
 'U = E_K(T_joncțiune) − E_K(T_borne)   ·   E_estimată = U_reconstruită + E_K(T_borne măsurată)',
 ['Joncțiunea de măsurare','Borne izoterme','Amplificare și ADC','Compensare și indicație'],
 [select('view','Vizualizare',thermocoupleViews[0],thermocoupleViews),
  control('junction','Temperatura joncțiunii de măsurare',-30,250,1,100,'°C'),
  control('terminal','Temperatura reală a bornelor',-10,70,1,25,'°C'),
  select('compensation','Compensarea bornelor',thermocoupleModes[1],thermocoupleModes),
  {...control('bias','Abaterea senzorului de la borne',-10,10,.5,0,'°C'),when:s=>s.compensation===thermocoupleModes[1]},
  control('gain','Câștig de tensiune',25,500,5,100,'V/V'),
  control('span','Capăt de scară bipolar ±',.25,2.5,.05,1,'V'),control('bits','Rezoluție ADC',8,16,1,12,'biți')],
 s=>{
  const r=thermocoupleReading(s);
  const indication=r.clipped?'ADC limitat':format(r.indication,5)+' °C';
  return {plot:thermocouplePlot(s,r),thermocouple:r,
   note:'Funcția de referință tip K este cea din NIST Monograph 175. Ambele treceri către cupru au aceeași temperatură. Modelul folosește un amplificator ideal și un ADC bipolar cu intervalul [−Vref, +Vref).',
   flowValues:[format(s.junction,3)+' °C',format(s.terminal,3)+' °C · '+signed(r.measured,5)+' mV',
    signed(r.voltage,5)+' V · cod '+r.code,indication],
   metrics:[meter('Indicație finală',indication),meter('Sensibilitate Seebeck la joncțiune',r.sensitivity,'µV/°C',4),
    meter('Pas ADC raportat la termocuplu',r.step*1e6/s.gain,'µV',5),
    meter('Abatere din compensare',r.clipped?'—':signed(r.compensationError,5)+' °C'),
    meter('Abatere din cuantizare',r.clipped?'—':signed(r.quantizationError,5)+' °C'),
    meter('Abatere totală',r.clipped?'—':signed(r.indication-s.junction,5)+' °C')]};
 },'Păstrează joncțiunea la 100 °C și schimbă temperatura bornelor. Compară aceeași citire cu și fără compensare. Când ADC-ul limitează, micșorează câștigul sau mărește domeniul.');

const pt100Zero=100,pt100Slope=.385;
const pt100Resistance=t=>pt100Zero+pt100Slope*t;
const pt100Lead=(mode,wire)=>mode==='Două fire'?2*wire:0;

const pt100CalModes=['Nominală','Un punct · 0 °C','Două puncte · 0 și 80 °C'];
const pt100CalLabels=['Nominală','Un punct','Două puncte'];
const pt100Views=['Temperatură indicată','Tensiune la ADC','Eroare după calibrare'];
const pt100CalTemperatures=[0,80];

function pt100Calibrations(zeroBias,nominalSlope,[zero,upper]){
 const slope=(upper.mid-zero.mid)/pt100CalTemperatures[1];
 const zeroIssue=zero.clipped?'Referința de 0 °C este în afara domeniului ADC.':'';
 const upperIssue=upper.clipped?'Referința de 80 °C este în afara domeniului ADC.':'';
 const equalIssue=slope<=0?'Referințele au același cod ADC.':'';
 return [
  {offset:zeroBias,slope:nominalSlope,issue:''},
  {offset:zero.mid,slope:nominalSlope,issue:zeroIssue},
  {offset:zero.mid,slope,issue:zeroIssue||upperIssue||equalIssue}
 ];
}

function pt100Estimate(voltage,{offset,slope}){
 return (voltage-offset)/slope;
}

function pt100Chain(s){
 const reference=1000*s.ref,zeroBias=100,gain=s.gain*(1+s.gainError/100);
 const lead=pt100Lead(s.mode,s.wire);
 const inputSlope=s.i*gain*pt100Slope,inputAtZero=zeroBias+s.offset+s.i*gain*lead;
 const analog=t=>inputAtZero+inputSlope*t;
 const temperatureForInput=voltage=>(voltage-inputAtZero)/inputSlope;
 const read=t=>{
  const resistance=pt100Resistance(t),drop=s.i*(resistance+lead),input=analog(t);
  return {resistance,drop,input,...digitize(input,reference,s.bits),clipped:adcOutOfRange(input,0,reference)};
 };
 const anchors=pt100CalTemperatures.map(read),calibrations=pt100Calibrations(zeroBias,s.i*s.gain*pt100Slope,anchors);
 const selected=pt100CalModes.indexOf(s.cal),{issue,slope}=calibrations[selected];
 const evaluate=t=>{
  const value=read(t),temperature=issue||value.clipped?null:pt100Estimate(value.mid,calibrations[selected]);
  return {...value,temperature};
 };
 const cutoff=temperatureForInput(reference);
 return {analog,temperatureForInput,inputSlope,evaluate,anchors,calibrations,selected,issue,slope,reference,cutoff};
}

function pt100CalibrationPlot(chain,comparison,t){
 const colors=['#ffab91','#f3d577','#93edcf'];
 const traces=[{...series('Abatere zero',[[0,0],[100,0]],'dash'),color:'#a8ccff'}];
 const end=clamp(chain.cutoff,0,100);
 for(const [index,calibration] of comparison.entries()){
  if(calibration.issue||end===0)continue;
  const label=pt100CalLabels[index],color=colors[index];
  const trend=[0,end].map(ref=>[ref,pt100Estimate(chain.analog(ref),calibration)-ref]);
  traces.push({...series(label+' · tendință analogică',trend),color});
  if(calibration.temperature!==null)traces.push({...series(label+' · la codul curent',[[t,calibration.temperature-t]],'point'),color});
 }
 if(chain.selected>0&&!chain.issue){
  const anchors=pt100CalTemperatures.slice(0,chain.selected).map((ref,i)=>[ref,pt100Estimate(chain.anchors[i].mid,comparison[chain.selected])-ref]);
  traces.push({...series('Referințe folosite de metoda aleasă',anchors,'point'),color:'#d2bde9'});
 }
 const errors=traces.flatMap(trace=>trace.points.map(([,error])=>error));
 const range=[0,100,Math.min(-.5,Math.min(...errors)*1.12),Math.max(.5,Math.max(...errors)*1.12)];
 if(end>0&&end<100)traces.push({...series('Prag ADC · Vref',[[end,range[2]],[end,range[3]]],'dash'),color:'#e9aee7'});
 return chart('Temperatură de referință (°C)','Abatere de indicație (°C)',traces,range);
}

function pt100Steps(chain,end,step,convert){
 const firstCode=chain.evaluate(0).code,lastCode=chain.evaluate(end).code;
 const level=code=>convert((code+.5)*step);
 const points=[[0,level(firstCode)]];
 for(let code=firstCode+1;code<=lastCode;code++){
  const temperature=Math.min(end,chain.temperatureForInput(code*step));
  points.push([temperature,level(code-1)],[temperature,level(code)]);
 }
 if(points.at(-1)[0]<end)points.push([end,level(lastCode)]);
 return points;
}
add('pt100-lant','medical','Lanț de măsurare cu Pt100',
 'Măsoară o temperatură stabilă. Urmărește ce schimbă rezistența firelor, câștigul, domeniul ADC și calibrarea în rezultatul afișat. Senzorul este modelat liniar între 0 și 100 °C.',
 'U_ADC = 100 mV + U_offset + G·I·(R_ap − 100 Ω)   ·   T̂ = (U_cuant − b_cal)/S_cal',
 ['Temperatură de referință','Pt100','Condiționare','ADC','Temperatură indicată'],
 [select('view','Grafic',pt100Views[0],pt100Views),
  control('t','Temperatură de referință',0,100,.1,37,'°C'),select('mode','Conexiune','Două fire',['Două fire','Patru fire']),
  {...control('wire','Rezistență pe fir',0,5,.1,1,'Ω'),when:s=>s.mode==='Două fire'},control('i','Curent de excitație',.1,.8,.05,.5,'mA'),
  control('gain','Câștig nominal',10,150,5,40,'V/V'),control('gainError','Abatere relativă de câștig',-8,8,1,0,'%'),
  control('offset','Offset suplimentar',-25,25,1,0,'mV'),control('ref','Referința ADC',.5,3.3,.1,1,'V'),control('bits','Rezoluție ADC',6,14,1,12,'biți'),
  select('cal','Conversie în temperatură',pt100CalModes[0],pt100CalModes)],
 s=>{
  const chain=pt100Chain(s),chosen=chain.evaluate(s.t);
  const comparison=chain.calibrations.map(calibration=>({...calibration,
   temperature:calibration.issue||chosen.clipped?null:pt100Estimate(chosen.mid,calibration)}));
  const errorPlot=s.view===pt100Views[2];
  const voltagePlot=s.view===pt100Views[1];
  let plot,pt100Quantization;
  if(errorPlot){
   plot=pt100CalibrationPlot(chain,comparison,s.t);
  }else if(voltagePlot){
   const reconstructed=pt100Steps(chain,100,chosen.step,value=>value);
   const maximumInput=chain.analog(100),lower=chosen.code*chosen.step;
   pt100Quantization={code:chosen.code,input:chosen.input,mid:chosen.mid,lower,
    upper:(chosen.code+1)*chosen.step,step:chosen.step,temperatureWidth:chosen.step/chain.inputSlope,clipped:chosen.clipped};
   plot=chart('Temperatură de referință (°C)','Tensiune (mV)',[
    series('Tensiune înainte de ADC',[[0,chain.analog(0)],[100,maximumInput]]),
    series('Nivel cuantizat',reconstructed),series('Vref',[[0,chain.reference],[100,chain.reference]],'dash'),
    series('Tensiunea la temperatura aleasă',[[s.t,chosen.input]],'point')
   ],[0,100,-25,Math.max(1250,chain.reference*1.1,maximumInput*1.05)]);
  }else{
   const end=Math.min(100,chain.cutoff);
   const estimated=chain.evaluate(0).temperature===null?[]:
    pt100Steps(chain,end,chosen.step,value=>pt100Estimate(value,chain.calibrations[chain.selected]));
   const traces=[series('Indicație ideală',[[0,0],[100,100]],'dash')];
   if(estimated.length)traces.push(series('Temperatură indicată',estimated));
   if(chosen.temperature!==null)traces.push(series('Punct ales',[[s.t,chosen.temperature]],'point'));
   const min=Math.min(-25,(estimated[0]?.[1]??0)-5),max=Math.max(140,(estimated.at(-1)?.[1]??0)+5);
   plot=chart('Temperatură de referință (°C)','Temperatură indicată (°C)',traces,[0,100,min,max]);
  }
  const sc=chosen.temperature;
  const temp=sc===null?'—':format(sc,3)+' °C';
  const status=chosen.clipped?'Intrare ADC în afara domeniului':chain.issue?'Calibrare indisponibilă':'Citire în domeniu';
  const extrapolated=chain.selected===2&&s.t>pt100CalTemperatures[1];
  const resultNote=chosen.clipped?'În afara domeniului, codul este limitat. Temperatura asociată citirii nu se poate determina din el.':
   chain.issue?chain.issue:
   (extrapolated?'Temperatura este extrapolată peste referința de 80 °C. ':'')+
   'u_q descrie contribuția cuantizării citirii curente, cu distribuție uniformă și pantă fixă.';
  const plotNote=errorPlot?' Liniile folosesc tensiunea continuă și coeficienții din calibrare. Punctele folosesc codurile ADC.':
   ' Treptele se schimbă la pragurile calculate ale codurilor ADC.';
  const cutoffNote=chain.cutoff>0&&chain.cutoff<100?' Pragul Vref este atins la '+format(chain.cutoff,3)+' °C.':'';
  const note=resultNote+plotNote+cutoffNote;
  return {plot,note,pt100Quantization,pt100Calibration:{comparison,anchors:chain.anchors,selected:chain.selected,clipped:chosen.clipped,code:chosen.code},
   flowValues:[format(s.t)+' °C',format(chosen.resistance)+' Ω',format(chosen.input)+' mV',
    chosen.code.toString(2).padStart(s.bits,'0'),temp],
   metrics:[meter('Cădere citită înainte de condiționare',chosen.drop,'mV'),meter('Cod ADC',String(chosen.code)),
    meter('Pas de cuantizare',chosen.step,'mV',6),meter('Nivel reconstruit',chosen.mid,'mV'),
    meter('Temperatură indicată',temp),meter('Abatere față de referință',sc===null?'—':signed(sc-s.t,3)+' °C'),
    meter('u_q · contribuție standard',sc===null?'—':format(chosen.step/(Math.sqrt(12)*chain.slope),4)+' °C'),
    meter('Stare',status)]};
 },'Compară două și patru fire. Introdu offset și abatere de câștig, apoi compară calibrarea în unul și în două puncte. La final, micșorează domeniul până la limitare și explică de ce codul extrem nu mai permite raportarea temperaturii.');


const rtdConnections=['Două fire','Trei fire','Patru fire'];
const rtdWireModes=['Rezistențe egale','Rezistențe distincte'];
const rtdViews=['Rezistență indicată','Eroare în funcție de R₂'];
const rtdWireLimits=[0,5];

function rtdOffsets(feed,returnWire){
 return [feed+returnWire,feed-returnWire,0];
}

function rtdReading(s){
 const index=rtdConnections.indexOf(s.mode);
 const r1=s.wire,r2=s.wireMode===rtdWireModes[0]?r1:s.wireReturn;
 const resistance=pt100Resistance(s.t),offset=rtdOffsets(r1,r2)[index],indicated=resistance+offset;
 const voltage=indicated*s.i;
 const reads=index===0?[['U',['F+','F−'],voltage]]:index===1?[
  ['U₁',['F+','S'],s.i*(resistance+r1)],['U₂',['S','F−'],s.i*r2],['U₁ − U₂',null,voltage]
 ]:[['U',['S+','S−'],voltage]];
 return {index,r1,r2,offset,resistance,indicated,voltage,reads,error:offset/pt100Slope,temperature:s.t+offset/pt100Slope};
}

function rtdPlot(s,reading){
 const error=s.view===rtdViews[1];
 const domain=error?rtdWireLimits:[0,100];
 const modeColors=['#ffab91','#93edcf','#a8ccff'];
 const curves=[0,1,2].map(index=>({
  ...series(rtdConnections[index],domain.map(x=>[x,error?rtdOffsets(reading.r1,x)[index]/pt100Slope:
   pt100Resistance(x)+rtdOffsets(reading.r1,reading.r2)[index]]),index===2?'dash':'line'),
  color:modeColors[index]
 }));
 const x=error?reading.r2:s.t,y=error?reading.error:reading.indicated;
 curves.push({...series('Punct ales · '+s.mode.toLowerCase(),[[x,y]],'point'),color:modeColors[reading.index]});
 return chart(error?'Rezistența firului R₂ (Ω)':'Temperatură de referință (°C)',error?'Eroare de temperatură (°C)':'R indicată (Ω)',
  curves,[...domain,...(error?[-15,28]:[94,151])]);
}

add('rtd','medical','Pt100 și rezistența firelor',
 'Compară montajele cu două, trei și patru fire. În schema cu trei fire, două citiri de tensiune permit compensarea atunci când firele parcurse de curent au aceeași rezistență.',
 'R(T) ≈ 100 Ω + 0,385 Ω/°C · T   ·   R₂ fire = R(T) + R₁ + R₂   ·   R₃ fire = (U₁ − U₂)/I = R(T) + R₁ − R₂',
 ['Temperatură de referință','Pt100 și conductoare','Citire în tensiune','Temperatură indicată'],
 [select('mode','Conexiune',rtdConnections[0],rtdConnections),select('view','Vizualizare',rtdViews[0],rtdViews),
  control('t','Temperatură',0,100,1,37,'°C'),control('i','Curent de excitație',.1,2,.1,.5,'mA'),
  select('wireMode','Rezistențele firelor de curent',rtdWireModes[0],rtdWireModes),
  control('wire','Rezistență fir de excitație R₁',...rtdWireLimits,.1,1,'Ω'),
  {...control('wireReturn','Rezistență fir de retur R₂',...rtdWireLimits,.1,1,'Ω'),when:s=>s.wireMode===rtdWireModes[1]}],
 s=>{
  const reading=rtdReading(s),{index,resistance,indicated,voltage,temperature,error,r1,r2}=reading;
  const notes=[
   'Cu două fire, tensiunea citită cuprinde căderea pe Pt100 și pe cele două conductoare de curent.',
   'Cu trei fire, scazi căderea pe R₂ din tensiunea care include Pt100 și R₁. Un dezechilibru între fire lasă o eroare cu semnul diferenței R₁ − R₂.',
   'Cu patru fire, intrările ideale de tensiune citesc direct la bornele Pt100. Prin firele de citire nu circulă curent în model.'
  ];
  const plotNote=s.view===rtdViews[1]?' Graficul variază R₂ la valoarea curentă a lui R₁, indicată în schemă.':'';
  return {plot:rtdPlot(s,reading),rtd:reading,note:notes[index]+plotNote,
   flowValues:[format(s.t)+' °C','R₁ = '+format(r1)+' Ω · R₂ = '+format(r2)+' Ω',
    (index===1?'U₁ − U₂ = ':'U = ')+format(voltage,5)+' mV',format(temperature,4)+' °C'],
   metrics:[meter('Rezistență Pt100',resistance,'Ω'),meter('Rezistență indicată',indicated,'Ω'),
    meter('Tensiune folosită la calcul',voltage,'mV'),meter('Temperatură indicată',temperature,'°C'),
    meter('Eroare din fire',signed(error,4)+' °C')]};
 },'La 37 °C, compară montajele cu R₁ = R₂ = 1 Ω. Alege apoi rezistențe distincte și pune R₂ = 1,4 Ω. Verifică semnul erorii în montajul cu trei fire.');

const displacementKinds=['Rezistiv','Capacitiv','Inductiv'];
const displacementMounts=['Element simplu','Două elemente opuse'];
const displacementViews=['Parametru normalizat','Tensiune de ieșire'];
const displacementLimits=[-.4,.4];
const displacementScaleVoltage=1;

function displacementSensor(s,x){
 const resistive=s.kind===displacementKinds[0];
 const differential=!resistive&&s.mount===displacementMounts[1];
 const nearGap=s.gap-x,farGap=s.gap+x;
 const near=resistive?1+s.sensitivity*x:s.gap/nearGap,far=differential?s.gap/farGap:null;
 const slope=resistive?s.sensitivity:s.gap/nearGap**2;
 const singleVoltage=displacementScaleVoltage*(near-1);
 const differentialVoltage=differential?displacementScaleVoltage*(near-far)/(near+far):null;
 return {resistive,differential,nearGap,farGap,near,far,slope,singleVoltage,differentialVoltage};
}

function displacementPlot(s,reading,symbol){
 const [low,high]=displacementLimits,output=s.view===displacementViews[1];
 const {differential}=reading;
 const plotTrace=(label,key,color,mode='line')=>[
  {...series(label,sample(low,high,x=>displacementSensor(s,x)[key]),mode),color},
  {...series('Punct ales · '+label,[[s.x,reading[key]]],'point'),color}
 ];
 const ratioLabel=differential?symbol+'₊ / '+symbol+'₀':symbol+' / '+symbol+'₀';
 const traces=output?plotTrace('Ieșire · element simplu','singleVoltage','#93edcf'):
  plotTrace(ratioLabel,'near','#93edcf');
 if(differential)traces.push(...(output?
  plotTrace('Ieșire · diferență / sumă','differentialVoltage','#a8ccff','dash'):
  plotTrace(symbol+'₋ / '+symbol+'₀','far','#a8ccff','dash')));
 const yLimits=output?[-.75,2.1]:[.55,3.1];
 return chart('Deplasare x (mm)',output?'Tensiune de ieșire (V)':'Raport la valoarea nominală',traces,[low,high,...yLimits]);
}

add('senzori','medical','Traductoare rezistive, capacitive și inductive',
 'Mută elementul sensibil și urmărește ce se schimbă în schemă, în parametru și la ieșirea condiționerului ideal. La montajul cu două elemente opuse, o distanță scade când cealaltă crește.',
 'R/R₀ = 1 + S·x   ·   P₊/P₀ = d₀/(d₀−x)   ·   P₋/P₀ = d₀/(d₀+x)   ·   P = C sau L în modelul ideal',
 ['Deplasare x','Element sensibil','Parametru R, C sau L','Condiționare ideală'],
 [select('kind','Tip','Capacitiv',displacementKinds),
  {...select('mount','Configurație',displacementMounts[0],displacementMounts),when:s=>s.kind!==displacementKinds[0]},
  select('view','Vizualizare',displacementViews[0],displacementViews),
  control('x','Deplasare',displacementLimits[0],displacementLimits[1],.01,.16,'mm'),
  {...control('gap','Distanță d₀ la x = 0',.6,2,.05,1,'mm'),when:s=>s.kind!==displacementKinds[0]},
  {...control('sensitivity','Pantă rezistivă',.1,.8,.05,.3,'mm⁻¹'),when:s=>s.kind===displacementKinds[0]}],
 s=>{
  const reading=displacementSensor(s,s.x),{resistive,differential,nearGap,farGap,near,far,singleVoltage,differentialVoltage,slope}=reading;
  const symbol=['R','C','L'][displacementKinds.indexOf(s.kind)];
  const notes=[resistive?'Elementul rezistiv are o caracteristică liniară prin ipoteză. Condiționerul scade valoarea de la x = 0.':
   s.kind===displacementKinds[1]?'Modelul capacitiv păstrează aria și permitivitatea constante.':
    'Modelul inductiv presupune că reluctanța este dominată de întrefier și folosește L proporțional cu 1/d.'];
  if(differential)notes.push('Cele două elemente au aceeași valoare nominală. În model, raportul diferență / sumă se reduce exact la x/d₀.');
  const metrics=[meter('Raport '+(differential?symbol+'₊ / '+symbol+'₀':symbol+' / '+symbol+'₀'),near,'',5),
   meter(differential?'Variație relativă în dreapta':'Variație relativă',100*(near-1),'%',4),
   meter('Sensibilitate locală a raportului',slope,'mm⁻¹',5),
   meter('Ieșire cu element simplu',singleVoltage,'V',5)];
  if(differential)metrics.push(meter('Raport '+symbol+'₋ / '+symbol+'₀',far,'',5),
   meter('Ieșire diferențială',differentialVoltage,'V',5),meter('Sensibilitate diferențială',displacementScaleVoltage/s.gap,'V/mm',5));
  const gapLabel=resistive?'Element deformabil':differential?'d₊ = '+format(nearGap)+' mm · d₋ = '+format(farGap)+' mm':'d = '+format(nearGap)+' mm';
  const ratios=differential?symbol+'₊/'+symbol+'₀ = '+format(near,4)+' · '+symbol+'₋/'+symbol+'₀ = '+format(far,4):symbol+'/'+symbol+'₀ = '+format(near,4);
  return {plot:displacementPlot(s,reading,symbol),metrics,note:notes.join(' '),displacement:{...reading,symbol},
   flowValues:[signed(s.x)+' mm',gapLabel,ratios,'U = '+signed(differentialVoltage??singleVoltage,5)+' V']};
 },'La d₀ = 1 mm, compară ieșirile pentru x = +0,2 mm și −0,2 mm. Urmărește ce se întâmplă cu fiecare parametru și verifică simetria ieșirii în configurația cu două elemente.');

const capReadoutViews=['Poziție indicată','Eroarea de poziție','Excitație și demodulare'];
const capNominal=8.8541878128,capGap=1000,capSpan=500,capCalibrationPoint=400,capBias=.35;
function capBridgeRatio(s,x){
 const fraction=x/capGap;
 const right=capNominal/(1-fraction),left=capNominal/(1+fraction);
 const effectiveRight=right+s.branch;
 return {right,left,ratio:(effectiveRight-left)/(effectiveRight+left+s.ground)};
}
function capBridgeReading(s){
 const zeroRatio=capBridgeRatio(s,0).ratio,spanRatio=capBridgeRatio(s,capCalibrationPoint).ratio-zeroRatio;
 const at=x=>{
  const {right,left,ratio}=capBridgeRatio(s,x);
  const actual=s.excitation*ratio;
  return {x,right,left,ratio,actual,positive:capBias+actual,negative:capBias-actual,
   raw:capGap*ratio,zeroed:capGap*(ratio-zeroRatio),adjusted:capCalibrationPoint*(ratio-zeroRatio)/spanRatio};
 };
 return {...at(s.position),at,zeroRatio,spanRatio};
}
function capBridgePlot(s,r){
 const trace=(label,points,color,mode='line')=>({...series(label,points,mode),color});
 if(s.view===capReadoutViews[2]){
  const wave=(amplitude,bias=0)=>sample(0,1,t=>bias+amplitude*Math.sin(tau*t),201);
  return chart('Timp (ms)','Tensiune (V)',[
   trace('Excitație electrod dreapta',wave(s.excitation),'#f4bd87','dash'),
   trace('Excitație electrod stânga',wave(-s.excitation),'#a7c7ff','dash'),
   trace('Nod de măsură după tampon',wave(r.actual,capBias),'#9ce4d0'),
   trace('Capturi vârf A și B',[[.25,r.positive],[.75,r.negative]],'#f4f6fb','point')
  ],[0,1,-4.5,4.5]);
 }
 const error=s.view===capReadoutViews[1];
 const value=(reading,key)=>reading[key]-(error?reading.x:0);
 const curve=(label,key,color,mode='line')=>[
  trace(label,sample(-capSpan,capSpan,x=>value(r.at(x),key)),color,mode),
  trace('Poziție aleasă · '+label,[[s.position,value(r,key)]],color,'point')
 ];
 return chart('Deplasare de referință (µm)',error?'Indicație minus referință (µm)':'Poziție indicată (µm)',[
  trace(error?'Eroare zero':'Indicație ideală',[[-capSpan,error?0:-capSpan],[capSpan,error?0:capSpan]],'#b9c9d6','dash'),
  ...curve('Reglaj nominal','raw','#f4bd87'),
  ...curve('Reglaj de zero','zeroed','#a7c7ff','dash'),
  ...curve('Calibrare în două puncte','adjusted','#9ce4d0')
 ],[-capSpan,capSpan,...(error?[-400,600]:[-800,800])]);
}
add('capacitiv-citire','medical','Traductor capacitiv diferențial · de la deplasare la indicație',
 'Mută electrodul central, urmărește capacitățile și semnalul de citire. Adaugă cuplaje parazite și verifică pozițiile pe care calibrarea le poate recupera.',
 'C± = C₀/(1 ∓ x/d₀)   ·   r = (C₊ + C_b − C₋)/(C₊ + C_b + C₋ + C_p)   ·   r = (U_A − U_B)/(2·U_exc)',
 ['Deplasare mecanică','Două distanțe între plăci','Divizor cu excitație în opoziție','Demodulare și calibrare'],
 [select('view','Vizualizare',capReadoutViews[0],capReadoutViews),
  control('position','Poziția electrodului mobil',-capSpan,capSpan,5,300,'µm'),
  control('ground','Parazită la masă C_p',0,30,.5,0,'pF'),
  control('branch','Parazită în brațul drept C_b',0,12,.5,0,'pF'),
  control('excitation','Amplitudinea fiecărei excitații',.5,4,.1,2,'V')],
 s=>{
  const r=capBridgeReading(s);
  return {plot:capBridgePlot(s,r),capBridge:r,
   note:'Model cu plăci paralele, 1 mm între electrodul central și fiecare placă la zero și C₀ ≈ 8,85 pF. Cele două sinusoide au 1 kHz și faze opuse. Poziția se consideră constantă într-o perioadă. Tamponul adaugă un offset constant de 0,35 V. Modelul idealizează impedanța tamponului, efectele de margine și zgomotul.',
   flowValues:[signed(s.position)+' µm',format(capGap-s.position)+' µm dreapta · '+format(capGap+s.position)+' µm stânga',
    signed(r.actual,5)+' V · amplitudine cu semn',signed(r.adjusted,3)+' µm · calibrare în două puncte'],
   metrics:[meter('Capacitate fizică dreapta C₊',r.right,'pF',5),meter('Capacitate fizică stânga C₋',r.left,'pF',5),
    meter('Captură A la 0,25 ms',r.positive,'V',5),meter('Captură B la 0,75 ms',r.negative,'V',5),
    meter('Semnal sincron (U_A − U_B)/2',signed(r.actual,5)+' V'),
    meter('Raport sincron la poziția zero',r.zeroRatio,'',6),
    meter('Poziție cu reglaj nominal',r.raw,'µm',3),meter('Poziție după reglajul de zero',r.zeroed,'µm',3),
    meter('Poziție după calibrarea în două puncte',r.adjusted,'µm',3),
    meter('Eroare rămasă după calibrare',signed(r.adjusted-r.x,3)+' µm')]};
 },'Compară pozițiile cu și fără C_p la +300 µm. Adaugă apoi C_b și setează poziția la zero. Schimbă vizualizarea pe eroare și verifică răspunsul calibrat între punctele de referință și pe partea negativă.');

const lvdtViews=['Secundare și diferență','Demodulare sincronă','Caracteristica statică'];
const lvdtSensitivity=.08,lvdtTravel=5;
const lvdtDisplayTime=2;
function lvdtReading(s,x=s.x){
 const rad=s.referencePhase*Math.PI/180;
 const precise=value=>Math.abs(value)<1e-12?0:value;
 const scale=s.excitation*lvdtSensitivity;
 const left=s.excitation*.35-scale*x/2,right=s.excitation*.35+scale*x/2;
 const inPhase=scale*x,quadrature=s.residual/1000;
 const magnitude=Math.hypot(inPhase,quadrature);
 const phase=magnitude===0?null:Math.atan2(quadrature,inPhase)*180/Math.PI;
 const dc=inPhase*precise(Math.cos(rad))+quadrature*precise(Math.sin(rad));
 return {left,right,inPhase,quadrature,magnitude,phase,dc,rad,estimate:dc/scale};
}
function lvdtPlot(s,r){
 const trace=(label,points,color,mode='line')=>({...series(label,points,mode),color});
 if(s.view===lvdtViews[2]){
  const sweep=sample(-lvdtTravel,lvdtTravel,x=>lvdtReading(s,x));
  return chart('Deplasare (mm)','Tensiune (V)',[
   trace('Amplitudinea diferențială',sweep.map(([x,v])=>[x,v.magnitude]),'#a7c7ff','dash'),
   trace('Ieșirea demodulată cu semn',sweep.map(([x,v])=>[x,v.dc]),'#9ce4d0'),
   trace('Nivel zero',[[-lvdtTravel,0],[lvdtTravel,0]],'#cbd6da','dash'),
   trace('Poziția aleasă · ieșirea cu semn',[[s.x,r.dc]],'#f4f6fb','point')
  ],[-lvdtTravel,lvdtTravel,-2.2,2.2]);
 }
 const samples=sample(0,lvdtDisplayTime,t=>{
  const angle=tau*s.frequency*t;
  const sin=Math.sin(angle),cos=Math.cos(angle);
  const difference=r.inPhase*sin+r.quadrature*cos;
  return {left:r.left*sin,right:r.right*sin+r.quadrature*cos,difference,mixed:2*difference*Math.sin(angle+r.rad)};
 },801);
 const points=key=>samples.map(([t,v])=>[t,v[key]]);
 if(s.view===lvdtViews[1])return chart('Timp (ms)','Tensiune (V)',[
  trace('Diferența secundarelor',points('difference'),'#a7c7ff','dash'),
  trace('Produsul cu referința',points('mixed'),'#f4bd87'),
  trace('Media după filtrare ideală',[[0,r.dc],[lvdtDisplayTime,r.dc]],'#9ce4d0')
 ],[0,lvdtDisplayTime,-4.2,4.2]);
 return chart('Timp (ms)','Tensiune (V)',[
  trace('Secundar stânga S₁',points('left'),'#a7c7ff','dash'),
  trace('Secundar dreapta S₂',points('right'),'#f4bd87'),
  trace('Diferența S₂ − S₁',points('difference'),'#9ce4d0')
 ],[0,lvdtDisplayTime,-3,3]);
}
add('lvdt','medical','LVDT · poziția miezului și demodularea sincronă',
 'Mută miezul între cele două secundare. Compară forma semnalului diferențial, amplitudinea și indicația cu semn. Schimbă faza referinței ca să vezi ce trece prin filtrul demodulatorului.',
 'u_d = u₂ − u₁ = D·sin(ωt) + Q·cos(ωt)   ·   media[u_d·2 sin(ωt + φ)] = D·cos φ + Q·sin φ',
 ['Poziția miezului','Primar și două secundare','Diferență AC','Demodulare și indicație'],
 [select('view','Vizualizare',lvdtViews[0],lvdtViews),
  control('x','Poziția miezului · pozitiv spre S₂',-lvdtTravel,lvdtTravel,.1,3,'mm'),
  control('excitation','Amplitudinea excitației primare',1,5,.1,3,'V'),
  control('frequency','Frecvența excitației',1,10,.5,3,'kHz'),
  control('referencePhase','Faza referinței față de primar',-180,180,5,0,'°'),
  control('residual','Reziduu diferențial în cuadratură',0,100,5,0,'mV')],
 s=>{
  const r=lvdtReading(s);
  return {plot:lvdtPlot(s,r),lvdt:r,
   note:'Model liniar pe ±5 mm, cu excitație sinusoidală și reziduu în cuadratură introdus în secundarul S₂. Filtrul ideal păstrează media produsului pe perioade întregi. Indicația folosește sensibilitatea nominală și amplitudinea excitației.',
   flowValues:[signed(s.x)+' mm',format(s.excitation)+' V la '+format(s.frequency)+' kHz',
    format(r.magnitude,5)+' V la vârf'+(r.phase===null?'':' · '+signed(r.phase,2)+'°'),signed(r.estimate,5)+' mm'],
   metrics:[meter('Amplitudine S₁',r.left,'V',5),meter('Amplitudine S₂',Math.hypot(r.right,r.quadrature),'V',5),
    meter('Amplitudine diferențială',r.magnitude,'V',5),meter('Fază diferențială față de primar',r.phase===null?'Nedefinită la acest nul':signed(r.phase,4)+'°'),
    meter('Ieșire demodulată',signed(r.dc,5)+' V'),meter('Poziție indicată',signed(r.estimate,5)+' mm'),
    meter('Abatere de indicație',signed(r.estimate-s.x,5)+' mm'),meter('Frecvența 2f',2*s.frequency,'kHz',4)]};
 },'Compară pozițiile +3 și −3 mm, apoi păstrează poziția pozitivă și mută faza de la 0° la 60° și 90°. La nul, aplică un reziduu în cuadratură și testează din nou faza.');

const piezoViews=['Tensiune în timp','Amplitudine în funcție de frecvență','Fază în funcție de frecvență'];
const piezoForces=['Treaptă menținută','Impuls de forță'];
const piezoSensitivity=4,piezoTimeEnd=10;
function piezoFrequency(f,cutoff){
 const normalized=f/cutoff;
 return {magnitude:normalized/Math.hypot(1,normalized),phase:Math.atan2(1,normalized)*180/Math.PI};
}
function piezoReading(s){
 const timeConstant=s.feedbackR*s.feedbackC/1000;
 const cutoff=1/(tau*timeConstant),gain=piezoSensitivity/s.feedbackC;
 const peak=gain*s.force,pulse=s.input===piezoForces[1];
 const release=pulse?s.duration:Infinity,retained=Math.exp(-release/timeConstant);
 const afterRelease=peak*-Math.expm1(-release/timeConstant);
 const voltageAt=t=>t<0?0:t<release?-peak*Math.exp(-t/timeConstant):afterRelease*Math.exp(-(t-release)/timeConstant);
 const voltage=voltageAt(s.cursor);
 return {timeConstant,cutoff,gain,peak,pulse,release,retained,afterRelease,voltageAt,voltage,
  force:s.cursor<release?s.force:0,equivalent:voltage===0?0:-voltage/gain,
  response:piezoFrequency(s.frequency,cutoff),maxHold:-timeConstant*Math.log(.95)};
}
function piezoPlot(s,r){
 const trace=(label,points,color,mode='line')=>({...series(label,points,mode),color});
 if(s.view!==piezoViews[0]){
  const phase=s.view===piezoViews[2],low=.005,high=40;
  const value=f=>{const response=piezoFrequency(f,r.cutoff);return phase?response.phase:response.magnitude;};
  const samples=sample(Math.log10(low),Math.log10(high),x=>10**x,241).map(([,f])=>[f,value(f)]);
  const label=phase?'Avans față de câștigul inversor':'Amplitudine raportată la platou';
  return {...chart('Frecvență (Hz, scară log)',phase?'Avans de fază (°)':'Raport de amplitudine',[
   trace(label,samples,'#9ce4d0'),
   trace('Frecvența de tăiere',[[r.cutoff,value(r.cutoff)]],'#f4bd87','point'),
   trace('Frecvența aleasă',[[s.frequency,value(s.frequency)]],'#f4f6fb','point')
  ],[low,high,phase?-2:-.03,phase?92:1.04]),logX:true,xPrecision:5};
 }
 const before=r.pulse?sample(0,r.release,t=>-r.peak*Math.exp(-t/r.timeConstant),241):sample(0,piezoTimeEnd,r.voltageAt,501);
 const after=r.pulse?sample(r.release,piezoTimeEnd,r.voltageAt,321):[];
 const extent=Math.max(.15,1.12*r.peak);
 return chart('Timp (s)','Tensiune la ieșirea amplificatorului (V)',[
  trace('Nivel zero',[[-1,0],[piezoTimeEnd,0]],'#a7c7ff','dash'),
  trace('Ieșirea amplificatorului',[[-1,0],[0,0],...before,...after],'#9ce4d0'),
  trace('Momentul ales',[[s.cursor,r.voltage]],'#f4f6fb','point'),
  ...(r.pulse?[trace('Frontul de descărcare mecanică',[[r.release,r.afterRelease]],'#f4bd87','point')]:[])
 ],[-1,piezoTimeEnd,-extent,extent]);
}
add('piezo-sarcina','medical','Traductor piezoelectric · amplificator de sarcină',
 'Aplică o treaptă de forță și urmărește semnalul cu forța menținută sau după îndepărtarea ei. Compară efectele rezistorului și condensatorului de reacție.',
 'ΔQ = d·ΔF   ·   ΔU = −ΔQ/C_F   ·   τ = R_F·C_F   ·   f_c = 1/(2π·τ)',
 ['Forță aplicată','Conversie în sarcină','Amplificator cu reacție RC','Semnal în timp sau frecvență'],
 [select('view','Vizualizare',piezoViews[0],piezoViews),
  {...select('input','Forma forței',piezoForces[1],piezoForces),when:s=>s.view===piezoViews[0]},
  control('force','Nivelul forței',5,120,1,40,'N'),
  {...control('duration','Durata aplicării forței',.2,8,.1,2,'s'),when:s=>s.view===piezoViews[0]&&s.input===piezoForces[1]},
  control('feedbackC','Condensator de reacție C_F',100,1000,10,200,'pF'),
  control('feedbackR','Rezistor de reacție R_F',.2,15,.1,5,'GΩ'),
  {...control('cursor','Momentul observat',0,piezoTimeEnd,.05,1,'s'),when:s=>s.view===piezoViews[0]},
  {...control('frequency','Frecvența de verificare',.01,20,.01,.16,'Hz'),when:s=>s.view!==piezoViews[0]}],
 s=>{
  const r=piezoReading(s),time=s.view===piezoViews[0];
  return {plot:piezoPlot(s,r),piezo:r,
   note:'Model cu sensibilitatea de sarcină d = 4 pC/N, amplificator inversor ideal și reacție R_F în paralel cu C_F. Răspunsul la frecvență descrie limita inferioară dată de rețea. Banda superioară, pierderile senzorului și saturația amplificatorului sunt neglijate.',
   flowValues:[format(s.force)+' N '+(time?'la aplicare':'· amplitudine'),format(piezoSensitivity*s.force)+' pC',
    'τ = '+format(r.timeConstant,5)+' s',time?signed(r.voltage,5)+' V la '+format(s.cursor)+' s':format(r.response.magnitude*r.gain*s.force,5)+' V la '+format(s.frequency)+' Hz'],
   metrics:[meter('Constanta de timp',r.timeConstant,'s',5),meter('Frecvența de tăiere',r.cutoff,'Hz',6),
    meter('Sensibilitate în platou',r.gain*1000,'mV/N',5),
    ...(time?[meter('Saltul inițial al ieșirii',signed(-r.peak,5)+' V'),
     meter('Forță aplicată la cursor',r.force,'N'),meter('Tensiune la cursor',signed(r.voltage,5)+' V'),
     meter('Forță dedusă cu sensibilitatea din platou',signed(r.equivalent,5)+' N'),
     meter('Durata până la o scădere de 5%',r.maxHold,'s',6),
     ...(r.pulse?[meter('Tensiune imediat înainte de îndepărtarea forței',signed(-r.peak*r.retained,5)+' V'),
      meter('Tensiune imediat după îndepărtarea forței',signed(r.afterRelease,5)+' V')]:[])
    ]:[meter('Raport la platou',r.response.magnitude,'',6),
     meter('Avans față de câștigul inversor',r.response.phase,'°',5),
     meter('Amplitudinea ieșirii',r.response.magnitude*r.gain*s.force,'V',5)])]};
 },'Păstrează C_F și schimbă R_F. Compară saltul inițial cu valoarea după o secundă. Păstrează apoi R_F și schimbă C_F pentru a vedea efectele simultane asupra sensibilității și constantei de timp.');

function ecgBase(t,rate){
 const period=60/rate;
 const phase=((t/period+.13)%1+1)%1;
 const pulse=(at,width,magnitude)=>magnitude*Math.exp(-.5*((phase-at)/width)**2);
 return pulse(.19,.035,.15)+pulse(.34,.012,-.12)+pulse(.37,.012,1.04)+pulse(.4,.014,-.23)+pulse(.62,.061,.28);
}

const ecgElectrodePositions=[[-.5,-Math.sqrt(3)/6],[.5,-Math.sqrt(3)/6],[0,Math.sqrt(3)/3]];
const ecgLeadPairs=[[0,1],[0,2],[1,2]];
const ecgLeadNames=['I','II','III'];
const ecgLeadViews=['Derivații I, II și III','Potențiale la electrozi','Legea lui Einthoven'];
function ecgLeadReading(s,t){
 const strength=s.amplitude*ecgBase(t/1000,60),angle=Math.PI*s.axis/180;
 const vector=[strength*Math.cos(angle),strength*Math.sin(angle)];
 const electrodes=ecgElectrodePositions.map(([x,y])=>s.common+x*vector[0]+y*vector[1]);
 const leads=ecgLeadPairs.map(([from,to])=>electrodes[to]-electrodes[from]);
 return {vector,electrodes,leads};
}

add('ecg-derivatii','medical','Derivațiile bipolare ECG și triunghiul lui Einthoven',
 'Schimbă direcția unui vector electric sintetic în plan frontal și urmărește proiecția pe cele trei derivații. Modelul folosește un singur ax pe durata ciclului. Vectorul își schimbă modulul și sensul odată cu forma de undă.',
 'I = LA − RA   ·   II = LL − RA   ·   III = LL − LA   ·   II = I + III',
 ['Vector instantaneu','Potențiale RA, LA, LL','Diferențe I, II, III','Forma ECG în timp'],
 [select('view','Grafic',ecgLeadViews[0],ecgLeadViews),control('axis','Unghiul axei semnalului',-180,180,5,25,'°'),
  select('projection','Derivația evidențiată în schemă','II',ecgLeadNames),
  control('amplitude','Nivelul semnalului sintetic',.2,2,.05,1,'mV'),control('time','Moment în ciclu',0,1000,1,240,'ms'),
  control('common','Potențial comun adăugat',-1,1,.05,0,'mV')],
 s=>{
  const points=Array.from({length:501},(_,i)=>[i*2,ecgLeadReading(s,i*2)]);
  const picked=ecgLeadReading(s,s.time),[i,ii,iii]=picked.leads;
  const selection=selectTrace=>points.map(([t,reading])=>[t,selectTrace(reading)]);
  const [coral,blue]=['#ffab91','#a8ccff'];
  const traces=(labels,key)=>labels.map((label,j)=>series(label,selection(reading=>reading[key][j]),j===2?'dash':'line'));
  let curves,note;
  if(s.view===ecgLeadViews[1]){
   curves=traces(['RA · braț drept','LA · braț stâng','LL · membru inferior stâng'],'electrodes');
   note='Potențialele sunt exprimate față de referința aleasă în model. Modifică potențialul comun și compară apoi cele trei diferențe dintre electrozi.';
  }else if(s.view===ecgLeadViews[2]){
   curves=[{...series('Derivația II',selection(reading=>reading.leads[1])),color:coral},
    {...series('Suma I + III',selection(reading=>reading.leads[0]+reading.leads[2]),'dash'),color:blue}];
   note='Curbele se suprapun deoarece suma diferențelor LA − RA și LL − LA este LL − RA. Relația se aplică tensiunilor citite la același moment.';
  }else{
   curves=traces(ecgLeadNames.map(name=>'Derivația '+name),'leads');
   note='Săgețile de pe triunghi merg de la electrodul negativ spre cel pozitiv. Săgeata violet arată vectorul la momentul ales. Săgeata ocru arată proiecția pe derivația evidențiată. Dacă vectorul este perpendicular pe acea axă, proiecția are valoarea zero.';
  }
  curves.push({...series('Moment ales',[[s.time,-3],[s.time,3]],'dash'),color:'#f3d577'});
  const peak=Math.max(...points.map(([,r])=>Math.abs(r.leads[1]-r.leads[0]-r.leads[2])));
  const val=value=>format(value,4)+' mV';
  return {plot:chart('t (ms)','U (mV)',curves,[0,1000,-3,3]),note,
   flowValues:[format(s.axis)+'° · '+format(s.time)+' ms',picked.electrodes.map(val).join(' · '),picked.leads.map(val).join(' · '),'Un ciclu de 1 s'],
   metrics:[meter('I · LA − RA',i,'mV'),meter('II · LL − RA',ii,'mV'),meter('III · LL − LA',iii,'mV'),
    meter('Suma I + III',i+iii,'mV'),meter('Modul vectorului',Math.hypot(...picked.vector),'mV'),
    meter('Reziduu maxim |II − I − III|',peak<1e-12?'0 mV (la precizia modelului)':val(peak))]};
 },'Compară +60°, +90° și −120° la vârful R. Spune când derivația II își schimbă polaritatea și când derivația I devine aproape izoelectrică. Apoi modifică potențialul comun și urmărește diferențele.');

const ecgContactViews=['ECG și perturbație','Contribuții la 50 Hz','Tensiuni la cele două intrări'];
function ecgContactReading(s){
 const inputKohm=1000*s.inputR;
 const hPlus=inputKohm/(inputKohm+s.contactPlus),hMinus=inputKohm/(inputKohm+s.contactMinus);
 const mean=(hPlus+hMinus)/2,mismatch=hPlus-hMinus,intrinsic=10**(-s.cmrr/20);
 const contact50=s.common*mismatch,amplifier50=s.common*mean*intrinsic,total50=contact50+amplifier50;
 return {hPlus,hMinus,mean,mismatch,intrinsic,contact50,amplifier50,total50};
}
function ecgContactPlot(s,r){
 const trace=(label,points,color,mode='line')=>({...series(label,points,mode),color});
 const mains=t=>Math.sin(tau*.05*t);
 const signal=t=>ecgBase(t/1000,60);
 if(s.view===ecgContactViews[2]){
  const limit=Math.max(1,1.08*(s.common+.52));
  return chart('Timp (ms)','Tensiune față de referința circuitului (mV)',[
   trace('Mod comun aplicat ambelor ramuri',sample(205,285,t=>s.common*mains(t),321),'#f4bd87','dash'),
   trace('Intrarea + după contact',sample(205,285,t=>r.hPlus*(s.common*mains(t)+signal(t)/2),321),'#9ce4d0'),
   trace('Intrarea − după contact',sample(205,285,t=>r.hMinus*(s.common*mains(t)-signal(t)/2),321),'#a7c7ff','dash')
  ],[205,285,-limit,limit]);
 }
 if(s.view===ecgContactViews[1]){
  const limit=Math.max(.02,1.1*Math.max(Math.abs(r.contact50),Math.abs(r.amplifier50),Math.abs(r.total50)));
  const wave=gain=>sample(0,80,t=>gain*mains(t),321);
  return chart('Timp (ms)','Perturbație echivalentă la intrare (mV)',[
   trace('Din diferența dintre contacte',wave(r.contact50),'#f4bd87','dash'),
   trace('Din rejecția finită a INA',wave(r.amplifier50),'#a7c7ff','dash'),
   trace('Suma celor două contribuții',wave(r.total50),'#9ce4d0')
  ],[0,80,-limit,limit]);
 }
 const useful=t=>(r.mean+r.intrinsic*r.mismatch/4)*signal(t);
 const limit=Math.max(1.2,1.06*(1.04+Math.abs(r.total50)));
 return chart('Timp (ms)','Semnal echivalent la intrare (mV)',[
  trace('ECG util transferat',sample(0,1000,useful,2001),'#a7c7ff','dash'),
  trace('ECG cu perturbație',sample(0,1000,t=>useful(t)+r.total50*mains(t),2001),'#9ce4d0')
 ],[0,1000,-limit,limit]);
}
add('ecg-contact','medical','ECG · interfața electrod–piele și rejecția modului comun',
 'Modifică rezistența fiecărui contact și compară cele două intrări ale amplificatorului. Urmărește ce parte din perturbația de 50 Hz devine deja semnal diferențial înainte de amplificare.',
 'H± = R_in/(R_in + R_e±)   ·   U_d,50 = (H₊ − H₋)·U_cm,50   ·   U_ieș/G_d = U_d + U_cm,INA/10^(CMRR/20)',
 ['ECG și mod comun','Contacte electrod–piele','Intrări încărcate de INA','Semnal echivalent la intrare'],
 [select('view','Vizualizare',ecgContactViews[0],ecgContactViews),
  control('contactPlus','Rezistența contactului +',5,500,5,20,'kΩ'),
  control('contactMinus','Rezistența contactului −',5,500,5,20,'kΩ'),
  control('inputR','Rezistența fiecărei intrări',5,200,5,20,'MΩ'),
  control('common','Amplitudinea modului comun la 50 Hz',0,200,5,100,'mV'),
  control('cmrr','CMRR propriu al INA la 50 Hz',60,120,1,80,'dB')],
 s=>{
  const r=ecgContactReading(s);
  const signedMicrovolts=value=>signed(value*1000,4)+' µV';
  return {plot:ecgContactPlot(s,r),ecgContact:r,
   note:'Model pentru un semnal sintetic, cu contacte pur rezistive și aceeași rezistență de intrare pe ambele ramuri. Rejecția proprie a amplificatorului este reprezentată printr-un câștig de mod comun pozitiv și fără defazaj. Graficele echivalente raportează ieșirea la câștigul diferențial. Modelul omite componentele reactive, protecțiile și circuitele de polarizare ale unui aparat real.',
   flowValues:['50 Hz · '+format(s.common)+' mV','R₊ = '+format(s.contactPlus)+' kΩ · R₋ = '+format(s.contactMinus)+' kΩ',
    'H₊ = '+format(r.hPlus,6)+' · H₋ = '+format(r.hMinus,6),signedMicrovolts(r.total50)+' · coeficient 50 Hz'],
   metrics:[meter('Transferul contactului +',r.hPlus,'',7),meter('Transferul contactului −',r.hMinus,'',7),
    meter('Transfer diferențial la pinii INA',100*r.mean,'%',5),
    meter('Mod comun încă prezent la pinii INA',s.common*r.mean,'mV',6),
    meter('Coeficient 50 Hz din contacte',signedMicrovolts(r.contact50)),
    meter('Coeficient 50 Hz din INA',signedMicrovolts(r.amplifier50)),
    meter('Coeficient 50 Hz total',signedMicrovolts(r.total50)),
    meter('Amplitudinea perturbației totale',Math.abs(r.total50)*1000,'µV',4)]};
 },'Pornește cu contacte egale. Crește numai rezistența de pe intrarea −, apoi CMRR-ul. Identifică în grafic contribuția care rămâne după îmbunătățirea rejecției amplificatorului.');

const ecgStages=['Intrare diferențială','Ieșire INA','După filtrare','ADC'];
const ecgNotes={
 'Intrare diferențială':'Compară urma sintetică cu intrarea totală. Deriva deplasează treptat linia de bază. Semnalul comun ambilor electrozi este reprezentat separat în modelul INA.',
 'Ieșire INA':'Compară intrarea diferențială amplificată ideal, în linie întreruptă, cu ieșirea INA. Diferența dintre ele arată contribuția reziduală la 50 Hz.',
 'După filtrare':'Suprapunerea folosește aceeași scară pentru intrarea și ieșirea filtrelor. Tăierea mai joasă a FTJ reduce perturbația și atenuează și componente din semnalul util.',
 'ADC':'Punctele sunt nivelurile cuantizate, exprimate în mV la intrarea ADC. Frecvența stabilește distanța pe orizontală. Biții stabilesc pasul pe verticală. Limitele punctate marchează domeniul.'
};
function ecgAcquisition(s){
 const duration=s.window==='2 s'?2:.8,analogueRate=1000;
 const residue=s.cm*s.gain/10**(s.cmrr/20),ah=Math.exp(-tau*.5/analogueRate),al=Math.exp(-tau*s.cut/analogueRate);
 const clean=[],input=[],ideal=[],amplified=[],filtered=[],digital=[],limited=[];
 let previous=0,hp=0,lp=0,sampledPeak=0;
 for(let i=-4000;i<=duration*analogueRate;i++){
  const t=i/analogueRate,base=ecgBase(t,s.rate);
  const raw=base+s.drift*Math.sin(tau*.32*t);
  const v=s.gain*raw+residue*Math.sin(tau*50*t);
  hp=ah*(hp+v-previous);lp=al*lp+(1-al)*hp;previous=v;
  if(i<0)continue;
  clean.push([t,base]);input.push([t,raw]);ideal.push([t,s.gain*raw]);
  amplified.push([t,v]);filtered.push([t,lp]);
 }
 for(let i=0;i<=Math.floor(duration*s.fs);i++){
  const time=i/s.fs,pos=time*analogueRate,lo=Math.floor(pos),hi=Math.min(lo+1,filtered.length-1);
  const v=filtered[lo][1]+(pos-lo)*(filtered[hi][1]-filtered[lo][1]);
  const d=digitize(v+s.span,2*s.span,s.bits);
  const point=[time,d.mid-s.span];
  sampledPeak=Math.max(sampledPeak,Math.abs(v));
  if(adcOutOfRange(v,-s.span,s.span))limited.push(point);
  digital.push(point);
 }
 const filterGain=f=>{
  const theta=tau*f/analogueRate;
  const denominator=a=>Math.hypot(1-a*Math.cos(theta),a*Math.sin(theta));
  return ah*2*Math.sin(theta/2)/denominator(ah)*(1-al)/denominator(al);
 };
 return {duration,residue,after50:residue*filterGain(50),gainAt10:filterGain(10),
  clean,input,ideal,amplified,filtered,digital,limited,sampledPeak};
}
add('ecg','medical','Lanț de achiziție ECG sintetic',
 'Electrozii furnizează semnalul de intrare etajului de achiziție. Pentru a urmări efectul fiecărei funcții, modelul oferă puncte de observare la amplificatorul de instrumentație (INA), după filtrarea analogică și după conversia A/D. Un front-end integrat poate reuni mai multe dintre aceste funcții în același circuit.',
 'u_INA = G·(u_d + u_cm/10^(CMRR/20))   ·   Tₛ = 1/fₛ   ·   Δ_ADC = 2V_lim/2ᴺ',
 ['Electrozi simulați','Amplificare (INA)','Filtrare (FTS și FTJ)','Conversie A/D'],
 [select('stage','Punct observat','Ieșire INA',ecgStages),select('window','Fereastră afișată','Detaliu · 0,8 s',['Detaliu · 0,8 s','2 s']),
  {...select('scale','Scară verticală','Detaliu · ±450 mV',['Detaliu · ±450 mV','Largă · ±1.300 mV']),when:s=>s.stage==='Ieșire INA'||s.stage==='După filtrare'},
  control('rate','Repetiții ale undei pe minut',45,120,1,72),control('drift','Derivă diferențială',0,.6,.01,.25,'mV'),
  {...control('cm','Mod comun la 50 Hz',0,250,5,100,'mV'),when:s=>s.stage!=='Intrare diferențială'},
  {...control('cmrr','CMRR la 50 Hz',40,100,1,40,'dB'),when:s=>s.stage!=='Intrare diferențială'},
  {...control('gain','Câștig INA',50,300,10,160),when:s=>s.stage!=='Intrare diferențială'},
  {...control('cut','Frecvență de tăiere FTJ',10,100,1,30,'Hz'),when:s=>s.stage==='După filtrare'||s.stage==='ADC'},
  {...control('fs','Frecvență de eșantionare',25,500,25,250,'Hz'),when:s=>s.stage==='ADC'},
  {...control('bits','Rezoluție ADC',3,12,1,6,'biți'),when:s=>s.stage==='ADC'},
  {...control('span','Limită ADC pe fiecare polaritate',50,800,50,250,'mV'),when:s=>s.stage==='ADC'}],
 s=>{
  const e=ecgAcquisition(s),range=s.scale.startsWith('Detaliu')?450:1300;
  const design={after50:e.after50,gainAt10:100*e.gainAt10,adcMargin:s.span-e.sampledPeak,adcStep:2*s.span/2**s.bits};
  let traces,metrics,limit=range,note=ecgNotes[s.stage];
  if(s.stage==='Intrare diferențială'){
   limit=1.7;
   traces=[series('Intrare cu derivă',e.input),series('Undă sintetică de referință',e.clean,'dash')];
   metrics=[meter('Perioada undei',60/s.rate,'s'),meter('Amplitudinea derivei',s.drift,'mV')];
  }else if(s.stage==='Ieșire INA'){
   traces=[series('Ieșire INA cu reziduu',e.amplified),series('Ieșire ideală fără reziduu',e.ideal,'dash')];
   metrics=[meter('Reziduu 50 Hz la vârf',e.residue,'mV'),meter('CMRR',s.cmrr,'dB'),meter('Câștig diferențial',s.gain,'V/V')];
  }else if(s.stage==='După filtrare'){
   traces=[series('După filtre',e.filtered),series('Înaintea filtrelor',e.amplified,'dash')];
   metrics=[meter('Reziduu 50 Hz înainte',e.residue,'mV'),meter('Reziduu 50 Hz după',e.after50,'mV'),
    meter('Transferul filtrelor la 10 Hz',design.gainAt10,'%',3),meter('Tăiere FTS',.5,'Hz'),meter('Tăiere FTJ',s.cut,'Hz')];
  }else{
   limit=Math.max(300,s.span*1.1);
   const guides=[[0,e.duration].map(t=>[t,s.span]),[0,e.duration].map(t=>[t,-s.span])];
   traces=[series('Intrare ADC · semnal filtrat',e.filtered),{...series('Nivel cuantizat',e.digital,'point'),color:'#a8ccff'},
    {...series('Limită superioară',guides[0],'dash'),color:'#f3d577'},{...series('Limită inferioară',guides[1],'dash'),color:'#f3d577'}];
   if(e.limited.length)traces.push({...series('Coduri limitate',e.limited,'point'),color:'#ff958a'});
   const apparent=Math.abs(foldFrequency(50,s.fs));
   metrics=[meter('Interval între eșantioane',1000/s.fs,'ms'),meter('Pas ADC',design.adcStep,'mV'),
    meter('Reziduul de 50 Hz după eșantionare',e.residue===0?'Absent în model':format(apparent)+' Hz'),
    meter('Eșantioane în afara domeniului',e.limited.length+' din '+e.digital.length),
    meter('Vârf absolut la eșantionare',e.sampledPeak,'mV',2),meter('Marjă până la limită',signed(design.adcMargin,2)+' mV')];
   if(e.limited.length)note+=' Punctele roșii marchează codurile obținute când tensiunea de intrare era în afara domeniului.';
   if(e.residue>0&&apparent<50)note+=apparent===0?
    ' Eșantionarea vede reziduul de 50 Hz la 0 Hz. În funcție de fază, acesta poate deplasa linia de bază.':
    ' Din cauza aliasingului, reziduul de 50 Hz apare la '+format(apparent)+' Hz în eșantioane.';
   if(e.residue>0&&s.fs===100)note+=' Reziduul de 50 Hz este la limita Nyquist. Amplitudinea observată depinde de fază.';
  }
  return {plot:chart('t (s)','U (mV)',traces,[0,e.duration,-limit,limit]),design,metrics,note};
 },'La ieșirea INA, păstrează G = 160 și modul comun de 100 mV. Compară 40 și 60 dB folosind graficul și indicatorul de 50 Hz. În ADC, schimbă pe rând frecvența, biții și limita.');

const eegSites=['Fp1','Fp2','O1','O2'];
const eegMontages=['Referință separată','Media comună','Bipolar frontal–occipital'];
const eegPairs=[[0,2],[1,3]];
const eegPairNames=eegPairs.map(([front,back])=>eegSites[front]+' − '+eegSites[back]);
const eegViews=['Canale în timp','Semnal și referință','Spectru','Artefactul de clipit'];
const eegRate=256,eegCount=512;
const eegBlinkCoupling=[1,.85,.1,.08];
const eegSelection=s=>{
 if(s.montage===eegMontages[2])return eegPairNames.indexOf(s.pair);
 return eegSites.indexOf(s.channel);
};
function eegChannels(s,values,external){
 const average=values.reduce((sum,value)=>sum+value,0)/values.length;
 const reference=s.montage===eegMontages[1]?average:external;
 const bipolar=s.montage===eegMontages[2];
 const positive=bipolar?eegPairs.map(([front])=>values[front]):values;
 const negative=bipolar?eegPairs.map(([,back])=>values[back]):values.map(()=>reference);
 return {positive,negative,channels:positive.map((value,i)=>value-negative[i])};
}

function eegReading(s,t){
 const alpha=Math.sin(tau*10*t),beta=Math.sin(tau*18*t+.35),mains=Math.sin(tau*50*t);
 const blink=s.blink*(Math.exp(-.5*((t-.47)/.048)**2)+.78*Math.exp(-.5*((t-1.42)/.048)**2));
 const values=[8,10,26,22].map((gain,i)=>gain*alpha+[4,5,3,4][i]*beta+s.noise*mains+eegBlinkCoupling[i]*blink);
 const external=s.refNoise*Math.sin(tau*(50*t+s.refPhase/360));
 return {...eegChannels(s,values,external),blink};
}

add('eeg-montaj','medical','Referința și montajele EEG',
 'Patru poziții de pe scalp primesc semnale sintetice diferite. Păstrează aceleași semnale și schimbă mărimea scăzută din fiecare canal. Poți separa efectul unei perturbații comune de efectul diferențelor dintre poziții.',
 'Canal = V₊ − V₋   ·   Referința medie = (Fp1 + Fp2 + O1 + O2)/4   ·   Exemplu bipolar: Fp1 − O1',
 ['Patru electrozi de semnal','Alegerea referinței','Diferențe de potențial','Trasee și spectru'],
 [select('view','Grafic',eegViews[0],eegViews),select('montage','Montaj',eegMontages[0],eegMontages),
  {...select('channel','Canal analizat',eegSites[0],eegSites),when:s=>s.montage!==eegMontages[2]},
  {...select('pair','Pereche analizată',eegPairNames[0],eegPairNames),when:s=>s.montage===eegMontages[2]},
  control('noise','Perturbație comună la 50 Hz pe scalp',0,35,1,15,'µV'),
  {...control('refNoise','Perturbație la 50 Hz pe REF',0,35,1,0,'µV'),when:s=>s.montage===eegMontages[0]},
  {...control('refPhase','Faza perturbației pe REF față de scalp',0,180,5,0,'°'),when:s=>s.montage===eegMontages[0]},
  control('blink','Amplitudinea artefactului frontal de clipit',0,100,5,0,'µV'),
  {...control('probe','Eșantion urmărit',0,eegCount-1,1,120),when:s=>s.view!==eegViews[2]}],
 s=>{
  const recording=Array.from({length:eegCount},(_,i)=>[i/eegRate,eegReading(s,i/eegRate)]);
  const chosen=eegSelection(s),bipolar=s.montage===eegMontages[2];
  const names=bipolar?eegPairNames:eegSites;
  const reference=bipolar?eegSites[eegPairs[chosen][1]]:s.montage===eegMontages[1]?'Media celor patru':'REF separat';
  const site=bipolar?eegSites[eegPairs[chosen][0]]:eegSites[chosen];
  const channelName=bipolar?names[chosen]:site+' − '+(s.montage===eegMontages[1]?'medie':'REF');
  const trace=(label,key,i,mode='line')=>series(label,recording.map(([t,e])=>[t,e[key][i]]),mode);
  const samples=recording.map(([,e])=>e.channels[chosen]);
  const spectrum=fftMagnitude(samples);
  const axis=[0,eegCount/eegRate,-160,160];
  const [time,reading]=recording[s.probe];
  const blinkGains=eegChannels(s,eegBlinkCoupling,0);
  const artifact=key=>blinkGains[key][chosen]*reading.blink;
  const probe={time,site,reference,channelName,positive:reading.positive[chosen],negative:reading.negative[chosen],
   difference:reading.channels[chosen],artifactPositive:artifact('positive'),artifactNegative:artifact('negative'),artifactDifference:artifact('channels')};
  let plot;
  if(s.view===eegViews[2]){
   const bins=spectrum.slice(0,161).map((value,k)=>[k*eegRate/eegCount,value]);
   plot=chart('f (Hz)','Amplitudine (µV)',[series('Spectrul '+channelName,bins,'stem'),
    series('Componente la 10 și 50 Hz',[bins[20],bins[100]],'point')],[0,80,0,75]);
  }else if(s.view===eegViews[3]){
   const blinkTrace=(label,key,mode)=>series(label,recording.map(([t,e])=>[t,e.blink*blinkGains[key][chosen]]),mode);
   plot=chart('t (s)','Contribuția clipitului (µV)',[
    blinkTrace('Clipit la intrarea +','positive','dash'),blinkTrace('Clipit la intrarea −','negative','dash'),
    blinkTrace('Clipit în canal · '+channelName,'channels','line'),series('Eșantion urmărit',[[time,probe.artifactDifference]],'point')
   ],[0,eegCount/eegRate,-105,105]);
  }else if(s.view===eegViews[1]){
   plot=chart('t (s)','U (µV)',[trace(site+' · potențial în model','positive',chosen,'dash'),
    trace(reference+' · termen scăzut','negative',chosen,'dash'),trace(channelName+' · rezultat','channels',chosen),
    series('Eșantion urmărit',[[time,probe.difference]],'point')],axis);
  }else{
   const traces=names.map((name,i)=>trace(bipolar?name:name+' − '+(s.montage===eegMontages[1]?'medie':'REF'),'channels',i,i===chosen?'line':'dash'));
   plot=chart('t (s)','U (µV)',[...traces,series('Eșantion urmărit',[[time,probe.difference]],'point')],axis);
  }
  const note=bipolar?'Fiecare canal este diferența dintre două poziții de pe aceeași parte a capului. În model, o componentă identică la cei doi electrozi se anulează.':
   s.montage===eegMontages[1]?'Media celor patru semnale se scade din fiecare. O componentă identică în toate se anulează. Un artefact concentrat frontal intră totuși în medie și poate deveni vizibil și în alte canale.':
   'REF este un electrod separat idealizat. La 50 Hz, componenta rămasă depinde de amplitudinile și de diferența de fază dintre scalp și REF.';
  const showProbe=s.view!==eegViews[2];
  const plotNote=s.view===eegViews[3]?' Graficul izolează contribuția clipitului din semnalul sintetic.':'';
  return {plot,note:note+plotNote,eegProbe:showProbe?probe:null,flowValues:['Fp1 · Fp2 · O1 · O2',reference,channelName,'256 eșantioane/s pe canal'],
   metrics:[meter('Canal analizat',channelName),meter('Amplitudine spectrală la 10 Hz',spectrum[20],'µV'),
    meter('Amplitudine spectrală la 50 Hz',spectrum[100],'µV'),meter('Rezoluție în spectru',eegRate/eegCount,'Hz'),
    meter('Amplitudine vârf–vârf',Math.max(...samples)-Math.min(...samples),'µV'),
    ...(showProbe?[meter('Momentul eșantionului urmărit',1000*time,'ms',4),meter('Canal la eșantion',probe.difference,'µV',4),
     meter('Contribuția clipitului în canal',probe.artifactDifference,'µV',4)]:[])]};
 },'Compară mai întâi spectrul cu REF separat, cu media comună și apoi în montaj bipolar. Activează apoi clipitul și urmărește ce se întâmplă cu O1 în vederea Semnal și referință.');

const ppgViews=['Curent măsurat','După scoaterea fondului','Componente AC'];
add('ppg','medical','PPG, mișcare și lumină ambientală',
 'Un canal optic sintetic însumează fondul DC, componenta pulsatilă, lumina ambientală și un artefact de mișcare. Eliminarea fondului constant și compensarea luminii ambientale sunt două operații distincte.',
 'i = i_DC + i_puls + i_ambient + i_mișcare   ·   AC/DC = (i_puls,vârf−vârf)/i_DC, în exemplul didactic',
 ['LED','Țesut simulat','Fotodetector','Separare fond și puls'],
 [select('view','Vizualizare','Curent măsurat',ppgViews),
  control('pulse','Amplitudine pulsatilă vârf–vârf',.02,.35,.01,.19,'µA'),control('ambient','Fond ambiental',0,.8,.02,.28,'µA'),
  control('motion','Amplitudine artefact',0,.5,.01,.08,'µA'),select('mode','Compensare ambientală','Dezactivată',['Dezactivată','Activată'])],
 s=>{
  const rawDc=1+s.ambient,dc=s.mode==='Dezactivată'?rawDc:1;
  const pulse=t=>s.pulse*((.5-.5*Math.cos(tau*1.2*t))**2-.375);
  const motion=t=>s.motion*Math.sin(tau*1.65*t),sum=t=>pulse(t)+motion(t);
  const traces=s.view==='Curent măsurat'?[
   series('Curent măsurat',sample(0,4,t=>dc+sum(t),801)),series('Semnal util pe fond',sample(0,4,t=>dc+pulse(t),801),'dash'),
   series('Fond constant',[[0,dc],[4,dc]],'dash')
  ]:s.view==='După scoaterea fondului'?[
   series('Curent după scăderea fondului',sample(0,4,sum,801)),series('Puls util',sample(0,4,pulse,801),'dash')
  ]:[
   series('Puls util',sample(0,4,pulse,801)),series('Artefact de mișcare',sample(0,4,motion,801),'dash')
  ];
  const note=s.view==='Curent măsurat'?'Urmărește nivelul fondului și diferența dintre curentul măsurat și referința fără mișcare.':
   s.view==='După scoaterea fondului'?'Scăderea DC mută urma în jurul lui zero. Artefactul variabil în timp rămâne suprapus peste puls.':
   'Pulsul și artefactul sunt accesibile separat pentru că simularea le generează. Fotodetectorul real furnizează semnalul lor combinat.';
  return {plot:chart('t (s)',s.view==='Curent măsurat'?'Curent detector (µA)':'Variația curentului (µA)',traces,s.view==='Curent măsurat'?[0,4,.3,2.6]:[0,4,-.8,.8]),
   metrics:[meter('Fond brut',rawDc,'µA'),meter('Fond după compensare',dc,'µA'),meter('Puls vârf–vârf',s.pulse,'µA'),
    meter('Artefact vârf–vârf',2*s.motion,'µA'),meter('Raport AC/DC al pulsului util',100*s.pulse/dc,'%')],note};
 },'Variază lumina și mișcarea pe rând. Compară curentul măsurat cu vederea după scoaterea fondului. Explică de ce o urmă centrată pe zero poate păstra artefactul.');



const opticalSlots=[
 ['LED roșu','#ffab91'],
 ['Fond pentru roșu','#e4df9b'],
 ['LED infraroșu','#b3ccff'],
 ['Fond pentru infraroșu','#9be6c7']
];
const opticalRate=50,opticalDuration=4,opticalAmbientFrequency=8;
const opticalAmbientView='Contribuția luminii ambientale';
const opticalTrace=(label,points,color,mode='line')=>({...series(label,points,mode),color});

function opticalGate(slot){
 const slotMs=1000/(opticalRate*opticalSlots.length),points=[[0,0]];
 for(let frame=0;frame<2;frame++){
  const start=(frame*opticalSlots.length+slot)*slotMs,end=start+slotMs;
  points.push([start,0],[start,1],[end,1],[end,0]);
 }
 points.push([2000/opticalRate,0]);
 return points;
}
function opticalStats(points){
 let sum=0,min=Infinity,max=-Infinity;
 for(const [,value] of points){
  sum+=value;min=Math.min(min,value);max=Math.max(max,value);
 }
 const dc=sum/points.length,ac=max-min;
 return {dc,ac,ratio:dc>0?ac/dc:null};
}
function opticalAcquisition(s){
 const dt=1/opticalRate,compensate=s.mode==='Activată',n=opticalDuration*opticalRate;
 const ambient=t=>s.ambient*(1+s.flicker/100*Math.sin(tau*opticalAmbientFrequency*t));
 const motion=t=>s.motion*Math.sin(tau*1.7*t+.3);
 const pulse=t=>Math.cos(tau*1.25*(t-.375*dt));
 const opticalSignal=(t,dc,ac,coupling)=>dc+dc*ac/200*pulse(t)+coupling*motion(t);
 const rawRed=[],rawIr=[],dark=[],red=[],ir=[],ambientRed=[],ambientIr=[];
 for(let i=0;i<n;i++){
  const t=slot=>(i+(slot+.5)/opticalSlots.length)*dt;
  const onRed=ambient(t(0)),offRed=ambient(t(1)),onIr=ambient(t(2)),offIr=ambient(t(3));
  const keptRed=onRed-(compensate?offRed:0),keptIr=onIr-(compensate?offIr:0);
  const redSignal=opticalSignal(t(0),s.redDc,s.redAc,1),irSignal=opticalSignal(t(2),s.irDc,s.irAc,.65);
  rawRed.push([t(0),redSignal+onRed]);rawIr.push([t(2),irSignal+onIr]);
  dark.push([t(1),offRed],[t(3),offIr]);
  red.push([t(0),redSignal+keptRed]);ir.push([t(2),irSignal+keptIr]);
  ambientRed.push([t(0),keptRed]);ambientIr.push([t(2),keptIr]);
 }
 const redStats=opticalStats(red),irStats=opticalStats(ir);
 const ratio=redStats.ratio!==null&&irStats.ratio>0?redStats.ratio/irStats.ratio:null;
 return {rawRed,rawIr,dark,red,ir,ambientRed,ambientIr,redStats,irStats,ratio};
}
add('ppg-dual','medical','Achiziție PPG cu LED roșu și infraroșu',
 'Urmărește ce citește același fotodetector în cele patru faze ale unui cadru. Din fiecare canal se estimează componenta variabilă și fondul mediu. Raportul lor descrie datele optice simulate.',
 'R = (AC_roșu/DC_roșu) / (AC_IR/DC_IR)   ·   AC = max(i) − min(i)   ·   DC = media(i)',
 ['LED-uri alternate','Fotodetector','Scăderea fondului','AC/DC pe canal','Raport optic'],
 [select('view','Vizualizare','Cronograma LED',['Cronograma LED','Curent brut','Canale pentru calcul','Componente AC',opticalAmbientView]),
  {...select('scale','Scară pe grafic','Detaliu · ±0,6 µA',['Detaliu · ±0,6 µA','Largă · ±2,1 µA']),when:s=>s.view==='Componente AC'},
  select('mode','Compensare ambientală','Activată',['Activată','Dezactivată']),control('ambient','Curent ambiental mediu',0,.9,.05,.4,'µA'),
  control('flicker','Modulație ambientală la 8 Hz',0,80,5,0,'%'),control('motion','Amplitudine artefact de mișcare',0,.35,.01,0,'µA'),
  control('redDc','Fond optic roșu',.6,1.8,.05,1.2,'µA'),control('redAc','Puls roșu vârf–vârf / fond optic',4,35,1,10,'%'),
  control('irDc','Fond optic infraroșu',.6,2,.05,1.6,'µA'),control('irAc','Puls infraroșu vârf–vârf / fond optic',4,35,1,20,'%')],
 s=>{
  const e=opticalAcquisition(s),reference=s.redAc/s.irAc;
  const redColor=opticalSlots[0][1],irColor=opticalSlots[2][1],darkColor=opticalSlots[1][1];
  let plot,note;
  if(s.view==='Cronograma LED'){
   const traces=opticalSlots.map(([label,color],i)=>opticalTrace(label,opticalGate(i),color,i%2?'dash':'line'));
   const reads=Array.from({length:2*opticalSlots.length},(_,i)=>[(i+.5)*1000/(opticalRate*opticalSlots.length),1]);
   traces.push(opticalTrace('Momente de citire',reads,'#f3f8f2','point'));
   plot=chart('t (ms)','Fază activă (0 / 1)',traces,[0,2000/opticalRate,-.12,1.2]);
   note='Fiecare cadru are patru faze de 5 ms. După fiecare LED urmează o citire cu ambele LED-uri stinse. În model, valoarea se ia în centrul fiecărei faze.';
  }else if(s.view==='Curent brut'){
   plot=chart('t (s)','Curent detector (µA)',[
    opticalTrace('Roșu + fond',e.rawRed,redColor),opticalTrace('Infraroșu + fond',e.rawIr,irColor),
    opticalTrace('Citiri cu LED-urile stinse',e.dark,darkColor,'dash')],[0,opticalDuration,0,4.4]);
   note='Curbele unesc citirile fiecărei faze. Cu LED-urile oprite, fotodetectorul citește doar lumina ambientală în model.';
  }else if(s.view==='Canale pentru calcul'){
   plot=chart('t (s)','Curent folosit la calcul (µA)',[
    opticalTrace('Canal roșu',e.red,redColor),opticalTrace('Canal infraroșu',e.ir,irColor),
    opticalTrace('Media roșu',[[0,e.redStats.dc],[opticalDuration,e.redStats.dc]],redColor,'dash'),
    opticalTrace('Media infraroșu',[[0,e.irStats.dc],[opticalDuration,e.irStats.dc]],irColor,'dash')],[0,opticalDuration,-.2,4.4]);
   note='Compară mediile înainte și după compensare. Un fond ambiental constant intră în DC și poate schimba raportul optic chiar dacă amplitudinea pulsatilă rămâne aceeași.';
  }else if(s.view===opticalAmbientView){
   const interval=.5;
   plot=chart('t (s)','Contribuția luminii ambientale (µA)',[
    opticalTrace('Ambient rămas · roșu',e.ambientRed.filter(([t])=>t<=interval),redColor),
    opticalTrace('Ambient rămas · infraroșu',e.ambientIr.filter(([t])=>t<=interval),irColor,'dash'),
    opticalTrace('Contribuție zero',[[0,0],[interval,0]],'#9be6c7','dash')
   ],[0,interval,-.22,s.mode==='Activată'?.22:Math.max(.22,s.ambient*(1+s.flicker/100)*1.1)]);
   note='Graficul izolează contribuția ambientală cunoscută de simulator. Cu compensarea activă, aceasta este diferența dintre două citiri decalate cu 5 ms. Când lumina se schimbă între citiri, rămâne o variație în ambele canale.';
  }else{
   const ac=(points,dc)=>points.map(([t,value])=>[t,value-dc]),limit=s.scale.startsWith('Detaliu')?.6:2.1;
   plot=chart('t (s)','Curent peste media canalului (µA)',[
    opticalTrace('AC roșu',ac(e.red,e.redStats.dc),redColor),opticalTrace('AC infraroșu',ac(e.ir,e.irStats.dc),irColor)],[0,opticalDuration,-limit,limit]);
   note='Mediile au fost scăzute pentru afișare. Mișcarea și lumina care variază între faze pot rămâne în componenta AC și pot modifica raportul.';
  }
  const ratioText=e.ratio===null?'—':format(e.ratio,3);
  return {plot,note,flowValues:['4 faze / 20 ms','1 citire / fază',s.mode,format(100*e.redStats.ratio)+'% · '+format(100*e.irStats.ratio)+'%',ratioText],
   metrics:[meter('DC roșu',e.redStats.dc,'µA'),meter('AC roșu · vârf–vârf',e.redStats.ac,'µA'),meter('AC/DC roșu',100*e.redStats.ratio,'%'),
    meter('DC infraroșu',e.irStats.dc,'µA'),meter('AC infraroșu · vârf–vârf',e.irStats.ac,'µA'),meter('AC/DC infraroșu',100*e.irStats.ratio,'%'),
    meter('Raport optic R',ratioText),meter('R de referință al modelului',reference),
    meter('Abatere R față de referință',e.ratio===null?'—':signed(e.ratio-reference)),
    ...(s.view===opticalAmbientView?[
     meter('Ambient rămas · vârf–vârf roșu',opticalStats(e.ambientRed).ac,'µA'),
     meter('Ambient rămas · vârf–vârf infraroșu',opticalStats(e.ambientIr).ac,'µA')
    ]:[])]};
 },'În scenariul Fond constant, verifică R ≈ 0,469 fără compensare și R ≈ 0,500 cu compensare. Introdu apoi pe rând modulație ambientală și mișcare. Conversia lui R în SpO₂ cere o calibrare a dispozitivului optic.');



const ppgTiaViews=['Tensiuni înainte de ADC','Curent reconstruit','Caracteristica TIA'];
const ppgTiaChannels=['Roșu','Infraroșu'];
const ppgTiaModes=['Scădere digitală','Compensare analogică și scădere digitală'];
const ppgTiaBias=1.65,ppgTiaLow=.15,ppgTiaHigh=3.15;
const ppgTiaRequested=(current,gain)=>ppgTiaBias-gain*current;
function ppgTiaCapture(s,[time,current],offset){
 const net=current-offset;
 const requested=ppgTiaRequested(net,s.feedback/1000);
 const tia=clamp(requested,ppgTiaLow,ppgTiaHigh);
 const tiaClipped=Math.abs(requested-tia)>1e-12;
 const adcClipped=adcOutOfRange(tia,0,s.reference);
 const {code,mid}=digitize(tia,s.reference,s.bits);
 return {time,current,net,requested,tia,tiaClipped,adcClipped,code,mid};
}
function ppgTiaResponse(s){
 const optics=opticalAcquisition({...s,mode:'Activată',motion:0,redDc:1.2,redAc:10,irDc:1.6,irAc:20});
 const offset=s.mode===ppgTiaModes[1]?s.offset:0;
 const gain=s.feedback/1000;
 function channel(raw,corrected,ambient,slot){
  const pairs=raw.map((reading,i)=>{
   const on=ppgTiaCapture(s,reading,offset),off=ppgTiaCapture(s,optics.dark[2*i+slot],offset);
   const led=corrected[i][1]-ambient[i][1],expected=corrected[i][1];
   return {on,off,led,expected,recovered:(off.mid-on.mid)/gain,
    tiaClipped:on.tiaClipped||off.tiaClipped,adcClipped:on.adcClipped||off.adcClipped};
  });
  const tiaFrames=pairs.filter(p=>p.tiaClipped).length;
  const adcFrames=pairs.filter(p=>p.adcClipped).length;
  const invalid=pairs.filter(p=>p.tiaClipped||p.adcClipped).length;
  return {pairs,tiaFrames,adcFrames,invalid,
   expected:opticalStats(pairs.map(p=>[p.on.time,p.expected])),
   recovered:opticalStats(pairs.map(p=>[p.on.time,p.recovered]))};
 }
 const red=channel(optics.rawRed,optics.red,optics.ambientRed,0);
 const ir=channel(optics.rawIr,optics.ir,optics.ambientIr,1);
 const selected=s.channel===ppgTiaChannels[0]?red:ir,active=selected.pairs[s.frame-1];
 const {ratio:rr}=red.recovered,{ratio:ri}=ir.recovered;
 const ratio=red.invalid===0&&ir.invalid===0&&rr!==null&&ri>0?rr/ri:null;
 return {offset,gain,red,ir,selected,active,ratio};
}
function ppgTiaPlot(s,{gain,selected,active}){
 const trace=opticalTrace;
 const horizontal=value=>[[0,value],[opticalDuration,value]];
 const samples=(phase,key)=>selected.pairs.map(p=>[p[phase].time,p[phase][key]]);
 const invalidPair=p=>p.tiaClipped||p.adcClipped;
 if(s.view===ppgTiaViews[2]){
  const inputs=selected.pairs.flatMap(({on,off})=>[on.net,off.net]);
  const [left,right]=[Math.min(-.2,...inputs),Math.max(.2,...inputs)];
  const margin=.08*(right-left);
  const min=left-margin,max=right+margin;
  const requested=x=>ppgTiaRequested(x,gain);
  const corners=[(ppgTiaBias-ppgTiaHigh)/gain,(ppgTiaBias-ppgTiaLow)/gain].filter(x=>min<x&&x<max);
  return chart('Curent net la intrarea TIA (µA)','Tensiune (V)',[
   trace('Relația ideală',[[min,requested(min)],[max,requested(max)]],'#f4bd87','dash'),
   trace('Ieșirea limitată a TIA',[min,...corners,max].map(x=>[x,clamp(requested(x),ppgTiaLow,ppgTiaHigh)]),'#9ce4d0'),
   trace('Limita superioară ADC',[[min,s.reference],[max,s.reference]],'#a7c7ff','dash'),
   trace('LED aprins',[[active.on.net,active.on.tia]],'#ffab91','point'),
   trace('LED stins',[[active.off.net,active.off.tia]],'#f4f6fb','point')
  ]);
 }
 if(s.view===ppgTiaViews[1]){
  const traces=[
   trace('Curent optic al LED-ului',selected.pairs.map(p=>[p.on.time,p.led]),'#a7c7ff','dash'),
   trace('După scăderea ideală a fondului',selected.pairs.map(p=>[p.on.time,p.expected]),'#f4bd87'),
   trace('Diferență din codurile ADC',selected.pairs.map(p=>[p.on.time,p.recovered]),'#9ce4d0'),
   trace('Cadrul ales',[[active.on.time,active.recovered]],'#f4f6fb','point')
  ];
  const limited=selected.pairs.filter(invalidPair).map(p=>[p.on.time,p.recovered]);
  if(limited.length)traces.push(trace('Diferență afectată de limitare',limited,'#ffab91','point'));
  return chart('Timp (s)','Curent (µA)',traces);
 }
 const traces=[
  trace('Ieșire cerută · LED aprins',samples('on','requested'),'#f4bd87','dash'),
  trace('Ieșire TIA · LED aprins',samples('on','tia'),'#9ce4d0'),
  trace('Ieșire TIA · LED stins',samples('off','tia'),'#e4df9b'),
  trace('Limită inferioară TIA',horizontal(ppgTiaLow),'#ffab91','dash'),
  trace('Limită superioară TIA',horizontal(ppgTiaHigh),'#ffab91','dash'),
  trace('Limita superioară ADC',horizontal(s.reference),'#a7c7ff','dash'),
  trace('Capturile din cadrul ales',[[active.on.time,active.on.tia],[active.off.time,active.off.tia]],'#f4f6fb','point')
 ];
 return chart('Timp (s)','Tensiune la intrarea ADC (V)',traces);
}
add('ppg-tia','medical','Lanțul optic PPG · fotodiodă, transimpedanță și ADC',
 'Urmărește cum curentul fotodiodei ajunge la ADC. Schimbă rezistența de reacție, fondul luminos și curentul de compensare. Compară scăderea digitală a fondului cu compensarea la intrarea amplificatorului.',
 'U_TIA = 1,65 V − R_F·(I_PD − I_DAC) înainte de limitare   ·   I_LED estimat = (Û_stins − Û_aprins)/R_F',
 ['Curent în fotodiodă','Compensare și TIA','Capturi ADC','Diferența din coduri'],
 [select('view','Vizualizare',ppgTiaViews[0],ppgTiaViews),select('channel','Canalul afișat',ppgTiaChannels[0],ppgTiaChannels),
  select('mode','Compensare',ppgTiaModes[0],ppgTiaModes),control('ambient','Curent ambiental mediu',0,12,.1,2,'µA'),
  control('flicker','Modulație ambientală la 8 Hz',0,80,5,0,'%'),
  {...control('offset','Curent DAC retras la intrare',0,12,.1,0,'µA'),when:s=>s.mode===ppgTiaModes[1]},
  control('feedback','Rezistență de reacție R_F',25,500,5,250,'kΩ'),
  control('reference','Referința ADC',.6,3.3,.05,3.3,'V'),
  control('bits','Rezoluția ADC',8,16,1,12,'biți'),control('frame','Cadrul observat',1,opticalDuration*opticalRate,1,1,'')],
 s=>{
  const r=ppgTiaResponse(s),{active,selected,ratio}=r;
  const count=opticalDuration*opticalRate,limited=active.tiaClipped||active.adcClipped;
  return {plot:ppgTiaPlot(s,r),ppgTia:r,
   note:'Modelul didactic folosește un TIA inversor stabilizat la momentul capturii, cu ieșire în intervalul 0,15–3,15 V. ADC-ul acceptă de la 0 V inclusiv la Vref exclusiv. LED-ul aprins și fondul asociat sunt citite la 5 ms distanță.',
   flowValues:[format(active.on.current,4)+' µA',format(active.on.net,4)+' µA → '+format(active.on.tia,4)+' V',
    'Aprins '+active.on.code+' · stins '+active.off.code,format(active.recovered,4)+' µA'+(limited?' · pereche limitată':'')],
   metrics:[meter('Cadre cu limitare TIA',selected.tiaFrames+' din '+count),
    meter('Cadre cu limitare ADC',selected.adcFrames+' din '+count),
    meter('Cadre afectate în canalul ales',selected.invalid+' din '+count),
    meter('Pas ADC echivalent la intrare',s.reference/(2**s.bits*r.gain)*1000,'nA',4),
    meter('Puls așteptat după scăderea ideală',selected.expected.ac,'µA vârf–vârf',5),
    meter('Variația diferenței din coduri',selected.recovered.ac,'µA vârf–vârf',5),
    meter('Raport optic R din ambele canale',ratio===null?'Nevalidat pentru aceste date':format(ratio,5))]};
 },'Compară mai întâi cu un fond constant care limitează TIA. Schimbă doar compensarea analogică. După recuperare, micșorează referința ADC și identifică noul bloc care limitează citirea.');

const ppgTimingGain=.25,ppgTimingRef=3.3;
const ppgTimingViews=['Tensiune și capturi','Abatere în fiecare fază'];
function ppgTimingResponse(s){
 const currents=[3.2,2,3.6,2];
 const targets=currents.map(current=>ppgTiaRequested(current,ppgTimingGain));
 const width=s.phaseWidth,cycle=width*targets.length;
 const a=Math.exp(-width/s.pole),b=-Math.expm1(-width/s.pole);
 const steadyStart=targets.reduce((output,target)=>a*output+b*target,0)/(-Math.expm1(-cycle/s.pole));
 let initial=steadyStart;
 const phases=targets.map((target,i)=>{
  const start=i*width,end=(i+1)*width;
  const delay=width*(i%2?s.offDelay:s.onDelay)/100;
  const initialVoltage=initial;
  const at=t=>target+(initialVoltage-target)*Math.exp(-t/s.pole);
  const captured=at(delay),residual=Math.exp(-delay/s.pole);
  const {code,mid}=digitize(captured,ppgTimingRef,s.bits);
  initial=at(width);
  const [label,color]=opticalSlots[i];
  return {label,color,start,end,delay,target,at,initial:initialVoltage,captured,residual,code,mid};
 });
 const pairs=ppgTiaChannels.map((label,i)=>{
  const [on,off]=phases.slice(2*i,2*i+2);
  const current=(off.target-on.target)/ppgTimingGain;
  const analog=(off.captured-on.captured)/ppgTimingGain;
  const fromCodes=(off.mid-on.mid)/ppgTimingGain;
  return {label,current,analog,fromCodes,settlingError:analog-current,quantizationError:fromCodes-analog};
 });
 return {phases,pairs,cycle,threshold:s.pole*Math.log(100)};
}
function ppgTimingPlot(s,{phases,cycle}){
 const points=(phase,convert)=>sample(0,s.phaseWidth,t=>convert(phase.at(t)),121).map(([t,y])=>[phase.start+t,y]);
 const captures=(parity,convert)=>phases.filter((_,i)=>i%2===parity).map(p=>[p.start+p.delay,convert(p)]);
 if(s.view===ppgTimingViews[1]){
  const error=(p,value)=>1000*(value-p.target);
  return chart('Timp în cadru (ms)','Abatere față de tensiunea stabilizată (mV)',[
   opticalTrace('Abatere zero',[[0,0],[cycle,0]],'#a7c7ff','dash'),
   ...phases.map(p=>opticalTrace(p.label,points(p,value=>error(p,value)),p.color)),
   opticalTrace('Abaterea la captură',phases.map(p=>[p.start+p.delay,error(p,p.captured)]),'#f4f6fb','point')
  ]);
 }
 return chart('Timp în cadru (ms)','Tensiune (V)',[
  opticalTrace('Nivelul stabilizat al fazei',phases.flatMap(p=>[[p.start,p.target],[p.end,p.target]]),'#a7c7ff','dash'),
  opticalTrace('Ieșirea TIA',phases.flatMap(p=>points(p,value=>value)),'#9ce4d0'),
  opticalTrace('Captură cu LED aprins',captures(0,p=>p.captured),'#ffab91','point'),
  opticalTrace('Captură cu LED-urile stinse',captures(1,p=>p.captured),'#f4f6fb','point')
 ],[0,cycle,.68,1.22]);
}
add('ppg-captura','medical','Achiziția PPG · stabilizarea TIA și momentul capturii',
 'Mută citirile în interiorul fazelor. Vezi cum tensiunea începe din nivelul lăsat de faza anterioară și de ce perechea aprins–stins poate da o diferență greșită chiar dacă toate tensiunile sunt în domeniu.',
 'U(t) = U_final + (U_inițial − U_final)·e⁻ᵗ⁄τ   ·   t pentru 1% = τ·ln(100)',
 ['Patru faze optice','Răspuns TIA','Capturi ADC','Diferențe aprins–stins'],
 [select('view','Vizualizare',ppgTimingViews[0],ppgTimingViews),
  control('phaseWidth','Durata fiecărei faze',.5,8,.1,5,'ms'),
  control('pole','Constanta de timp efectivă τ',.1,5,.1,1,'ms'),
  control('onDelay','Captură cu LED aprins · din durata fazei',4,96,1,10,'%'),
  control('offDelay','Captură cu LED-urile stinse · din durata fazei',4,96,1,10,'%'),
  control('bits','Rezoluție ADC',8,16,1,12,'biți')],
 s=>{
  const r=ppgTimingResponse(s);
  const unsettled=r.phases.filter(p=>p.residual>.01).length;
  const pairMetrics=r.pairs.flatMap(p=>[
   meter('Curent din coduri · '+p.label,format(p.fromCodes,5)+' µA'),
   meter('Abatere din stabilizare · '+p.label,signed(p.settlingError,5)+' µA'),
   meter('Abatere din cuantizare · '+p.label,signed(p.quantizationError,5)+' µA')
  ]);
  return {plot:ppgTimingPlot(s,r),ppgTiming:r,
   note:'Model de ordinul I în regim periodic, cu fond constant de 2 µA, R_F = 250 kΩ și Vref = 3,3 V. τ este un parametru didactic al răspunsului efectiv. Punctele marchează capturi instantanee. Într-un AFE real, răspunsul și fereastra de integrare depind de circuit.',
   flowValues:[format(r.cycle,3)+' ms / cadru','τ = '+format(s.pole,3)+' ms',
    unsettled+' din 4 capturi peste pragul de 1%',r.pairs.map(p=>format(p.fromCodes,4)+' µA').join(' · ')],
   metrics:[meter('Timp până la 1% din tranziția inițială',r.threshold,'ms',5),
    meter('Marjă a fazei față de timpul la 1%',signed(s.phaseWidth-r.threshold,5)+' ms'),...pairMetrics]};
 },'Compară capturile timpurii cu cele târzii. Scurtează fazele la 2 ms și verifică dacă τ = 1 ms mai permite o captură la pragul de 1%.');

const cgmBaseline=90,cgmDuration=100,cgmRise=10,cgmFall=50;
const cgmOffset=2,cgmSensitivity=.12;
const cgmViews=['Concentrație','Diferență față de sânge','Curentul senzorului','Fereastra de mediere'];

const cgmDisturbance=(t,noise)=>noise*(t%2===0?1:-1);

function cgmReadings(s){
 const decay=Math.exp(-1/s.response);
 // O citire sintetică la fiecare minut. Perturbația alternează de la un eșantion la următorul.
 let interstitial=cgmBaseline,blood=cgmBaseline;
 const recent=Array.from({length:s.window-1},(_,i)=>({
  interstitial:cgmBaseline,estimate:cgmBaseline+cgmDisturbance(i-s.window+1,s.noise)
 }));
 return Array.from({length:cgmDuration+1},(_,t)=>{
  interstitial=blood+(interstitial-blood)*decay;
  blood=cgmBaseline+(t>=cgmRise&&t<cgmFall?s.amplitude:0);
  const raw=interstitial+cgmDisturbance(t,s.noise);
  const current=cgmOffset+cgmSensitivity*raw;
  recent.push({interstitial,estimate:(current-cgmOffset)/cgmSensitivity});
  const displayed=recent.reduce((sum,p)=>sum+p.estimate,0)/recent.length;
  const averagedInterstitial=recent.reduce((sum,p)=>sum+p.interstitial,0)/recent.length;
  recent.shift();
  return {t,blood,interstitial,current,raw,displayed,averagedInterstitial,
   smoothingDifference:averagedInterstitial-interstitial,noiseDifference:displayed-averagedInterstitial,
   tissueDifference:interstitial-blood,sensorDifference:displayed-interstitial,displayDifference:displayed-blood,
   idealCurrent:cgmOffset+cgmSensitivity*interstitial,
   smoothedCurrent:cgmOffset+cgmSensitivity*displayed};
 });
}

function cgmWindowPlot(s,readings,at){
 const samples=Array.from({length:s.window},(_,i)=>{
  const t=at.t-s.window+1+i,reading=readings[t];
  return {t,raw:reading?.raw??cgmBaseline+cgmDisturbance(t,s.noise),interstitial:reading?.interstitial??cgmBaseline};
 });
 const samplesAt=key=>samples.map(p=>[p.t-at.t,p[key]]);
 const traces=[
  {...series('Estimări brute din fereastră',samplesAt('raw'),'point'),color:'#ffab91'},
  {...series('Interstițiu la aceleași momente',samplesAt('interstitial'),'line'),color:'#a8ccff'},
  {...series('Media la momentul ales',[[1-s.window,at.displayed],[0,at.displayed]],'dash'),color:'#93edcf'},
  {...series('Valoare afișată la momentul ales',[[0,at.displayed]],'point'),color:'#f3d577'}
 ];
 return {samples,plot:chart('Minute față de momentul ales','Concentrație (mg/dL)',traces,[-21,1,70,210])};
}

function cgmRun(s){
 const readings=cgmReadings(s);
 const at=readings[s.time];
 const trace=(label,key,color,mode='line')=>({...series(label,readings.map(p=>[p.t,p[key]]),mode),color});
 const differenceTrace=(label,key,color,mode)=>{
  const points=readings.flatMap((p,i)=>{
   const previous=readings[i-1];
   const offset=previous?p.blood-previous.blood:0;
   return offset?[[p.t,p[key]+offset],[p.t,p[key]]]:[[p.t,p[key]]];
  });
  return {...series(label,points,mode),color};
 };
 const views={
  'Concentrație':{axis:'Concentrație (mg/dL)',range:[0,100,70,210],key:'displayed',data:[
   trace('Valoare afișată','displayed','#93edcf'),trace('Lichid interstițial','interstitial','#ffab91','dash'),
   trace('Sânge · referință','blood','#a8ccff','step')]},
  'Diferență față de sânge':{axis:'Diferență (mg/dL)',range:[0,100,-115,115],key:'displayDifference',data:[
   differenceTrace('Afișaj − sânge','displayDifference','#93edcf','line'),
   differenceTrace('Interstițiu − sânge','tissueDifference','#ffab91','dash'),
   trace('Afișaj − interstițiu','sensorDifference','#a8ccff','dash')]},
  'Curentul senzorului':{axis:'Curent (nA)',range:[0,100,10,27],key:'current',data:[
   trace('Curent cu perturbație','current','#a8ccff'),trace('Curent echivalent după mediere','smoothedCurrent','#93edcf'),
   trace('Curent ideal','idealCurrent','#ffab91','dash')]}
 };
 const windowView=s.view===cgmViews[3],windowDetail=windowView?cgmWindowPlot(s,readings,at):null;
 let plot=windowDetail?.plot;
 if(!windowView){
  const {axis,range,key,data}=views[s.view];
  data.push({...series('Momentul ales',[[at.t,at[key]]],'point'),color:'#f3d577'});
  plot=chart('Timp (min)',axis,data,range);
 }
 return {plot,cgmReading:at,cgmWindow:windowDetail?{samples:windowDetail.samples,reading:at}:null,
  note:windowView?'Punctele arată citirile folosite de media cauzală. Poziția 0 din grafic este minutul ales. Pentru minutele negative ale înregistrării, modelul pornește de la nivelul interstițial de 90 mg/dL.':
   s.view==='Diferență față de sânge'?
   'În model, diferența Afișaj − sânge este suma termenilor Interstițiu − sânge și Afișaj − interstițiu. La minutele 10 și 50 se schimbă brusc referința din sânge. Termenul Afișaj − interstițiu izolează contribuția perturbației și a medierii.':
   'Profil sintetic. Concentrația de referință crește la minutul 10 și revine la minutul 50. Modelul preia o citire pe minut. Media folosește citirea curentă și citirile anterioare din fereastră.',
  flowValues:[format(at.blood,2)+' mg/dL',format(at.interstitial,2)+' mg/dL',format(at.current,3)+' nA',
   format(at.raw,2)+' mg/dL',format(at.displayed,2)+' mg/dL'],
  metrics:[meter('Glucoză în sânge · referință',at.blood,'mg/dL',2),
   meter('Glucoză în lichidul interstițial',at.interstitial,'mg/dL',2),
   meter('Curent brut la momentul ales',at.current,'nA',3),meter('Valoare afișată',at.displayed,'mg/dL',2),
   meter('Interstițiu − sânge',at.tissueDifference,'mg/dL',2),
   meter('Afișaj − interstițiu',at.sensorDifference,'mg/dL',2),
   meter('Afișaj − sânge',at.displayDifference,'mg/dL',2),
   meter('Întârziere de grup a medierii',(s.window-1)/2,'min',1),
   ...(windowView?[meter('Contribuția medierii asupra semnalului interstițial',at.smoothingDifference,'mg/dL',4),
    meter('Perturbație rămasă după mediere',at.noiseDifference,'mg/dL',4)]:[])]};
}

add('cgm','medical','Glucoză · monitorizare continuă (CGM)',
 'Urmărește cum o variație a concentrației în sânge ajunge în lichidul interstițial. Senzorul electrochimic transformă concentrația locală în curent. Compară apoi semnalul cu valoarea estimată după mediere.',
 'τ · dGᵢ/dt = Gₛ − Gᵢ   ·   I = 2 nA + 0,12 [nA/(mg/dL)] · (Gᵢ + perturbație)',
 ['Sânge · referință','Lichid interstițial','Curent brut','Estimare brută','Medie și afișaj'],
 [select('view','Grafic',cgmViews[0],cgmViews),control('time','Moment urmărit',0,100,1,20,'min'),
  control('amplitude','Creșterea concentrației de referință',0,100,5,60,'mg/dL'),
  control('response','Constanta de timp a transferului',1,25,1,10,'min'),
  control('window','Fereastra de mediere',1,21,2,1,'citiri'),
  control('noise','Amplitudinea perturbației echivalente',0,10,1,0,'mg/dL')],
 cgmRun,'La minutul 20, vezi cât din creșterea de 60 mg/dL a ajuns în interstițiu. În scenariul Mediere, comută pe Curentul senzorului și compară o fereastră de 1 citire cu una de 9 citiri.');


const ultrasoundReference=1540;
const ultrasoundViews=['Anvelopă · detaliu în timp','Semnal RF · detaliu în timp','Profil A · adâncime indicată'];
const ultrasoundTargets=['Interfața 1','Interfața 2'];

function ultrasoundSetup(s){
 const depths=[s.depth,s.depth+s.spacing];
 const times=depths.map(depth=>2000*depth/s.speed);
 const displayed=times.map(time=>time*ultrasoundReference/2000);
 const width=s.cycles/s.frequency;
 return {depths,times,displayed,width,axialWidth:width*s.speed/2000};
}

function ultrasoundEcho(t,times,width,frequency){
 let real=0,imaginary=0;
 const amplitudes=times.map(center=>{
  const delay=t-center,angle=tau*frequency*delay;
  const envelope=Math.exp(-4*Math.LN2*(delay/width)**2);
  real+=envelope*Math.cos(angle);
  imaginary+=envelope*Math.sin(angle);
  return envelope;
 });
 return {amplitudes,rf:real,envelope:Math.hypot(real,imaginary)};
}

function ultrasoundRun(s){
 const {depths,times,displayed,width,axialWidth}=ultrasoundSetup(s);
 const inDepth=s.view===ultrasoundViews[2],rf=s.view===ultrasoundViews[1];
 const limits=inDepth?[0,75]:[times[0]-3,Math.max(times[0]+3,times[1]+2)];
 const toTime=x=>inDepth?2000*x/ultrasoundReference:x;
 const trace=(label,points,color,mode='line')=>({...series(label,points,mode),color});
 const points=sample(...limits,x=>ultrasoundEcho(toTime(x),times,width,s.frequency),inDepth?6001:2001);
 const amplitudes=points.map(([x,echo])=>[x,rf?echo.rf:echo.envelope]);
 const data=[trace(rf?'Semnal RF recepționat':'Anvelopa recepționată',amplitudes,'#93edcf')];
 if(!rf){
  data.push(...times.map((_,i)=>trace('Ecoul '+(i+1)+' izolat',points.map(([x,echo])=>[x,echo.amplitudes[i]]),
   i?'#ffab91':'#a8ccff','dash')));
 }
 const centers=(inDepth?displayed:times).map((x,i)=>{
  const echo=ultrasoundEcho(times[i],times,width,s.frequency);
  return [x,rf?echo.rf:echo.envelope];
 });
 const target=ultrasoundTargets.indexOf(s.target);
 data.push(trace(ultrasoundTargets[1-target]+' · centru calculat',[centers[1-target]],'#a8ccff','point'),
  trace(s.target+' · centru evidențiat',[centers[target]],'#f3d577','point'));
 return {
  plot:chart(inDepth?'Adâncime indicată (mm)':'Timp de la emisie (µs)',
   rf?'Semnal RF (u.a.)':'Amplitudinea anvelopei (u.a.)',data,[...limits,rf?-2.1:0,2.1]),
  note:'Marcajele arată centrele calculate ale ecourilor. Curba recepționată provine din suma semnalelor RF, înainte de extragerea anvelopei. În profilul A, conversia folosește viteza fixă de 1 540 m/s.',
  flowValues:[format(s.frequency,1)+' MHz',depths.map(d=>format(d,2)).join(' și ')+' mm',
   times.map(t=>format(t,2)).join(' și ')+' µs',format(width,3)+' µs',
   displayed.map(d=>format(d,2)).join(' și ')+' mm'],
  metrics:[meter('Primul ecou · timp dus–întors',times[0],'µs',3),
   meter('Al doilea ecou · timp dus–întors',times[1],'µs',3),meter('Interval între ecouri',times[1]-times[0],'µs',3),
   meter('Lățimea impulsului la jumătate din maxim',width,'µs',3),
   meter('Lățime echivalentă în adâncime',axialWidth,'mm',3),
   meter('Interfața 1 · adâncime indicată',displayed[0],'mm',3),meter('Interfața 2 · adâncime indicată',displayed[1],'mm',3),
   meter('Interfața 1 · indicație − adâncime reală',displayed[0]-depths[0],'mm',3)]
 };
}

add('ecografie','medical','Ecografie în modul A · impuls și ecou',
 'Sonda emite un impuls și recepționează ecourile produse de două interfețe. Măsoară timpii de întoarcere, compară impulsuri scurte și lungi și vezi cum se schimbă adâncimea indicată dacă viteza reală diferă de cea folosită de aparat.',
 't = 2z/c   ·   z indicat = c₀ · t/2   ·   Lățimea anvelopei la jumătate din maxim = N/f',
 ['Emisie','Interfețe','Recepție · timpi','Extragerea anvelopei','Profil A · adâncimi'],
 [select('view','Grafic',ultrasoundViews[0],ultrasoundViews),
  select('target','Interfața evidențiată',ultrasoundTargets[1],ultrasoundTargets),
  control('depth','Adâncimea primei interfețe',10,60,1,30,'mm'),
  control('spacing','Distanța axială între interfețe',.20,5,.01,.77,'mm'),
  control('frequency','Frecvența ultrasunetului',2,10,.5,5,'MHz'),
  control('cycles','Perioade în lățimea anvelopei',2,8,1,2,'perioade'),
  control('speed','Viteza reală în mediul idealizat',1400,1700,10,1540,'m/s')],
 ultrasoundRun,'Compară cele două impulsuri la distanța de 0,77 mm. La 30 mm adâncime reală, comută pe Profil A și schimbă viteza reală între 1 500 și 1 540 m/s.');


const dopplerViews=['Spectru Doppler','Eșantionare · canalul Q','Cronograma impulsurilor','Fereastra de lucru PRF'];
const dopplerRangeFactor=ultrasoundReference/20;
const dopplerDirections=['Spre sondă','Dinspre sondă'];
const dopplerPrfControl=control('prf','Frecvența de repetare a impulsurilor (PRF)',1,14,.5,8,'kHz');
const {min:dopplerMinPrf,max:dopplerMaxPrf,step:dopplerStepPrf}=dopplerPrfControl;
const dopplerPrfOptions=Array.from({length:1+(dopplerMaxPrf-dopplerMinPrf)/dopplerStepPrf},
 (_,i)=>dopplerMinPrf+i*dopplerStepPrf);
const dopplerNyquistTolerance=1e-10;
const dopplerEchoBeforePulse=(echoTime,prf)=>echoTime<1/prf-1e-12;

function dopplerReading(s){
 const cosine=s.angle===90?0:Math.cos(s.angle*Math.PI/180);
 const projected=s.velocity*cosine*(s.direction===dopplerDirections[0]?1:-1);
 const shift=2000*s.frequency*projected/ultrasoundReference;
 const echoTime=20*s.depth/ultrasoundReference;
 const period=1/s.prf,nyquist=s.prf/2;
 const gateValid=dopplerEchoBeforePulse(echoTime,s.prf);
 const folded=foldFrequency(shift,s.prf);
 const boundary=Math.abs(Math.abs(folded)-nyquist)<dopplerNyquistTolerance;
 return {projected,shift,echoTime,period,nyquist,gateValid,boundary,
  maxDepth:dopplerRangeFactor/s.prf,minRate:2*Math.abs(shift),maxRate:dopplerRangeFactor/s.depth,
  indicated:gateValid&&!boundary?folded:null};
}

function dopplerDesign(s,reading=dopplerReading(s)){
 return {nyquistMargin:s.prf-reading.minRate,echoMargin:reading.maxRate-s.prf};
}


function dopplerPrfPlot(s,minRate,available,trace){
 const depthLimit=rate=>dopplerRangeFactor/rate;
 const ceiling=depth=>dopplerRangeFactor/depth;
 const limits=[2,18,0,dopplerMaxPrf+.5];
 const floor=Math.max(dopplerMinPrf,minRate);
 const maxUsableDepth=Math.min(18,depthLimit(floor));
 const startOfCurve=Math.max(2,depthLimit(limits[3]));
 const upper=sample(startOfCurve,18,ceiling,161);
 const data=[trace('Limită superioară · timp de întoarcere',upper,'#a8ccff','dash')];
 if(minRate<=limits[3])data.push(trace('Limită inferioară · Nyquist',[[2,minRate],[18,minRate]],'#ffab91','dash'));
 data.push(trace('Configurația aleasă',[[s.depth,s.prf]],'#f3d577','point'));
 const otherRates=available.filter(rate=>rate!==s.prf);
 if(otherRates.length)data.push(trace('Alte trepte PRF utilizabile',otherRates.map(rate=>[s.depth,rate]),'#93edcf','point'));
 const plot=chart('Adâncimea porții (cm)','Rata impulsurilor (kHz)',data,limits);
 if(floor<dopplerMaxPrf&&maxUsableDepth>2){
  const upperEdge=sample(2,maxUsableDepth,depth=>Math.min(dopplerMaxPrf,ceiling(depth)),161);
  plot.region=[...upperEdge,[maxUsableDepth,floor],[2,floor]];
 }
 return plot;
}

function dopplerRun(s){
 const reading=dopplerReading(s);
 const {projected,shift,echoTime,period,nyquist,gateValid,boundary,maxDepth,minRate,maxRate,indicated}=reading;
 const trace=(label,points,color,mode='line')=>({...series(label,points,mode),color});
 const prfView=s.view===dopplerViews[3];
 const available=prfView?dopplerPrfOptions.filter(rate=>rate/2-Math.abs(shift)>=dopplerNyquistTolerance&&
  dopplerEchoBeforePulse(echoTime,rate)):[];
 let plot;
 if(s.view===dopplerViews[1]){
  const real=sample(0,1.5,t=>Math.sin(tau*shift*t),601);
  const data=[trace('Componenta Q înainte de eșantionare',real,'#a8ccff','dash')];
  if(indicated!==null)data.push(trace('Componenta Q reconstituită',sample(0,1.5,t=>Math.sin(tau*indicated*t),601),'#93edcf'));
  if(gateValid)data.push(trace('Câte o citire pe impuls',Array.from({length:Math.floor(1.5*s.prf)+1},(_,i)=>
   [i/s.prf,Math.sin(tau*shift*i/s.prf)]),'#f3d577','point'));
  plot=chart('Timp de observare (ms)','Componenta Q (u.a.)',data,[0,1.5,-1.15,1.15]);
 }else if(s.view===dopplerViews[2]){
  const data=[
   trace('Impulsuri emise',[[0,1],[period,1],[2*period,1]],'#a8ccff','stem'),
   trace('Întoarcerea primului ecou',[[echoTime,-1]],'#ffab91','stem')];
  plot=chart('Timp (ms)','Evenimente · emisie sus, recepție jos',data,[0,Math.max(2.2*period,1.15*echoTime),-1.15,1.15]);
 }else if(prfView){
  plot=dopplerPrfPlot(s,minRate,available,trace);
 }else{
  const data=[
   trace('Limita Nyquist negativă',[[-nyquist,0],[-nyquist,1.16]],'#f3d577','dash'),
   trace('Limita Nyquist pozitivă',[[nyquist,0],[nyquist,1.16]],'#f3d577','dash')
  ];
  if(indicated!==null&&Math.abs(indicated-shift)<1e-10){
   data.push(trace('Deplasare fizică și afișată',[[shift,1]],'#93edcf','stem'));
  }else{
   data.push(trace('Deplasare fizică',[[shift,1]],'#a8ccff','stem'));
   if(indicated!==null)data.push(trace('Deplasare afișată',[[indicated,1]],'#93edcf','stem'));
  }
  plot=chart('Deplasare Doppler (kHz)','Amplitudine normalizată',data,[-20,20,0,1.22]);
 }
 const status=!gateValid?'Ecoul revine la următorul impuls sau după el. Fereastra selectată este ambiguă în model.':
  boundary?'Eșantioanele sunt la limita Nyquist. Semnul deplasării este ambiguu.':
  Math.abs(shift-indicated)>1e-10?'Aliasing. Eșantioanele coincid cu cele ale unei alte frecvențe, din intervalul Nyquist.':
   'Ecoul revine înaintea impulsului următor, iar deplasarea este în intervalul Nyquist.';
 const display=indicated===null?'—':signed(indicated,3)+' kHz';
 const overlaps=Math.max(dopplerMinPrf,minRate)<Math.min(dopplerMaxPrf,maxRate);
 const settings=available.length===0?'Nicio treaptă disponibilă':available.length===1?format(available[0])+' kHz':
  format(available[0])+' … '+format(available.at(-1))+' kHz · pas '+format(dopplerStepPrf)+' kHz';
 const geometryNote=(plot.region?'Zona umbrită arată intervalele teoretice din domeniul glisorului. ':'')+
  (available.length?'La adâncimea aleasă poți selecta treptele din indicator. ':
   overlaps?'Intervalul teoretic cade între treptele disponibile ale glisorului. ':
    minRate<maxRate?'Intervalul teoretic este în afara domeniului glisorului. ':
     'La adâncimea aleasă nu există un interval care să satisfacă ambele limite. ');
 return {plot,note:prfView?geometryNote+status:status,design:dopplerDesign(s,reading),flowValues:[format(s.frequency,1)+' MHz',signed(projected,3)+' m/s',
  format(s.prf,2)+' kHz',format(echoTime,3)+' ms',display],
  metrics:[meter('Componenta vitezei pe fascicul',projected,'m/s',3),
   meter('Deplasare Doppler fizică',signed(shift,3)+' kHz'),meter('Limita Nyquist','±'+format(nyquist,2)+' kHz'),
   meter('Deplasare Doppler afișată',display),meter('Timpul dus–întors',echoTime,'ms',4),
   meter('Interval între impulsuri',period,'ms',4),meter('Limita ideală de adâncime',maxDepth,'cm',2),
   ...(prfView?[meter('PRF trebuie să depășească',minRate,'kHz',3),meter('PRF trebuie să rămână sub',maxRate,'kHz',3),
    meter('Trepte PRF utilizabile',settings)]:[])]};
}

add('doppler','medical','Doppler pulsat · unghi, eșantionare și adâncime',
 'Un reflector în mișcare schimbă frecvența ecoului. Sonda măsoară deplasarea Doppler printr-o succesiune de impulsuri și selectează adâncimea prin timpul de întoarcere. În model, deplasarea este pozitivă pentru curgerea spre sondă.',
 'fᴅ = 2f₀v∥/c   ·   v∥ = ±v cos θ   ·   |fᴅ| < PRF/2   ·   z < c/(2 · PRF)',
 ['Frecvență emisă','Proiecția vitezei','Rata impulsurilor','Recepție · dus–întors','Deplasare afișată'],
 [select('view','Grafic',dopplerViews[0],dopplerViews),select('direction','Sensul curgerii',dopplerDirections[0],dopplerDirections),
  control('angle','Unghiul între axa fasciculului și vas',0,90,1,60,'°'),
  control('velocity','Modulul vitezei curgerii',0,1.8,.01,1.54,'m/s'),control('frequency','Frecvența ultrasunetului',2,8,.5,5,'MHz'),
  control('depth','Adâncimea porții de recepție',2,18,.5,5,'cm'),dopplerPrfControl],
 dopplerRun,'La 5 cm, compară 8 kHz și 12 kHz la aceeași curgere. Apoi mărește adâncimea la 12 cm și urmărește în cronogramă ordinea dintre ecou și impulsul următor.');

const settlingModes=['A → B','A → B₁ → B₂'];
const settlingViews=['Cronograma condensatorului','Eroarea la captură'];
const settlingReference=3.3,settlingSwitch=1,settlingConversion=2;
function adcSettlingReading(s){
 const repeated=s.sequence===settlingModes[1],bCount=repeated?2:1,slotDuration=s.acquisition+settlingConversion;
 const tauA=(s.sourceA+settlingSwitch)*s.capacitance/1000;
 const tauB=(s.sourceB+settlingSwitch)*s.capacitance/1000;
 const remainA=Math.exp(-s.acquisition/tauA),remainB=Math.exp(-bCount*s.acquisition/tauB);
 const periodStart=(s.a*(1-remainA)*remainB+s.b*(1-remainB))/(1-remainA*remainB);
 const step=settlingReference/2**s.bits,halfStep=step/2;
 let voltage=periodStart;
 const slots=[['A',s.a,tauA,true],['B₁',s.b,tauB,!repeated],...(repeated?[['B₂',s.b,tauB,true]]:[])]
  .map(([id,target,timeConstant,kept],i)=>{
   const initial=voltage,start=i*slotDuration,capture=start+s.acquisition;
   const error=(initial-target)*Math.exp(-s.acquisition/timeConstant);
   voltage=target+error;
   const code=digitize(voltage,settlingReference,s.bits),ideal=digitize(target,settlingReference,s.bits);
   return {id,target,timeConstant,kept,start,capture,end:start+slotDuration,initial,voltage,error,code:code.code,
    idealCode:ideal.code,quantization:code.mid-voltage,total:code.mid-target};
  });
 return {slots,firstB:slots[1],keptB:slots.at(-1),step,halfStep,cycle:slots.length*slotDuration,tauA,tauB,
  worstB:tauB*Math.log(settlingReference/halfStep)};
}
function adcSettlingPlot(s,r){
 const trace=(label,points,color,mode='line')=>({...series(label,points,mode),color});
 const separate=r.firstB!==r.keptB;
 if(s.view===settlingViews[1]){
  const minimum=.001,low=.5,high=80;
  const clampError=slot=>Math.max(minimum,1000*Math.abs(slot.error));
  const curve=sample(Math.log(low),Math.log(high),t=>Math.exp(t),241)
   .map(([,time])=>[time,adcSettlingReading({...s,acquisition:time})]);
  const current=[s.acquisition,clampError(r.keptB)];
  const maximum=Math.max(1000*r.halfStep,...curve.map(([,reading])=>clampError(reading.firstB)))*1.22;
  return {...chart('Timp de achiziție pe slot (µs, log)','Modulul erorii de stabilizare (mV, log)',[
   trace('Eroare · '+(separate?'prima captură B₁':'captura B'),curve.map(([time,reading])=>[time,clampError(reading.firstB)]),'#f4bd87',separate?'dash':'line'),
   ...(separate?[trace('Eroare · captura transmisă B₂',curve.map(([time,reading])=>[time,clampError(reading.keptB)]),'#9ce4d0')]:[]),
   trace('Pragul de ½ LSB',[[low,1000*r.halfStep],[high,1000*r.halfStep]],'#a7c7ff','dash'),
   trace('Captura transmisă la timpul ales',[current],'#f4f6fb','point')
  ],[low,high,minimum,Math.max(maximum,minimum*10)]),logAxes:true};
 }
 const start=-settlingConversion;
 const kept=r.slots.filter(slot=>slot.kept).map(slot=>[slot.capture,slot.voltage]);
 const charge=r.slots.flatMap(slot=>[
  ...sample(slot.start,slot.capture,t=>slot.target+(slot.initial-slot.target)*Math.exp(-(t-slot.start)/slot.timeConstant),151),
  [slot.end,slot.voltage]
 ]);
 const targets=r.slots.flatMap(slot=>[[slot.start,slot.target],[slot.end,slot.target]]);
 return {...chart('Timp în turul de achiziție (µs)','Tensiune (V)',[
  trace('Canal selectat',targets,'#a7c7ff','dash'),
  trace('Tensiunea condensatorului',[[start,r.slots[0].initial],...charge],'#9ce4d0'),
  trace('Capturi transmise',kept,'#f4f6fb','point'),
  ...(separate?[trace('Captură B₁ ignorată',[[r.firstB.capture,r.firstB.voltage]],'#f4bd87','point')]:[])
 ],[start,r.cycle,-.12,3.42]),regions:r.slots.map(({capture,end})=>({
  points:[[capture,-.12],[capture,3.42],[end,3.42],[end,-.12]],color:'rgba(167,199,255,.1)'
 }))};
}
add('adc-stabilizare','digital','ADC multiplexat · stabilizarea condensatorului de captură',
 'Schimbă timpul de achiziție și rezistențele surselor. Urmărește cât rămâne din canalul precedent și unde se vede diferența între stabilizare și cuantizare.',
 'τ = (R_s + R_sw)·C_H   ·   U_H = U_intrare + (U_inițial − U_intrare)·e^(−t_acq/τ)   ·   ½ LSB = V_ref/2^(N+1)',
 ['Două surse analogice','Multiplexor','Condensator de captură','Conversie și cod'],
 [select('sequence','Ordinea de achiziție',settlingModes[0],settlingModes),
  select('view','Vizualizare',settlingViews[0],settlingViews),
  control('a','Tensiune canal A',0,3.25,.05,.4,'V'),control('b','Tensiune canal B',0,3.25,.05,2.8,'V'),
  control('sourceA','Rezistența sursei A',.5,100,.5,1,'kΩ'),control('sourceB','Rezistența sursei B',.5,100,.5,47,'kΩ'),
  control('capacitance','Capacitatea de captură',20,200,10,100,'pF'),control('acquisition','Timp de achiziție pe slot',.5,80,.5,5,'µs'),
  control('bits','Rezoluție ADC',6,16,1,12,'biți')],
 s=>{
  const r=adcSettlingReading(s),b=r.keptB;
  const millivolts=value=>signed(value*1000,6)+' mV';
  return {plot:adcSettlingPlot(s,r),adcSettling:r,
   note:'Model RC de ordinul I în regim periodic. Comutatorul include 1 kΩ. Condensatorul păstrează tensiunea în cele 2 µs de conversie, marcate prin ferestre umbrite. ADC-ul ideal are V_ref = 3,3 V. Pragul de o jumătate de LSB se aplică erorii de stabilizare. În graficul logaritmic, valorile sub 0,001 mV sunt desenate la baza scării.',
   flowValues:[format(s.a)+' V / '+format(s.b)+' V',s.sequence,format(b.voltage,7)+' V · '+b.id,
    'Cod '+b.code+' / '+b.idealCode+' ideal'],
   metrics:[meter('Constanta de timp pe canalul A',r.tauA,'µs',5),meter('Constanta de timp pe canalul B',r.tauB,'µs',5),
    meter('Prag de ½ LSB',r.halfStep*1000,'mV',6),meter('Eroare de stabilizare la prima captură B',millivolts(r.firstB.error)),
    meter('Eroare de stabilizare la captura transmisă pe B',millivolts(b.error)),
    meter('Eroare de cuantizare la captura transmisă pe B',millivolts(b.quantization)),
    meter('Abatere totală după reconstrucție pe B',millivolts(b.total)),
    meter('Criteriul de stabilizare pe B',Math.abs(b.error)<=r.halfStep?'Respectat':'Depășit'),
    meter('Timp estimat pe B pentru un salt de scară completă',r.worstB,'µs',5),
    meter('Rată de scanare pentru fiecare canal',1e6/r.cycle,'citiri/s',3)]};
 },'Cu A = 0,4 V și B = 2,8 V, compară captura B la 5, 30 și 45 µs. Apoi încearcă două conversii pe B cu 25 µs pe slot și urmărește atât eroarea, cât și rata de scanare.');

const muxModes=['Captură pe rând','Captură simultană cu S/H'];
const muxViews=['Semnale și eșantioane','Cronogramă de scanare'];
const muxWindowMs=250;
function muxRecord(s,index){
 const channel=index%s.channels+1,tour=Math.floor(index/s.channels);
 const sampleIndex=s.mode===muxModes[1]?tour*s.channels:index;
 const sampleTime=1000*sampleIndex/s.rate,slotTime=1000*index/s.rate;
 return {channel,tour,sampleTime,slotTime,value:Math.sin(tau*s.f*sampleIndex/s.rate)};
}
function muxScan(s){
 const index=Math.floor(s.cursor*s.rate/1000),active=muxRecord(s,index);
 const rows=Array.from({length:s.channels},(_,i)=>muxRecord(s,active.tour*s.channels+i));
 return {active,rows};
}
function muxPlot(s,active){
 const records=Array.from({length:Math.floor(s.rate*muxWindowMs/1000)+1},(_,i)=>muxRecord(s,i));
 const simultaneous=s.mode===muxModes[1];
 if(s.view===muxViews[1]){
  const slots=series(simultaneous?'Slot ADC':'Captură și slot ADC',records.map(r=>[r.slotTime,r.channel]),'point');
  const snapshot=series('Slot sondat',[[active.slotTime,active.channel]],'point');
  const captures=series('Capturi simultane',records.flatMap(r=>r.channel===1?
   Array.from({length:s.channels},(_,i)=>[r.sampleTime,i+1]):[]),'point');
  return {...chart('t (ms)','Număr canal',simultaneous?[captures,slots,snapshot]:[slots,snapshot],[0,muxWindowMs,.5,s.channels+.5]),grid:[5,1],yTicks:Array.from({length:s.channels},(_,i)=>i+1)};
 }
 const analog=series('Intrări identice',sample(0,muxWindowMs,t=>Math.sin(tau*s.f*t/1000),601),'dash');
 const converted=simultaneous?[series('Eșantioane comune tuturor canalelor',
  records.filter(r=>r.channel===1).map(r=>[r.sampleTime,r.value]),'point')]:
  Array.from({length:s.channels},(_,i)=>series('CH'+(i+1),records.filter(r=>r.channel===i+1).map(r=>[r.sampleTime,r.value]),'point'));
 return chart('t (ms)','U (V)',[analog,...converted,series('Captura asociată slotului sondat',[[active.sampleTime,active.value]],'point')],[0,muxWindowMs,-1.3,1.3]);
}
add('achizitie','digital','Achiziție multiplexată',
 'Urmărește canalele care ajung pe rând la un singur ADC. Compară capturarea pe rând cu o bancă ideală de eșantionare și menținere simultană (S/H). Cursorul selectează slotul ADC aflat în curs.',
 'fₛ/canal = f_conv/N   ·   T_scanare = N/f_conv   ·   Δt între sloturile ADC = 1/f_conv',
 ['Canale analogice','Multiplexor','Un ADC','Serii marcate în timp'],
 [select('mode','Mod de captură',muxModes[0],muxModes),select('view','Vizualizare',muxViews[0],muxViews),
  control('channels','Număr de canale',2,4,1,3),control('rate','Rată totală',24,240,6,72,'conv/s'),
  control('f','Frecvență semnal',2,30,1,9,'Hz'),control('cursor','Cursor în cronogramă',0,muxWindowMs,1,25,'ms')],
 s=>{
  const {active}=muxScan(s),perChannel=s.rate/s.channels,nyquist=perChannel/2;
  const simultaneous=s.mode===muxModes[1],slotPeriod=1000/s.rate,skew=simultaneous?0:(s.channels-1)*slotPeriod;
  const alias=Math.abs(s.f-Math.round(s.f/perChannel)*perChannel);
  const samplingNote=simultaneous?'S/H captează toate tensiunile la începutul turului. ADC primește valorile memorate, pe rând.':
   'Fiecare canal este capturat la începutul slotului său. Măsurarea de pe ultimul canal este decalată față de cea de pe primul.';
  const aliasNote=s.f===nyquist?' Semnalul este chiar la limita Nyquist pe canal.':
   s.f>nyquist?' Eșantioanele fiecărui canal sunt compatibile cu o frecvență aparentă de '+format(alias,4)+' Hz.':'';
  return {plot:muxPlot(s,active),note:samplingNote+aliasNote,design:{perChannel,skew,conversionRate:s.rate},
   metrics:[meter('Rată pe canal',perChannel,'S/s'),meter('Interval între sloturi ADC',slotPeriod,'ms'),
    meter('Interval între capturi pe același canal',1000/perChannel,'ms'),meter('Decalaj de captură CH1 → ultimul canal',skew,'ms'),
    meter('Frecvență Nyquist pe canal',nyquist,'Hz')],
   flowValues:[s.channels+' canale · '+format(s.f)+' Hz','CH'+active.channel,format(s.rate)+' conv/s',
    'CH'+active.channel+' · '+format(active.sampleTime,4)+' ms']};
 },'La patru canale și 240 conversii/s, urmărește un tur complet. Compară momentele de captură pentru CH1 și CH4. Mută apoi cursorul în al doilea tur ca să compari tensiunile memorate.');

const averageRate=100,averageDisturbance=18;
const averageViews=['Semnale în timp','Răspuns la treaptă','Câștig în frecvență'];
const averageMs=index=>1000*index/averageRate;
const averageCursor=s=>s.view===averageViews[1]?s.stepK:s.k;
function averageInput(s,index){
 if(s.view===averageViews[1])return index<0?0:1;
 return Math.sin(tau*s.f*index/averageRate)+s.noise*Math.sin(tau*averageDisturbance*index/averageRate);
}
function averageWindow(s,end){
 const samples=Array.from({length:s.n},(_,i)=>{
  const index=end-s.n+1+i;
  return {index,value:averageInput(s,index)};
 });
 const sum=samples.reduce((total,sample)=>total+sample.value,0);
 return {samples,sum,value:sum/s.n};
}
function averageGain(length,f){
 if(f===0)return 1;
 const angle=Math.PI*f/averageRate,numerator=Math.sin(length*angle);
 return Math.abs(numerator)<1e-14?0:Math.abs(numerator/(length*Math.sin(angle)));
}
function averageFrequencyPlot(s){
 const nyquist=averageRate/2;
 const zeros=Array.from({length:Math.floor(s.n/2)},(_,i)=>(i+1)*averageRate/s.n);
 const frequencies=new Set([...Array.from({length:501},(_,i)=>i/10),s.f,...zeros]);
 const response=[...frequencies].sort((a,b)=>a-b).map(f=>[f,averageGain(s.n,f)]);
 const traces=[series('Raport amplitudini',response),
  series('Componentă utilă',[[s.f,averageGain(s.n,s.f)]],'point'),
  series('Perturbație la '+averageDisturbance+' Hz',[[averageDisturbance,averageGain(s.n,averageDisturbance)]],'point')];
 if(zeros.length)traces.push(series('Zerouri ale filtrului',zeros.map(f=>[f,0]),'point'));
 return chart('f (Hz)','|H| (V/V)',traces,[0,nyquist,0,1.08]);
}
function averageTimePlot(s,k,window){
 const step=s.view===averageViews[1],firstIndex=-34,endIndex=step?45:150;
 const indices=Array.from({length:endIndex-firstIndex+1},(_,i)=>i+firstIndex);
 const traces=[
  series('Intrare',indices.map(i=>[averageMs(i),averageInput(s,i)]),step?'step':'dash'),
  series('Ieșire',indices.map(i=>[averageMs(i),averageWindow(s,i).value]),step?'step':'line'),
  series('Eșantioane din fereastră',window.samples.map(({index,value})=>[averageMs(index),value]),'point'),
  series('Media la cursor',[[averageMs(k),window.value]],'point')
 ];
 const [ymin,ymax]=step?[-.1,1.15]:[-2.1,2.1];
 const t0=averageMs(window.samples[0].index),t1=averageMs(k);
 return {...chart('t (ms)','U (V)',traces,[averageMs(firstIndex),averageMs(endIndex),ymin,ymax]),
  region:[[t0,ymin],[t0,ymax],[t1,ymax],[t1,ymin]]};
}
add('mediere','digital','Medie mobilă și întârziere',
 'Mută cursorul ca să vezi ce valori intră în media cauzală. Compară netezirea semnalului, răspunsul la o schimbare bruscă și frecvențele pe care filtrul le atenuează.',
 'y[k] = (1/N)·Σx[k−i], i = 0…N−1   ·   întârziere de grup = (N−1)/(2fₛ)',
 ['Intrare eșantionată','Fereastră cauzală','Sumă și împărțire la N','Ieșire'],
 [select('view','Vizualizare',averageViews[0],averageViews),
  control('n','Lungime fereastră',1,35,1,9,'eșant.'),
  {...control('f','Componentă utilă',.5,8,.5,2,'Hz'),when:s=>s.view!==averageViews[1]},
  {...control('noise','Amplitudine perturbație',0,1,.05,.55,'V'),when:s=>s.view===averageViews[0]},
  {...control('k','Eșantion sondat în semnal',0,150,1,40),when:s=>s.view===averageViews[0]},
  {...control('stepK','Eșantion sondat la treaptă',0,45,1,4),when:s=>s.view===averageViews[1]}],
 s=>{
  const step=s.view===averageViews[1],frequency=s.view===averageViews[2];
  const k=averageCursor(s),window=frequency?null:averageWindow(s,k);
  const delay=averageMs((s.n-1)/2);
  const note=step?'Înainte de treaptă, intrarea este zero. La t = 0, ieșirea urcă la 1/N V și atinge 1 V la '+format(averageMs(s.n-1))+' ms.':
   frequency?'Urmărește câștigul la frecvența utilă și la 18 Hz. Întârzierea de grup descrie faza acolo unde răspunsul filtrului este nenul.':
    'Fereastra colorată include doar eșantionul curent și citirile anterioare. Sinusoidele sunt definite și înainte de t = 0.';
  const metrics=[meter('Întârziere de grup',delay,'ms')];
  if(step)metrics.push(meter('Prima valoare după treaptă',1/s.n,'V',6),meter('Timp până la 1 V',averageMs(s.n-1),'ms'));
  else metrics.push(meter('Raport amplitudine la 18 Hz',averageGain(s.n,averageDisturbance)),
   meter('Raport la frecvența utilă',averageGain(s.n,s.f)));
  if(!frequency)metrics.push(meter('Ieșire la cursor',window.value,'V',6));
  if(frequency&&s.n>1)metrics.push(meter('Primul zero',averageRate/s.n,'Hz'));
  return {plot:frequency?averageFrequencyPlot(s):averageTimePlot(s,k,window),note,metrics,
   flowValues:[format(averageRate)+' eșantioane/s','N = '+s.n,'Pondere = 1/'+s.n,
    frequency?'Întârziere '+format(delay)+' ms':'y['+k+'] = '+format(window.value,5)+' V']};
 },'Compară N = 1 cu N = 9. La treaptă, urmărește prima creștere și timpul până la 1 V. În frecvență, compară componenta utilă cu perturbația de 18 Hz.');

const nominal=(x,unit)=>format(x,5)+' '+unit;
const zDivide=([a,b],[c,d])=>[(a*c+b*d)/(c*c+d*d),(b*c-a*d)/(c*c+d*d)];
const zSum=([a,b],[c,d])=>[a+c,b+d];
const zAbs=([a,b])=>Math.hypot(a,b);
const zInverse=z=>zDivide([1,0],z);
const zParallel=(a,b)=>zInverse(zSum(zInverse(a),zInverse(b)));
const lcrModes=['Rezistență','Inductanță','Capacitate'];
const lcrConnections=['LCR direct','Voltmetru–ampermetru în aval','Voltmetru–ampermetru în amonte'];
const lcrViews=['Abatere în frecvență','Impedanța în plan complex'];
const lcrFrequencyLimits=[100,2000];
function lcrReading(s,f){
 const w=tau*f, r=s.mode===lcrModes[0], l=s.mode===lcrModes[1];
 const z=r?[s.r,0]:l?[s.loss,w*s.l/1000]:zInverse([1/(1000*s.leak),w*s.c/1e6]);
 const parallel=zParallel(z,[1000*s.rv,0]),up=zSum(z,[s.ra,0]);
 const iDown=s.v/zAbs(zSum(parallel,[s.ra,0]));
 const asValue=mag=>r?mag:l?1000*mag/w:1e6/(w*mag);
 const [re,im]=z,admittance=r||l?null:zInverse(z);
 const direct=r?re:l?1000*im/w:1e6*admittance[1]/w;
 const reading=(impedance,voltage,current)=>{
  const magnitude=zAbs(impedance);
  return {z:impedance,voltage,current,magnitude,
   phase:Math.atan2(impedance[1],impedance[0])*180/Math.PI,estimate:asValue(magnitude)};
 };
 const ports=[reading(z,s.v,s.v/zAbs(z)),reading(parallel,iDown*zAbs(parallel),iDown),reading(up,s.v,s.v/zAbs(up))];
 return {ports,direct,admittance};
}

function lcrComplexPlot(s,ports,selectedIndex){
 const actual=ports[0].z,[re,im]=ports[selectedIndex].z;
 const extent=1.15*Math.max(...ports.map(port=>port.magnitude));
 const range=s.mode===lcrModes[0]?[0,extent,-extent/2,extent/2]:
  s.mode===lcrModes[1]?[0,extent,0,extent]:[0,extent,-extent,0];
 const traces=[];
 if(selectedIndex!==0)traces.push({...series('Impedanța elementului',[[0,0],actual],'dash'),color:'#a8ccff'});
 const label=selectedIndex===0?'Impedanța elementului':'Impedanța văzută de perechea V–A';
 if(im!==0)traces.push({...series('Proiecții pe axe',[[re,0],[re,im],[0,im]],'dash'),color:'#f3d577'});
 traces.push({...series(label,[[0,0],[re,im]]),color:'#93edcf'},
  {...series('Capătul vectorului',[[re,im]],'point'),color:'#93edcf'});
 return {...chart('Re(Z) (Ω)','Im(Z) (Ω)',traces,range),square:true};
}

function lcrErrorPlot(s,reading){
 const [low,high]=lcrFrequencyLimits;
 const frequencies=new Set([...sample(low,high,f=>f).map(([f])=>f),s.f]);
 const data=[...frequencies].sort((a,b)=>a-b).map(f=>[f,lcrReading(s,f)]);
 const error=(result,index)=>100*(result.ports[index].estimate/result.direct-1);
 return chart('f (Hz)','Abatere față de LCR (%)',[
  series('U/I · aval',data.map(([f,point])=>[f,error(point,1)])),
  series('U/I · amonte',data.map(([f,point])=>[f,error(point,2)])),
  series('LCR · referința modelului',[[low,0],[high,0]],'dash'),
  series('La frecvența selectată',[[s.f,error(reading,1)],[s.f,error(reading,2)]],'point')
 ]);
}

add('lcr','circuit','Măsurare directă LCR și estimare U/I',
 'Compară citirea unui LCR ideal, care folosește modulul și faza, cu estimarea din două valori efective U și I. Pentru L și C, estimarea U/I presupune o reactanță pură. Modelul poate include rezistență serie la bobină și scurgeri paralele la condensator.',
 'Z = |Z|(cos φ + j sin φ)  ·  Lₛ = Im(Z)/ω  ·  Cₚ = Im(1/Z)/ω  ·  |Z| = Uᵣₘₛ/Iᵣₘₛ',
 ['Excitație sinusoidală de test','Element R, L sau C','Citirea instrumentelor','Valoare estimată'],
 [select('connection','Montaj afișat',lcrConnections[0],lcrConnections),select('mode','Element',lcrModes[2],lcrModes),
  select('view','Vizualizare',lcrViews[0],lcrViews),{...control('r','Rezistență',10,5000,10,470,'Ω'),when:s=>s.mode===lcrModes[0]},
  {...control('l','Inductanță',5,200,5,50,'mH'),when:s=>s.mode===lcrModes[1]},
  {...control('loss','Rezistența serie a bobinei',0,200,1,25,'Ω'),when:s=>s.mode===lcrModes[1]},
  {...control('c','Capacitate',.1,10,.1,1,'µF'),when:s=>s.mode===lcrModes[2]},
  {...control('leak','Rezistență de scurgere',1,1000,1,100,'kΩ'),when:s=>s.mode===lcrModes[2]},
  control('f','Frecvență de test',lcrFrequencyLimits[0],lcrFrequencyLimits[1],25,400,'Hz'),control('v','Excitație efectivă',.1,5,.1,1,'V'),
  control('rv','Rezistență voltmetru',1,100,1,10,'kΩ'),control('ra','Rezistență ampermetru',0,100,1,10,'Ω')],
 s=>{
  const reading=lcrReading(s,s.f),{ports,direct,admittance}=reading,[element,down,up]=ports;
  const modeIndex=lcrModes.indexOf(s.mode),selectedIndex=lcrConnections.indexOf(s.connection);
  const unit=['Ω','mH','µF'][modeIndex],measured=ports[selectedIndex];
  const directMode=selectedIndex===0,complex=s.view===lcrViews[1];
  const readings=({voltage,current})=>nominal(voltage,'V')+' · '+nominal(1000*current,'mA');
  const notes=[directMode?'LCR-ul ideal obține impedanța din modul și fază. Raportul U/I folosit singur păstrează doar modulul.':
   selectedIndex===1?'În aval, voltmetrul citește tensiunea pe element. Ampermetrul include curentul prin voltmetru.':
    'În amonte, voltmetrul include căderea de pe ampermetru. Ampermetrul citește curentul prin element.'];
  if(complex&&!directMode)notes.push('Vectorul este calculat din model. Cele două instrumente din montaj citesc valori efective.');
  const raw=directMode?'|Z| = '+nominal(element.magnitude,'Ω')+' · φ = '+signed(element.phase,3)+'°':readings(measured);
  const result=directMode?direct:measured.estimate;
  const metrics=[meter('Indicație directă LCR',direct,unit),meter('Estimare U/I în configurația curentă',measured.estimate,unit),
   meter('Estimare aval',down.estimate,unit),meter('Estimare amonte',up.estimate,unit),
   meter('U și I în aval',readings(down)),meter('U și I în amonte',readings(up)),meter('Fază U față de I la bornele elementului',element.phase,'°')];
  return {plot:complex?lcrComplexPlot(s,ports,selectedIndex):lcrErrorPlot(s,reading),metrics,note:notes.join(' '),
   lcr:{element,measured,unit,direct,admittance,directMode,modeIndex},
   flowValues:[nominal(s.v,'V RMS')+' · '+nominal(s.f,'Hz'),s.mode,raw,nominal(result,unit)]};
 },'Încearcă bobina de 50 mH cu 100 Ω în serie. Compară calculul cu fază și estimarea din U/I. Treci apoi în aval și în amonte, păstrând aceeași bobină. Repetă cu un condensator cu pierderi.');

function acBridgeReading(s,kind,f=s.f,coil=s){
 const w=tau*f,c=s.cs/1e6,cap=kind==='De Sauty',hay=kind==='Hay';
 const reference=hay?[s.rs,-1/(w*c)]:zInverse([1/s.rs,w*c]);
 const unknown=cap?zInverse([1/s.rx,w*s.cx/1e6]):[coil.rx,w*coil.lx/1000];
 const lowerLeft=[s.r2,0],rightResistor=[hay?s.r3:s.r4,0];
 const upperRight=cap?reference:rightResistor,lowerRight=cap?rightResistor:reference;
 const left=zDivide(lowerLeft,zSum(unknown,lowerLeft)).map(value=>value*s.v);
 const right=zDivide(lowerRight,zSum(upperRight,lowerRight)).map(value=>value*s.v);
 const delta=left.map((value,i)=>{
  const difference=value-right[i];
  return Math.abs(difference)<1e-12?0:difference;
 });
 return {left,right,delta,magnitude:zAbs(delta)};
}

function acBridgeMetrics(reading){
 const [re,im]=reading.delta;
 return [meter('Modulul diferenței',1000*reading.magnitude,'mV'),
  meter('Componenta reală',signed(1000*re,5)+' mV'),meter('Componenta imaginară',signed(1000*im,5)+' mV')];
}

function acExcitation(s){
 return format(s.v)+' V RMS · '+format(s.f)+' Hz';
}

function acBridgePlot(s,at,high){
 const reading=at(s.f),[re,im]=reading.delta.map(value=>1000*value);
 if(s.view===acBridgeViews[1]){
  const extent=s.v*1000;
  return {...chart('Re(ΔV) (mV)','Im(ΔV) (mV)',[
   {...series('Componenta reală',[[0,0],[re,0]],'dash'),color:acBridgeColors.left},
   {...series('Componenta imaginară',[[re,0],[re,im]],'dash'),color:acBridgeColors.right},
   {...series('Fazorul ΔV',[[0,0],[re,im]]),color:acBridgeColors.delta},
   {...series('Citirea detectorului',[[re,im]],'point'),color:acBridgeColors.delta}
  ],[-extent,extent,-extent,extent]),square:true};
 }
 if(s.view===acBridgeViews[2]){
  const period=1000/s.f,peak=s.v*Math.SQRT2;
  const wave=([real,imaginary])=>sample(0,period,t=>{
   const angle=tau*t/period;
   return Math.SQRT2*(real*Math.cos(angle)-imaginary*Math.sin(angle));
  });
  return chart('t (ms)','Tensiune instantanee (V)',[
   {...series('Nodul stâng',wave(reading.left)),color:acBridgeColors.left},
   {...series('Nodul drept',wave(reading.right),'dash'),color:acBridgeColors.right},
   {...series('Diferența instantanee',wave(reading.delta)),color:acBridgeColors.delta}
  ],[0,period,-peak,peak]);
 }
 const samples=sample(100,high,f=>f).map(([f])=>[f,at(f)]);
 return chart('f (Hz)','Diferența fazorială (mV RMS)',[
  {...series('Re(ΔV)',samples.map(([f,value])=>[f,1000*value.delta[0]])),color:acBridgeColors.left},
  {...series('Im(ΔV)',samples.map(([f,value])=>[f,1000*value.delta[1]]),'dash'),color:acBridgeColors.right},
  {...series('|ΔV|',samples.map(([f,value])=>[f,1000*value.magnitude])),color:acBridgeColors.delta},
  {...series('Modul la frecvența aleasă',[[s.f,1000*reading.magnitude]],'point'),color:acBridgeColors.delta}
 ]);
}

function acBridgeNote(s){
 if(s.view===acBridgeViews[1])return 'Nulul este în origine. Folosește Încadrează toate curbele pentru a vedea un dezechilibru mic pe aceleași scări ale axelor.';
 if(s.view===acBridgeViews[2])return 'La echilibru, sinusoidele din cele două noduri se suprapun. Detectorul citește diferența lor instantanee.';
 return 'Componentele reală și imaginară sunt raportate la faza generatorului. Nulul cere ca ambele componente să fie zero la aceeași frecvență.';
}

add('punte-ca','circuit','Punțile Maxwell–Wien și De Sauty',
 'Compară două divizoare de impedanță și reglează etalonul până la nul. Varianta didactică De Sauty din fișa lucrării folosește modele cu rezistențe de pierderi în paralel cu condensatoarele.',
 'Maxwell–Wien: Lₓ = R₂R₄Cs, Rₓ = R₂R₄/Rs   ·   De Sauty: Cₓ = Cs·R₄/R₂, Rₓ = Rs·R₂/R₄',
 ['Sursă de c.a.','Braț cu element necunoscut','Braț cu etalon reglabil','Detector ΔV'],
 [select('mode','Punte','Maxwell–Wien',['Maxwell–Wien','De Sauty']),select('view','Grafic',acBridgeViews[0],acBridgeViews),
  control('r2','Braț R₂',100,2000,10,500,'Ω'),control('r4','Braț R₄',100,2000,10,500,'Ω'),
  control('rs','Etalon Rs',100,10000,10,1000,'Ω'),control('cs','Etalon Cs',.01,2,.01,.25,'µF'),
  control('rx','Rezistența necunoscută Rₓ',10,5000,10,500,'Ω'),
  {...control('lx','Inductanța necunoscută Lₓ',5,250,5,50,'mH'),when:s=>s.mode==='Maxwell–Wien'},
  {...control('cx','Capacitatea necunoscută Cₓ',.01,2,.01,.4,'µF'),when:s=>s.mode==='De Sauty'},
  control('v','Excitație efectivă',.5,5,.5,2,'V'),control('f','Frecvență',100,2500,25,1000,'Hz')],
 s=>{
  const cap=s.mode==='De Sauty',at=f=>acBridgeReading(s,s.mode,f),reading=at(s.f);
  const x=cap?s.cs*s.r4/s.r2:s.r2*s.r4*s.cs/1000,r=cap?s.rs*s.r2/s.r4:s.r2*s.r4/s.rs;
  return {plot:acBridgePlot(s,at,2500),note:acBridgeNote(s),
   flowValues:[acExcitation(s),cap?format(s.cx)+' µF · '+format(s.rx)+' Ω':format(s.lx)+' mH · '+format(s.rx)+' Ω',
    format(s.rs)+' Ω · '+format(s.cs)+' µF',format(1000*reading.magnitude,4)+' mV'],
   metrics:[...acBridgeMetrics(reading),meter(cap?'Cₓ calculată pentru nul':'Lₓ calculată pentru nul',x,cap?'µF':'mH'),
    meter('Rₓ calculată pentru nul',r,'Ω')]};
 },'În Maxwell–Wien, reglează etalonul la Rs = 500 Ω și Cs = 0,20 µF pentru bobina de 50 mH cu 500 Ω. În De Sauty, cu brațe R₂ și R₄ egale, potrivește valorile etalonului cu ale modelului necunoscut.');

const differenceViews=['Ieșire și contribuții','Intrări V₁ și V₂','Reziduu de mod comun','Efectul abaterii raportului'];
const differenceRatioLimits=[-12,12];
const differenceInputResistance=10; // kΩ
const differenceColors={useful:'#93edcf',residue:'#ffab91',output:'#a8ccff'};

function differenceGains(ratio,mismatch){
 const error=mismatch/100,g2=ratio*(1+error);
 const ac=ratio*error/(1+g2),ad=ratio+ac/2;
 return {g2,ac,ad};
}

function differencePoint(s,t,gains=differenceGains(s.ratio,s.mismatch)){
 const {g2,ac,ad}=gains;
 const difference=s.diff*Math.sin(tau*2*t),common=s.cm*Math.sin(tau*6*t);
 const invertingInput=common-difference/2,noninvertingInput=common+difference/2;
 const useful=ad*difference,residue=ac*common,linear=useful+residue;
 const output=clamp(linear,-s.lim,s.lim);
 const plusNode=noninvertingInput*g2/(1+g2),minusNode=(s.ratio*invertingInput+output)/(1+s.ratio);
 return {difference,common,invertingInput,noninvertingInput,useful,residue,linear,output,plusNode,minusNode};
}

function differencePlot(s,gains,probe){
 if(s.view===differenceViews[3]){
  const [low,high]=differenceRatioLimits;
  const at=mismatch=>1000*differenceGains(s.ratio,mismatch).ac*s.cm;
  return chart('Abaterea raportului (%)','Reziduu la vârful pozitiv al Vcm (mV)',[
   series('Nivel zero',[[low,0],[high,0]],'dash'),
   {...series('Contribuția de mod comun',sample(low,high,at)),color:differenceColors.residue},
   {...series('Abaterea aleasă',[[s.mismatch,at(s.mismatch)]],'point'),color:differenceColors.output}
  ],[low,high,-400,400]);
 }
 const points=sample(0,1000,ms=>differencePoint(s,ms/1000,gains),601);
 const trace=(label,key,mode='line',color,scale=1)=>({...series(label,points.map(([ms,p])=>[ms,p[key]*scale]),mode),color});
 const atProbe=(key,color,scale=1)=>({...series('Citire la '+format(s.probe)+' ms',[[s.probe,probe[key]*scale]],'point'),color});
 if(s.view===differenceViews[1]){
  return chart('Timp (ms)','Tensiune la intrare (V)',[
   trace('V₁','invertingInput','line',differenceColors.output),
   trace('V₂','noninvertingInput','dash',differenceColors.useful),
   series('Citiri la '+format(s.probe)+' ms',[[s.probe,probe.invertingInput],[s.probe,probe.noninvertingInput]],'point')
  ],[0,1000,-3.6,3.6]);
 }
 if(s.view===differenceViews[2]){
  return chart('Timp (ms)','Contribuție de mod comun (mV)',[
   trace('Acm × Vcm înainte de limitare','residue','line',differenceColors.residue,1000),
   atProbe('residue',differenceColors.residue,1000)
  ],[0,1000,-50,50]);
 }
 const traces=[
  trace('Ad × Vd','useful','dash',differenceColors.useful),
  trace('Acm × Vcm','residue','dash',differenceColors.residue)
 ];
 if(points.some(([,p])=>p.output!==p.linear)||probe.output!==probe.linear){
  traces.push(trace('Sumă înainte de limitare','linear','dash','#e9aee7'));
 }
 traces.push(trace('Ieșirea amplificatorului','output','line',differenceColors.output),atProbe('output',differenceColors.output));
 return chart('Timp (ms)','Tensiune la ieșire (V)',traces,[0,1000,-s.lim*1.1,s.lim*1.1]);
}

function differenceNote(view){
 if(view===differenceViews[1])return 'V₁ și V₂ au aceeași componentă de mod comun. Diferența V₂ − V₁ are 2 Hz, iar componenta comună are 6 Hz.';
 if(view===differenceViews[2])return 'Reziduul este Acm × Vcm înainte de limitare. Scara implicită rămâne ±50 mV. Pentru amplitudini mai mari, alege Încadrează toate curbele.';
 if(view===differenceViews[3])return 'Pentru o valoare pozitivă a tensiunii comune, semnul contribuției urmărește semnul abaterii. La rapoarte egale contribuția este zero în model.';
 return 'Contribuțiile diferențială și de mod comun se adună înainte de limitare. Când suma depășește excursia admisă, ieșirea se plafonează.';
}

add('ao-dif','conditioning','Amplificator diferențial cu patru rezistențe',
 'Urmărește semnalele în cele două ramuri și la ieșire. Modelul folosește un AO ideal cu excursie limitată și rezistențe de intrare de 10 kΩ, iar rapoartele se schimbă prin Rf₁ și Rf₂.',
 'Vd = V₂ − V₁   ·   Vcm = (V₁ + V₂)/2   ·   Vₒ,lin = Ad·Vd + Acm·Vcm',
 ['Două intrări V₁ și V₂','Două perechi de rezistențe','Sumă înainte de limitare','Ieșire'],
 [select('view','Grafic',differenceViews[0],differenceViews),control('probe','Cursor de măsurare',0,1000,1,125,'ms'),
  control('ratio','Raport Rf₁ / Rin₁',1,10,.1,3),control('mismatch','Abaterea relativă a raportului Rf₂ / Rin₂',...differenceRatioLimits,.1,3,'%'),
  control('diff','Amplitudine diferențială de vârf',0,1,.01,.15,'V'),control('cm','Amplitudine comună de vârf',0,3,.05,1,'V'),
  control('lim','Excursie maximă',1,10,.5,5,'V')],
 s=>{
  const gains=differenceGains(s.ratio,s.mismatch),probe=differencePoint(s,s.probe/1000,gains);
  const {g2,ad,ac}=gains;
  return {plot:differencePlot(s,gains,probe),note:differenceNote(s.view),
   flowValues:[format(probe.invertingInput,5)+' V · '+format(probe.noninvertingInput,5)+' V',
    format(s.ratio)+' și '+format(g2,5),signed(probe.linear,5)+' V',signed(probe.output,5)+' V'],
   metrics:[meter('Câștig diferențial',ad,'V/V',6),meter('Câștig de mod comun',signed(ac,6)+' V/V'),
    meter('Reziduu de mod comun la vârf',1000*Math.abs(ac*s.cm),'mV'),
    meter('CMRR al modelului liniar',ac===0?'∞ (ideal)':nominal(20*Math.log10(Math.abs(ad/ac)),'dB'))]};
 },'Setează diferența la 0 V și păstrează amplitudinea comună de 1 V. Compară abateri de 0%, +3% și −3%, apoi mută cursorul și citește valorile instantanee în schemă.');

const dot=(a,b)=>a.reduce((sum,value,i)=>sum+value*b[i],0);
const vectorRms=values=>Math.sqrt(dot(values,values)/values.length);

function cholesky(matrix){
 const size=matrix.length,l=Array.from({length:size},()=>new Float64Array(size));
 for(let i=0;i<size;i++){
  for(let j=0;j<=i;j++){
   let x=matrix[i][j];
   for(let k=0;k<j;k++)x-=l[i][k]*l[j][k];
   l[i][j]=i===j?Math.sqrt(x):x/l[j][j];
  }
 }
 return l;
}
function solveCholesky(l,b){
 const size=l.length,x=new Float64Array(size);
 for(let i=0;i<size;i++){
  let value=b[i];
  for(let k=0;k<i;k++)value-=l[i][k]*x[k];
  x[i]=value/l[i][i];
 }
 for(let i=size-1;i>=0;i--){
  let value=x[i];
  for(let k=i+1;k<size;k++)value-=l[k][i]*x[k];
  x[i]=value/l[i][i];
 }
 return x;
}
function eitFactor(count,edges,profile){
 const ground=count-1,matrix=Array.from({length:ground},()=>new Float64Array(ground));
 for(const [a,b] of edges){
  const g=1+(profile[a]+profile[b])/2;
  if(a<ground)matrix[a][a]+=g;
  if(b<ground)matrix[b][b]+=g;
  if(a<ground&&b<ground){matrix[a][b]-=g;matrix[b][a]-=g;}
 }
 return cholesky(matrix);
}
function eitPotentials(factor,electrodes,drive){
 const plus=electrodes[drive],minus=electrodes[(drive+1)%electrodes.length];
 const source=new Float64Array(factor.length);
 if(plus<source.length)source[plus]=1;
 if(minus<source.length)source[minus]=-1;
 return [...solveCholesky(factor,source),0];
}

let eitReference;
function makeEitReference(){
 const nodes=[],radius=6,lookup=new Map();
 for(let y=-radius;y<=radius;y++){
  for(let x=-radius;x<=radius;x++){
   if(x*x+y*y>radius*radius)continue;
   lookup.set(x+','+y,nodes.length);nodes.push([x,y]);
  }
 }
 const edges=[];
 nodes.forEach(([x,y],a)=>{
  for(const key of [(x+1)+','+y,x+','+(y+1)]){
   if(lookup.has(key))edges.push([a,lookup.get(key)]);
  }
 });
 const contactCoords=[[6,0],[4,4],[0,6],[-4,4],[-6,0],[-4,-4],[0,-6],[4,-4]];
 const electrodes=contactCoords.map(([x,y])=>lookup.get(x+','+y));
 const n=electrodes.length,base=eitFactor(nodes.length,edges,nodes.map(()=>0));
 const potentials=electrodes.map((_,drive)=>eitPotentials(base,electrodes,drive));
 const voltage=(field,pair)=>field[electrodes[pair]]-field[electrodes[(pair+1)%n]];
 const rows=[];
 for(let drive=0;drive<n;drive++){
  for(let pair=0;pair<n;pair++){
   const distance=(pair-drive+n)%n;
   if(distance<=1||distance===n-1)continue;
   const jacobian=new Float64Array(nodes.length);
   for(const [a,b] of edges){
    const u=potentials[drive],v=potentials[pair];
    const derivative=-(u[a]-u[b])*(v[a]-v[b])/2;
    jacobian[a]+=derivative;jacobian[b]+=derivative;
   }
   rows.push({drive,pair,jacobian,baseline:voltage(potentials[drive],pair),id:rows.length});
  }
 }
 const sensitivityScale=Math.max(...rows.map(row=>Math.max(...Array.from(row.jacobian,Math.abs))));
 return {nodes,edges,electrodes,rows,voltage,sensitivityScale};
}
function runEit(s){
 const ref=eitReference||(eitReference=makeEitReference()),drive=s.drive-1;
 const truth=ref.nodes.map(([x,y])=>(x-s.x)**2+(y-s.y)**2<=s.radius**2?s.contrast/100:0);
 const rows=s.mode==='Scanare completă'?ref.rows:ref.rows.filter(row=>row.drive===drive);
 const factor=eitFactor(ref.nodes.length,ref.edges,truth),potentials=new Map();
 for(const drive of new Set(rows.map(row=>row.drive)))potentials.set(drive,eitPotentials(factor,ref.electrodes,drive));
 const clean=rows.map(row=>ref.voltage(potentials.get(row.drive),row.pair)-row.baseline);
 const measured=clean.map((value,i)=>{
  const n=rows[i].id+1;
  return value+.001*s.noise*(.7*Math.sin(n*2.39996)+.3*Math.cos(n*1.133));
 });
 const jac=rows.map(row=>row.jacobian);
 const gram=jac.map(a=>Float64Array.from(jac,b=>dot(a,b)));
 const diagonal=Math.max(...gram.map((row,i)=>row[i]));
 const relative={'Slabă':.001,'Medie':.02,'Puternică':.15}[s.regularization];
 for(let i=0;i<gram.length;i++)gram[i][i]+=relative*diagonal;
 const w=solveCholesky(cholesky(gram),measured);
 const reconstruction=truth.map((_,i)=>jac.reduce((sum,row,j)=>sum+row[i]*w[j],0));
 const calculated=jac.map(row=>dot(row,reconstruction));
 return {ref,rows,drive,truth,measured,clean,calculated,reconstruction};
}
function eitPairName(index){
 return 'E'+(index+1)+'–E'+((index+1)%8+1);
}
const eitViews=['Conductivitate și reconstrucție','Sensibilitatea citirii'];
add('eit','medical','Tomografie de impedanță electrică · EIT',
 'Mută o incluziune într-o secțiune sintetică cu opt electrozi. Rețeaua calculează variațiile tensiunilor la periferie. Reconstrucția estimează din aceste variații unde s-a schimbat conductivitatea.',
 'Date: ΔU = U − U₀   ·   Reconstrucție: Δσ̂ = Jᵀ(JJᵀ + λI)⁻¹ΔU',
 ['Pereche de excitație','Rețea conductivă','Tensiuni la periferie','Reconstrucție diferențială'],
 [select('view','Hărți afișate',eitViews[0],eitViews),select('mode','Achiziție','Scanare completă',['O singură excitație','Scanare completă']),control('drive','Pereche de excitație observată',1,8,1,1),
  control('reading','Citire în excitația observată',1,5,1,1),control('x','Poziția orizontală',-4,4,1,2),control('y','Poziția verticală',-4,4,1,1),control('radius','Raza incluziunii',1,3,.5,2),
  control('contrast','Variația conductivității',-30,30,1,24,'%'),control('noise','Amplitudinea perturbației',0,2,.1,0,'miimi u.a.'),
  select('regularization','Regularizare','Medie',['Slabă','Medie','Puternică'])],
 s=>{
  const e=runEit(s);
  const readings=e.rows.filter(row=>row.drive===e.drive);
  const selected=readings[s.reading-1],index=e.rows.indexOf(selected);
  const channel=values=>values.map((v,i)=>[i+1,1000*v]);
  const plot=chart('Canal de citire','Diferență de tensiune (miimi u.a.)',[
   series('Diferență măsurată',channel(e.measured),'point'),
   series('Diferență prezisă de reconstrucție',channel(e.calculated)),
   series('Zero',[[1,0],[e.rows.length,0]],'dash'),
   {...series('Canal evidențiat',[[index+1,1000*e.measured[index]]],'point'),color:'#f3d577'}
  ]);
  plot.pointLabels=e.rows.map(row=>'Excitație '+eitPairName(row.drive)+' · Citire '+eitPairName(row.pair));
  const location=e.ref.nodes.findIndex(([x,y])=>x===s.x&&y===s.y);
  const status=s.mode==='Scanare completă'?'8 perechi de excitație, 40 de citiri cu perechi reciproce incluse.':'O pereche de excitație și 5 citiri de tensiune.';
  const dataError=1000*vectorRms(e.measured.map((v,i)=>v-e.calculated[i]));
  const mapError=100*vectorRms(e.truth.map((v,i)=>v-e.reconstruction[i]));
  const delta=1000*e.measured[index];
  const showSensitivity=s.view===eitViews[1];
  const sensitivity=showSensitivity?{values:selected.jacobian,scale:e.ref.sensitivityScale,location,
   linear:1000*dot(selected.jacobian,e.truth),clean:1000*e.clean[index]}:null;
  const note=showSensitivity?' Harta sensibilității arată semnul și modulul răspunsului local în aproximația liniară. Scara folosește maximul comun al tuturor perechilor.':
   ' Regularizarea penalizează amplitudinea contrastului reconstruit. Eroarea hărții compară reconstrucția cu secțiunea setată, cunoscută în simulare.';
  return {plot,note:status+note,flowValues:[eitPairName(e.drive),signed(s.contrast,2)+'%',format(delta,4)+' miimi u.a.',
    format(100*e.reconstruction[location],3)+'% în centru'],
   metrics:[meter('Pereche de excitație evidențiată',eitPairName(e.drive)),
    meter('Perechi de citire pentru această excitație',readings.map(row=>eitPairName(row.pair)).join(', ')),
    meter('Pereche de citire evidențiată',eitPairName(selected.pair)),
    meter('Citiri folosite',e.rows.length),meter('Nivel RMS al diferențelor',1000*vectorRms(e.measured),'miimi u.a.'),
    meter('Diferență RMS date–model',dataError,'miimi u.a.'),meter('Eroare RMS a hărții',mapError,'p.p.'),
    meter('Estimare în centrul incluziunii',100*e.reconstruction[location],'%'),
    ...(sensitivity?[meter('ΔU liniar pentru incluziunea setată',sensitivity.linear,'miimi u.a.',4),
     meter('ΔU fără perturbație',sensitivity.clean,'miimi u.a.',4),meter('ΔU măsurat pe canal',delta,'miimi u.a.',4)]:[])],
   eit:{nodes:e.ref.nodes,electrodes:e.ref.electrodes,truth:e.truth,estimate:e.reconstruction,drive:e.drive,readPair:selected.pair,sensitivity,
    readout:{channel:index+1,total:e.rows.length,baseline:1000*selected.baseline,
     voltage:1000*selected.baseline+delta,delta,predicted:1000*e.calculated[index]}}};
 },'Păstrează incluziunea fixă și compară o singură excitație cu scanarea completă. Mută incluziunea spre margine. Adaugă o perturbație și compară regularizarea slabă cu cea puternică.');

