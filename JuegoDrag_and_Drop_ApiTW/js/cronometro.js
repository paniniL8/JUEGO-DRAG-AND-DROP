// ===== Cronómetro Unificado entre Niveles (solo sessionStorage) =====
// Mantiene el tiempo acumulado al pasar de Nivel 1 a Nivel 2 sin reiniciar.

let intervalo = null;
let tiempoInicial = 0; // segundos acumulados
const KEY_TIEMPO = 'tiempoAcumuladoSegundos';

function formatearTiempo(totalSegundos){
    let horas = Math.floor(totalSegundos / 3600);
    let minutos = Math.floor((totalSegundos % 3600) / 60);
    let segundos = totalSegundos % 60;
    return [horas,minutos,segundos].map(v => String(v).padStart(2,'0')).join(':');
}

function cargarTiempoPrevio(){
    try { return parseInt(sessionStorage.getItem(KEY_TIEMPO) || '0', 10); } catch(e){ return 0; }
}

function guardarTiempo(){
    try { sessionStorage.setItem(KEY_TIEMPO, String(tiempoInicial)); } catch(e){ /* noop */ }
}

function iniciarCronometro(){
    const contador = document.getElementById('cronometro');
    if(!contador) return;
    if(intervalo) return; // evita múltiples intervalos

    tiempoInicial = cargarTiempoPrevio();
    contador.textContent = formatearTiempo(tiempoInicial);

    intervalo = setInterval(() => {
        tiempoInicial++;
        contador.textContent = formatearTiempo(tiempoInicial);
        guardarTiempo();
    }, 1000);
}

function detenerCronometro(){
    if(intervalo){
        clearInterval(intervalo);
        intervalo = null;
        guardarTiempo();
    }
}

function obtenerTiempoActualSegundos(){ return tiempoInicial; }

// Exponer API mínima global
if(typeof window !== 'undefined'){
    window.iniciarCronometro = iniciarCronometro;
    window.detenerCronometro = detenerCronometro;
    window.obtenerTiempoActualSegundos = obtenerTiempoActualSegundos;
}

// Iniciar automáticamente al cargar cada pantalla de juego
window.addEventListener('DOMContentLoaded', iniciarCronometro);


