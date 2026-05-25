// Variables globales para manejo de jugadores con base de datos
let jugadores = [];

// Función para buscar un jugador por su alias en la base de datos
async function buscarJugador(alias) {
    try {
        const mejorPuntaje = await obtenerMejorPuntajeUsuario(alias);
        return {
            alias: alias,
            puntos: mejorPuntaje.puntos,
            mejorTiempo: mejorPuntaje.tiempo
        };
    } catch (error) {
        console.error('Error al buscar jugador:', error);
        return null;
    }
}

// Función para agregar un nuevo jugador en la base de datos
async function agregarJugador(alias) {
    try {
        const usuarioId = await crearObtenerUsuario(alias);
        console.log(`Jugador ${alias} creado/obtenido con ID: ${usuarioId}`);
        
        // Guardar el alias actual en sessionStorage para usarlo en el juego
        sessionStorage.setItem('currentAlias', alias);
        
        return {
            alias: alias,
            puntos: 0,
            mejorTiempo: 0
        };
    } catch (error) {
        console.error('Error al agregar jugador:', error);
        throw error;
    }
}

// Función para mostrar las estadísticas del jugador
function mostrarEstadisticas(jugador) {
    const estadisticasDiv = document.getElementById('estadisticas');
    if (estadisticasDiv) {
        const tiempoFormateado = jugador.mejorTiempo > 0 ? formatearTiempo(jugador.mejorTiempo) : '00:00:00';
        estadisticasDiv.innerHTML = `
            <div class="stats-card-epic">
                <h2>🎮 Estadísticas de ${jugador.alias}</h2>
                <div class="stat-item">
                    <i class="fas fa-trophy"></i>
                    <span>Puntos: ${jugador.puntos}</span>
                </div>
                <div class="stat-item">
                    <i class="fas fa-clock"></i>
                    <span>Mejor Tiempo: ${tiempoFormateado}</span>
                </div>
            </div>
        `;
    }
}

// Función para mostrar mensaje de bienvenida para nuevos jugadores
function mostrarMensajeBienvenida(alias) {
    const estadisticasDiv = document.getElementById('estadisticas');
    if (estadisticasDiv) {
        estadisticasDiv.innerHTML = `
            <div class="welcome-card-epic">
                <h2>¡Bienvenido ${alias}!</h2>
                <p>🌟 Eres un nuevo jugador épico</p>
                <p>🎯 ¡Prepárate para la aventura!</p>
                <div class="loading-bar">
                    <div class="loading-progress"></div>
                </div>
            </div>
        `;
    }
}

// Evento click en el botón "Ingresar" - Actualizado para usar base de datos
document.addEventListener('DOMContentLoaded', function() {
    const ingresarBtn = document.getElementById('ingresar');
    if (ingresarBtn) {
        ingresarBtn.addEventListener('click', async () => {
            const aliasInput = document.getElementById('alias');
            const alias = aliasInput.value.trim();
            
            if (alias.length === 0) {
                mostrarMensajeAnimado('❌ Por favor, ingrese un alias válido.');
                return;
            }
            
            if (alias.length > 50) {
                mostrarMensajeAnimado('❌ El alias debe tener máximo 50 caracteres.');
                return;
            }
            
            try {
                // Deshabilitar el botón mientras se procesa
                ingresarBtn.disabled = true;
                ingresarBtn.textContent = 'Cargando...';
                
                // Buscar si el jugador ya existe en la base de datos
                const jugadorExistente = await buscarJugador(alias);
                
                if (jugadorExistente && jugadorExistente.puntos > 0) {
                    // Jugador existente con puntajes
                    mostrarEstadisticas(jugadorExistente);
                    mostrarMensajeAnimado(`🎮 ¡Bienvenido de vuelta, ${alias}!`);
                } else {
                    // Jugador nuevo o sin puntajes
                    await agregarJugador(alias);
                    mostrarMensajeBienvenida(alias);
                    mostrarMensajeAnimado(`🌟 ¡Jugador ${alias} registrado exitosamente!`);
                }
                
                // Redirigir después de 3 segundos
                setTimeout(() => {
                    window.location.href = 'PantallaJuego.html';
                }, 3000);
                
            } catch (error) {
                console.error('Error al procesar jugador:', error);
                mostrarMensajeAnimado('❌ Error al conectar con la base de datos. Inténtalo de nuevo.');
                ingresarBtn.disabled = false;
                ingresarBtn.textContent = 'Ingresar';
            }
        });
        
        // Permitir presionar Enter para ingresar
        const aliasInput = document.getElementById('alias');
        if (aliasInput) {
            aliasInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    ingresarBtn.click();
                }
            });
        }
    }
});

// Función para mostrar un mensaje animado épico
function mostrarMensajeAnimado(mensaje) {
    // Remover mensaje anterior si existe
    const mensajeAnterior = document.querySelector('.mensaje-animado-epic');
    if (mensajeAnterior) {
        mensajeAnterior.remove();
    }
    
    const mensajeDiv = document.createElement('div');
    mensajeDiv.className = 'mensaje-animado-epic';
    mensajeDiv.innerHTML = `
        <div class="mensaje-content">
            ${mensaje}
        </div>
    `;
    
    document.body.appendChild(mensajeDiv);
    
    // Animación de entrada
    setTimeout(() => {
        mensajeDiv.classList.add('show');
    }, 10);
    
    // Animación de salida después de 3 segundos
    setTimeout(() => {
        mensajeDiv.classList.add('hide');
        setTimeout(() => {
            if (mensajeDiv.parentNode) {
                mensajeDiv.remove();
            }
        }, 500);
    }, 3000);
}

// Estilos CSS épicos para los mensajes y estadísticas
const estilosEpicos = `
.mensaje-animado-epic {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) scale(0.5);
    z-index: 10000;
    opacity: 0;
    transition: all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.mensaje-animado-epic.show {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
}

.mensaje-animado-epic.hide {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.5);
}

.mensaje-content {
    background: linear-gradient(45deg, #ff006e, #9d00ff);
    color: white;
    padding: 20px 30px;
    border-radius: 15px;
    font-family: 'Silkscreen', monospace;
    font-size: 16px;
    text-align: center;
    box-shadow: 
        0 10px 30px rgba(255, 0, 110, 0.5),
        0 0 50px rgba(157, 0, 255, 0.3);
    border: 2px solid rgba(255, 255, 255, 0.3);
    backdrop-filter: blur(10px);
    animation: messageGlow 2s ease-in-out infinite alternate;
}

@keyframes messageGlow {
    0% { box-shadow: 0 10px 30px rgba(255, 0, 110, 0.5), 0 0 50px rgba(157, 0, 255, 0.3); }
    100% { box-shadow: 0 15px 40px rgba(255, 0, 110, 0.8), 0 0 70px rgba(157, 0, 255, 0.6); }
}

.stats-card-epic {
    background: rgba(0, 0, 0, 0.8);
    border: 3px solid #00f5ff;
    border-radius: 20px;
    padding: 25px;
    margin: 20px 0;
    text-align: center;
    animation: statsCardGlow 3s ease-in-out infinite;
    position: relative;
    overflow: hidden;
}

.stats-card-epic::before {
    content: '';
    position: absolute;
    top: -2px;
    left: -2px;
    right: -2px;
    bottom: -2px;
    background: linear-gradient(45deg, #00f5ff, #ff006e, #ffd700, #00f5ff);
    background-size: 400% 400%;
    border-radius: 20px;
    z-index: -1;
    animation: borderFlow 4s linear infinite;
}

@keyframes borderFlow {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
}

@keyframes statsCardGlow {
    0%, 100% { box-shadow: 0 0 20px rgba(0, 245, 255, 0.5); }
    50% { box-shadow: 0 0 40px rgba(0, 245, 255, 0.8); }
}

.stats-card-epic h2 {
    color: #ffd700;
    margin-bottom: 20px;
    font-size: 1.5rem;
    text-shadow: 0 0 15px #ffd700;
}

.stat-item {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin: 15px 0;
    color: white;
    font-size: 1.2rem;
}

.stat-item i {
    color: #00f5ff;
    font-size: 1.5rem;
    animation: iconBounce 2s ease-in-out infinite;
}

@keyframes iconBounce {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.1); }
}

.welcome-card-epic {
    background: rgba(0, 0, 0, 0.9);
    border: 3px solid #ffd700;
    border-radius: 20px;
    padding: 30px;
    margin: 20px 0;
    text-align: center;
    animation: welcomeCardPulse 2s ease-in-out infinite;
    position: relative;
    overflow: hidden;
}

.welcome-card-epic::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 215, 0, 0.2), transparent);
    animation: welcomeSweep 3s linear infinite;
}

@keyframes welcomeSweep {
    0% { left: -100%; }
    100% { left: 100%; }
}

@keyframes welcomeCardPulse {
    0%, 100% { box-shadow: 0 0 25px rgba(255, 215, 0, 0.6); }
    50% { box-shadow: 0 0 45px rgba(255, 215, 0, 1); }
}

.welcome-card-epic h2 {
    color: #ffd700;
    margin-bottom: 15px;
    font-size: 1.8rem;
    text-shadow: 0 0 20px #ffd700;
}

.welcome-card-epic p {
    color: white;
    margin: 10px 0;
    font-size: 1.1rem;
}

.loading-bar {
    width: 100%;
    height: 8px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 4px;
    margin-top: 20px;
    overflow: hidden;
}

.loading-progress {
    height: 100%;
    background: linear-gradient(45deg, #00f5ff, #ff006e);
    border-radius: 4px;
    animation: loadingProgress 3s ease-in-out;
}

@keyframes loadingProgress {
    0% { width: 0%; }
    100% { width: 100%; }
}

#ingresar:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none !important;
}
`;

// Agregar estilos al documento
if (!document.getElementById('contador-tiempo-styles')) {
    const style = document.createElement('style');
    style.id = 'contador-tiempo-styles';
    style.textContent = estilosEpicos;
    document.head.appendChild(style);
}