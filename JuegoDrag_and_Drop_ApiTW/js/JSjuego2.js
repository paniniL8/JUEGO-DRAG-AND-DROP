const mapeoCasasPersonajes = {
    '../media/Casas/Cuphead9.png': {
        personaje: '../media/Personajes/Cuphead.png',
        sonido: '../media/audios/sonido_personajes/Cuphead.wav',
        voz: '../media/audios/voz_personajes/cuphead.wav',
        nombre: 'Cuphead'
    },
    '../media/Casas/Donkey4.png': {
        personaje: '../media/Personajes/DonkeyKong.png',
        sonido: '../media/audios/sonido_personajes/Donkeykong.wav',
        voz: '../media/audios/voz_personajes/donkeykong.wav',
        nombre: 'Donkey Kong'
    },
    '../media/Casas/KirbyDL2.png': {
        personaje: '../media/Personajes/Kirby.png',
        sonido: '../media/audios/sonido_personajes/Kirby.wav',
        voz: '../media/audios/voz_personajes/kirby.wav',
        nombre: 'Kirby'
    },
    '../media/Casas/MarioB1.png': {
        personaje: '../media/Personajes/MarioBros.png',
        sonido: '../media/audios/sonido_personajes/Mario.wav',
        voz: '../media/audios/voz_personajes/mariobros.wav',
        nombre: 'Mario Bros'
    },
    '../media/Casas/Minecraft6.png': {
        personaje: '../media/Personajes/Minecraft.png',
        sonido: '../media/audios/sonido_personajes/Minecraft.wav',
        voz: '../media/audios/voz_personajes/minecraft.wav',
        nombre: 'Minecraft'
    },
    '../media/Casas/Packman7.png': {
        personaje: '../media/Personajes/Pacman.png',
        sonido: '../media/audios/sonido_personajes/Pacman.wav',
        voz: '../media/audios/voz_personajes/pacman.wav',
        nombre: 'Pacman'
    },
    '../media/Casas/Pokemon8.png': {
        personaje: '../media/Personajes/Pokemon.png',
        sonido: '../media/audios/sonido_personajes/Pokemon.wav',
        voz: '../media/audios/voz_personajes/pokemon.wav',
        nombre: 'Pokemon'
    },
    '../media/Casas/Sonic3.png': {
        personaje: '../media/Personajes/Sonic.png',
        sonido: '../media/audios/sonido_personajes/Sonic.wav',
        voz: '../media/audios/voz_personajes/sonic.wav',
        nombre: 'Sonic'
    },
    '../media/Casas/Zelda5.png': {
        personaje: '../media/Personajes/Zelda.png',
        sonido: '../media/audios/sonido_personajes/Zelda.wav',
        voz: '../media/audios/voz_personajes/zelda.wav',
        nombre: 'Zelda'
    }
};


let imagenesSeleccionadas = [];
let mensajeTimeout;
let puntaje = 0;
let puntajeInicial = 0;

function iniciar() {
    var imagenes = document.querySelectorAll('#cajasimagenes > div');


    // Recuperar sólo el puntaje desde sessionStorage (el tiempo ahora lo maneja cronometro.js de forma unificada)
    const puntajeAlmacenado = sessionStorage.getItem('puntaje');
    const puntajeInicial = puntajeAlmacenado ? parseInt(puntajeAlmacenado) : 0;
    console.log('Reanudando Nivel 2 - Puntaje acumulado:', puntajeInicial);

    // Actualizar el puntaje global con el valor almacenado
    puntaje = puntajeInicial;
    actualizarPuntaje();

    for (var i = 0; i < imagenes.length; i++) {
        imagenes[i].addEventListener('dragstart', arrastrar, false);
        imagenes[i].addEventListener('dragend', finalizado, false);
        imagenes[i].style.position = 'absolute';
        imagenes[i].style.left = '-1000px';
        imagenes[i].style.top = '-1000px';
    }

    var lienzos = document.querySelectorAll('.lienzo');
    for (var i = 0; lienzos && i < lienzos.length; i++) {
        lienzos[i].addEventListener('dragenter', eventoEnter, false);
        lienzos[i].addEventListener('dragover', eventoSobre, false);
        lienzos[i].addEventListener('drop', eventoDrop, false);
    }

    // Recuperar imágenes almacenadas en el sessionStorage de la primera pantalla
    const imagenesLocalStorage = JSON.parse(sessionStorage.getItem('elementosPantalla1'));

    // Filtrar las imágenes para la segunda pantalla
    imagenesSeleccionadas = seleccionarImagenesAleatorias(
        // Filtra las claves del objeto 'mapeoCasasPersonajes' para obtener solo aquellas que no están incluidas en el almacenamiento local
        Object.keys(mapeoCasasPersonajes).filter(img => !imagenesLocalStorage.includes(img)),
        3  // Selecciona 3 imágenes aleatorias entre las claves filtradas
    );

    // Ya no guardamos aquí: se hará al completar el nivel (tras 3 aciertos) usando guardarElementosRonda

    for (var i = 0; i < lienzos.length; i++) {
        const lienzo = lienzos[i];
        const imagenCasa = imagenesSeleccionadas[i];
        if(!imagenCasa) continue;
        lienzo.style.backgroundImage = 'url(' + imagenCasa + ')';
        lienzo.style.backgroundSize = '100% 100%';
        lienzo.style.backgroundRepeat = 'no-repeat';
        lienzo.style.backgroundPosition = 'center';
        const imgCasaTag = document.createElement('img');
        imgCasaTag.src = imagenCasa; imgCasaTag.alt='Casa';
        imgCasaTag.style.position='absolute'; imgCasaTag.style.top='50%'; imgCasaTag.style.left='50%';
        imgCasaTag.style.transform='translate(-50%,-50%)'; imgCasaTag.style.width='100%'; imgCasaTag.style.height='100%';
        imgCasaTag.style.objectFit='cover'; imgCasaTag.style.pointerEvents='none'; imgCasaTag.className='img-casa-fallback';
        lienzo.appendChild(imgCasaTag);
        lienzo.dataset.casaImagen = imagenCasa;
    }

    var imagenesPersonajesFiltradas = Object.values(mapeoCasasPersonajes)
        .filter(personaje => imagenesSeleccionadas.includes(Object.keys(mapeoCasasPersonajes)
        .find(casa => mapeoCasasPersonajes[casa].personaje === personaje.personaje)));

        // Filtrar las imágenes de personajes basadas en las imágenes seleccionadas
       // var imagenesPersonajesFiltradas = Object.values(mapeoCasasPersonajes)
        // Filtra los objetos del objeto 'mapeoCasasPersonajes' basados en si sus rutas de imagen de personaje están incluidas en las imágenes seleccionadas
        //.filter(personaje => 
            // Verifica si la ruta de imagen del personaje está incluida en las imágenes seleccionadas
           // imagenesSeleccionadas.includes(
                // Encuentra la clave de la casa que corresponde al personaje actual y verifica si su ruta de imagen está incluida en las imágenes seleccionadas
             //   Object.keys(mapeoCasasPersonajes).find(casa => mapeoCasasPersonajes[casa].personaje === personaje.personaje)
    


    document.getElementById('cajasimagenes').innerHTML = '';

  
    // Iterar sobre todas las imágenes de personajes filtradas
    for (var i = 0; i < imagenesPersonajesFiltradas.length; i++) {
        // Crear un nuevo div para el personaje
        var divPersonaje = document.createElement('div');
        divPersonaje.className = 'character-item-epic';
        divPersonaje.id = 'div' + i;
        divPersonaje.draggable = true;
        
        // Agregar eventos de arrastrar y soltar al div del personaje
        divPersonaje.addEventListener('dragstart', arrastrar, false);
        divPersonaje.addEventListener('dragend', finalizado, false);

        // Crear una imagen dentro del div del personaje
        var imgPersonaje = document.createElement('img');
        imgPersonaje.src = imagenesPersonajesFiltradas[i].personaje;
        imgPersonaje.draggable = false;
        imgPersonaje.style.width = '100%';
        imgPersonaje.style.height = '100%';
        imgPersonaje.style.objectFit = 'contain';
        imgPersonaje.alt = imagenesPersonajesFiltradas[i].nombre;
    imgPersonaje.draggable = false;
    
    // Agregar la imagen al div del personaje
    divPersonaje.appendChild(imgPersonaje);

    // Agregar el div del personaje al contenedor 'cajasimagenes'
    document.getElementById('cajasimagenes').appendChild(divPersonaje);
}

}

function finalizado(e) {
    var elemento = e.target;
    // No es necesario ocultar la imagen en esta función
}

function arrastrar(e) {
    var elemento = e.target;
    e.dataTransfer.setData('Text', elemento.getAttribute('id'));
    e.dataTransfer.setDragImage(elemento, elemento.clientWidth / 2, elemento.clientHeight / 2);
}

function eventoEnter(e) {
    e.preventDefault();
}

function eventoSobre(e) {
    e.preventDefault();
}



function reproducirSonidoYVozPorOrden(sonido, voz) {
    var audioSonido = new Audio(sonido);
    var audioVoz = new Audio(voz);

    // Reproducir sonido primero
    audioSonido.play();

    // Cuando el sonido haya terminado, reproducir la voz
    audioSonido.addEventListener('ended', function () {
        audioVoz.play();
    });
}

function getFileName(ruta){return ruta?ruta.split('/').pop().toLowerCase():'';}

function eventoDrop(e){
    e.preventDefault();
    const id = e.dataTransfer.getData('Text');
    const divPersonaje = document.getElementById(id);
    let lienzo = e.target;
    if(!lienzo.classList.contains('lienzo')) lienzo = lienzo.closest('.lienzo');
    if(!lienzo || !divPersonaje) return;

    const casaKey = lienzo.dataset.casaImagen;
    if(!casaKey) return;

    if(lienzo.querySelector('.imagen-personaje')){
        mostrarMensaje('Ya no puedes colocar aquí','rojo');
        puntaje = Math.max(puntajeInicial, puntaje - 50);
        actualizarPuntaje();
        new Audio('../media/audios/sonido_personajes/perder.wav').play();
        return;
    }

    const imgTag = divPersonaje.querySelector('img');
    const personajeFile = getFileName(imgTag ? imgTag.src : '');
    const expectedFile = getFileName(mapeoCasasPersonajes[casaKey].personaje);

    if(personajeFile === expectedFile){
        const imgNueva = document.createElement('img');
        imgNueva.src = imgTag.src;
        imgNueva.className = 'imagen-personaje';
        imgNueva.style.position='absolute';
        imgNueva.style.top='50%';
        imgNueva.style.left='50%';
        imgNueva.style.transform='translate(-50%, -50%)';
        imgNueva.style.maxWidth='40%';
        imgNueva.style.maxHeight='40%';
        lienzo.appendChild(imgNueva);

        const nombrePersonaje = document.createElement('div');
        nombrePersonaje.textContent = mapeoCasasPersonajes[casaKey].nombre;
        nombrePersonaje.className = 'nombre-personaje-en-casa';
        lienzo.appendChild(nombrePersonaje);

        divPersonaje.style.visibility='hidden';
        reproducirSonidoYVozPorOrden(mapeoCasasPersonajes[casaKey].sonido, mapeoCasasPersonajes[casaKey].voz);
        mostrarMensaje('¡Felicidades! ¡Acertaste!','verde');
        puntaje += 135; actualizarPuntaje();

        const imagenesEnLienzos = document.querySelectorAll('.lienzo .imagen-personaje');
        if(imagenesEnLienzos.length === 3){
            // Guardar elementos ronda (nivel1 + nivel2) exactamente ahora si no se hizo
            const flagRonda = sessionStorage.getItem('elementosRondaGuardados');
            if(!flagRonda){
                try {
                    const nombresNivel1 = JSON.parse(sessionStorage.getItem('nombresNivel1')||'[]');
                    const nombresNivel2 = imagenesSeleccionadas.map(casaRuta => mapeoCasasPersonajes[casaRuta].nombre);
                    const combinados = [...nombresNivel1, ...nombresNivel2];
                    const vistos = new Set();
                    const final = [];
                    for(const n of combinados){ if(n && !vistos.has(n)){ vistos.add(n); final.push(n); if(final.length===6) break; } }
                    if(final.length===6){
                        guardarElementosRonda(final).then(r=>{
                            if(r && r.success) sessionStorage.setItem('elementosRondaGuardados','1');
                        }).catch(err=>console.warn('Error guardando ronda final', err));
                    } else {
                        console.warn('Ronda incompleta, no se guardan elementos. final=', final);
                    }
                } catch(e){ console.warn('Fallo al preparar elementos ronda', e); }
            }
            setTimeout(()=>{
                anime({
                    targets:'body',opacity:0,duration:1000,easing:'easeInOutQuad',complete:function(){
                        sessionStorage.setItem('bestTime', String(tiempoInicial));
                        sessionStorage.setItem('puntaje', String(puntaje));
                        window.location.href='FinalScore.html';
                    }
                });
            },2000);
        }
    } else {
        mostrarMensaje('Inténtalo de nuevo','rojo');
        new Audio('../media/audios/sonido_personajes/perder.wav').play();
        puntaje = Math.max(puntajeInicial, puntaje - 65);
        actualizarPuntaje();
    }
}



function actualizarPuntaje(){
    const el = document.getElementById('puntaje');
    if(el) el.textContent = 'Puntaje: ' + puntaje;
    try { sessionStorage.setItem('puntaje', String(puntaje)); } catch(e){ /* noop */ }
}


    function seleccionarImagenesAleatorias(imagenes, cantidad) {
        const imagenesAleatorias = [];
        const copiaImagenes = [...imagenes];

        for (let i = 0; i < cantidad; i++) {
            const indiceAleatorio = Math.floor(Math.random() * copiaImagenes.length);
            const imagenSeleccionada = copiaImagenes.splice(indiceAleatorio, 1)[0];
            imagenesAleatorias.push(imagenSeleccionada);
        }

        return imagenesAleatorias;
    }


    

    function mostrarMensaje(mensaje, color) {
        var mensajeDiv = document.createElement('div');
        mensajeDiv.textContent = mensaje;
        mensajeDiv.classList.add('mensaje');
    
        if (color === "verde") {
            mensajeDiv.classList.add('mensaje-verde');
        } else if (color === "rojo") {
            mensajeDiv.classList.add('mensaje-rojo');
        }
    
        document.body.appendChild(mensajeDiv);
    
        setTimeout(function() {
            mensajeDiv.remove();
        }, 2000); // Eliminar el mensaje después de 5 segundos (5000 milisegundos)
    }

window.addEventListener('load', iniciar, false);