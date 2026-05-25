// Objeto que mapea las imágenes de las casas con la información de los personajes asociados a cada una
const mapeoCasasPersonajes = {
    '../media/Casas/Cuphead9.png': {
        personaje: '../media/Personajes/Cuphead.png', // Ruta de la imagen del personaje
        sonido: '../media/audios/sonido_personajes/Cuphead.wav', // Ruta del sonido asociado
        voz: '../media/audios/voz_personajes/cuphead.wav',// Ruta de la voz asociada 
        nombre: 'Cuphead'// Nombre del personaje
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

function iniciar() {
    // Reinicia flags de ronda para asegurar que cada nuevo inicio (nuevo usuario o nueva partida) vuelva a guardar sus 6 personajes
    try {
        sessionStorage.removeItem('elementosRondaGuardados');
        sessionStorage.removeItem('nombresNivel1');
    } catch(e){ /* noop */ }
    // Si ya había un puntaje (regresó del nivel 2 accidentalmente) lo conservamos
    const existente = sessionStorage.getItem('puntaje');
    if(existente !== null) {
        puntaje = parseInt(existente) || 0;
    } else {
        puntaje = 0;
        sessionStorage.setItem('puntaje','0');
    }
    // Si marcamos un flag externo para forzar nueva partida (por cambio de alias) reiniciar valores
    if(sessionStorage.getItem('forceNewRun') === '1'){
        puntaje = 0;
        sessionStorage.setItem('puntaje','0');
        sessionStorage.removeItem('tiempoAcumuladoSegundos'); // hará que el cronómetro arranque en 00:00:00
        sessionStorage.removeItem('forceNewRun');
    }
    actualizarPuntaje();
    // Limpiar selección previa de casas únicamente (no tocar puntaje)
    sessionStorage.removeItem('elementosPantalla1');

    // Seleccionar nuevas imágenes de casas aleatorias (3 casas únicas)
    imagenesSeleccionadas = seleccionarImagenesAleatorias(Object.keys(mapeoCasasPersonajes), 3);
    sessionStorage.setItem('elementosPantalla1', JSON.stringify(imagenesSeleccionadas));
    // Guardar temporalmente los nombres del nivel 1 en sessionStorage (NO los enviamos aún a la BD)
    // Se enviarán cuando arranque el nivel 2 para asegurarnos de guardar exactamente 6 sin duplicados.
    const nombresNivel1 = imagenesSeleccionadas.map(casaRuta => mapeoCasasPersonajes[casaRuta].nombre);
    sessionStorage.setItem('nombresNivel1', JSON.stringify(nombresNivel1));

    // Mostrar las imágenes de las casas y asignandoles sus diferentes propiedades
    const lienzos = document.querySelectorAll('.lienzo');//  selecciona todos los elementos HTML que tienen la clase CSS 'lienzo' y los almacena en la variable lienzos 
    for (var i = 0; i < lienzos.length; i++) {
        lienzos[i].addEventListener('dragenter', eventoEnter, false);
        lienzos[i].addEventListener('dragover', eventoSobre, false);
        lienzos[i].addEventListener('drop', eventoDrop, false);
    }


    // Mostrar las imágenes de las casas en los lienzos
    for (var i = 0; i < lienzos.length; i++) {
        const lienzo = lienzos[i];
        const imagenCasa = imagenesSeleccionadas[i];
        if(!imagenCasa) continue;
        // Aplicar como background
        lienzo.style.backgroundImage = 'url(' + imagenCasa + ')';
        lienzo.style.backgroundSize = '100% 100%';
        lienzo.style.backgroundRepeat = 'no-repeat';
        lienzo.style.backgroundPosition = 'center';
        // Además insertar etiqueta <img> para depuración / fallback de visibilidad
        const imgCasaTag = document.createElement('img');
        imgCasaTag.src = imagenCasa;
        imgCasaTag.alt = 'Casa';
        imgCasaTag.style.position='absolute';
        imgCasaTag.style.top='50%';
        imgCasaTag.style.left='50%';
        imgCasaTag.style.transform='translate(-50%,-50%)';
        imgCasaTag.style.width='100%';
        imgCasaTag.style.height='100%';
        imgCasaTag.style.objectFit='cover';
        imgCasaTag.style.pointerEvents='none';
        imgCasaTag.className='img-casa-fallback';
        lienzo.appendChild(imgCasaTag);
        // Guardar referencia directa para comparación posterior robusta
        lienzo.dataset.casaImagen = imagenCasa;
    }

    const imagenesPersonajesFiltradas = Object.values(mapeoCasasPersonajes).filter(personaje => imagenesSeleccionadas.includes(Object.keys(mapeoCasasPersonajes).find(casa => mapeoCasasPersonajes[casa].personaje === personaje.personaje)));
    // Filtra los objetos del objeto 'mapeoCasasPersonajes' basados en si sus rutas de imagen de personaje están incluidas en las imágenes seleccionadas
    //const imagenesPersonajesFiltradas = Object.values(mapeoCasasPersonajes).filter(personaje => 
    // Busca la casa asociada al personaje y verifica si su ruta de imagen está incluida en las imágenes seleccionadas
    //imagenesSeleccionadas.includes(
        // Encuentra la clave de la casa que corresponde al personaje actual y verifica si su ruta de imagen está incluida en las imágenes seleccionadas
      //  Object.keys(mapeoCasasPersonajes).find(casa => mapeoCasasPersonajes[casa].personaje === personaje.personaje)
  //  )
//  );

    // Limpia el contenido del elemento HTML con el ID 'cajasimagenes'
    document.getElementById('cajasimagenes').innerHTML = '';

    for (var i = 0; i < imagenesPersonajesFiltradas.length; i++) {
        const info = imagenesPersonajesFiltradas[i];
        const divPersonaje = document.createElement('div');
        divPersonaje.className = 'character-item-epic';
        divPersonaje.id = 'personaje-' + i;
        divPersonaje.draggable = true;
        divPersonaje.dataset.personajeImagen = info.personaje; // guardar ruta original
        divPersonaje.addEventListener('dragstart', arrastrar, false);
        divPersonaje.addEventListener('dragend', finalizado, false);

        const imgPersonaje = document.createElement('img');
        imgPersonaje.src = info.personaje;
        imgPersonaje.draggable = false;
        imgPersonaje.alt = info.nombre;
        imgPersonaje.className = 'character-sprite';

        divPersonaje.appendChild(imgPersonaje);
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

function getFileName(ruta) {
    if(!ruta) return '';
    return ruta.split('/').pop().toLowerCase();
}

function eventoDrop(e) {
    e.preventDefault();
    const id = e.dataTransfer.getData('Text');
    const divPersonaje = document.getElementById(id);
    let lienzo = e.target;
    // Si el target fue la etiqueta interna, subir al contenedor .lienzo
    if(!lienzo.classList.contains('lienzo')) {
        lienzo = lienzo.closest('.lienzo');
    }
    if (!lienzo || !divPersonaje) return;

    if (lienzo.classList.contains('lienzo')) {
        const casaKey = lienzo.dataset.casaImagen; // ruta relativa guardada
        const imgTag = divPersonaje.querySelector('img');
        const personajeFile = getFileName(imgTag ? imgTag.src : '');
        const expectedFile = getFileName(mapeoCasasPersonajes[casaKey].personaje);

        // Ya ocupada
        if (lienzo.querySelector('.imagen-personaje')) {
            mostrarMensaje('Ya no puedes colocar aquí', 'rojo');
            puntaje = Math.max(0, puntaje - 50);
            actualizarPuntaje();
            reproducirSonido('../media/audios/sonido_personajes/perder.wav');
            return;
        }

        if (personajeFile === expectedFile) {
            // Acierto
            const imgNueva = document.createElement('img');
            imgNueva.src = imgTag.src;
            imgNueva.className = 'imagen-personaje';
            imgNueva.style.position = 'absolute';
            imgNueva.style.top = '50%';
            imgNueva.style.left = '50%';
            imgNueva.style.transform = 'translate(-50%, -50%)';
            imgNueva.style.maxWidth = '40%';
            imgNueva.style.maxHeight = '40%';
            lienzo.appendChild(imgNueva);

            const nombrePersonaje = document.createElement('div');
            nombrePersonaje.textContent = mapeoCasasPersonajes[casaKey].nombre;
            nombrePersonaje.className = 'nombre-personaje-en-casa';
            lienzo.appendChild(nombrePersonaje);

            divPersonaje.style.visibility = 'hidden';
            reproducirSonidoYVoz(mapeoCasasPersonajes[casaKey].sonido, mapeoCasasPersonajes[casaKey].voz);
            mostrarMensaje('¡Felicidades! ¡Acertaste!', 'verde');
            puntaje += 135;
            actualizarPuntaje();

            const imagenesEnLienzos = document.querySelectorAll('.lienzo .imagen-personaje');
            if (imagenesEnLienzos.length === 3) {
                setTimeout(() => {
                    anime({
                        targets: 'body',
                        opacity: 0,
                        duration: 1000,
                        easing: 'easeInOutQuad',
                        complete: function() {
                            sessionStorage.setItem('bestTime', String(tiempoInicial));
                            sessionStorage.setItem('puntaje', String(puntaje));
                            window.location.href = 'PantallaJuego2.html';
                        }
                    });
                }, 2000);
            }
        } else {
            puntaje = Math.max(0, puntaje - 65);
            actualizarPuntaje();
            mostrarMensaje('Inténtalo de nuevo', 'rojo');
            reproducirSonido('../media/audios/sonido_personajes/perder.wav');
        }
    }
}


function reproducirSonidoYVoz(nombreSonido, nombreVoz) {
    reproducirSonido(nombreSonido)
        .then(() => reproducirVoz(nombreVoz))
        .catch((error) => console.error(error));
}

function reproducirSonido(nombreSonido) {
    return new Promise((resolve, reject) => {
        const audio = new Audio(nombreSonido);
        audio.addEventListener('ended', () => resolve());
        audio.addEventListener('error', (error) => reject(error));
        audio.play();
    });
}

function reproducirVoz(nombreVoz) {
    return new Promise((resolve, reject) => {
        const voz = new Audio(nombreVoz);
        voz.addEventListener('ended', () => resolve());
        voz.addEventListener('error', (error) => reject(error));
        voz.play();
    });
}

function mostrarNombrePersonaje(nombre) {
    const nombrePersonaje = document.getElementById("nombrePersonaje");
    nombrePersonaje.textContent = 'Personaje: ' + nombre;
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
function actualizarPuntaje() {
    var puntajeElemento = document.getElementById('puntaje');
    puntajeElemento.textContent = 'Puntaje: ' + puntaje;
    try { sessionStorage.setItem('puntaje', String(puntaje)); } catch(e) { /* noop */ }
    
    // Remover estilos de posición absoluta para usar el diseño CSS épico
    puntajeElemento.style.position = '';
    puntajeElemento.style.top = '';
    puntajeElemento.style.left = '';
    puntajeElemento.style.fontSize = '';
    puntajeElemento.style.color = '';
    puntajeElemento.style.background = '';
    puntajeElemento.style.padding = '';
    puntajeElemento.style.borderRadius = '';
    puntajeElemento.style.textShadow = '';
}
// La inicialización se realiza desde el HTML (DOMContentLoaded) para evitar doble reinicio.