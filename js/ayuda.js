/* Ayuda y accesibilidad (HU 33–50) */
const ult=Hist.mio()[0],txt=ult?`Necesito ayuda: ¿es confiable esto? "${ult.contenido.slice(0,120)}" (InfoSegura dice: ${ETQ[ult.estado]})`:'Hola, necesito ayuda para verificar un mensaje.';
$('#wa').href='https://wa.me/?text='+encodeURIComponent(txt);
$('#mail').href='mailto:?subject='+encodeURIComponent('Ayuda con una verificación')+'&body='+encodeURIComponent(txt);
$('#altoC').onclick=()=>Pref.cambiar({alto:!Pref.leer().alto});
$('#altoC').setAttribute('aria-pressed',Pref.leer().alto);
$('#leerP').onclick=()=>leer($('#main').innerText);
$('#reset').onclick=()=>{Pref.cambiar(Pref.def);$('#altoC').setAttribute('aria-pressed','false');aviso('Opciones restablecidas')};
document.addEventListener('click',e=>{if(e.target.closest('#altoC,#btnContraste'))$('#altoC').setAttribute('aria-pressed',Pref.leer().alto)});
$('#rep').onsubmit=e=>{e.preventDefault();const t=$('#repT').value.trim(),er=$('#repE');
 if(t.length<10){er.textContent='Describe el problema con al menos 10 caracteres.';er.hidden=false;return}
 er.hidden=true;const r=Store.get('problemas',[]);r.unshift({texto:t,fecha:Date.now(),autor:(Auth.sesion()||{}).correo||'Anónimo',estado:'Nuevo'});Store.set('problemas',r);e.target.reset();aviso('Gracias, recibimos tu reporte')};
