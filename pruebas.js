document.addEventListener('DOMContentLoaded',(event)=>{
	console.log("DOM 7ully loaded and parsed");

	var DATOS = document.getElementsByClassName("tarjeta-ajuste");
	console.log(DATOS);

	document.getElementById("login");
	console.log("login");

});

function checkLogin(){
	var usuario = document.getElementById("usuario");
	var contraseña = document.getElementById("password");
	const esEmail = (texto) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto);

	if (contraseña.value.trim().length > 0) {
	    console.log(usuario.value,contraseña.value);
		console.log(validarCorreo(usuario.value));/*el value, me deja acceder a lo que esta dentro de los imputs */

	}
	

}


function validarCorreo(correo) {
  // Expresión regular estándar para validación básica
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  return regexEmail.test(correo);
}



 function scrollToAnchor(){
 	const home = document.getElementById('home');
 	const homePosition = home.getBoundingClientRect().top+window.pageYOffset;
 	window.scrollTo({
 		top: homePosition,
 		behavior:'smooth'
 	});
 }
