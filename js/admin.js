/* Panel del personal. Moderador: reportes de enlaces y problemas (HU-09).
   Administrador: lo anterior + monitoreo (HU-10) + usuarios y roles.
   Demostración: el control de acceso es del lado del navegador; un sistema real lo validaría en el servidor. */
(function(){
const yo=Auth.exigir(['admin','moderador']);if(!yo)return;document.body.hidden=false;
const esAdmin=yo.rol==='admin';
const SECC=[['reportes','Reportes',1],['problemas','Problemas reportados',1],['monitoreo','Servicios',esAdmin],['usuarios','Cuentas',esAdmin]].filter(s=>s[2]);
if(!esAdmin){$('#monitoreo').remove();$('#usuarios').remove()}

const lado=$('#lado');
lado.parentElement.classList.add('admin-shell');
const bar=document.createElement('header');
bar.className='admin-bar';
bar.innerHTML=`<button class="btn-menu" id="btnMenuAdmin" type="button" aria-label="Abrir menú del panel" aria-expanded="false" aria-controls="lado"><span class="barras" aria-hidden="true"><span></span><span></span><span></span></span><span class="btn-menu-txt">Menú</span></button><a class="logo" href="landing.html">${LOGO}</a>`;
const velo=document.createElement('div');
velo.className='lado-velo';
velo.hidden=true;
document.body.prepend(bar,velo);

lado.innerHTML=`<div class="lado-top"><a class="logo" href="landing.html">${LOGO}</a><button class="btn-cerrar-lado" id="cerrarLado" type="button" aria-label="Cerrar menú">✕</button></div>`
 +`<p class="quien">${esc(yo.nombre)}<br><small>${ROLES[yo.rol]}</small></p>`
 +SECC.map(([k,t],i)=>`<button type="button" data-v="${k}" aria-pressed="${i===0}">${t}</button>`).join('')
 +'<a href="index.html">Volver al sitio</a><button type="button" class="sal" id="salirP">Cerrar sesión</button>';

const btnAdmin=$('#btnMenuAdmin');
const setLado=ab=>{
 lado.classList.toggle('abierto',ab);
 velo.hidden=!ab;
 document.body.classList.toggle('sin-scroll',ab);
 btnAdmin.setAttribute('aria-expanded',String(ab));
 btnAdmin.setAttribute('aria-label',ab?'Cerrar menú del panel':'Abrir menú del panel');
};
btnAdmin.onclick=()=>setLado(!lado.classList.contains('abierto'));
$('#cerrarLado').onclick=()=>{setLado(false);btnAdmin.focus()};
velo.onclick=()=>setLado(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&lado.classList.contains('abierto')){setLado(false);btnAdmin.focus()}});
matchMedia('(min-width: 901px)').addEventListener?.('change',e=>{if(e.matches)setLado(false)});

$$('.lado [data-v]').forEach(b=>b.onclick=()=>{
 $$('.lado [data-v]').forEach(x=>x.setAttribute('aria-pressed',x===b));
 SECC.forEach(([k])=>$('#'+k).hidden=k!==b.dataset.v);
 setLado(false);
});
$('#salirP').onclick=()=>{Store.set('sesion',null);location.href='cuenta.html#login'};
$('#reportes').hidden=false;

/* Envolver tablas para desplazamiento horizontal en pantallas reducidas */
$$('table').forEach(t=>{
 if(t.parentElement.classList.contains('tabla-wrap'))return;
 const w=document.createElement('div');w.className='tabla-wrap';t.before(w);w.append(t);
});

/* ---- Reportes de enlaces ---- */
const BADGE={Pendiente:'dudoso','En revisión':'dudoso',Confirmado:'falso',Descartado:'verdadero'};
const h=n=>Date.now()-n*36e5;
const SEMILLA=[{enlace:'https://premios-gratis.com/ganador',motivo:'Posible estafa (sorteo o premio falso)',fecha:h(5),estado:'Pendiente'},{enlace:'https://noticiasfalsas.pe/nota',motivo:'Información falsa',fecha:h(30),estado:'En revisión'},{enlace:'https://banco-seguro.xyz/login',motivo:'Suplantación de identidad',fecha:h(53),estado:'Confirmado'},{enlace:'https://promo-urgente.shop/oferta',motivo:'Enlace sospechoso',fecha:h(78),estado:'Descartado'}];
let rep=Store.get('reportes',null);if(!rep){rep=SEMILLA;Store.set('reportes',rep)}
let sel=-1;
function pintar(){const q=$('#q').value.toLowerCase(),e=$('#est').value;
 const v=rep.map((r,i)=>[r,i]).filter(([r])=>(!e||r.estado===e)&&(r.enlace+r.motivo).toLowerCase().includes(q));
 $('#filas').innerHTML=v.map(([r,i])=>`<tr data-i="${i}" tabindex="0" aria-selected="${i===sel}"><td>${esc(r.enlace)}</td><td>${esc(r.motivo)}</td><td>${esc(r.reportadoPor||'—')}</td><td>${fmtFecha(r.fecha)}</td><td><span class="badge ${BADGE[r.estado]}">${r.estado}</span></td></tr>`).join('')||'<tr><td colspan="5" class="nota">Sin reportes para este filtro.</td></tr>';
 $('#cuenta').textContent=`Mostrando ${v.length} de ${rep.length} reportes`}
function abrir(i){sel=i;const r=rep[i];$('#det').hidden=false;$('#dEnl').innerHTML=`<strong>${esc(r.enlace)}</strong><br><small class="nota">Reportado el ${fmtFecha(r.fecha)} · ${esc(r.motivo)}${r.revisadoPor?' · Última revisión: '+esc(r.revisadoPor):''}</small>`;$('#dEst').value=r.estado;$('#dCom').value=r.comentario||'';pintar()}
$('#q').oninput=$('#est').onchange=pintar;
$('#filas').onclick=e=>{const t=e.target.closest('[data-i]');if(t)abrir(+t.dataset.i)};
$('#filas').onkeydown=e=>{if(e.key==='Enter'){const t=e.target.closest('[data-i]');if(t)abrir(+t.dataset.i)}};
$('#dCan').onclick=()=>{sel=-1;$('#det').hidden=true;pintar()};
$('#det').onsubmit=e=>{e.preventDefault();Object.assign(rep[sel],{estado:$('#dEst').value,comentario:$('#dCom').value.trim(),revisadoPor:yo.nombre,revisadoFecha:Date.now()});Store.set('reportes',rep);aviso('Estado actualizado');abrir(sel)};
pintar();

/* ---- Problemas reportados desde Ayuda ---- */
let pro=Store.get('problemas',[]);
function pintarP(){$('#filasP').innerHTML=pro.map((p,i)=>`<tr><td>${esc(p.texto)}</td><td>${esc(p.autor||'Anónimo')}</td><td>${fmtFecha(p.fecha)}</td><td><span class="badge ${p.estado==='Atendido'?'verdadero':'dudoso'}">${p.estado||'Nuevo'}</span></td><td>${p.estado==='Atendido'?'':`<button class="mini" data-p="${i}">Marcar atendido</button>`}</td></tr>`).join('')||'<tr><td colspan="5" class="nota">No hay problemas reportados.</td></tr>'}
$('#filasP').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;Object.assign(pro[+b.dataset.p],{estado:'Atendido',atendidoPor:yo.nombre});Store.set('problemas',pro);aviso('Marcado como atendido');pintarP()};
pintarP();

if(!esAdmin)return;

/* ---- Monitoreo (solo administrador) ---- */
const SERV=[['Verificación','Operativo'],['Base de datos','Operativo'],['Almacenamiento','Operativo'],['API de análisis','Degradado']];
const degr=SERV.some(s=>s[1]!=='Operativo');
$('#glob').className='semaforo '+(degr?'dudoso':'verdadero');$('#glob').innerHTML=degr?'<strong>Servicio con degradación parcial</strong>':'<strong>Servicio operativo</strong>';
$('#serv').innerHTML=SERV.map(([n,s])=>`<div class="tarjeta"><strong>${n}</strong><br><span class="badge ${s==='Operativo'?'verdadero':'dudoso'}">${s}</span></div>`).join('');
$('#inc').innerHTML=[['Error crítico','Tiempo de respuesta elevado','API de análisis',h(3)],['Advertencia','Uso de recursos al 85 %','Base de datos',h(26)],['Resuelto','Interrupción temporal del servicio','Verificación',h(42)]].map(([t,d,s,f])=>`<tr><td>${t}</td><td>${d}</td><td>${s}</td><td>${fmtFecha(f)}</td></tr>`).join('');

/* ---- Usuarios y roles (solo administrador) ---- */
function pintarU(){const us=Auth.todos();
 $('#filasU').innerHTML=us.map(u=>{const yoMismo=u.correo===yo.correo,rol=u.rol||'adulto',susp=u.estado==='suspendido';
  return `<tr><td>${esc(u.nombre)}</td><td>${esc(u.correo)}</td>
  <td><select data-r="${esc(u.correo)}" aria-label="Rol de ${esc(u.nombre)}"${yoMismo?' disabled':''}>${Object.entries(ROLES).map(([k,t])=>`<option value="${k}"${rol===k?' selected':''}>${t}</option>`).join('')}</select></td>
  <td><span class="badge ${susp?'falso':'verdadero'}">${susp?'Suspendido':'Activo'}</span></td>
  <td>${yoMismo?'<small class="nota">Tu cuenta</small>':`<button class="mini" data-s="${esc(u.correo)}">${susp?'Reactivar':'Suspender'}</button>${SEMILLA_USR.some(x=>x.correo===u.correo)?'':` <button class="mini" data-e="${esc(u.correo)}" aria-label="Eliminar la cuenta de ${esc(u.nombre)}">Eliminar</button>`}`}</td></tr>`}).join('');
 $('#cuentaU').textContent=`${us.length} usuarios registrados`}
$('#filasU').onchange=e=>{const s=e.target.closest('[data-r]');if(!s)return;
 if(s.value==='admin'&&!confirm('¿Dar permisos de administrador a este usuario?')){pintarU();return}
 const us=Auth.todos(),u=us.find(x=>x.correo===s.dataset.r);if(!u)return;u.rol=s.value;Auth.guardar(us);aviso('Rol actualizado');pintarU()};
/* Eliminar cuenta (solo administrador): borra la cuenta y los datos que dependen de ella */
function eliminarCuenta(c){
 Auth.guardar(Auth.todos().filter(x=>x.correo!==c));
 const quitar=k=>{try{localStorage.removeItem('is_'+k)}catch{}};
 quitar('hist_'+c);quitar('pref_'+c);quitar('ocultos_'+c);
 Vinc.guardar(Vinc.todos().filter(v=>v.adulto!==c&&v.familiar!==c));
 Store.set('codigos',Store.get('codigos',[]).filter(k=>k.adulto!==c))}
$('#filasU').onclick=e=>{
 const d=e.target.closest('[data-e]');
 if(d){const c=d.dataset.e,u=Auth.todos().find(x=>x.correo===c);
  if(!u||c===yo.correo||SEMILLA_USR.some(x=>x.correo===c))return;
  if(!confirm('¿Eliminar definitivamente la cuenta de '+u.nombre+' ('+c+')? Se borrarán su historial, sus preferencias y sus vínculos familiares. Esta acción no se puede deshacer.'))return;
  eliminarCuenta(c);aviso('Cuenta eliminada');pintarU();return}
 const b=e.target.closest('[data-s]');if(!b)return;
 const us=Auth.todos(),u=us.find(x=>x.correo===b.dataset.s);if(!u||u.correo===yo.correo)return;
 u.estado=u.estado==='suspendido'?'activo':'suspendido';Auth.guardar(us);aviso(u.estado==='suspendido'?'Cuenta suspendida':'Cuenta reactivada');pintarU()};
$('#nuevoMod').onsubmit=async e=>{e.preventDefault();const er=$('#errU'),n=$('#nm').value.trim(),c=$('#nc').value.trim().toLowerCase(),p=$('#np').value;
 const mal=m=>{er.textContent=m;er.hidden=false};
 if(!n)return mal('Escribe el nombre.');if(!/^\S+@\S+\.\S+$/.test(c))return mal('Escribe un correo válido.');if(p.length<8)return mal('La contraseña debe tener al menos 8 caracteres.');
 const us=Auth.todos();if(us.some(x=>x.correo===c))return mal('Ya existe una cuenta con ese correo.');
 us.push({nombre:n,correo:c,hash:await sha(p),rol:'moderador',estado:'activo'});Auth.guardar(us);er.hidden=true;e.target.reset();aviso('Moderador creado');pintarU()};
pintarU();
})();