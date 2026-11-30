/* Aprende (HU 25–32): contenido educativo filtrable */
const CAT={todo:'Todos',estafas:'Estafas comunes',ia:'Contenido con IA',guias:'Guías',ejemplos:'Ejemplos'};
const DOC=[
 {c:'estafas',t:'¿Cómo reconocer una estafa?',r:'Señales comunes que debes tener en cuenta.',b:['Desconfía de premios que no pediste y de ofertas "únicas".','Los mensajes que apuran ("hazlo hoy") buscan que no pienses.','Ninguna entidad seria te pide claves, códigos OTP o CVV por mensaje.','Revisa la dirección del enlace antes de tocar: ¿es el sitio oficial?']},
 {c:'ejemplos',t:'Ejemplos de mensajes sospechosos',r:'Casos reales de cómo se ven las estafas.',b:['"¡Ganaste un sorteo! Reclama aquí: premio-gratis.xyz" → premio + enlace desconocido.','"Tu cuenta será bloqueada hoy, confirma tu clave" → urgencia + pedido de datos.','"Soy tu familiar, cambié de número, deposítame" → confirma llamando al número que ya tenías.']},
 {c:'ia',t:'¿Cómo reconocer contenido creado con IA?',r:'Imágenes, audios y videos manipulados.',b:['En imágenes: manos, dientes o texto con formas raras.','En audios: pausas poco naturales o voz sin respiración.','En videos: parpadeo o movimiento de labios que no coincide.','Busca el origen: ¿lo publicó un medio verificable?']},
 {c:'guias',t:'Guía de primer uso',r:'Aprende a usar InfoSegura paso a paso.',b:['Pega un mensaje o enlace, o adjunta una imagen, video o audio.','Presiona Verificar y espera el semáforo.','Lee el porqué y las señales; contrasta con las fuentes oficiales.','Guarda el resultado en tu historial si quieres consultarlo luego.']},
 {c:'guias',t:'Qué hacer ante la duda',r:'Pasos simples antes de compartir.',b:['No compartas ni hagas clic todavía.','Consulta a un familiar o a una persona de confianza.','Busca la noticia en medios o páginas oficiales.','Si fue una estafa, repórtala a las autoridades.']}];
let cat='todo';
function pintar(){
 $('#cats').innerHTML=Object.entries(CAT).map(([k,v])=>`<button class="mini" data-k="${k}" aria-pressed="${k===cat}">${v}</button>`).join('');
 $('#cards').innerHTML=DOC.map((d,i)=>[d,i]).filter(([d])=>cat==='todo'||d.c===cat).map(([d,i])=>`<article class="tarjeta card"><span class="cat">${CAT[d.c]}</span><h2>${d.t}</h2><p>${d.r}</p><button class="btn sec" data-i="${i}">Leer más</button></article>`).join('');
}
$('#cats').onclick=e=>{const b=e.target.closest('[data-k]');if(b){cat=b.dataset.k;pintar()}};
$('#cards').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const d=DOC[b.dataset.i];
 $('#dT').textContent=d.t;$('#dC').innerHTML='<ul>'+d.b.map(x=>`<li>${x}</li>`).join('')+'</ul>';$('#dlg').showModal()};
$('#dLeer').onclick=()=>leer($('#dT').textContent+'. '+$('#dC').innerText);
$$('[data-cerrar]').forEach(b=>b.onclick=()=>{window.speechSynthesis?.cancel();b.closest('dialog').close()});
pintar();
