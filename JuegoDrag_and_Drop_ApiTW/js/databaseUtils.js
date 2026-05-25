// Utilidades para comunicación con la base de datos
const API_BASE_URL = 'http://localhost:3000';

// Variable global para almacenar el ID del usuario actual
let currentUserId = null;
let currentUserAlias = null;

/**
 * Crear o obtener usuario por alias
 */
async function crearObtenerUsuario(alias) {
    try {
        const response = await fetch(`${API_BASE_URL}/usuario`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ alias })
        });
        const data = await response.json();
        if(!response.ok) throw new Error(data.error || 'Error al crear/obtener usuario');
        currentUserId = data.usuario_id; currentUserAlias = alias;
        if(data.nuevo){
            mostrarMensajeExito(`Bienvenido ${alias}! Tu aventura comienza.`);
        } else {
            const mejor = await obtenerMejorPuntajeUsuario(alias);
            mostrarMensajeExito(`Bienvenido de nuevo ${alias}! Mejor puntaje: ${mejor.puntos} | Mejor tiempo: ${formatearTiempo(mejor.tiempo)}`);
        }
        return data.usuario_id;
    } catch(err){
        console.error(err); mostrarMensajeError('No se pudo registrar usuario'); throw err;
    }
}

/**
 * Obtener usuario por alias
 */
async function obtenerUsuario(alias) {
    try {
        const response = await fetch(`${API_BASE_URL}/usuario/${encodeURIComponent(alias.trim())}`);
        const data = await response.json();
        
        if (response.ok) {
            currentUserId = data.usuario_id;
            currentUserAlias = alias;
            return data.usuario_id;
        } else {
            return null; // Usuario no encontrado
        }
    } catch (error) {
        console.error('Error al obtener usuario:', error);
        return null;
    }
}

/**
 * Guardar puntaje en la base de datos
 */
async function guardarPuntaje(puntos, tiempoEnSegundos){
    if(!currentUserId) throw new Error('No hay usuario logueado');
    try{
        const response = await fetch(`${API_BASE_URL}/puntaje`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({usuario_id:currentUserId,puntos,mejor_tiempo:tiempoEnSegundos})});
        const data = await response.json();
        if(!response.ok) throw new Error(data.error||'Error al guardar puntaje');
        return {success:true};
    }catch(err){console.error(err); return {success:false,error:err.message};}
}

/**
 * Obtener todos los puntajes ordenados
 */
async function obtenerPuntajes() {
    try {
        const response = await fetch(`${API_BASE_URL}/puntajes`);
        const data = await response.json();
        
        if (response.ok) {
            console.log('[API] Puntajes crudos:', data);
            return data;
        } else {
            throw new Error(data.error || 'Error al obtener puntajes');
        }
    } catch (error) {
        console.error('Error al obtener puntajes:', error);
        return [];
    }
}

/**
 * Obtener mejor puntaje de un usuario específico
 */
async function obtenerMejorPuntajeUsuario(alias) {
    try {
        const url = `${API_BASE_URL}/usuario/${encodeURIComponent(alias.trim())}/mejor-puntaje`;
        const response = await fetch(url);
        if(!response.ok){
            if(response.status === 404) return {puntos:0, tiempo:0};
            throw new Error('Respuesta no OK');
        }
        let data; try { data = await response.json(); } catch(parseErr){
            console.warn('No JSON válido en mejor puntaje', parseErr); return {puntos:0, tiempo:0}; }
        return { puntos: data.mejor_puntos || 0, tiempo: data.mejor_tiempo || 0 };
    } catch (error) { console.error('Error al obtener mejor puntaje:', error); return { puntos: 0, tiempo: 0 }; }
}

/**
 * Formatear tiempo en segundos a formato HH:MM:SS
 */
function formatearTiempo(segundos) {
    const horas = Math.floor(segundos / 3600);
    const minutos = Math.floor((segundos % 3600) / 60);
    const secs = segundos % 60;
    
    return `${horas.toString().padStart(2, '0')}:${minutos.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Convertir tiempo de formato HH:MM:SS a segundos
 */
function tiempoASegundos(tiempoStr) {
    const partes = tiempoStr.split(':');
    const horas = parseInt(partes[0]) || 0;
    const minutos = parseInt(partes[1]) || 0;
    const segundos = parseInt(partes[2]) || 0;
    
    return horas * 3600 + minutos * 60 + segundos;
}

/**
 * Obtener el ID del usuario actual
 */
function obtenerUsuarioActual() {
    return {
        id: currentUserId,
        alias: currentUserAlias
    };
}

// Asegura que el usuario esté cargado (para páginas a las que se llega por refresh directo)
async function asegurarUsuarioSesion(){
    if(currentUserId) return currentUserId;
    const alias = sessionStorage.getItem('currentAlias') || sessionStorage.getItem('aliasUsuario');
    if(!alias) return null;
    try {
        // Intentar obtener primero
        const id = await obtenerUsuario(alias);
        if(id) return id;
        // Si no existe lo crea
        return await crearObtenerUsuario(alias);
    } catch(e){ console.error('No se pudo asegurar usuario de sesión', e); return null; }
}

/**
 * Mostrar mensaje de éxito
 */
function mostrarMensajeExito(mensaje) {
    const mensajeDiv = document.createElement('div');
    mensajeDiv.className = 'mensaje-database mensaje-verde';
    mensajeDiv.textContent = mensaje;
    document.body.appendChild(mensajeDiv);
    
    setTimeout(() => {
        document.body.removeChild(mensajeDiv);
    }, 3000);
}

/**
 * Mostrar mensaje de error
 */
function mostrarMensajeError(mensaje) {
    const mensajeDiv = document.createElement('div');
    mensajeDiv.className = 'mensaje-database mensaje-rojo';
    mensajeDiv.textContent = mensaje;
    document.body.appendChild(mensajeDiv);
    
    setTimeout(() => {
        document.body.removeChild(mensajeDiv);
    }, 3000);
}

// Estilos para los mensajes
const estilosMensajes = `
.mensaje-database {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 5px;
    color: white;
    font-family: 'Silkscreen', monospace;
    font-size: 14px;
    z-index: 10000;
    animation: slideIn 0.5s ease-out;
}

.mensaje-verde {
    background-color: #00cc00;
    border: 2px solid #00ff00;
}

.mensaje-rojo {
    background-color: #cc0000;
    border: 2px solid #ff0000;
}

@keyframes slideIn {
    from {
        transform: translateX(100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
}
`;

// Agregar estilos al documento
if (!document.getElementById('database-utils-styles')) {
    const style = document.createElement('style');
    style.id = 'database-utils-styles';
    style.textContent = estilosMensajes;
    document.head.appendChild(style);
}

// Obtener top N puntajes normalizado a formato {alias,puntos,tiempo}
async function obtenerTopPuntajes(limit=10){
    const todos = await obtenerPuntajes();
    // Filtro defensivo por alias quedándome con el primer registro (ya viene ordenado)
    const vistos = new Set();
    const filtrados = [];
    for(const row of todos){
        if(!vistos.has(row.alias)){
            vistos.add(row.alias);
            filtrados.push({ alias: row.alias, puntos: Number(row.puntos)||0, tiempo: Number(row.mejor_tiempo)||0 });
        }
        if(filtrados.length===limit) break;
    }
    return filtrados;
}

/**
 * Guardar elementos (personajes que le tocaron) para el usuario actual
 * elementos: array de strings (ej: ['Cuphead','Sonic','Zelda'])
 */
async function guardarElementos(elementos){
    if(!currentUserId){
        await asegurarUsuarioSesion();
        if(!currentUserId) throw new Error('Usuario no disponible para guardar elementos');
    }
    if(!Array.isArray(elementos) || elementos.length===0) return {success:true, skipped:true};
    try{
        const resp = await fetch(`${API_BASE_URL}/elementos`, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({usuario_id: currentUserId, elementos})});
        const data = await resp.json();
        if(!resp.ok) throw new Error(data.error||'Error al guardar elementos');
        return {success:true};
    }catch(e){ console.error('Error guardarElementos', e); return {success:false,error:e.message}; }
}

/** Obtener elementos históricos por alias */
async function obtenerElementos(alias){
    try {
        const resp = await fetch(`${API_BASE_URL}/elementos/${encodeURIComponent(alias)}`);
        const data = await resp.json();
        if(!resp.ok) throw new Error(data.error||'Error al obtener elementos');
        return data.elementos || [];
    }catch(e){ console.error('Error obtenerElementos', e); return []; }
}

/** Guardar (reemplazar) los 6 elementos finales de la ronda */
async function guardarElementosRonda(elementos){
    if(!currentUserId){ await asegurarUsuarioSesion(); if(!currentUserId) throw new Error('Usuario no disponible'); }
    if(!Array.isArray(elementos) || elementos.length===0) return {success:true, skipped:true};
    try {
        const resp = await fetch(`${API_BASE_URL}/elementos/replace`, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({usuario_id: currentUserId, elementos})});
        const data = await resp.json();
        if(!resp.ok) throw new Error(data.error||'Error al reemplazar elementos');
        return {success:true, count:data.count};
    } catch(e){ console.error('Error guardarElementosRonda', e); return {success:false,error:e.message}; }
}