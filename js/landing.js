/* InfoSegura · Inicio (landing) según Figma: verificar → resultado → cómo funciona → aprende. Requiere app.js */
$('#escMini').innerHTML=ESCUDO;$('#logoPie').innerHTML=LOGO;

const LIM=15*1024*1024;
const TIPOS={imagen:['jpg','jpeg','png','webp'],video:['mp4','mov'],audio:['mp3','wav']};
const REGLAS=[
 ['Lenguaje de urgencia',/urgente|inmediat|últimas? horas|ahora mismo|hoy mismo|expira|último aviso/i,'Usa un tono urgente para presionarte.'],
 ['Promesa de premio o beneficio',/ganaste|ganador|premio|gratis|sorteo|bono|regalo|oferta única/i,'Promete un premio o beneficio poco realista.'],
 ['Solicitud de datos personales',/contraseña|clave|dni|cvv|tarjeta|código de verificación|otp|cuenta bancaria/i,'Pide datos personales o bancarios.']];
/* Cómo se muestra cada señal en la tarjeta roja del Figma */
const ITEM={
 'Lenguaje de urgencia':['Te apura','Dice «hoy» o «ahora mismo» para que no lo pienses.'],
 'Promesa de premio o beneficio':['Promete un premio','Te ofrece algo que no pediste ni ganaste.'],
 'Solicitud de datos personales':['Pide tus datos personales','Te pide claves o datos en un enlace o mensaje.'],
 'Enlace sospechoso':['Trae un enlace sospechoso','No es una página oficial conocida.']};
const RESUMEN={
 falso:'Encontramos señales de engaño y datos que no coinciden con fuentes confiables.',
 dudoso:'No encontramos información suficiente para saber si es verdadero o falso.',
 verdadero:'Encontramos la misma información en fuentes oficiales y páginas verificadas.'};
const RECOM={
 falso:'No lo compartas. Si tienes dudas, consulta con una persona de confianza.',
 dudoso:'Si aún tienes dudas, consulta con una persona de confianza antes de compartir.'};

const msg=$('#msg'),err=$('#error'),inp=$('#archivo');
let archivo=null,tmp=null,ultimo=null;

const host=u=>{try{return new URL(/^https?:/i.test(u)?u:'https://'+u).hostname}catch{return''}};
const oficial=u=>/\.(gob|edu)\.pe$/.test(host(u));

function analizarTexto(t){
 const s=[];REGLAS.forEach(([n,re,d])=>re.test(t)&&s.push([n,d]));
 const urls=t.match(/https?:\/\/[^\s]+|www\.[^\s]+/gi)||[];
 if(urls.some(u=>!oficial(u)&&/gratis|premio|promo|bono|ganad|\.(xyz|shop|top|click)$|bit\.ly|tinyurl/i.test(host(u))))s.push(['Enlace sospechoso','Incluye un enlace con apariencia poco confiable.']);
 const desconocido=urls.some(u=>!oficial(u));
 const estado=s.length>=2?'falso':(s.length===1||desconocido||!urls.length)?'dudoso':'verdadero';
 const r={tipo:'Mensaje',contenido:t,estado,url:urls[0]||'',senales:s.map(x=>x[0]),
  porque:s.length?s.map(x=>x[1]):['No se detectaron señales claras de estafa, pero tampoco hay una fuente que lo confirme.']};
 if(estado==='falso'){r.titulo='Cuidado: posible estafa';r.items=s.map(x=>ITEM[x[0]])}
 else if(estado==='dudoso'){r.titulo='¿Por qué lo vemos dudoso?';
  r.items=[['Ninguna fuente confiable habla de este tema todavía.',''],['El mensaje no dice quién lo escribió.','']].concat(s.map(x=>ITEM[x[0]]))}
 else{r.titulo='La información es confiable';
  r.items=[['Coincide con fuentes oficiales','El enlace pertenece a un sitio oficial (.gob.pe / .edu.pe).'],['Información vigente','Revisa que la fecha y los datos estén actualizados.'],['Hechos respaldados','Confirma que lo recibiste por un canal oficial.']];
  r.porque=['El enlace pertenece a un sitio oficial.','No se detectaron señales de estafa.']}
 return r;
}
function analizarArchivo(f,tipo){ /* Demostración: aquí se conectaría un servicio real de análisis multimedia */
 return{tipo:tipo[0].toUpperCase()+tipo.slice(1),contenido:f.name,estado:'dudoso',url:'',senales:['Sin fuente oficial que lo confirme'],
  titulo:'¿Por qué lo vemos dudoso?',
  items:[['No podemos confirmar su origen.','Podría estar editado o sacado de otro contexto.'],['Sin fuente oficial que lo confirme.','']],
  porque:['El análisis automático de archivos es una demostración; verifica el origen en fuentes oficiales.']};
}
function tipoDe(f){const e=f.name.split('.').pop().toLowerCase();return Object.keys(TIPOS).find(k=>TIPOS[k].includes(e))}
function error(m){err.textContent=m;err.hidden=false}

/* ----- Entrada ----- */
$('#adjuntar').onclick=()=>inp.click();
inp.onchange=()=>{const f=inp.files[0];if(!f)return;err.hidden=true;
 if(!tipoDe(f)){inp.value='';return error('Formato no permitido. Usa imagen (JPG, PNG, WEBP), video (MP4, MOV) o audio (MP3, WAV).')}
 if(f.size>LIM){inp.value='';return error('El archivo supera los 15 MB. Elige uno más liviano.')}
 archivo=f;$('#nombreArch').textContent=`${f.name} · ${(f.size/1048576).toFixed(1)} MB`};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
$('#dictar').onclick=()=>{if(!SR)return aviso('Tu navegador no admite dictado por voz.');const r=new SR();r.lang='es-PE';
 r.onresult=e=>{msg.value+=(msg.value?' ':'')+e.results[0][0].transcript};r.onerror=()=>aviso('No se pudo usar el micrófono.');r.start();aviso('Escuchando…')};
function fin(){$('#progreso').hidden=true;$('#verificar').disabled=false}
$('#form').onsubmit=e=>{e.preventDefault();const t=msg.value.trim();
 if(!t&&!archivo)return error('Escribe, pega o dicta un mensaje o enlace, o adjunta un archivo.');
 if(!archivo&&t.length<8)return error('El texto es muy corto. Agrega más contexto.');
 err.hidden=true;$('#progreso').hidden=false;$('#verificar').disabled=true;
 tmp=setTimeout(()=>{try{mostrar(archivo?analizarArchivo(archivo,tipoDe(archivo)):analizarTexto(t))}
  catch{error('No se pudo verificar. Presiona Verificar para reintentar.')}finally{fin()}},900)};
$('#cancelar').onclick=()=>{clearTimeout(tmp);fin();aviso('Verificación cancelada')};

/* ----- Resultado ----- */
function mostrar(r){
 ultimo=Object.assign(r,{id:Date.now(),fecha:Date.now(),guardado:false,resumen:RESUMEN[r.estado]});
 detenerAudio();
 $('#semaforo').className='semaforo '+r.estado;$('#ico').textContent=ICO[r.estado];
 $('#veredicto').textContent=ETQ[r.estado];$('#resumen').textContent=r.resumen;
 $('#panelPq').className='panel '+r.estado;$('#pqTitulo').textContent=r.titulo;
 $('#pqItems').innerHTML=r.items.map(([t,d])=>`<li><strong>${esc(t)}</strong>${d?`<span>${esc(d)}</span>`:''}</li>`).join('');
 $('#mensajeV').textContent=r.contenido.length>220?r.contenido.slice(0,220)+'…':r.contenido;
 $('#recom').hidden=r.estado==='verdadero';$('#recomTxt').textContent=RECOM[r.estado]||'';
 $('#dRazones').innerHTML=r.porque.map(x=>`<li>${esc(x)}</li>`).join('');
 $('#detalle').hidden=true;$('#porque').setAttribute('aria-expanded','false');
 $('#guardar').disabled=false;$('#reportar').disabled=false;
 const s=$('#resultado');s.hidden=false;
 s.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});$('#tRes').focus({preventScroll:true});
}
function detenerAudio(){if('speechSynthesis' in window)speechSynthesis.cancel();$('#audioBtn').textContent='Reproducir audio'}
$('#audioBtn').onclick=()=>{
 if(!('speechSynthesis' in window))return aviso('Tu navegador no admite lectura en voz alta.');
 const b=$('#audioBtn');
 if(speechSynthesis.speaking&&!speechSynthesis.paused){speechSynthesis.pause();b.textContent='Reanudar';return}
 if(speechSynthesis.paused){speechSynthesis.resume();b.textContent='Pausar';return}
 const u=new SpeechSynthesisUtterance(`${ETQ[ultimo.estado]}. ${ultimo.resumen} ${ultimo.porque.join(' ')} ${RECOM[ultimo.estado]||''}`);
 u.lang='es-PE';u.onend=u.onerror=()=>{b.textContent='Reproducir audio'};speechSynthesis.cancel();speechSynthesis.speak(u);b.textContent='Pausar'};

$('#nueva').onclick=()=>{detenerAudio();$('#resultado').hidden=true;msg.value='';archivo=null;inp.value='';$('#nombreArch').textContent='';
 scrollTo({top:0,behavior:'smooth'});msg.focus()};
$('#guardar').onclick=()=>{if(ultimo.guardado)return;ultimo.guardado=true;
 const yo=Auth.sesion(),dest=yo?yo.correo:null,h=Hist.de(dest);
 h.unshift({id:ultimo.id,tipo:ultimo.tipo,contenido:ultimo.contenido,estado:ultimo.estado,resumen:ultimo.resumen,senales:ultimo.senales,fecha:ultimo.fecha});
 Hist.guardar(dest,h);$('#guardar').disabled=true;aviso('Guardado en el historial')};
$('#porque').onclick=e=>{const d=$('#detalle');d.hidden=!d.hidden;e.currentTarget.setAttribute('aria-expanded',!d.hidden);if(!d.hidden)d.scrollIntoView({block:'nearest'})};
$('#reportar').onclick=()=>{const r=Store.get('reportes',[]);
 r.unshift({enlace:ultimo.url||ultimo.contenido.slice(0,80),motivo:ultimo.estado==='falso'?'Posible estafa':'Información dudosa',fecha:Date.now(),estado:'Pendiente',reportadoPor:(Auth.sesion()||{}).correo||'Anónimo'});
 Store.set('reportes',r);$('#reportar').disabled=true;aviso('Fuente reportada al moderador')};
$('#ayuda').onclick=()=>{const t=`Necesito ayuda: ¿es confiable esto? "${ultimo.contenido.slice(0,120)}" (InfoSegura dice: ${ETQ[ultimo.estado]})`;
 $('#wa').href='https://wa.me/?text='+encodeURIComponent(t);
 $('#mail').href='mailto:?subject='+encodeURIComponent('Ayuda con una verificación')+'&body='+encodeURIComponent(t);
 $('#dlgAyuda').showModal()};
$$('[data-cerrar]').forEach(b=>b.onclick=()=>b.closest('dialog').close());

/* ----- Aprende ----- */
$$('.consejo').forEach(c=>{
 const texto=[...c.querySelectorAll('h3,p')].map(x=>x.innerText).join('. ');
 c.querySelector('[data-leer]').onclick=()=>leer(texto);
 c.querySelector('[data-comp]').onclick=async()=>{try{if(navigator.share)await navigator.share({title:'Consejo InfoSegura',text:texto});else{await navigator.clipboard.writeText(texto);aviso('Consejo copiado')}}catch{}}});
$('#probar').onclick=()=>{msg.value='¡Ganaste un premio! Entra ahora y coloca tu clave';err.hidden=true;scrollTo({top:0,behavior:'smooth'});msg.focus()};
