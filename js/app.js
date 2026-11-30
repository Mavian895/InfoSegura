/* InfoSegura · núcleo compartido: almacenamiento, accesibilidad, cabecera */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Store={get(k,d){try{const v=localStorage.getItem('is_'+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('is_'+k,JSON.stringify(v))}catch{}}};
const ETQ={falso:'Parece falso',dudoso:'No se puede confirmar',verdadero:'Parece verdadero'};
const ICO={falso:'✕',dudoso:'!',verdadero:'✓'};
const fmtFecha=t=>new Date(t).toLocaleString('es-PE',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
function aviso(m){const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=m;document.body.append(t);setTimeout(()=>t.remove(),2600)}
function leer(t){if(!('speechSynthesis' in window))return aviso('Tu navegador no admite lectura en voz alta.');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='es-PE';speechSynthesis.speak(u)}
const Pref={
 def:{fs:16,alto:false,voz:true},
 clave(){const s=Auth.sesion();return s?'pref_'+s.correo:'pref'},
 leer(){return Object.assign({},this.def,Store.get(this.clave(),{}))},
 aplicar(){const p=this.leer(),d=document.documentElement;d.style.setProperty('--fs',p.fs+'px');d.dataset.contraste=p.alto?'alto':'';d.dataset.voz=p.voz?'':'no';const b=$('#btnContraste');if(b)b.setAttribute('aria-pressed',p.alto)},
 cambiar(c){const p=Object.assign(this.leer(),c);p.fs=Math.min(24,Math.max(14,p.fs));Store.set(this.clave(),p);this.aplicar()}
};

/* ===== Cuentas y roles (demostración: todo vive en localStorage; un sistema real validaría en servidor) ===== */
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const ROLES={adulto:'Adulto mayor',familiar:'Familiar',moderador:'Moderador',admin:'Administrador'};
const SEMILLA_USR=[
 {nombre:'Administrador',correo:'admin@infosegura.pe',hash:'04445e6487736590d1ef50186b414e737e0164683cbbec64e00e73c000fd3bef',rol:'admin',estado:'activo'},
 {nombre:'Moderador',correo:'moderador@infosegura.pe',hash:'1e379527a8fd600d803d7897635a9340ae10f6b930cc1aae7d457e923824a71c',rol:'moderador',estado:'activo'}];
const Auth={
 todos(){const u=Store.get('usuarios',[]);let n=false;SEMILLA_USR.forEach(s=>{if(!u.some(x=>x.correo===s.correo)){u.push(Object.assign({},s));n=true}});if(n)Store.set('usuarios',u);return u},
 guardar(u){Store.set('usuarios',u)},
 sesion(){const s=Store.get('sesion');if(!s)return null;const u=this.todos().find(x=>x.correo===s.correo);
  return u&&u.estado!=='suspendido'?{nombre:u.nombre,correo:u.correo,rol:u.rol||'adulto'}:null},
 staff(){const s=this.sesion();return !!s&&(s.rol==='admin'||s.rol==='moderador')},
 exigir(roles){const s=this.sesion();if(!s){location.replace('cuenta.html#login');return null}if(!roles.includes(s.rol)){location.replace('index.html');return null}return s},
 inicio(rol){return{admin:'admin.html',moderador:'admin.html',familiar:'familiar.html'}[rol]||'index.html'}
};
/* Historial por usuario (sin sesión se usa el historial local anónimo, como antes) */
const Hist={
 clave(c){return c?'hist_'+c:'hist'},
 de(c){return Store.get(this.clave(c),[])},
 guardar(c,l){Store.set(this.clave(c),l)},
 mio(){const s=Auth.sesion();return this.de(s&&s.correo)}
};
/* Vínculos adulto mayor ↔ familiar */
const Vinc={
 todos(){return Store.get('vinculos',[])},
 guardar(v){Store.set('vinculos',v)},
 deAdulto(c){return this.todos().filter(v=>v.adulto===c)},
 deFamiliar(c){return this.todos().filter(v=>v.familiar===c)},
 /* Regla de alerta del familiar que coincide con lo verificado (no cambia el resultado, solo avisa) */
 regla(v,h){const t=h.contenido.toLowerCase();return (v.reglas||[]).find(r=>r.estado==='activa'&&(r.modo==='patron'?r.texto.toLowerCase().split(/\s+/).filter(Boolean).every(w=>t.includes(w)):t.includes(r.texto.toLowerCase())))||null},
 alertas(v){return Hist.de(v.adulto).filter(h=>!h.por&&h.fecha>=v.fecha&&(h.estado==='falso'||h.estado==='dudoso'||this.regla(v,h)))},
 sinLeer(c){return this.deFamiliar(c).filter(v=>v.ver!==false&&v.aviso!=='desactivada').reduce((n,v)=>n+this.alertas(v).filter(h=>!(v.leidos||[]).includes(h.id)).length,0)}
};
const ESCUDO='<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>';
const LOGO='<span class="esc">'+ESCUDO+'</span><span class="nom"><b>INFO</b><b class="seg">SEGURA</b></span>';
const AVATAR='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/></svg>';

function cabecera(){
 const h=$('#cabecera');if(!h)return;const act=h.dataset.activo,u=Auth.sesion();
 const nav=[['inicio','landing.html','Inicio'],['historial','historial.html','Historial'],['aprende','aprende.html','Aprende'],['ayuda','ayuda.html','Ayuda']];
 if(u&&u.rol==='adulto')nav.push(['familia','familia.html','Mi familia']);
 if(u&&u.rol==='familiar'){const n=Vinc.sinLeer(u.correo);nav.push(['familiar','familiar.html#historial','Cuidado familiar'],['avisos','familiar.html#avisos','Avisos'+(n?` (${n})`:'')])}
 if(u&&(u.rol==='admin'||u.rol==='moderador'))nav.push(['panel','admin.html','Panel']);
 h.innerHTML=`<a class="logo" href="landing.html" aria-label="InfoSegura, inicio">${LOGO}</a>
 <button class="btn-menu" id="btnMenu" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="cabPanel">
  <span class="barras" aria-hidden="true"><span></span><span></span><span></span></span>
  <span class="btn-menu-txt">Menú</span>
 </button>
 <div class="cab-panel" id="cabPanel">
  <nav aria-label="Principal">${nav.map(([k,l,t])=>`<a href="${l}"${k===act?' aria-current="page"':''}>${t}</a>`).join('')}</nav>
  <div class="tools">
   <button class="mini" type="button" data-fs="2" aria-label="Aumentar tamaño del texto">+A</button>
   <button class="mini" type="button" data-fs="-2" aria-label="Reducir tamaño del texto">-A</button>
   <button class="mini" type="button" id="btnContraste" aria-pressed="false"><span class="ctr" aria-hidden="true"></span>Contraste</button>
   ${u?`<div class="cuenta-w"><button class="avatar" type="button" id="avatar" aria-label="Mi cuenta" aria-expanded="false">${AVATAR}</button>
    <div class="menuc" id="menuc" hidden><strong>Mi cuenta</strong><span class="nota">${esc(u.nombre)} ·${ROLES[u.rol]}</span><button class="btn sec" type="button" id="salir">Cerrar sesión</button></div></div>`
   :`<a class="avatar" href="cuenta.html#login" aria-label="Iniciar sesión o crear cuenta" title="Iniciar sesión">${AVATAR}</a>`}
  </div>
 </div>`;

 const btnMenu=$('#btnMenu');
 const setMenu=ab=>{
  h.classList.toggle('menu-abierto',ab);
  if(btnMenu){btnMenu.setAttribute('aria-expanded',String(ab));btnMenu.setAttribute('aria-label',ab?'Cerrar menú':'Abrir menú')}
 };
 const cerrarCuenta=()=>{const m=$('#menuc'),a=$('#avatar');if(m&&!m.hidden){m.hidden=true;if(a)a.setAttribute('aria-expanded','false')}};

 h.addEventListener('click',e=>{
  if(e.target.closest('nav a')){setMenu(false);return}
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='btnMenu'){setMenu(!h.classList.contains('menu-abierto'));return}
  if(b.dataset.fs)Pref.cambiar({fs:Pref.leer().fs+ +b.dataset.fs});
  if(b.id==='avatar'){const m=$('#menuc');m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden))}
  if(b.id==='btnContraste')Pref.cambiar({alto:!Pref.leer().alto});
  if(b.id==='salir'){Store.set('sesion',null);location.href='index.html'}
 });
 document.addEventListener('click',e=>{
  if(!e.target.closest('#cabecera')&&h.classList.contains('menu-abierto'))setMenu(false);
  if(!e.target.closest('.cuenta-w'))cerrarCuenta();
 });
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(h.classList.contains('menu-abierto')){setMenu(false);btnMenu?.focus()}
  cerrarCuenta();
 });
 const mq=matchMedia('(min-width: 901px)');
 mq.addEventListener?.('change',e=>{if(e.matches)setMenu(false)});

 const p=$('#pie');if(p)p.innerHTML='<span class="logo">'+LOGO+'</span><span>Una herramienta sencilla para verificar antes de compartir</span>'+(Auth.staff()?'<a href="admin.html">Panel de administración</a>':'<a href="cuenta.html#login">Acceso del personal</a>');
}
Pref.aplicar();cabecera();Pref.aplicar();
/* ===== Chatbot Botpress global ===== */
(function(){
 if(document.querySelector('script[src*="botpress.cloud/webchat"]'))return;
 const s1=document.createElement('script');
 s1.src='https://cdn.botpress.cloud/webchat/v5.0/inject.js';
 s1.onload=()=>{
  const s2=document.createElement('script');
  s2.src='https://files.bpcontent.cloud/2026/11/23/15/20261123150454-DKAYP6L9.js';
  document.body.append(s2);
 };
 document.body.append(s1);
})();