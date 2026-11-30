/* Historial (HU 18–24): consultar, buscar, filtrar, repetir y eliminar */
const PAG=5;let pag=1,borrar=null;
const yo=Auth.sesion(),K=yo?yo.correo:null,datos=()=>Hist.de(K);
function lista(){const q=$('#q').value.toLowerCase(),e=$('#filtro').value;return datos().filter(h=>(!e||h.estado===e)&&h.contenido.toLowerCase().includes(q))}
function pintar(){
 const l=lista(),n=Math.max(1,Math.ceil(l.length/PAG));pag=Math.min(pag,n);
 $('#items').innerHTML=l.length?l.slice((pag-1)*PAG,pag*PAG).map(h=>`<li class="item"><span class="ico ${h.estado}" aria-hidden="true">${ICO[h.estado]}</span>
  <div class="info"><strong>${esc(h.contenido.slice(0,60))}${h.contenido.length>60?'…':''}</strong><small>${esc(h.tipo)} · ${fmtFecha(h.fecha)}${h.por?' · verificado por '+esc(h.por):''}</small></div>
  <span class="badge ${h.estado}">${ETQ[h.estado]}</span>
  <div class="acc"><button class="mini" data-a="ver" data-id="${h.id}">Ver detalle</button><button class="mini" data-a="rep" data-id="${h.id}">Repetir</button><button class="mini" data-a="del" data-id="${h.id}">Eliminar</button></div></li>`).join('')
  :`<li class="vacio">${datos().length?'No hay resultados para tu búsqueda.':'Aún no tienes verificaciones. <a href="index.html">Verifica tu primer mensaje</a>.'}</li>`;
 $('#pags').innerHTML=n>1?Array.from({length:n},(_,i)=>`<button class="mini" data-p="${i+1}" aria-pressed="${i+1===pag}" aria-label="Página ${i+1}">${i+1}</button>`).join(''):'';
}
$('#q').oninput=$('#filtro').onchange=()=>{pag=1;pintar()};
$('#pags').onclick=e=>{const b=e.target.closest('[data-p]');if(b){pag=+b.dataset.p;pintar()}};
$('#items').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const id=+b.dataset.id,h=datos().find(x=>x.id===id);
 if(b.dataset.a==='rep')location.href='index.html?repetir='+id;
 if(b.dataset.a==='del'){borrar=id;$('#dlgDel').showModal()}
 if(b.dataset.a==='ver'){$('#detalle').innerHTML=`<p><span class="badge ${h.estado}">${ETQ[h.estado]}</span> <small class="nota">${fmtFecha(h.fecha)}</small></p><p style="white-space:pre-wrap">${esc(h.contenido)}</p><p>${esc(h.resumen||'')}</p>${h.por?`<p class="nota">Verificado por tu familiar ${esc(h.por)}.</p>`:''}${h.senales?.length?'<ul>'+h.senales.map(s=>`<li>${esc(s)}</li>`).join('')+'</ul>':''}`;$('#dlgVer').showModal()}};
$('#confDel').onclick=()=>{Hist.guardar(K,datos().filter(h=>h.id!==borrar));$('#dlgDel').close();pintar();aviso('Verificación eliminada')};
$$('[data-cerrar]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
pintar();
