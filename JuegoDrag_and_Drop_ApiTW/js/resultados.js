// ===== PIXELQUEST - RESULTADOS CON BASE DE DATOS =====

window.onload = function() {
    // Obtener referencias a elementos
    const verPuntuacionesBtn = document.getElementById('verPuntuaciones');
    const tablaPuntuaciones = document.getElementById('tablaPuntuaciones');
    if(!tablaPuntuaciones){ console.warn('Tabla de puntuaciones no encontrada en esta página'); return; }
  
    // Agregar evento click al botón "Ver Puntuaciones"
    if (verPuntuacionesBtn) {
        verPuntuacionesBtn.addEventListener('click', mostrarPuntuaciones);
    }
    
    // Cargar puntuaciones automáticamente al cargar la página
    mostrarPuntuaciones();
  
    async function mostrarPuntuaciones() {
        try {
            // Mostrar indicador de carga
            mostrarCargando();
            
            // Obtener jugadores de la base de datos
            const jugadores = typeof obtenerTopPuntajes === 'function' ? await obtenerTopPuntajes(20) : []; // Obtener top 20 jugadores
            
            // Obtener el alias del jugador actual
            const currentAlias = sessionStorage.getItem('currentAlias');
  
            // Limpiar contenido previo de la tabla
            const tablaBody = tablaPuntuaciones.querySelector('tbody');
            if(!tablaBody){ console.error('tbody no encontrado en tablaPuntuaciones'); return; }
            tablaBody.innerHTML = '';
  
            if (jugadores && jugadores.length > 0) {
                // Recorrer jugadores e insertar filas en la tabla
                jugadores.forEach((jugador, index) => {
                    const fila = document.createElement('tr');
                    fila.className = 'resultado-row-epic';
                    
                    // Marcar la fila del jugador actual
                    if (jugador.alias === currentAlias) {
                        fila.classList.add('jugador-actual');
                    }
                    
                    // Añadir clase especial para los primeros 3 lugares
                    if (index < 3) {
                        fila.classList.add(`top-${index + 1}`);
                    }
                    
                    const tiempoFormateado = formatearTiempo(jugador.tiempo);
                    const ranking = getRankingIcon(index + 1);
                    
                    fila.innerHTML = `
                        <td class="ranking-cell">${ranking}</td>
                        <td class="alias-cell">${jugador.alias}</td>
                        <td class="puntos-cell">${jugador.puntos}</td>
                        <td class="tiempo-cell">${tiempoFormateado}</td>
                    `;
                    
                    // Animación de aparición escalonada
                    fila.style.animationDelay = `${index * 0.1}s`;
                    
                    tablaBody.appendChild(fila);
                });
                
                // Mostrar estadísticas adicionales
                mostrarEstadisticasGlobales(jugadores);
                
            } else {
                // No hay jugadores
                const fila = document.createElement('tr');
                fila.innerHTML = `
                    <td colspan="4" class="no-data-epic">
                        🎮 No hay puntuaciones registradas aún.<br>
                        ¡Sé el primero en jugar!
                    </td>
                `;
                tablaBody.appendChild(fila);
            }
  
            // Mostrar la tabla con animación
            tablaPuntuaciones.style.display = 'table';
            tablaPuntuaciones.classList.add('tabla-visible');
            
            // Ocultar indicador de carga
            ocultarCargando();
            
        } catch (error) {
            console.error('Error al mostrar puntuaciones:', error);
            
            // Mostrar mensaje de error
            const tablaBody = tablaPuntuaciones.querySelector('tbody');
            if(!tablaBody){ console.error('tbody no encontrado (error)'); return; }
            tablaBody.innerHTML = `
                <tr>
                    <td colspan="4" class="error-epic">
                        ❌ Error al cargar las puntuaciones.<br>
                        Verifica tu conexión a internet.
                    </td>
                </tr>
            `;
            
            tablaPuntuaciones.style.display = 'table';
            ocultarCargando();
        }
    }
    
    function mostrarEstadisticasGlobales(jugadores) {
        // Buscar si ya existe el contenedor de estadísticas
        let statsContainer = document.getElementById('estadisticas-globales');
        
        if (!statsContainer) {
            // Crear contenedor de estadísticas
            statsContainer = document.createElement('div');
            statsContainer.id = 'estadisticas-globales';
            statsContainer.className = 'stats-container-epic';
            
            // Insertar después de la tabla
            tablaPuntuaciones.parentNode.insertBefore(statsContainer, tablaPuntuaciones.nextSibling);
        }
        
        // Calcular estadísticas
        const totalJugadores = jugadores.length;
        const mejorPuntuacion = Math.max(...jugadores.map(j => j.puntos));
        const mejorTiempo = Math.min(...jugadores.filter(j => j.tiempo > 0).map(j => j.tiempo));
        const promedioPuntos = Math.round(jugadores.reduce((sum, j) => sum + j.puntos, 0) / totalJugadores);
        
        statsContainer.innerHTML = `
            <h3>📊 Estadísticas Globales</h3>
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon">👥</div>
                    <div class="stat-value">${totalJugadores}</div>
                    <div class="stat-label">Jugadores</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">🏆</div>
                    <div class="stat-value">${mejorPuntuacion}</div>
                    <div class="stat-label">Mejor Puntaje</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">⚡</div>
                    <div class="stat-value">${mejorTiempo !== Infinity ? formatearTiempo(mejorTiempo) : 'N/A'}</div>
                    <div class="stat-label">Mejor Tiempo</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">📈</div>
                    <div class="stat-value">${promedioPuntos}</div>
                    <div class="stat-label">Promedio</div>
                </div>
            </div>
        `;
    }
    
    function mostrarCargando() {
        const loadingDiv = document.createElement('div');
        loadingDiv.id = 'loading-epic';
        loadingDiv.className = 'loading-container-epic';
        loadingDiv.innerHTML = `
            <div class="loading-spinner-epic"></div>
            <div class="loading-text">🎮 Cargando puntuaciones épicas...</div>
        `;
        
        document.body.appendChild(loadingDiv);
    }
    
    function ocultarCargando() {
        const loadingDiv = document.getElementById('loading-epic');
        if (loadingDiv) {
            loadingDiv.remove();
        }
    }
    
    function getRankingIcon(posicion) {
        switch(posicion) {
            case 1: return '🥇';
            case 2: return '🥈';
            case 3: return '🥉';
            default: return `<span class="rank-number">#${posicion}</span>`;
        }
    }
    
    function formatearTiempo(segundos) {
        if (!segundos || segundos === 0) return '00:00';
        
        const minutos = Math.floor(segundos / 60);
        const segs = segundos % 60;
        return `${minutos.toString().padStart(2, '0')}:${segs.toString().padStart(2, '0')}`;
    }
};

// Estilos CSS épicos para resultados
const estilosResultados = `
.resultado-row-epic {
    transition: all 0.3s ease;
    animation: rowSlideIn 0.6s ease-out;
    animation-fill-mode: both;
    opacity: 0;
}

.resultado-row-epic:nth-child(odd) {
    background: rgba(0, 245, 255, 0.05);
}

.resultado-row-epic:hover {
    background: rgba(0, 245, 255, 0.15);
    transform: translateX(10px) scale(1.02);
    box-shadow: 0 5px 15px rgba(0, 245, 255, 0.3);
}

.jugador-actual {
    background: rgba(255, 215, 0, 0.2) !important;
    border: 2px solid #ffd700;
    box-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
}

.top-1 { background: rgba(255, 215, 0, 0.15) !important; }
.top-2 { background: rgba(192, 192, 192, 0.15) !important; }
.top-3 { background: rgba(205, 127, 50, 0.15) !important; }

@keyframes rowSlideIn {
    0% {
        opacity: 0;
        transform: translateX(-50px);
    }
    100% {
        opacity: 1;
        transform: translateX(0);
    }
}

.tabla-visible {
    animation: tableAppear 0.8s ease-out;
}

@keyframes tableAppear {
    0% {
        opacity: 0;
        transform: translateY(30px);
    }
    100% {
        opacity: 1;
        transform: translateY(0);
    }
}

.ranking-cell {
    text-align: center;
    font-size: 1.2rem;
    width: 80px;
}

.alias-cell {
    font-weight: bold;
    color: #00f5ff;
}

.puntos-cell {
    text-align: center;
    color: #ffd700;
    font-weight: bold;
}

.tiempo-cell {
    text-align: center;
    color: #ff006e;
    font-weight: bold;
}

.rank-number {
    color: #888;
    font-size: 0.9rem;
}

.no-data-epic, .error-epic {
    text-align: center;
    padding: 40px 20px;
    font-size: 1.2rem;
    color: #888;
    animation: messageFloat 2s ease-in-out infinite;
}

@keyframes messageFloat {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-5px); }
}

.stats-container-epic {
    margin: 30px 0;
    padding: 25px;
    background: rgba(0, 0, 0, 0.8);
    border: 2px solid #00f5ff;
    border-radius: 15px;
    animation: statsAppear 1s ease-out 0.5s both;
}

.stats-container-epic h3 {
    text-align: center;
    color: #ffd700;
    margin-bottom: 20px;
    font-size: 1.5rem;
    text-shadow: 0 0 10px #ffd700;
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 15px;
}

.stat-card {
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(0, 245, 255, 0.3);
    border-radius: 10px;
    padding: 15px;
    text-align: center;
    transition: all 0.3s ease;
}

.stat-card:hover {
    background: rgba(0, 245, 255, 0.1);
    transform: translateY(-5px);
    box-shadow: 0 10px 20px rgba(0, 245, 255, 0.2);
}

.stat-icon {
    font-size: 2rem;
    margin-bottom: 10px;
}

.stat-value {
    font-size: 1.5rem;
    font-weight: bold;
    color: #00f5ff;
    margin-bottom: 5px;
}

.stat-label {
    color: #ccc;
    font-size: 0.9rem;
}

@keyframes statsAppear {
    0% {
        opacity: 0;
        transform: translateY(30px);
    }
    100% {
        opacity: 1;
        transform: translateY(0);
    }
}

.loading-container-epic {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    z-index: 10000;
}

.loading-spinner-epic {
    width: 60px;
    height: 60px;
    border: 4px solid rgba(0, 245, 255, 0.3);
    border-left: 4px solid #00f5ff;
    border-radius: 50%;
    animation: spinEpic 1s linear infinite;
    margin-bottom: 20px;
}

@keyframes spinEpic {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

.loading-text {
    color: #00f5ff;
    font-size: 1.2rem;
    font-family: 'Silkscreen', monospace;
    animation: loadingPulse 1.5s ease-in-out infinite;
}

@keyframes loadingPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
}
`;

// Agregar estilos al documento
if (!document.getElementById('resultados-styles')) {
    const style = document.createElement('style');
    style.id = 'resultados-styles';
    style.textContent = estilosResultados;
    document.head.appendChild(style);
}