/* Verificación de texto/enlaces y archivos (HU 9–32) · análisis heurístico de demostración */
const LIM=15*1024*1024;
const TIPOS={imagen:{ext:['jpg','jpeg','png','webp'],acc:'image/*',f:'JPG, PNG, WEBP'},video:{ext:['mp4','mov'],acc:'video/*',f:'MP4, MOV'},audio:{ext:['mp3','wav'],acc:'audio/*',f:'MP3, WAV'}};
const REGLAS=[
 ['Lenguaje de urgencia',/urgente|inmediat|últimas? horas|ahora mismo|hoy mismo|expira|último aviso/i,'Usa un tono urgente para presionarte.'],
 ['Promesa de premio o beneficio',/ganaste|ganador|premio|gratis|sorteo|bono|regalo|oferta única/i,'Promete un premio o beneficio poco realista.'],
 ['Solicitud de datos personales',/contraseña|clave|dni|cvv|tarjeta|código de verificación|otp|cuenta bancaria/i,'Pide datos personales o bancarios.']];
const RESUMEN={falso:'Este contenido presenta señales de posible estafa.',dudoso:'No hay suficientes señales para confirmarlo. Contrástalo con fuentes oficiales.',verdadero:'El enlace pertenece a un sitio oficial (.gob.pe / .edu.pe). Aun así, confirma que lo recibiste por un canal oficial.'};
let tipo='texto',archivo=null,tmp=null,ultimo=null;
const msg=$('#msg'),err=$('#error'),inp=$('#archivo');

function setTipo(t){tipo=t;archivo=null;inp.value='';$('#nombreArch').textContent='';err.hidden=true;
 $$('#tipos button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tipo===t));
 $('#pTexto').hidden=t!=='texto';$('#pArchivo').hidden=t==='texto';$('#dictar').hidden=t!=='texto';
 if(t!=='texto'){$('#formatos').textContent=`Formatos: ${TIPOS[t].f} · máx. 15 MB`;inp.accept=TIPOS[t].acc}}
function error(m){err.textContent=m;err.hidden=false}
function tomar(f){err.hidden=true;const ext=f.name.split('.').pop().toLowerCase();
 if(!TIPOS[tipo].ext.includes(ext))return error(`Formato no permitido. Usa: ${TIPOS[tipo].f}.`);
 if(f.size>LIM)return error('El archivo supera los 15 MB. Elige uno más liviano.');
 archivo=f;$('#nombreArch').textContent=`${f.name} · ${(f.size/1048576).toFixed(1)} MB`}
function host(u){try{return new URL(/^https?:/i.test(u)?u:'https://'+u).hostname}catch{return''}}
const oficial=u=>/\.(gob|edu)\.pe$/.test(host(u));

function analizarTexto(t){
 const s=[];REGLAS.forEach(([n,re,d])=>re.test(t)&&s.push([n,d]));
 const urls=t.match(/https?:\/\/[^\s]+|www\.[^\s]+/gi)||[];
 if(urls.some(u=>!oficial(u)&&/gratis|premio|promo|bono|ganad|\.(xyz|shop|top|click)$|bit\.ly|tinyurl/i.test(host(u))))s.push(['Enlace sospechoso','Incluye un enlace con apariencia poco confiable.']);
 const desconocido=urls.some(u=>!oficial(u));
 const estado=s.length>=2?'falso':(s.length===1||desconocido||!urls.length)?'dudoso':'verdadero';
 return{tipo:'Mensaje',contenido:t,estado,resumen:RESUMEN[estado],senales:s.map(x=>x[0]),
  porque:s.length?s.map(x=>x[1]):['No se detectaron señales claras de estafa, pero tampoco hay una fuente que lo confirme.'],url:urls[0]||''};
}
function analizarArchivo(f){ /* Demostración: aquí se conectaría un servicio real de análisis multimedia */
 return{tipo:{imagen:'Imagen',video:'Video',audio:'Audio'}[tipo],contenido:f.name,estado:'dudoso',
  resumen:'El contenido podría estar editado o sacado de otro contexto. Esta versión no puede confirmarlo.',
  senales:['Sin fuente oficial que lo confirme'],porque:['El análisis automático de archivos es una demostración; verifica el origen del contenido en fuentes oficiales.'],url:''};
}
function validar(){
 if(tipo==='texto'){const t=msg.value.trim();return!t?'Escribe o pega un mensaje o enlace para verificar.':t.length<8?'El texto es muy corto. Agrega más contexto.':''}
 return archivo?'':'Selecciona un archivo para analizar.'}
function fin(){$('#progreso').hidden=true;$('#verificar').disabled=false}
/* Si eres familiar vinculado, puedes guardar el resultado en el historial del adulto mayor (si te dio acceso) */
function destinos(){const yo=Auth.sesion(),box=$('#destinoBox');box.hidden=true;if(!yo||yo.rol!=='familiar')return;
 const v=Vinc.deFamiliar(yo.correo).filter(x=>x.ver!==false);if(!v.length)return;
 const par=new URLSearchParams(location.search).get('para'),us=Auth.todos();
 $('#destino').innerHTML=`<option value="${esc(yo.correo)}">Mi historial</option>`+v.map(x=>`<option value="${esc(x.adulto)}"${x.adulto===par?' selected':''}>Historial de ${esc((us.find(u=>u.correo===x.adulto)||{nombre:x.adulto}).nombre)}</option>`).join('');box.hidden=false}
function mostrar(r){ultimo=Object.assign(r,{id:Date.now(),fecha:Date.now(),guardado:false});
 $('#semaforo').className='semaforo '+r.estado;$('#ico').textContent=ICO[r.estado];
 $('#veredicto').textContent=ETQ[r.estado];$('#resumen').textContent=r.resumen;
 $('#porque').innerHTML=r.porque.map(x=>`<li>${esc(x)}</li>`).join('');
 $('#senales').innerHTML=r.senales.length?r.senales.map(x=>`<li>${esc(x)}</li>`).join(''):'<li>No se detectaron señales de estafa.</li>';
 $('#guardar').disabled=false;$('#reportar').hidden=!r.url;destinos();
 const s=$('#resultado');s.hidden=false;s.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});$('#tRes').focus({preventScroll:true})}

$('#tipos').onclick=e=>{const b=e.target.closest('button');if(b)setTipo(b.dataset.tipo)};
$('#adjuntar').onclick=()=>{if(tipo==='texto')setTipo('imagen');inp.click()};
inp.onchange=()=>inp.files[0]&&tomar(inp.files[0]);
const drop=$('#drop');
drop.ondragover=e=>{e.preventDefault();drop.classList.add('sobre')};
drop.ondragleave=()=>drop.classList.remove('sobre');
drop.ondrop=e=>{e.preventDefault();drop.classList.remove('sobre');e.dataTransfer.files[0]&&tomar(e.dataTransfer.files[0])};
msg.oninput=()=>$('#cont').textContent=`${msg.value.length}/1000`;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
$('#dictar').onclick=()=>{if(!SR)return aviso('Tu navegador no admite dictado por voz.');const r=new SR();r.lang='es-PE';
 r.onresult=e=>{msg.value+=(msg.value?' ':'')+e.results[0][0].transcript;msg.oninput()};r.onerror=()=>aviso('No se pudo usar el micrófono.');r.start();aviso('Escuchando…')};
$('#form').onsubmit=e=>{e.preventDefault();const m=validar();if(m)return error(m);err.hidden=true;
 $('#progreso').hidden=false;$('#verificar').disabled=true;
 tmp=setTimeout(()=>{try{mostrar(tipo==='texto'?analizarTexto(msg.value.trim()):analizarArchivo(archivo))}
  catch{error('No se pudo verificar. Presiona Verificar para reintentar.')}finally{fin()}},900)};
$('#cancelar').onclick=()=>{clearTimeout(tmp);fin();aviso('Verificación cancelada')};
$('#nueva').onclick=()=>{$('#resultado').hidden=true;msg.value='';msg.oninput();setTipo('texto');scrollTo({top:0});msg.focus()};
$('#escuchar').onclick=()=>leer(`${ETQ[ultimo.estado]}. ${ultimo.resumen} ${ultimo.porque.join(' ')}`);
$('#guardar').onclick=()=>{if(ultimo.guardado)return;ultimo.guardado=true;const yo=Auth.sesion(),dest=!$('#destinoBox').hidden?$('#destino').value:(yo?yo.correo:null),otro=!!yo&&dest!==yo.correo;
 const h=Hist.de(dest);h.unshift({id:ultimo.id,tipo:ultimo.tipo,contenido:ultimo.contenido,estado:ultimo.estado,resumen:ultimo.resumen,senales:ultimo.senales,fecha:ultimo.fecha,por:otro?yo.nombre:undefined});Hist.guardar(dest,h);$('#guardar').disabled=true;aviso(otro?'Guardado en el historial de tu familiar':'Guardado en el historial')};
$('#descargar').onclick=()=>{const r=ultimo,t=`INFOSEGURA – Reporte de verificación\nFecha: ${fmtFecha(r.fecha)}\nTipo: ${r.tipo}\nContenido: ${r.contenido}\nResultado: ${ETQ[r.estado]}\n${r.resumen}\n\nSeñales:\n${r.senales.map(s=>'- '+s).join('\n')||'- Ninguna'}\n\nEste análisis es orientativo.`;
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain'}));a.download='reporte-infosegura.txt';a.click();URL.revokeObjectURL(a.href)};
$('#compartir').onclick=async()=>{const t=`InfoSegura: "${ultimo.contenido.slice(0,80)}" → ${ETQ[ultimo.estado]}`;
 try{if(navigator.share)await navigator.share({title:'Resultado InfoSegura',text:t});else{await navigator.clipboard.writeText(t);aviso('Resultado copiado')}}catch{}};
$('#reportar').onclick=()=>{const r=Store.get('reportes',[]);r.unshift({enlace:ultimo.url,motivo:'Posible estafa',fecha:Date.now(),estado:'Pendiente',reportadoPor:(Auth.sesion()||{}).correo||'Anónimo'});Store.set('reportes',r);$('#reportar').disabled=true;aviso('Enlace reportado al moderador')};
const rep=new URLSearchParams(location.search).get('repetir');
if(rep){const h=Store.get('hist',[]).find(x=>x.id==rep);if(h&&h.tipo==='Mensaje'){msg.value=h.contenido;msg.oninput()}else if(h)aviso('Vuelve a adjuntar el archivo para repetir la verificación.')}
