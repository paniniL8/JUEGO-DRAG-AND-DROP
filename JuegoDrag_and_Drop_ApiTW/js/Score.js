// ===== PIXELQUEST - SISTEMA DE PUNTAJES CON BASE DE DATOS =====

function PlayAudio() {
    var audio = document.getElementById('musicaFondo');
    audio.volume = 0.1; // Establece el volumen al 10%
    audio.play();
}

// Función para terminar el juego y guardar en base de datos
async function endGame(alias, score, time) {
    try {
        // Mostrar la pantalla de felicitación
        document.getElementById('gameCanvas').style.display = 'none';
        document.getElementById('congratulationsScreen').style.display = 'flex';
        document.getElementById('playerAlias').textContent = alias;
    // Mostrar puntaje final (el label ya dice Puntuación Final en el HTML, pero mantenemos texto descriptivo)
    document.getElementById('finalScore').textContent = `Puntuación Final: ${score}`;

        // Guardar el puntaje en la base de datos
    const puntajeGuardado = await guardarPuntaje(score, time);
        
        if (puntajeGuardado.success) {
            console.log('🎯 Puntaje guardado exitosamente en la base de datos');
            
            // Obtener estadísticas actualizadas
            const mejorPuntaje = await obtenerMejorPuntajeUsuario(alias);
            const topPuntajes = typeof obtenerTopPuntajes === 'function' ? await obtenerTopPuntajes(10) : [];
            
            // Tiempo de la corrida actual (parámetro time) prioridad; si no existe usar mejor tiempo histórico.
            const currentRunTimeText = (typeof time === 'number' && time > 0) ? formatearTiempo(time) : (mejorPuntaje.tiempo > 0 ? formatearTiempo(mejorPuntaje.tiempo) : 'N/A');
            // Solo el tiempo, el label visual ya existe en la tarjeta.
            const bestTimeEl = document.getElementById('bestTime');
            if (bestTimeEl) bestTimeEl.textContent = currentRunTimeText;
            
            // Actualizar tabla de puntuaciones
            actualizarTablaPuntuaciones(topPuntajes);
            
            // Mostrar mensaje de éxito épico
            mostrarMensajeEpicoScore('🏆 ¡Puntaje guardado exitosamente!', 'success');
            
        } else {
            console.error('Error al guardar puntaje:', puntajeGuardado.error);
            mostrarMensajeEpicoScore('❌ Error al guardar puntaje', 'error');
        }
        
    } catch (error) {
        console.error('Error en endGame:', error);
        mostrarMensajeEpicoScore('❌ Error de conexión con la base de datos', 'error');
    }
}

// Función para mostrar la pantalla de felicitaciones con datos de la base de datos
async function mostrarPantallaFelicitaciones() {
    try {
        // Recuperar alias del usuario actual
        var aliasUsuario = sessionStorage.getItem("currentAlias") || 
                          sessionStorage.getItem("aliasUsuario") || 
                          'Jugador';
        var puntajeFinal = sessionStorage.getItem("puntajeFinal") || '0';

        // Obtener las mejores puntuaciones de la base de datos
    const topPuntajes = typeof obtenerTopPuntajes === 'function' ? await obtenerTopPuntajes(10) : [];
        
        // Encontrar el tbody de la tabla por su ID
        const tabla = document.getElementById('tablaPuntuaciones');
        const tbody = tabla ? tabla.querySelector('tbody') : null;
        if (tbody && topPuntajes && topPuntajes.length > 0) {
            tbody.innerHTML = '';
            
            // Llenar tabla con datos de la base de datos
            topPuntajes.forEach((puntaje, index) => {
                var fila = document.createElement("tr");
                fila.className = 'score-row-epic';
                
                // Añadir clase especial para el jugador actual
                if (puntaje.alias === aliasUsuario) {
                    fila.classList.add('current-player-row');
                }
                
                // Añadir clase especial para los primeros 3 lugares
                if (index < 3) {
                    fila.classList.add(`rank-${index + 1}`);
                }
                
                var celdaRank = document.createElement("td");
                var celdaAlias = document.createElement("td");
                var celdaPuntaje = document.createElement("td");
                var celdaTiempo = document.createElement("td");
                
                // Asignar contenido a las celdas
                celdaRank.innerHTML = getRankIcon(index + 1);
                celdaAlias.textContent = puntaje.alias;
                celdaPuntaje.textContent = puntaje.puntos;
                celdaTiempo.textContent = formatearTiempo(puntaje.tiempo);
                
                // Añadir las celdas a la fila
                fila.appendChild(celdaRank);
                fila.appendChild(celdaAlias);
                fila.appendChild(celdaPuntaje);
                fila.appendChild(celdaTiempo);
                tbody.appendChild(fila);
            });
        } else {
            // Si no hay datos, mostrar mensaje
            if (tbody) tbody.innerHTML = '<tr><td colspan="4" class="no-data">No hay puntuaciones disponibles</td></tr>';
        }

        // Mostrar la pantalla de felicitaciones
        document.getElementById('congratulationsScreen').style.display = 'flex';
        
    } catch (error) {
        console.error('Error al mostrar pantalla de felicitaciones:', error);
        // Mostrar tabla vacía en caso de error
        const tbody = document.getElementById("tablaPuntuaciones");
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="4" class="error-message">Error al cargar puntuaciones</td></tr>';
        }
    }
}

// Función para actualizar la tabla de puntuaciones
function actualizarTablaPuntuaciones(topPuntajes) {
    const tabla = document.getElementById('tablaPuntuaciones');
    const tbody = tabla ? tabla.querySelector('tbody') : null;
    if (!tbody || !topPuntajes) return;
    tbody.innerHTML = '';
    
    topPuntajes.forEach((puntaje, index) => {
        const fila = document.createElement("tr");
        fila.className = 'score-row-epic';
        
        if (index < 3) {
            fila.classList.add(`rank-${index + 1}`);
        }
        
        const celdaRank = document.createElement("td");
        const celdaAlias = document.createElement("td");
        const celdaPuntaje = document.createElement("td");
        const celdaTiempo = document.createElement("td");
        
        celdaRank.innerHTML = getRankIcon(index + 1);
        celdaAlias.textContent = puntaje.alias;
        celdaPuntaje.textContent = puntaje.puntos;
        celdaTiempo.textContent = formatearTiempo(puntaje.tiempo);
        
        fila.appendChild(celdaRank);
        fila.appendChild(celdaAlias);
        fila.appendChild(celdaPuntaje);
        fila.appendChild(celdaTiempo);
        tbody.appendChild(fila);
    });
}

// Función para obtener icono de ranking
function getRankIcon(rank) {
    switch(rank) {
        case 1: return '🥇';
        case 2: return '🥈';
        case 3: return '🥉';
        default: return `<span class="rank-number">${rank}</span>`;
    }
}

// Función principal para terminar el juego
async function mainEndGame() {
    try {
        let currentAlias = sessionStorage.getItem('currentAlias') || 
                          sessionStorage.getItem('aliasUsuario') || 'Jugador';
        let currentMaxPoints = parseInt(sessionStorage.getItem('puntaje') || '0');
        let currentMaxTime = parseInt(sessionStorage.getItem('bestTime') || '0');

        console.log('🎮 Terminando juego:', currentAlias, currentMaxPoints, currentMaxTime);
        
        // Guardar en base de datos
        await endGame(currentAlias, currentMaxPoints, currentMaxTime);
        // Intentar inmediatamente traer ranking para que esté listo al pulsar botón
        try {
            const ranking = typeof obtenerTopPuntajes === 'function' ? await obtenerTopPuntajes(10) : [];
            actualizarTablaPuntuaciones(ranking);
        } catch(e){ console.warn('No se pudo precargar ranking', e); }
        await mostrarPantallaFelicitaciones();
        
    } catch (error) {
        console.error('Error en mainEndGame:', error);
        mostrarMensajeEpicoScore('❌ Error al procesar fin de juego', 'error');
    }
}

// Función para mostrar mensajes épicos en la pantalla de score
function mostrarMensajeEpicoScore(mensaje, tipo = 'info') {
    const mensajeDiv = document.createElement('div');
    mensajeDiv.className = `mensaje-score-epic ${tipo}`;
    mensajeDiv.innerHTML = `
        <div class="mensaje-score-content">
            ${mensaje}
        </div>
    `;
    
    document.body.appendChild(mensajeDiv);
    
    setTimeout(() => {
        mensajeDiv.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        mensajeDiv.classList.add('hide');
        setTimeout(() => {
            if (mensajeDiv.parentNode) {
                mensajeDiv.remove();
            }
        }, 500);
    }, 3000);
}

// Función de utilidad para formatear tiempo (usa la ya existente global si está)
if(typeof formatearTiempo === 'undefined'){
    function formatearTiempo(segundos){
        if (!segundos || segundos === 0) return '00:00';
        const minutos = Math.floor(segundos / 60);
        const segs = segundos % 60;
        return `${minutos.toString().padStart(2, '0')}:${segs.toString().padStart(2, '0')}`;
    }
}

// Estilos CSS épicos para la pantalla de score
const estilosScore = `
.score-row-epic {
    transition: all 0.3s ease;
    animation: scoreRowAppear 0.5s ease-out;
}

.score-row-epic:hover {
    background: rgba(0, 245, 255, 0.1);
    transform: translateX(10px);
}

.current-player-row {
    background: rgba(255, 215, 0, 0.2) !important;
    border: 2px solid #ffd700;
    box-shadow: 0 0 15px rgba(255, 215, 0, 0.5);
}

.rank-1 { background: rgba(255, 215, 0, 0.1); }
.rank-2 { background: rgba(192, 192, 192, 0.1); }
.rank-3 { background: rgba(205, 127, 50, 0.1); }

.rank-number {
    color: #00f5ff;
    font-weight: bold;
}

@keyframes scoreRowAppear {
    0% {
        opacity: 0;
        transform: translateY(20px);
    }
    100% {
        opacity: 1;
        transform: translateY(0);
    }
}

.mensaje-score-epic {
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10000;
    opacity: 0;
    transform: translateX(100%);
    transition: all 0.5s ease;
}

.mensaje-score-epic.show {
    opacity: 1;
    transform: translateX(0);
}

.mensaje-score-epic.hide {
    opacity: 0;
    transform: translateX(100%);
}

.mensaje-score-content {
    padding: 15px 25px;
    border-radius: 10px;
    font-family: 'Silkscreen', monospace;
    font-size: 14px;
    color: white;
    box-shadow: 0 5px 20px rgba(0, 0, 0, 0.3);
    border: 2px solid;
}

.mensaje-score-epic.success .mensaje-score-content {
    background: linear-gradient(45deg, #00ff88, #00cc6a);
    border-color: #00ff88;
}

.mensaje-score-epic.error .mensaje-score-content {
    background: linear-gradient(45deg, #ff4757, #ff3742);
    border-color: #ff4757;
}

.mensaje-score-epic.info .mensaje-score-content {
    background: linear-gradient(45deg, #00f5ff, #0099cc);
    border-color: #00f5ff;
}

.no-data, .error-message {
    text-align: center;
    color: #888;
    font-style: italic;
    padding: 20px;
}
`;

// Agregar estilos al documento
if (!document.getElementById('score-styles')) {
    const style = document.createElement('style');
    style.id = 'score-styles';
    style.textContent = estilosScore;
    document.head.appendChild(style);
}

// Ejecutar función principal cuando se carga el script
document.addEventListener('DOMContentLoaded', async function(){
    if(!document.getElementById('congratulationsScreen')) return;
    if(typeof asegurarUsuarioSesion === 'function'){
        await asegurarUsuarioSesion();
    }else{
        // fallback: intentar recrear usuario si falta id
        const alias = sessionStorage.getItem('currentAlias') || sessionStorage.getItem('aliasUsuario');
        if(alias && (!obtenerUsuarioActual().id)){
            try{ await crearObtenerUsuario(alias);}catch(e){console.error('Fallback crear usuario falló', e);}    
        }
    }
    mainEndGame();
});
