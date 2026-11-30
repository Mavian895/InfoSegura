/* Cuidado familiar: historial, avisos y accesibilidad de la persona vinculada (adulto mayor) */
(function(){
const yo=Auth.exigir(['familiar']);if(!yo)return;document.body.hidden=false;
const PAG=5,TIT={historial:'Historial del adulto mayor',avisos:'Avisos de verificación',accesibilidad:'Accesibilidad del adulto mayor',alertas:'Alertas de estafa'};
const FREC={inmediata:'Inmediata',diario:'Resumen diario',desactivada:'Desactivada'},COSA={Mensaje:'un mensaje',Imagen:'una imagen',Video:'un video',Audio:'un audio'};
let pag=1,vista='historial',sel=new URLSearchParams(location.search).get('adulto')||null,borr=Object.assign({},Pref.def);
const nombre=c=>(Auth.todos().find(u=>u.correo===c)||{nombre:c}).nombre;
const enlace=()=>Vinc.deFamiliar(yo.correo).find(v=>v.adulto===sel);
const editar=fn=>{const t=Vinc.todos(),v=t.find(x=>x.adulto===sel&&x.familiar===yo.correo);if(v){fn(v);Vinc.guardar(t)}};
const OK='ocultos_'+yo.correo,ocultos=()=>Store.get(OK,[]);
const datos=()=>{const v=enlace();return v&&v.ver!==false?Hist.de(sel).filter(h=>!ocultos().includes(h.id)):[]};
const lista=()=>{const q=$('#q').value.toLowerCase(),e=$('#filtro').value;return datos().filter(h=>(!e||h.estado===e)&&h.contenido.toLowerCase().includes(q))};
const corta=(h,n)=>esc(h.contenido.slice(0,n))+(h.contenido.length>n?'…':'');
const nota=h=>{const r=Vinc.regla(enlace(),h);return r?`<p class="nota">Coincide con tu alerta «${esc(r.texto)}».</p>`:''};
const detalle=h=>`<p><span class="badge ${h.estado}">${ETQ[h.estado]}</span> <small class="nota">${fmtFecha(h.fecha)} · ${esc(h.tipo)}</small></p><p style="white-space:pre-wrap">${esc(h.contenido)}</p><p>${esc(h.resumen||'')}</p>${h.senales?.length?'<ul>'+h.senales.map(s=>`<li>${esc(s)}</li>`).join('')+'</ul>':''}`;

/* Contador de avisos sin leer: pestaña, chip y enlace de la cabecera */
function contador(){const n=Vinc.sinLeer(yo.correo);$('#nAv').hidden=!n;$('#nAv').textContent=n;
 const a=$('#cabecera nav a[href="familiar.html#avisos"]');if(a)a.textContent='Avisos'+(n?` (${n})`:'')}
/* ---- estructura general ---- */
function pintar(){
 vista=['avisos','accesibilidad','alertas'].includes(location.hash.slice(1))?location.hash.slice(1):'historial';
 const v=Vinc.deFamiliar(yo.correo);if(!v.some(x=>x.adulto===sel))sel=v.length?v[0].adulto:null;
 $('#crumb').textContent=vista.toUpperCase();$('#tit').textContent=TIT[vista];
 ['historial','avisos','accesibilidad','alertas'].forEach(k=>{const a=$('#t'+k[0].toUpperCase()+k.slice(1));k===vista?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 $('#sinPersona').hidden=!!sel;$('#conPersona').hidden=!sel;
 contador();
 if(!sel)return;
 const e=enlace(),ok=e.ver!==false;
 $('#nomA').textContent=nombre(sel);$('#verifPara').href='index.html?para='+encodeURIComponent(sel);$('#verifPara').hidden=!ok;
 $('#sinAcceso').hidden=ok;
 $('#vHistorial').hidden=!ok||vista!=='historial';$('#vAvisos').hidden=!ok||vista!=='avisos';$('#vAccesibilidad').hidden=!ok||vista!=='accesibilidad';$('#vAlertas').hidden=!ok||vista!=='alertas';
 if(!ok)return;
 if(vista==='historial')pintarHistorial();if(vista==='avisos')pintarAvisos();if(vista==='accesibilidad')cargarAccesib();if(vista==='alertas')pintarAlertas();
}
addEventListener('hashchange',()=>{pag=1;pintar()});

/* ---- Historial ---- */
function pintarHistorial(){const d=datos(),c=e=>d.filter(h=>h.estado===e).length,l=lista(),n=Math.max(1,Math.ceil(l.length/PAG));pag=Math.min(pag,n);
 $('#stats').innerHTML=[['',d.length,'Verificaciones'],['falso',c('falso'),'Resultados falsos'],['dudoso',c('dudoso'),'Resultados dudosos'],['verdadero',c('verdadero'),'Resultados confiables']].map(([k,x,t])=>`<div class="tarjeta stat ${k}"><strong>${String(x).padStart(2,'0')}</strong><span>${t}</span></div>`).join('');
 $('#items').innerHTML=l.length?l.slice((pag-1)*PAG,pag*PAG).map(h=>`<li class="item"><span class="ico ${h.estado}" aria-hidden="true">${ICO[h.estado]}</span><div class="info"><strong>${corta(h,60)}</strong><small>${esc(h.tipo)} · ${fmtFecha(h.fecha)}${h.por?' · verificado por '+esc(h.por):''}</small></div><span class="badge ${h.estado}">${ETQ[h.estado]}</span><div class="acc"><button class="mini" data-ver="${h.id}">Ver detalle</button><button class="mini" data-quitar="${h.id}" aria-label="Quitar de mi vista">✕</button></div></li>`).join('')
  :`<li class="vacio">${d.length?'No hay resultados para tu búsqueda.':'Esta persona aún no guarda verificaciones.'}</li>`;
 $('#pags').innerHTML=n>1?Array.from({length:n},(_,i)=>`<button class="mini" data-p="${i+1}" aria-pressed="${i+1===pag}" aria-label="Página ${i+1}">${i+1}</button>`).join(''):''}
$('#q').oninput=$('#filtro').onchange=()=>{pag=1;pintarHistorial()};
$('#pags').onclick=e=>{const b=e.target.closest('[data-p]');if(b){pag=+b.dataset.p;pintarHistorial()}};
$('#items').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.ver){const h=datos().find(x=>x.id===+b.dataset.ver);if(h){$('#detalle').innerHTML=detalle(h);$('#dlgVer').showModal()}}
 if(b.dataset.quitar&&confirm('¿Quitar este registro de tu vista? El historial de la persona no se modifica.')){Store.set(OK,ocultos().concat(+b.dataset.quitar));aviso('Quitado de tu vista');pintarHistorial()}};

/* ---- Avisos (frecuencia + avisos recientes) ---- */
const dia=t=>new Date(t).toLocaleDateString('es-PE',{day:'numeric',month:'long'});
const clave=t=>new Date(t).toDateString();
function leerMarca(ids){editar(v=>{v.leidos=[...new Set((v.leidos||[]).concat(ids))]})}
function pintarAvisos(){const e=enlace(),pref=e.aviso||'inmediata',al=Vinc.alertas(e),leidos=e.leidos||[];
 $$('#prefAv input').forEach(r=>{r.checked=r.value===pref;r.closest('.opcion').classList.toggle('sel',r.checked)});
 $('#frec').textContent='Frecuencia actual: '+FREC[pref];
 const sin=al.filter(h=>!leidos.includes(h.id)).length;$('#chipAv').hidden=pref==='desactivada'||!sin;$('#chipAv').textContent=sin+(sin===1?' sin leer':' sin leer');
 let html='';
 if(pref==='desactivada')html='<li class="vacio">Los avisos están desactivados. Actívalos para enterarte cuando la persona verifique algo falso o dudoso.</li>';
 else if(!al.length)html='<li class="vacio">Todavía no hay avisos. Te avisaremos cuando la persona verifique algo falso o dudoso.</li>';
 else if(pref==='inmediata')html=al.map(h=>{const rg=Vinc.regla(e,h),ev=h.estado==='falso'?'falso':h.estado==='dudoso'?'dudoso':'verdadero',etq=rg&&ev==='verdadero'?'Alerta':ev==='falso'?'Falso':'Dudoso',cos=COSA[h.tipo]||'un contenido';
  const txt=rg?`${esc(nombre(sel))} verificó ${cos} que contiene «${esc(rg.texto)}».`:`${esc(nombre(sel))} verificó ${cos} con resultado ${ev}.`;
  return `<li class="item aviso ${ev==='falso'?'f':''}"><span class="badge ${ev==='verdadero'?'dudoso':ev}">${etq}</span><small>${fmtFecha(h.fecha)}</small>${leidos.includes(h.id)?'<small>Leído</small>':'<span class="nuevo">● Nuevo</span>'}<div class="info"><strong>${txt}</strong><small>Consulta el resultado y acompáñale antes de que comparta el contenido.</small></div><button class="mini" data-av="${h.id}">Ver verificación ›</button></li>`}).join('');
 else{const g={};al.forEach(h=>(g[clave(h.fecha)]=g[clave(h.fecha)]||[]).push(h));
  html=Object.entries(g).map(([k,l])=>{const f=l.filter(h=>h.estado==='falso').length,d=l.filter(h=>h.estado==='dudoso').length,o=l.length-f-d,nuevo=l.some(h=>!leidos.includes(h.id));
   return `<li class="item aviso ${f?'f':''}"><span class="badge ${f?'falso':'dudoso'}">Resumen</span><small>${dia(l[0].fecha)}</small>${nuevo?'<span class="nuevo">● Nuevo</span>':'<small>Leído</small>'}
   <div class="info"><strong>${esc(nombre(sel))} tuvo ${l.length} ${l.length===1?'verificación con alerta':'verificaciones con alerta'}.</strong><small>${f} ${f===1?'falsa':'falsas'} · ${d} ${d===1?'dudosa':'dudosas'}${o?` · ${o} por alerta`:''}</small></div><button class="mini" data-dia="${esc(k)}">Ver resumen ›</button></li>`}).join('')}
 $('#avisos').innerHTML=html;
 contador()}
$('#guardarAv').onclick=()=>{const r=$('#prefAv input:checked');if(!r)return;editar(v=>{v.aviso=r.value});aviso('Preferencias guardadas');pintarAvisos()};
$('#prefAv').onchange=()=>$$('#prefAv input').forEach(r=>r.closest('.opcion').classList.toggle('sel',r.checked));
$('#avisos').onclick=e=>{const b=e.target.closest('button');if(!b)return;const al=Vinc.alertas(enlace());
 if(b.dataset.av){const h=al.find(x=>x.id===+b.dataset.av);if(!h)return;leerMarca([h.id]);$('#detalle').innerHTML=nota(h)+detalle(h);$('#dlgVer').showModal();pintarAvisos()}
 if(b.dataset.dia){const l=al.filter(h=>clave(h.fecha)===b.dataset.dia);leerMarca(l.map(h=>h.id));$('#detalle').innerHTML=l.map(h=>`<div style="border-top:1px solid var(--borde);padding:.5rem 0">${nota(h)}${detalle(h)}</div>`).join('');$('#dlgVer').showModal();pintarAvisos()}};

/* ---- Accesibilidad de la persona ---- */
function cargarAccesib(){borr=Object.assign({},Pref.def,Store.get('pref_'+sel,{}));pintarBorr()}
function pintarBorr(){const g=borr.fs<=17?16:borr.fs<=21?20:24;
 $$('#tam button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.fs===g));
 $('#altoC').checked=borr.alto;$('#vozC').checked=borr.voz;$('#altoT').textContent=borr.alto?'Activado':'Desactivado';$('#vozT').textContent=borr.voz?'Activado':'Desactivado';
 const p=$('#prev');p.style.fontSize=(borr.fs/16)+'rem';p.classList.toggle('alto',borr.alto);$('#prevVoz').hidden=!borr.voz}
$('#tam').onclick=e=>{const b=e.target.closest('button');if(b){borr.fs=+b.dataset.fs;pintarBorr()}};
$('#altoC').onchange=e=>{borr.alto=e.target.checked;pintarBorr()};$('#vozC').onchange=e=>{borr.voz=e.target.checked;pintarBorr()};
$('#prevVoz').onclick=()=>leer('Este mensaje es falso. No compartas tus claves ni códigos de seguridad.');
$('#restab').onclick=()=>{borr=Object.assign({},Pref.def);pintarBorr();aviso('Valores restablecidos: pulsa Guardar y aplicar')};
$('#aplicar').onclick=()=>{Store.set('pref_'+sel,borr);aviso('Preferencias aplicadas a '+nombre(sel))};

/* ---- Persona vinculada: cambiar, desvincular y vincular con código ---- */
function pintarPersonas(){const v=Vinc.deFamiliar(yo.correo);
 $('#listaP').innerHTML=v.map(x=>`<li class="item"><div class="info"><strong>${esc(nombre(x.adulto))}</strong><small>${esc(x.adulto)} · vinculado el ${fmtFecha(x.fecha)}</small></div><button class="mini" data-ir="${esc(x.adulto)}" aria-pressed="${x.adulto===sel}">${x.adulto===sel?'Seleccionada':'Ver a esta persona'}</button><button class="mini" data-des="${esc(x.adulto)}">Desvincular</button></li>`).join('')||'<li class="vacio">Aún no tienes personas vinculadas.</li>'}
const abrir=()=>{pintarPersonas();$('#errV').hidden=true;$('#dlgPersona').showModal()};
$('#cambiar').onclick=abrir;$$('[data-abrir]').forEach(b=>b.onclick=abrir);
$('#listaP').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.ir){sel=b.dataset.ir;pag=1;$('#dlgPersona').close();pintar()}
 if(b.dataset.des&&confirm('¿Desvincularte de '+nombre(b.dataset.des)+'? Ya no podrás ver su información.')){Vinc.guardar(Vinc.todos().filter(v=>!(v.adulto===b.dataset.des&&v.familiar===yo.correo)));aviso('Vinculación eliminada');pintarPersonas();pintar()}};
$$('[data-cerrar]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('#vinc').onsubmit=e=>{e.preventDefault();const er=$('#errV'),c=$('#cod').value.trim();const mal=m=>{er.textContent=m;er.hidden=false};
 if(!/^\d{6}$/.test(c))return mal('Escribe el código de 6 dígitos.');
 const cods=Store.get('codigos',[]),k=cods.find(x=>x.codigo===c);
 if(!k||k.expira<=Date.now())return mal('El código no es válido o ya venció. Pídele uno nuevo.');
 if(Vinc.todos().some(v=>v.adulto===k.adulto&&v.familiar===yo.correo))return mal('Ya estás vinculado con esta persona.');
 const v=Vinc.todos();v.push({id:Date.now(),adulto:k.adulto,familiar:yo.correo,fecha:Date.now(),ver:true,aviso:'inmediata',leidos:[]});Vinc.guardar(v);
 Store.set('codigos',cods.filter(x=>x!==k));er.hidden=true;e.target.reset();sel=k.adulto;pag=1;$('#dlgPersona').close();aviso('Vinculación exitosa con '+nombre(k.adulto));pintar()};
/* ---- Alertas de estafa: palabras o frases que el familiar quiere vigilar ---- */
let modo='frase';const EST={activa:'Activa',pausada:'Pausada',desactivada:'Desactivada'};
const AYUDA={frase:'Avisa cuando el mensaje contiene exactamente esta frase.',patron:'Avisa cuando el mensaje contiene todas estas palabras, en cualquier orden. Ej.: “clave urgente”.'};
function pintarAlertas(){const r=(enlace().reglas||[]);$('#alAyuda').textContent=AYUDA[modo];
 $$('#alModo button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===modo));
 $('#listaAl').innerHTML=r.length?r.map(x=>`<li class="item"><div class="info"><strong>${esc(x.texto)}</strong><small>${x.modo==='patron'?'Patrón de riesgo':'Contiene la frase'}</small></div>
  <select class="est ${x.estado}" data-est="${x.id}" aria-label="Estado de la alerta ${esc(x.texto)}">${Object.entries(EST).map(([k,t])=>`<option value="${k}"${x.estado===k?' selected':''}>${t}</option>`).join('')}</select>
  <button class="mini" data-del="${x.id}" aria-label="Eliminar alerta ${esc(x.texto)}">🗑</button></li>`).join(''):'<li class="vacio">Aún no creaste alertas. Escribe una palabra o frase arriba para empezar.</li>';contador()}
$('#alModo').onclick=e=>{const b=e.target.closest('button');if(b){modo=b.dataset.m;pintarAlertas()}};
$('#formAl').onsubmit=e=>{e.preventDefault();const er=$('#errAl'),t=$('#alTexto').value.trim().replace(/\s+/g,' ');const mal=m=>{er.textContent=m;er.hidden=false};
 if(t.length<3)return mal('Escribe al menos 3 caracteres.');
 if((enlace().reglas||[]).some(x=>x.texto.toLowerCase()===t.toLowerCase()&&x.modo===modo))return mal('Ya creaste esta alerta.');
 er.hidden=true;editar(v=>{(v.reglas=v.reglas||[]).unshift({id:Date.now(),texto:t,modo,estado:'activa'})});$('#alTexto').value='';aviso('Alerta creada');pintarAlertas()};
$('#listaAl').onchange=e=>{const s=e.target.closest('[data-est]');if(!s)return;editar(v=>{const r=(v.reglas||[]).find(x=>x.id===+s.dataset.est);if(r)r.estado=s.value});aviso('Alerta '+EST[s.value].toLowerCase());pintarAlertas()};
$('#listaAl').onclick=e=>{const b=e.target.closest('[data-del]');if(!b)return;if(!confirm('¿Eliminar esta alerta?'))return;editar(v=>{v.reglas=(v.reglas||[]).filter(x=>x.id!==+b.dataset.del)});aviso('Alerta eliminada');pintarAlertas()};
pintar();
})();
