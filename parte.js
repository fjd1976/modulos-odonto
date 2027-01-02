// Parte quirúrgico en sillón odontológico: formulario, vista previa, impresión y PDF.
// Todo se arma en el equipo del odontólogo. Lo que se completa acá NO se manda al servidor, al Drive ni a la planilla:
// queda solo en este equipo (localStorage), separado por profesional y por caso, y se puede borrar desde el formulario.
// Los casos de quirófano no llevan este parte: usan el de quirófano.

// Prácticas que se pueden marcar (códigos de la planilla PRACTICAS ODONTO).
var PRACT={'03.05.14':'Cierre de fístula oral de seno maxilar (bucoantral)','03.07.01':'Incisión y drenaje de lesión de origen dentario','03.07.06':'Biopsia de encía, sutura de encía',
'03.10.08':'Drenaje, sutura o biopsia de labio','03.11.05':'Lengua: drenaje, cuerpo extraño, frenillo, sutura o biopsia','72.08.00':'Restauración con ionómero vítreo en permanentes',
'72.09.00':'Restauración simple con resina','72.11.00':'Restauración compuesta con resina','73.01.00':'Conducto unirradicular','73.02.00':'Conducto multirradicular',
'77.04.00':'Tratamiento pulpar en temporarios','77.06.01':'Reducción de luxación con inmovilización, 6 a 12 años','77.06.02':'Reimplante por avulsión con inmovilización, 6 a 12 años',
'77.06.03':'Fractura de esmalte, 6 a 12 años','77.06.04':'Fractura amelodentinaria, 6 a 12 años','77.06.07':'Restauración de temporarios con ionómero, 6 a 12 años',
'77.06.08':'Traumatismo dentario: concusión, intrusión, subluxación','77.06.09':'Fractura amelodentaria con exposición pulpar','80.01.00':'Extracción de diente o resto radicular simple',
'80.01.10':'Exodoncia con odontosección','80.02.00':'Plástica de comunicación bucosinusal','80.03.00':'Biopsia por punción, aspiración o escisión','80.04.00':'Alveolectomía por zona, osteoplastía',
'80.05.00':'Reimplante dentario, mayores de 14 años','80.06.00':'Incisión y drenaje de abscesos, vía intraoral','80.09.00':'Extracción con retención mucosa','80.10.00':'Extracción con retención ósea',
'80.11.00':'Liberación de dientes retenidos','80.12.00':'Apicectomía','80.42.00':'Resección de bridas o frenillos','80.43.00':'Tratamiento de fracturas dentoalveolares',
'80.44.10':'Tratamiento de heridas de tejidos blandos','80.45.00':'Exodoncias múltiples con osteoplastía','80.47.00':'Resección de tumores o quistes con anestesia local',
'80.51.00':'Incisión y drenaje de abscesos, vía extraoral','80.59.00':'Sutura','80.60.00':'Tratamiento de hemorragia','80.61.00':'Tratamiento de pericoronaritis','80.62.00':'Tratamiento de alveolitis',
'81.05.00':'Reducción de luxación mandibular'};
// Diagnósticos CIE-10 más comunes. Si no está, se elige "Otro" y se escribe.
var CIE={'D10.3':'Tumor benigno de otras partes de la boca','K00.1':'Dientes supernumerarios','K01.0':'Dientes incluidos','K01.1':'Dientes impactados','K02.1':'Caries de la dentina','K02.9':'Caries dental, no especificada',
'K04.0':'Pulpitis','K04.1':'Necrosis de la pulpa','K04.4':'Periodontitis apical aguda originada en la pulpa','K04.5':'Periodontitis apical crónica','K04.6':'Absceso periapical con fístula','K04.7':'Absceso periapical sin fístula',
'K04.8':'Quiste radicular','K05.3':'Periodontitis crónica','K08.3':'Raíz dental retenida','K09.0':'Quistes originados por el desarrollo de los dientes','K10.3':'Alveolitis del maxilar','K12.2':'Celulitis y absceso de boca',
'Q38.1':'Anquiloglosia','S01.5':'Herida del labio y de la cavidad bucal','S02.4':'Fractura del malar y del hueso maxilar superior','S02.5':'Fractura de los dientes','S02.6':'Fractura del maxilar inferior','S03.0':'Luxación del maxilar','S03.2':'Luxación de diente','T18.0':'Cuerpo extraño en la boca'};
var TXT={ext:'Sindesmotomía, luxación y extracción de ____. Legrado del alvéolo, lavado con solución fisiológica y compresión.',
 colg:'Incisión y colgajo mucoperióstico. Osteotomía y odontosección. Extracción de la pieza ____. Legrado, lavado con solución fisiológica y reposición del colgajo.',
 arr:'Eliminación de caries en ____. Preparación de la cavidad, restauración y control de la oclusión.',
 her:'Lavado de la herida con solución fisiológica. Exploración, sin cuerpos extraños. Afrontamiento de los bordes y sutura en ____.',
 dren:'Incisión y drenaje en ____. Salida de material purulento. Lavado con solución fisiológica.',
 endo:'Apertura cameral en ____. Localización, instrumentación e irrigación de los conductos. Obturación y cierre.',
 ferula:'Reposición de ____ y fijación con férula. Control de la oclusión.'};
// Por módulo (nombre sin tildes ni la letra final): prácticas y diagnósticos sugeridos, y texto modelo (o varios, cada uno con su nombre).
var PMOD={
'EXTRACCION DENTARIA PIEZAS MULTIPLES (+3 - MOLARES)':['80.01.00 80.01.10 80.45.00 80.59.00','K02.9 K08.3 K05.3 K04.5',TXT.ext],
'ARREGLOS HASTA 4 PIEZAS':['72.08.00 72.09.00 72.11.00 77.06.07','K02.1 K02.9',TXT.arr],
'EXTRACCION DENTARIA MULTIPLE (NO INCISIVOS)':['80.01.00 80.01.10 80.45.00 80.59.00','K02.9 K08.3 K05.3 K04.5',TXT.ext],
'HERIDA COMPLEJA DE LABIOS':['80.44.10 03.10.08 80.59.00','S01.5',TXT.her],
'SECCION DE FRENILLO LINGUAL':['80.42.00 03.11.05 80.59.00','Q38.1','Infiltración local. Sección del frenillo lingual, divulsión de los tejidos y control de la movilidad lingual. Sutura.'],
'QUISTE DE MAXILAR, PIEZA DENTAL INCLUIDA':['80.47.00 80.10.00 80.11.00 80.59.00','K01.1 K01.0 K09.0 K04.8',TXT.colg],
'FIJACION INTERDENTARIA':['77.06.01 80.43.00','S03.2 S02.5',TXT.ferula],
'CIERRE DE FISTULA ORAL DEL SENO MAXILAR (BUCOANTRAL)':['03.05.14 80.02.00 80.59.00','','Resección del trayecto fistuloso en ____. Colgajo, cierre de la comunicación sin tensión y sutura.'],
'BIOPSIA DE ENCIA':['03.07.06 80.03.00','D10.3','Toma de biopsia en ____. Muestra en formol, rotulada para anatomía patológica. Hemostasia y sutura.'],
'DRENAJE DE ABSCESOS':['80.06.00 80.51.00 73.01.00 73.02.00','K04.7 K04.6 K12.2',[['drenaje',TXT.dren],['endodoncia','Absceso dental con resolución endodóntica, pd ____. Apertura cameral y drenaje por vía del conducto. Instrumentación e irrigación de los conductos.']]],
'EXTIRPACION DENTARIA':['80.01.00 80.01.10','K02.9 K08.3 K05.3 K04.5',TXT.ext],
'EXTRACCION DE CUERPO EXTRAÑO O SUTURA DE LENGUA':['03.11.05 80.44.10 80.59.00','S01.5 T18.0',TXT.her],
'EXTRACCION DENTARIA HASTA 3 PIEZAS':['80.01.00 80.01.10','K02.9 K08.3 K05.3 K04.5',TXT.ext],
'FRACTURA SIMPLE DENTARIA':['77.06.03 77.06.04 77.06.09','S02.5','Fractura de ____. Protección del tejido expuesto, restauración y control de la oclusión.'],
'INCISION Y DRENAJE DE LESION DENTARIA':['03.07.01 80.06.00','K04.7 K04.6 K12.2',TXT.dren],
'RESOLUCION ENDODONTICA DE FRACTURAS RADICULARES':['73.01.00 73.02.00','S02.5 K04.1',TXT.endo],
'TERCEROS MOLARES RETENIDOS OSEOS':['80.10.00 80.01.10 80.59.00','K01.1 K01.0',TXT.colg],
'TRATAMIENTO DE ENDODONCIA EN MENORES DE 12 AÑOS':['77.04.00 73.01.00 73.02.00','K04.0 K04.1',TXT.endo],
'TRAUMATISMO DE AVULSION DENTARIA MAYORES 6 AÑOS':['77.06.02 80.05.00','S03.2','Lavado de la pieza ____ y del alvéolo con solución fisiológica. Reimplante, fijación con férula y control de la oclusión.'],
'TRAUMATISMO DE AVULSION DENTARIA MENORES 6 AÑOS':['77.06.08','S03.2','Avulsión de la pieza temporaria ____. Lavado del alvéolo con solución fisiológica, control del sangrado. No se reimplanta.'],
'REDUCCION INCRUENTA DE LUXACION DE MAXILAR':['81.05.00','S03.0','Reducción manual de la luxación. Control de la oclusión y de la apertura bucal. Vendaje e indicación de reposo mandibular.']};
// Nombres del decreto (enero 2027). Los de arriba siguen para los casos cargados antes.
[['EXTRACCION DENTARIA PIEZAS MULTIPLES (MAS DE TRES PIEZAS)','EXTRACCION DENTARIA PIEZAS MULTIPLES (+3 - MOLARES)'],['EXTRACCION DENTARIA MULTIPLES','EXTRACCION DENTARIA MULTIPLE (NO INCISIVOS)'],
 ['ARREGLOS HASTA CUATRO PIEZAS','ARREGLOS HASTA 4 PIEZAS'],['ARREGLOS MAS DE CUATRO PIEZAS','ARREGLOS HASTA 4 PIEZAS'],['OBTURACION DENTARIA MAS DE 4 PIEZAS','ARREGLOS HASTA 4 PIEZAS'],
 ['HERIDAS COMPLEJAS DE LABIO','HERIDA COMPLEJA DE LABIOS'],['TERCEROS MOLARES RETENIDOS CON RETENCION OSEA','TERCEROS MOLARES RETENIDOS OSEOS'],
 ['TRAUMATISMO DE AVULSION DENTARIA MAYORES DE 6 AÑOS','TRAUMATISMO DE AVULSION DENTARIA MAYORES 6 AÑOS'],['TRAUMATISMO DE AVULSION DENTARIA MENORES DE 6 AÑOS','TRAUMATISMO DE AVULSION DENTARIA MENORES 6 AÑOS']
].forEach(function(x){PMOD[x[0]]=PMOD[x[1]]});
PMOD['RESOLUCION ENDODONTICA DE FRACTURAS RADICULARES'][1]='S02.5';
PMOD['TRATAMIENTO DE ENDODONCIA EN MENORES DE 12 AÑOS'][1]='K04.0 K04.1 K04.4 K04.5';
PMOD['FRACTURA SIMPLE']=['80.43.00','S02.4 S02.6','Reducción de la fractura de ____, fijación y control de la oclusión.'];
PMOD['GINGIVECTOMIA PARCIAL POR TUMORES']=['80.47.00 80.03.00 80.59.00','D10.3','Resección de la lesión de encía en ____. Muestra en formol, rotulada para anatomía patológica. Hemostasia y sutura.'];
PMOD['TERCEROS MOLARES RETENIDOS CON RETENCION DE MUCOSA']=['80.09.00 80.59.00','K01.1 K01.0','Incisión y colgajo mucoso. Luxación y extracción de la pieza ____. Legrado, lavado con solución fisiológica y sutura.'];
PMOD['SUTURA DE ENCIA']=['03.07.06 80.59.00','S01.5',TXT.her];
PMOD['BIOPSIA O SUTURA DE PALADAR']=['80.03.00 80.59.00','D10.3 S01.5',[['biopsia',PMOD['BIOPSIA DE ENCIA'][2]],['sutura',TXT.her]]];
PMOD['INCISION Y DRENAJE DE PALADAR, ABSCESO']=['80.06.00','K04.7 K04.6 K12.2',TXT.dren];
// Anestésicos locales del desplegable: el primero viene elegido.
var DROGAS=['Carticaína 4% c/ adrenalina 1:100.000','Lidocaína 2% c/ adrenalina','Mepivacaína 3% sin vasoconstrictor'];
var LUGAR='Sillón odontológico, área de procedimientos';
var P={c:null,sucio:false,meds:1}; // caso abierto

function modParte(c){return normMod(c.modulo)}
function llevaParte(c){return c.cirujano===S.me&&c.estado!=='BORRADOR'&&!!c.apellido&&!/QUIROFANO|ANESTESIA GENERAL/.test(modParte(c))}
function equipo(){return /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)?'este celular':'esta computadora'}
function claveParte(id){return 'mq_parte_'+S.me+'_'+id}
function leerParte(id){try{return JSON.parse(ls(claveParte(id))||'null')}catch(e){return null}}
// Los partes hechos antes de enero 2027 (v1) no tienen matrícula, hallazgos ni el lugar nuevo: se completan antes de volver a imprimirlos.
function botonesParte(c){if(!llevaParte(c))return '';var q='(&quot;'+esc(c.id)+'&quot;)',o=leerParte(c.id);
  if(o&&o.v!==2)return '<button class="p" onclick="abrirParte'+q+'">Completar parte quirúrgico</button>';
  return o?'<button class="p" onclick="verParte'+q+'">Imprimir o bajar parte</button><button onclick="abrirParte'+q+'">Corregir parte</button>':
    '<button class="p" onclick="abrirParte'+q+'">Hacer parte quirúrgico</button>'}
function pieParte(c){return llevaParte(c)&&leerParte(c.id)?'<div class="chico">Parte guardado solo en '+equipo()+'.</div>':''}

// ------------------------------ formulario
function chP(n,ops,multi){return '<div class="ch" id="g_'+n+'">'+ops.map(function(o,i){return '<input type="'+(multi?'checkbox':'radio')+'" name="p_'+n+'" id="p_'+n+i+'" value="'+o+'"><label for="p_'+n+i+'">'+o+'</label>'}).join('')+'</div>'}
function inP(i,l,x){return '<label for="p_'+i+'">'+l+'</label><input id="p_'+i+'" maxlength="80" '+(x||'')+'>'}
function otroP(i,ph){return '<input id="p_'+i+'" class="oculto" maxlength="120" placeholder="'+ph+'" aria-label="'+ph+'">'}
function pracP(c){var i=c.replace(/\./g,'');return '<div class="pr"><input type="checkbox" name="p_prac" id="p_c'+i+'" value="'+c+'"><label for="p_c'+i+'"><b>'+c+'</b> '+esc(PRACT[c])+'</label><input class="q" id="p_n'+i+'" type="number" inputmode="numeric" min="1" max="32" value="1" aria-label="Cantidad de '+esc(PRACT[c])+'"></div>'}
function casoP(id){return S.casos.filter(function(x){return x.id===id})[0]}
function panelParte(cual){['N','M','T'].forEach(function(x){g('p'+x).classList.add('oculto')});g('barra').classList.add('oculto');
  ['P','V'].forEach(function(x){g('p'+x).classList.toggle('oculto',cual!==x);if(cual!==x)g('p'+x).innerHTML=''});window.scrollTo(0,0)}
function salirParte(){if(P.sucio&&!confirm('Todavía no viste el parte terminado: si salís, se pierde lo que cambiaste. ¿Salir igual?'))return;P.sucio=false;P.c=P.o=null;tab('M')}
function abrirParte(id){var c=casoP(id);if(!c)return;P.c=c;P.sucio=false;
  var m=PMOD[modParte(c)]||['','',''],sug=m[0]?m[0].split(' '):[],dx=m[1]?m[1].split(' '):[],pre=leerPre(id),resto=Object.keys(PRACT).filter(function(k){return sug.indexOf(k)<0});
  var mods=Array.isArray(m[2])?m[2]:m[2]?[['',m[2]]]:[];
  g('pP').innerHTML='<div class="card"><div style="font-weight:bold;font-size:17px">Parte quirúrgico · '+esc(c.id)+'</div>'+
   '<div class="pac"><b>'+esc(c.apellido)+' '+esc(c.nombre)+'</b><div class="chico">DNI / HC '+dniF(c.dni)+' · '+fd(c.fecha)+' · RX: '+(c.tieneRx?'sí':'no')+'</div><div class="chico">'+esc(c.modulo)+'</div>'+
   '<div class="chico">Cirujano: '+esc(c.cirujano)+' · Ayudante: '+esc(ayuParte(c))+(c.asistente?' · Asistente: '+esc(c.asistente):'')+'</div></div>'+
   '<div class="chico">Esto ya sale del caso. Completá lo que sigue.</div>'+
   inP('mat','Matrícula del profesional','inputmode="numeric"')+'<div class="chico">Se escribe una vez y queda recordada en '+equipo()+'.</div>'+
   '<div class="sec">Paciente</div><div id="pHc"></div>'+
   inP('edad','Edad')+'<div id="pMen">'+inP('peso','Peso (kg)','inputmode="decimal"')+inP('adN','Adulto que dio el consentimiento')+'<div class="fila"><div>'+inP('adD','DNI del adulto','inputmode="numeric"')+'</div><div>'+inP('adV','Vínculo','placeholder="Ej. madre"')+'</div></div></div>'+
   '<label>Sexo</label>'+chP('sexo',['F','M','X'])+
   '<div class="fila"><div>'+inP('os','Obra social')+'</div><div>'+inP('plan','Plan')+'</div></div>'+
   '<label>Alergias</label>'+chP('ale',['No','Sí'])+otroP('aleC','¿A qué?')+
   '<label>Riesgo (podés marcar varios)</label>'+chP('rie',['Ninguno','Anticoagulado','Diabetes','Cardiopatía','Embarazo','Otro'],1)+otroP('rieC','¿Cuál riesgo?')+
   '<div class="sec">Intervención</div><label>Lugar</label>'+'<div id="g_lug"><label class="ck"><input type="checkbox" name="p_lug" id="p_lug0" value="'+LUGAR+'"><span>'+LUGAR+'</span></label></div><div class="chico">Confirmá que se hizo ahí. Si fue en quirófano, va el parte de quirófano y este no se usa.</div>'+
   '<div class="fila"><div>'+inP('hi','Hora de inicio','type="time"')+'</div><div>'+inP('hf','Hora de fin','type="time"')+'</div></div>'+
   inP('pieza','Pieza o zona','placeholder="Ej. 4.8"')+
   '<label for="p_dx">Diagnóstico (CIE-10)</label><select id="p_dx">'+opsDx(dx)+'</select>'+otroP('dxC','Escribí el diagnóstico')+'<div id="pAv" aria-live="polite"></div>'+
   '<label>Consentimiento firmado</label>'+chP('con',['Sí','No'])+'<label>Anatomía patológica</label>'+chP('ana',['No','Sí'])+'<label>Bacteriología</label>'+chP('bac',['No','Sí'])+
   '<div class="sec">Prácticas realizadas</div><div class="chico">'+(sug.length?'Sugeridas para este módulo. Marcá las que hiciste y la cantidad.':'Marcá las que hiciste y la cantidad.')+'</div><div id="g_prac">'+sug.map(pracP).join('')+
   '<details id="pOtras"'+(sug.length?'':' open')+'><summary>'+(sug.length?'Otras prácticas':'Prácticas')+'</summary>'+resto.map(pracP).join('')+'</details></div>'+
   '<div class="sec">Anestesia local</div><label>Técnica (podés marcar varias)</label>'+chP('tec',['Infiltrativa','Troncular','Tópica','Sin anestesia'],1)+
   '<div id="pAne">'+'<label for="p_dro">Droga</label><select id="p_dro">'+DROGAS.concat('Otra').map(function(d){return '<option>'+d+'</option>'}).join('')+'</select>'+otroP('droC','Escribí la droga y la concentración')+inP('car','Cartuchos','inputmode="decimal"')+'</div>'+
   '<div class="sec">Hallazgos</div><textarea id="p_hal" aria-label="Hallazgos" maxlength="600" placeholder="Qué se encontró"></textarea>'+
   '<div class="sec">Descripción</div><textarea id="p_des" aria-label="Descripción del procedimiento" maxlength="1500" style="min-height:120px" placeholder="Qué se hizo"></textarea>'+
   mods.map(function(x,i){return '<button type="button" class="b b2" id="pMod'+(i||'')+'">Usar texto modelo'+(x[0]?' de '+x[0]:'')+' y corregirlo</button>'}).join('')+
   '<label>Sutura</label>'+chP('sut',['No','Reabsorbible','No reabsorbible'])+'<label>Hemostasia</label>'+chP('hem',['Compresión','Otra'])+
   '<label>Complicaciones</label>'+chP('com',['No','Sí'])+otroP('comC','¿Cuál complicación?')+
   '<div class="sec">Indicaciones</div><label>¿Se entregaron por escrito?</label>'+chP('ind',['Sí','No'])+
   inP('ctl','Fecha de control','type="date"')+
   '<div class="sec">Medicación indicada</div><label class="ck"><input type="checkbox" name="p_smed" id="p_smed" value="Sí"><span>No se indicó medicación</span></label><div id="pMeds"><div id="pMedL"></div><button type="button" class="b b2" onclick="masMed();P.sucio=true">Agregar otro medicamento</button></div>'+
   '<div class="rev" id="g_rev"><label class="ck"><input type="checkbox" id="p_rev"><span>Revisé la descripción y coincide con lo realizado</span></label></div><div class="chico">Si después cambiás la descripción, hay que volver a tildarlo.</div>'+
   '<div id="pErr" role="alert"></div><button class="b" onclick="terminarParte()">Ver el parte quirúrgico</button>'+
   (leerParte(id)?'<button class="b b2" style="color:var(--rj);border-color:var(--rj)" onclick="borrarParte()">Borrar el parte de '+equipo()+'</button>':'')+
   '<button class="b b2" onclick="salirParte()">Volver a Mis casos</button></div>';
  P.meds=0;masMed();g('p_mat').value=ls('mq_mat_'+S.me)||'';
  mods.forEach(function(x,i){g('pMod'+(i||'')).onclick=function(){var d=g('p_des'),t=x[1].replace('____',g('p_pieza').value.trim()||'____');if(d.value.indexOf(t)<0)d.value=(d.value?d.value+'\n':'')+t;g('p_rev').checked=false;P.sucio=true;d.focus()}});
  var prev=leerParte(id)||(P.id===id?P.o:null);if(prev)ponerParte(prev);else{if(c.tieneCons)g('p_con0').checked=true;if(pre.dx)g('p_dx').value=pre.dx;traerHc()}
  condParte();panelParte('P')}
function ayuParte(c){return c.ayudante&&!c.noParticipo?c.ayudante:'Sin ayudante'}
// La edad se escribe "11" o "14 meses".
function aniosTxt(t){var n=parseInt(t,10);return isNaN(n)?null:/mes|d[ií]a|sem/i.test(t)?0:n}
function menorP(t){var n=aniosTxt(t);return n!=null&&n<18}
var MEDS=['me','md','mf','mu'];
function masMed(){var i=P.meds++,d=document.createElement('div');d.className='med';
  d.innerHTML=inP('me'+i,'Medicamento')+'<div class="fila"><div>'+inP('md'+i,'Dosis','placeholder="Ej. 400 mg"')+'</div><div>'+inP('mf'+i,'Frecuencia','placeholder="Ej. cada 8 h"')+'</div><div>'+inP('mu'+i,'Duración','placeholder="Ej. 3 días"')+'</div></div>';g('pMedL').appendChild(d)}
function filasMed(){var l=[];for(var i=0;i<P.meds;i++)l.push(MEDS.map(function(k){return g('p_'+k+i).value.trim()}));return l}
function cambioParte(ev){var t=ev.target;if(t.id==='p_des')g('p_rev').checked=false;var solo={p_rie:'Ninguno',p_tec:'Sin anestesia'}[t.name];P.sucio=true;
  if(solo&&t.checked)[].forEach.call(document.getElementsByName(t.name),function(x){if(x!==t&&(t.value===solo||x.value===solo))x.checked=false});condParte()}
function valP(n){return [].filter.call(document.getElementsByName('p_'+n),function(x){return x.checked}).map(function(x){return x.value})}
function condParte(){function v(i,b){g(i).classList.toggle('oculto',!b)}
  v('p_aleC',valP('ale')[0]==='Sí');v('p_rieC',valP('rie').indexOf('Otro')>=0);v('p_comC',valP('com')[0]==='Sí');v('p_dxC',g('p_dx').value==='Otro');v('p_droC',g('p_dro').value==='Otra');v('pAne',valP('tec')[0]!=='Sin anestesia');v('pMen',menorP(g('p_edad').value));v('pMeds',!g('p_smed').checked);
  pintarAvisos('pAv',avisosDe({mod:P.c.modulo,anios:aniosTxt(g('p_edad').value),dx:g('p_dx').value}))}
var CAMPOS=['mat','edad','peso','adN','adD','adV','hal','os','plan','aleC','rieC','hi','hf','pieza','dx','dxC','dro','droC','car','des','comC','ctl'],MARCAS=['smed','sexo','ale','rie','lug','con','ana','bac','tec','sut','hem','com','ind'];
function sacarParte(){var o={v:2};CAMPOS.forEach(function(k){o[k]=g('p_'+k).value.trim()});MARCAS.forEach(function(k){o[k]=valP(k)});
  if(!menorP(o.edad))o.peso=o.adN=o.adD=o.adV='';o.meds=o.smed.length?[]:filasMed().filter(function(r){return r.some(Boolean)});
  o.prac=valP('prac').map(function(c){return [c,Math.max(1,Math.min(32,parseInt(g('p_n'+c.replace(/\./g,'')).value,10)||1))]});return o}
function ponerParte(o){if(o.dro&&o.dro!=='Otra'&&DROGAS.indexOf(o.dro)<0){o.droC=o.dro;o.dro='Otra'}if(!o.dro)o.dro=DROGAS[0];
  CAMPOS.forEach(function(k){if(o[k]!=null)g('p_'+k).value=o[k]});
  MARCAS.forEach(function(k){[].forEach.call(document.getElementsByName('p_'+k),function(x){x.checked=(o[k]||[]).indexOf(x.value)>=0})});
  (o.meds||(o.med?[[o.med,'','','']]:[])).forEach(function(r,i){if(i>=P.meds)masMed();MEDS.forEach(function(k,j){g('p_'+k+i).value=r[j]||''})});
  (o.prac||[]).forEach(function(p){var i=p[0].replace(/\./g,''),x=g('p_c'+i);if(!x)return;x.checked=true;g('p_n'+i).value=p[1];if(x.closest('details'))g('pOtras').open=true})}

// Edad, obra social y plan desde la HC. Si no se puede, se completan a mano: nunca frena el parte.
function edadEn(nac,dia){var a=String(nac).split('-'),b=String(dia).split('-');if(a.length!==3||b.length!==3)return '';
  var m=(b[0]-a[0])*12+(b[1]-a[1])-(+b[2]<+a[2]?1:0);if(!(m>=0&&m<1560))return '';return m>=24?String(Math.floor(m/12)):m+(m===1?' mes':' meses')}
function traerHc(){var c=P.c;function vig(){return P.c===c&&g('pHc')}
  g('pHc').innerHTML='<div class="chico">Trayendo edad, obra social y plan desde la HC...</div>';
  function mano(t,venc){if(!vig())return;msg('pHc',t+' Completá la edad, la obra social y el plan a mano.','a');
    if(venc){var b=document.createElement('button');b.type='button';b.className='b b2';b.textContent='Volver a entrar a la HC';b.onclick=function(){pedirClaveHc(traerHc)};g('pHc').appendChild(b)}}
  google.script.run.withSuccessHandler(function(r){if(!vig())return;if(r.vencida){mano('La sesión de SaludTDF venció.',true);return}
    if(r.error||r.noExiste){mano('No se pudieron traer los datos de la HC.');return}
    var cob=r.cob||[],falta=[],e=edadEn(r.nac,c.fecha);
    function pon(i,v){if(v&&!g('p_'+i).value)g('p_'+i).value=v}
    pon('edad',e);condParte();if(!e)falta.push('la edad');if(cob.length){pon('os',cob[0].os);pon('plan',cob[0].plan)}else falta.push('la obra social');
    if(cob.length>1)msg('pHc','La HC muestra más de una cobertura: '+cob.map(function(x){return x.os+(x.plan?' - '+x.plan:'')}).join('; ')+'. Revisá cuál corresponde.','a');
    else if(falta.length)msg('pHc','La HC no tiene '+falta.join(' ni ')+'. Completalo a mano si corresponde.','a');
    else g('pHc').innerHTML='<div class="chico">Edad, obra social y plan vienen de la HC. Si algo está mal, lo corregís acá.</div>'
  }).withFailureHandler(function(e){if(String(e.message).indexOf('SESION_VENCIDA')>=0)mano('Tu sesión venció.');else mano('No se pudieron traer los datos de la HC.')}).datosParte(S.tok,c.idhc)}

function terminarParte(){[].forEach.call(document.querySelectorAll('#pP .mal'),function(x){x.classList.remove('mal')});
  if(g('p_pieza').value.trim()&&g('p_des').value.indexOf('____')>=0){g('p_des').value=g('p_des').value.split('____').join(g('p_pieza').value.trim());g('p_rev').checked=false}
  var o=sacarParte(),falta=[],pri=null;
  function mal(id,t){var e=g(id);e.classList.add('mal');falta.push(t);if(!pri||(e.compareDocumentPosition(pri)&4))pri=e}
  [['mat','matrícula'],['edad','edad']].concat(menorP(o.edad)?[['peso','peso'],['adN','adulto que dio el consentimiento'],['adD','DNI del adulto'],['adV','vínculo del adulto']]:[],[['hi','hora de inicio'],['hf','hora de fin'],['pieza','pieza o zona'],['dx','diagnóstico'],['hal','hallazgos'],['des','descripción']]).forEach(function(x){if(!o[x[0]])mal('p_'+x[0],x[1])});
  [['ale','alergias'],['rie','riesgo'],['lug','confirmar el lugar'],['con','consentimiento'],['tec','técnica de anestesia'],['com','complicaciones']].forEach(function(x){if(!o[x[0]].length)mal('g_'+x[0],x[1])});
  if(!o.prac.length)mal('g_prac','al menos una práctica');
  if(o.ale[0]==='Sí'&&!o.aleC)mal('p_aleC','a qué es alérgico');if(o.rie.indexOf('Otro')>=0&&!o.rieC)mal('p_rieC','cuál es el otro riesgo');
  if(o.com[0]==='Sí'&&!o.comC)mal('p_comC','cuál fue la complicación');if(o.tec.length&&o.tec[0]!=='Sin anestesia'&&o.dro==='Otra'&&!o.droC)mal('p_droC','cuál es la droga');if(o.dx==='Otro'&&!o.dxC)mal('p_dxC','cuál es el diagnóstico');
  if(o.hi&&o.hf&&o.hf<=o.hi&&!(o.hi>='20:00'&&o.hf<='08:00'))mal('p_hf','una hora de fin posterior a la de inicio');
  if(!o.smed.length)filasMed().forEach(function(r,i){var n=r.filter(Boolean).length;if(n===4||i&&!n)return;
    MEDS.forEach(function(k,j){if(!r[j])mal('p_'+k+i,'')});falta=falta.filter(Boolean);falta.push(n?'completar el medicamento '+(i+1):'la medicación, o marcar que no se indicó')});
  if(!g('p_rev').checked)mal('g_rev','tildar que revisaste la descripción');
  if(falta.length){msg('pErr','Todavía no se puede armar el parte. Falta completar: '+falta.join(', ')+'. Está marcado en rojo.','e');
    window.scrollTo(0,pri.getBoundingClientRect().top+window.pageYOffset-130);return}
  g('pErr').innerHTML='';ls('mq_mat_'+S.me,o.mat);ls(claveParte(P.c.id),JSON.stringify(o));P.sucio=false;P.id=P.c.id;P.o=o;mostrarParte(P.c,o,!leerParte(P.c.id))}
function borrarParte(){if(!confirm('¿Borrar el parte del caso '+P.c.id+' de '+equipo()+'? No se puede deshacer.'))return;ls(claveParte(P.c.id),null);P.o=null;P.sucio=false;salirParte()}

// ------------------------------ hoja: la misma información para la vista previa, la impresión y el PDF
function hojaParte(c,o){function j(k){return o[k].join(', ')||'-'}function mas(k,e){return j(k)+(o[e]&&(k==='rie'?o.rie.indexOf('Otro')>=0:o[k][0]==='Sí')?': '+o[e]:'')}
  var sin=o.tec[0]==='Sin anestesia';
  return [{t:'Identificación',i:[['Apellido y nombre',c.apellido+', '+c.nombre],['DNI / HC',dniF(c.dni)],['Edad',/^\d+$/.test(o.edad)?o.edad+' años':o.edad],['Sexo',j('sexo')]].concat(o.peso?[['Peso',o.peso.replace(/\s*kg\.?$/i,'')+' kg']]:[],
      [['Obra social',o.os||'-'],['Plan',o.plan||'-'],['Alergias',mas('ale','aleC')],['Riesgo',mas('rie','rieC')]],o.adN?[['Consentimiento dado por',o.adN+', DNI '+dniF(o.adD)+', '+o.adV,1]]:[])},
   {t:'Datos de la intervención',i:[['Fecha',fd(c.fecha)],['Centro',S.cfg.sede],['Inicio',o.hi],['Fin',o.hf],['Lugar',j('lug'),1],['Pieza o zona',o.pieza],['Diagnóstico',o.dx==='Otro'?o.dxC:o.dx,1],['Módulo',c.modulo,1]]
      .concat(o.prac.map(function(p,n){return [n?'':'Prácticas',p[0]+' '+(PRACT[p[0]]||'')+' (cantidad '+p[1]+')',1]}),[['RX',c.tieneRx?'Sí':'No'],['Consentimiento firmado',j('con')],['Anatomía patológica',j('ana')],['Bacteriología',j('bac')]])},
   {t:'Equipo',i:[['Cirujano',c.cirujano],['Matrícula',o.mat],['Ayudante',ayuParte(c)]].concat(c.asistente?[['Asistente dental',c.asistente]]:[])},
   {t:'Anestesia local',i:[['Técnica',j('tec')]].concat(sin?[]:[['Droga',o.dro==='Otra'?o.droC:o.dro],['Cartuchos',o.car||'-']])},
   {t:'Hallazgos',i:lineasP(o.hal)},
   {t:'Descripción del procedimiento',i:lineasP(o.des).concat([['Sutura',j('sut')],['Hemostasia',j('hem')],['Complicaciones',mas('com','comC')]])},
   {t:'Indicaciones y control',i:[['Indicaciones por escrito',j('ind')],['Control',o.ctl?fd(o.ctl):'-']]},
   {t:'Medicación indicada',i:o.meds.length?o.meds.map(function(r){return ['',r.join(', '),2]}):[['','No se indicó medicación',2]]}]}
function lineasP(t){return t.split(/\r?\n/).filter(function(x){return x.trim()}).map(function(x){return ['',x,2]})}
var FIRMAS=[['Firma y sello del odontólogo'],['Firma y sello del jefe del','Departamento de Odontología']];
function htmlParte(c,h){return '<div class="pg"><div class="top"><span>HRRG - Departamento de Odontología</span><b>Caso '+esc(c.id)+'</b></div><h1>PARTE QUIRÚRGICO</h1><div class="cj">'+
  h.map(function(s){return '<h2>'+esc(s.t)+'</h2><div class="d">'+s.i.map(function(x){return '<div'+(x[2]?' class="w"':'')+'>'+(x[0]?'<span>'+esc(x[0])+': </span>':'')+(x[2]===2?esc(x[1]):'<b>'+esc(x[1])+'</b>')+'</div>'}).join('')+'</div>'}).join('')+
  '<div class="fi">'+FIRMAS.map(function(f){return '<div>'+f.join('<br>')+'</div>'}).join('')+'</div></div></div>'}
function verParte(id){var c=casoP(id),o=leerParte(id);if(!c||!o)return;P.c=c;mostrarParte(c,o)}
function mostrarParte(c,o,noGuardo){var h=hojaParte(c,o),x=htmlParte(c,h);P.h=h;g('imp').innerHTML=x;
  g('pV').innerHTML='<div class="card"><div style="font-weight:bold;font-size:17px">Así sale el parte quirúrgico</div><div class="vistaP" id="pVis">'+x+'</div>'+
   '<button class="b b2" id="pZoom">Agrandar</button><button class="b" onclick="imprimirParte()">Imprimir</button><button class="b" onclick="pdfDelParte()">Bajar PDF</button>'+
   '<button class="b b2" onclick="abrirParte(P.c.id)">Corregir</button><button class="b b2" onclick="salirParte()">Volver a Mis casos</button>'+
   (noGuardo?'<div class="msg e">No se pudo guardar en '+equipo()+'. Imprimilo o bajalo ahora: si salís, hay que hacerlo de nuevo.</div>':'<div class="msg o">El parte quedó guardado solo en '+equipo()+'. Lo podés volver a imprimir o bajar desde Mis casos mientras el mes esté abierto.</div>')+'</div>';
  g('pZoom').onclick=function(){g('pZoom').textContent=g('pVis').classList.toggle('g')?'Achicar':'Agrandar'};panelParte('V')}
function nomParte(){return 'Parte quirurgico '+P.c.id}
function imprimirParte(){var t=document.title;document.title=nomParte();document.body.classList.add('parte');
  window.addEventListener('afterprint',function f(){window.removeEventListener('afterprint',f);document.title=t;document.body.classList.remove('parte')});window.print()}
function pdfDelParte(){mostrarPdf(pdfParte(P.c,P.h),nomParte()+'.pdf')}

// ------------------------------ PDF (A4, Helvetica estándar, sin librerías)
var ANCHOS=(function(){function d(s){return s.split(' ').map(Number)}
 return {r:[d('278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'),
  d('278 333 556 556 556 556 260 556 333 737 370 556 584 333 737 333 400 584 333 333 333 556 537 278 333 333 365 556 834 834 834 611 667 667 667 667 667 667 1000 722 667 667 667 667 278 278 278 278 722 722 778 778 778 778 778 584 778 722 722 722 722 667 667 611 556 556 556 556 556 556 889 500 556 556 556 556 278 278 278 278 556 556 556 556 556 556 556 584 611 556 556 556 556 500 556 500')],
 b:[d('278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584'),
  d('278 333 556 556 556 556 280 556 333 737 370 556 584 333 737 333 400 584 333 333 333 611 556 278 333 333 365 556 834 834 834 611 722 722 722 722 722 722 1000 722 667 667 667 667 278 278 278 278 722 722 778 778 778 778 778 584 778 722 722 722 722 667 667 611 556 556 556 556 556 556 889 556 556 556 556 556 278 278 278 278 611 611 611 611 611 611 611 584 611 611 611 611 611 556 611 556')]}})();
function latinP(s){return String(s==null?'':s).normalize('NFC').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u2010-\u2015\u2212]/g,'-').replace(/\u2026/g,'...').replace(/\u2022/g,'\u00b7').replace(/\s/g,' ').replace(/[^\x20-\x7e\u00a0-\u00ff]/g,'?')}
function anchoP(s,b,f){var t=ANCHOS[b?'b':'r'],n=0;for(var i=0;i<s.length;i++){var k=s.charCodeAt(i);n+=k<127?t[0][k-32]:t[1][k-160]}return n*f/1000}
function pdfParte(c,hoja){var W=595.28,H=841.89,X=36,A=W-2*X,TOP=40,BAJO=40,f=10,filas,pags;
  function n(v){return v.toFixed(2)}
  function tx(x,y,s,b,z,gris){return 'BT /F'+(b?2:1)+' '+z+' Tf '+(gris?'0.33 g ':'0 g ')+n(x)+' '+n(y)+' Td ('+s.replace(/[\\()]/g,'\\$&').replace(/[\u00a0-\u00ff]/g,function(k){return '\\'+k.charCodeAt(0).toString(8)})+') Tj ET\n'}
  function ln(x1,y1,x2,y2){return n(x1)+' '+n(y1)+' m '+n(x2)+' '+n(y2)+' l S\n'}
  function armar(){filas=[];var P0=f*0.7,anc=A-2*P0,alt=f*1.4,sep=f*2;
    hoja.forEach(function(s,k){filas.push({h:f*1.8,junta:1,d:function(y){return '0.91 0.925 0.949 rg '+n(X)+' '+n(y-f*1.8)+' '+n(A)+' '+n(f*1.8)+' re f\n'+(k?ln(X,y,X+A,y):'')+ln(X,y-f*1.8,X+A,y-f*1.8)+tx(X+P0,y-f*1.25,latinP(s.t),1,f*1.08)}});
      filas.push({h:f*0.45,junta:1,d:function(){return ''}});
      var fila=[],x=0;
      function cerrar(){if(!fila.length)return;var l=fila;fila=[];x=0;filas.push({h:alt,d:function(y){return l.map(function(p){return tx(X+P0+p.x,y-f*1.05,p.s,p.b,f,p.g)}).join('')}})}
      s.i.forEach(function(it){var et=it[0]?latinP(it[0])+': ':'',v=latinP(it[1]),b=it[2]!==2,we=anchoP(et,0,f),w=we+anchoP(v,b,f);
        if(it[2]||x+w>anc)cerrar();
        if(w<=anc){if(et)fila.push({x:x,s:et,g:1});fila.push({x:x+we,s:v,b:b});x+=w+sep;if(it[2])cerrar();return}
        if(et){fila.push({x:0,s:et,g:1});x=we}
        var lin='';v.split(' ').forEach(function(p){while(p){var q=lin?lin+' '+p:p;if(x+anchoP(q,b,f)<=anc){lin=q;break}
            if(lin||x>0&&anchoP(p,b,f)<=anc){if(lin)fila.push({x:x,s:lin,b:b});cerrar();lin='';continue}
            var z=1;while(z<p.length&&x+anchoP(p.slice(0,z+1),b,f)<=anc)z++;fila.push({x:x,s:p.slice(0,z),b:b});cerrar();p=p.slice(z)}});
        if(lin)fila.push({x:x,s:lin,b:b});cerrar()});
      cerrar();filas.push({h:f*0.45,d:function(){return ''}})});
    var hf=f*9;filas.push({h:hf,d:function(y){var w=f*20;return ln(X,y,X+A,y)+FIRMAS.map(function(t,k){var x0=k?X+A-P0*2-w:X+P0*2;
      return ln(x0,y-hf+f*3.2,x0+w,y-hf+f*3.2)+t.map(function(s,n){s=latinP(s);return tx(x0+(w-anchoP(s,0,f))/2,y-hf+f*(2-n*1.3),s,0,f)}).join('')}).join('')}})}
  function paginar(){pags=[];var y=H-TOP-52,ini=y,s='';
    function cierra(){s+=n(X)+' '+n(y)+' '+n(A)+' '+n(ini-y)+' re S\n';pags.push(s);s='';y=ini=H-TOP-20}
    filas.forEach(function(r,i){var nec=r.h;for(var k=i;filas[k].junta&&filas[k+1];k++)nec+=filas[k+1].h;if(y-nec<BAJO)cierra();s+=r.d(y);y-=r.h});cierra()}
  for(;;){armar();paginar();if(pags.length===1||f<=8)break;f-=0.5}
  var id='Caso '+latinP(c.id),cuerpos=pags.map(function(s,i){var h=tx(X,H-TOP,'HRRG - Departamento de Odontolog\u00eda',0,10)+tx(X+A-anchoP(id,1,10),H-TOP,id,1,10);
    if(!i){var t='PARTE QUIR\u00daRGICO';h+=tx((W-anchoP(t,1,17))/2,H-TOP-32,t,1,17)}
    if(pags.length>1){var pg='P\u00e1gina '+(i+1)+' de '+pags.length;h+=tx(X+A-anchoP(pg,0,8),24,pg,0,8)}
    return '0.7 w\n'+h+s});
  var obj=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Count '+cuerpos.length+'/Kids['+cuerpos.map(function(_,i){return (6+2*i)+' 0 R'}).join(' ')+']>>',
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>','<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>','<</Title(Parte quirurgico '+latinP(c.id).replace(/[^\w -]/g,'')+')>>'];
  cuerpos.forEach(function(s,i){obj.push('<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+W+' '+H+']/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents '+(7+2*i)+' 0 R>>','<</Length '+s.length+'>>\nstream\n'+s+'\nendstream')});
  var out='%PDF-1.4\n',pos=[];obj.forEach(function(o,i){pos.push(out.length);out+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
  var xr=out.length;out+='xref\n0 '+(obj.length+1)+'\n0000000000 65535 f \n'+pos.map(function(p){return ('000000000'+p).slice(-10)+' 00000 n \n'}).join('')+'trailer\n<</Size '+(obj.length+1)+'/Root 1 0 R/Info 5 0 R>>\nstartxref\n'+xr+'\n%%EOF\n';
  var a=new Uint8Array(out.length);for(var i=0;i<out.length;i++)a[i]=out.charCodeAt(i);return a}
