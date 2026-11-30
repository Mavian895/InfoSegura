/* Mi familia (adulto mayor): generar código de vinculación, dar o quitar acceso y desvincular */
(function(){
const yo=Auth.exigir(['adulto']);if(!yo)return;document.body.hidden=false;
const cods=()=>Store.get('codigos',[]);
const vigente=()=>cods().find(c=>c.adulto===yo.correo&&c.expira>Date.now());
function pintarCodigo(){const c=vigente();$('#codigoBox').hidden=!c;$('#cop').hidden=!c;if(c){$('#codigo').textContent=c.codigo;$('#vence').textContent='Vence el '+fmtFecha(c.expira)}}
$('#gen').onclick=()=>{const otros=cods().filter(c=>c.adulto!==yo.correo&&c.expira>Date.now());
 let n;do{n=String(Math.floor(100000+Math.random()*900000))}while(otros.some(c=>c.codigo===n));
 otros.push({codigo:n,adulto:yo.correo,expira:Date.now()+864e5});Store.set('codigos',otros);pintarCodigo();aviso('Código generado')};
$('#cop').onclick=async()=>{try{await navigator.clipboard.writeText(vigente().codigo);aviso('Código copiado')}catch{aviso('No se pudo copiar')}};
function pintarLista(){const v=Vinc.deAdulto(yo.correo),us=Auth.todos();
 $('#lista').innerHTML=v.length?v.map(x=>{const f=us.find(u=>u.correo===x.familiar)||{nombre:x.familiar};
  return `<li class="item"><div class="info"><strong>${esc(f.nombre)}</strong><small>${esc(x.familiar)} · vinculado el ${fmtFecha(x.fecha)}</small></div>
  <label class="op"><input type="checkbox" data-ver="${x.id}"${x.ver!==false?' checked':''}> Puede ver mi historial y ajustar mi accesibilidad</label>
  <button class="mini" data-del="${x.id}">Desvincular</button></li>`}).join(''):'<li class="vacio">Aún no tienes familiares vinculados.</li>'}
$('#lista').onchange=e=>{const c=e.target.closest('[data-ver]');if(!c)return;const v=Vinc.todos(),x=v.find(y=>y.id===+c.dataset.ver);if(!x)return;x.ver=c.checked;Vinc.guardar(v);aviso(c.checked?'Tu familiar tiene acceso':'Tu familiar ya no tiene acceso')};
$('#lista').onclick=e=>{const b=e.target.closest('[data-del]');if(!b)return;if(!confirm('¿Desvincular a este familiar? Ya no podrá ver tu historial.'))return;
 Vinc.guardar(Vinc.todos().filter(y=>y.id!==+b.dataset.del));aviso('Familiar desvinculado');pintarLista()};
pintarCodigo();pintarLista();
})();
