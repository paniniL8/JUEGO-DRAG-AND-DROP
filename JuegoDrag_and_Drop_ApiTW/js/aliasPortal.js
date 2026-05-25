// Gestión del portal de alias: crea o reutiliza usuario y muestra sus mejores stats
document.addEventListener('DOMContentLoaded',()=>{
  const btn = document.getElementById('ingresar');
  const input = document.getElementById('alias');
  const statsDiv = document.getElementById('estadisticas');
  if(!btn || !input) return;

  async function procesar(){
    const alias = input.value.trim();
    if(!alias) return;
    try{
      // Si hay un alias anterior diferente, resetear estado de la partida (puntaje y tiempo)
      const aliasAnterior = sessionStorage.getItem('currentAlias');
      if(aliasAnterior && aliasAnterior !== alias){
        sessionStorage.removeItem('puntaje');
        sessionStorage.removeItem('puntajeFinal');
        sessionStorage.removeItem('tiempoAcumuladoSegundos');
        sessionStorage.removeItem('elementosPantalla1');
        sessionStorage.setItem('forceNewRun','1');
      }
      await crearObtenerUsuario(alias);
      // Obtener mejor puntaje para mostrar
      const mejor = await obtenerMejorPuntajeUsuario(alias);
      statsDiv.innerHTML = `
        <div class="stat-previous">
          <h3>Bienvenido${mejor.puntos>0? ' de nuevo':''} <span>${alias}</span></h3>
          <p>Mejor Puntaje: <strong>${mejor.puntos}</strong></p>
          <p>Mejor Tiempo: <strong>${formatearTiempo(mejor.tiempo)}</strong></p>
        </div>`;
      sessionStorage.setItem('currentAlias', alias);
      setTimeout(()=>{ window.location.href='PantallaJuego.html'; },800);
    }catch(err){ console.error(err); }
  }

  btn.addEventListener('click', procesar);
  input.addEventListener('keydown', e=>{ if(e.key==='Enter') procesar(); });
});