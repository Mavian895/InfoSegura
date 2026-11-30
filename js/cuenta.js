/* Cuenta: inicio de sesión y registro (demostración, sin servidor). Redirige según el rol. */
function vista(){const v=location.hash==='#registro'?'registro':'login';$('#login').hidden=v!=='login';$('#registro').hidden=v!=='registro';$$('#tabsC button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v))}
const fallo=(f,m)=>{const p=$('.error',f);p.textContent=m;p.hidden=false};
$('#tabsC').onclick=e=>{const b=e.target.closest('button');if(b){location.hash=b.dataset.v}};
addEventListener('hashchange',vista);vista();
$('#registro').onsubmit=async e=>{e.preventDefault();const f=e.target,n=$('#rn').value.trim(),c=$('#rc').value.trim().toLowerCase(),p=$('#rp').value;
 const rol=($('input[name=rol]:checked',f)||{}).value==='familiar'?'familiar':'adulto'; /* el personal no se auto-registra */
 if(!n)return fallo(f,'Escribe tu nombre.');if(!/^\S+@\S+\.\S+$/.test(c))return fallo(f,'Escribe un correo válido.');
 if(p.length<8)return fallo(f,'La contraseña debe tener al menos 8 caracteres.');if(p!==$('#rp2').value)return fallo(f,'Las contraseñas no coinciden.');
 const u=Auth.todos();if(u.some(x=>x.correo===c))return fallo(f,'Ya existe una cuenta con ese correo. Inicia sesión.');
 u.push({nombre:n,correo:c,hash:await sha(p),rol,estado:'activo'});Auth.guardar(u);Store.set('sesion',{nombre:n,correo:c});location.href=Auth.inicio(rol)};
$('#login').onsubmit=async e=>{e.preventDefault();const f=e.target,c=$('#lc').value.trim().toLowerCase(),h=await sha($('#lp').value);
 const u=Auth.todos().find(x=>x.correo===c&&x.hash===h);if(!u)return fallo(f,'Correo o contraseña incorrectos.');
 if(u.estado==='suspendido')return fallo(f,'Tu cuenta está suspendida. Comunícate con un administrador.');
 Store.set('sesion',{nombre:u.nombre,correo:u.correo});location.href=Auth.inicio(u.rol||'adulto')};

/* Figma: primero se elige Usuario o Administrador y luego aparece el formulario */
$('#marcaLogo').innerHTML=LOGO;
const ROT={usuario:['Correo','tu@correo.com'],admin:['Correo administrativo con @infosegura.pe','nombre@infosegura.pe']};
function paso(){const hay=location.hash==='#login'||location.hash==='#registro';$('#eleccion').hidden=hay;$('#formas').hidden=!hay}
$('#eleccion').onclick=e=>{const b=e.target.closest('[data-rol]');if(!b)return;const[l,p]=ROT[b.dataset.rol];$('label[for=lc]').textContent=l;$('#lc').placeholder=p;location.hash='login'};
$('#volverE').onclick=()=>{history.replaceState(null,'',location.pathname);paso()};
addEventListener('hashchange',paso);paso();
