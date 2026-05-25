// ===== PIXELQUEST - AUDIO ÉPICO CON REPRODUCCIÓN AUTOMÁTICA =====

let audioInitialized = false;
let musicPlaying = false;

// Configurar música automática cuando la página se carga
document.addEventListener('DOMContentLoaded', function() {
    initializeEpicAudio();
    setupAutoPlay();
});

function initializeEpicAudio() {
    const audio = document.getElementById('musicaFondo');
    if (audio) {
        audio.volume = 0.1; // Volumen bajo inicial
        audio.loop = true; // Reproducción en bucle
        
        // Intentar reproducir automáticamente
        const playPromise = audio.play();
        
        if (playPromise !== undefined) {
            playPromise.then(() => {
                console.log('🎵 Epic music started automatically!');
                musicPlaying = true;
                audioInitialized = true;
                updateAudioButtons();
            }).catch(error => {
                console.log('⚠️ Autoplay blocked by browser. User interaction required.');
                // Si autoplay está bloqueado, configurar para iniciar con primer click
                setupUserInteractionAudio();
            });
        }
    }
}

function setupAutoPlay() {
    // Intentar reproducir cuando el usuario haga cualquier interacción
    const interactionEvents = ['click', 'keydown', 'touchstart'];
    
    function handleUserInteraction() {
        if (!audioInitialized) {
            PlayAudio();
            interactionEvents.forEach(event => {
                document.removeEventListener(event, handleUserInteraction);
            });
        }
    }
    
    interactionEvents.forEach(event => {
        document.addEventListener(event, handleUserInteraction, { once: true });
    });
}

function setupUserInteractionAudio() {
    // Mostrar indicador visual de que la música está lista para reproducir
    const audioButtons = document.querySelectorAll('.epic-audio-btn');
    audioButtons.forEach(btn => {
        btn.classList.add('ready-to-play');
        btn.style.animation = 'epicReadyPulse 1s ease-in-out infinite';
    });
}

function PlayAudio() {
    const audio = document.getElementById('musicaFondo');
    if (audio) {
        audio.volume = 0.1;
        audio.loop = true;
        
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                console.log('🎵 Epic music playing!');
                musicPlaying = true;
                audioInitialized = true;
                updateAudioButtons();
                removeReadyToPlayStyles();
            }).catch(error => {
                console.error('Error playing audio:', error);
            });
        }
    }
}

function PauseAudio() {
    const audio = document.getElementById('musicaFondo');
    if (audio) {
        audio.pause();
        console.log('🔇 Epic music paused!');
        musicPlaying = false;
        updateAudioButtons();
    }
}

function updateAudioButtons() {
    const playButton = document.querySelector('button[onclick="PlayAudio()"]');
    const pauseButton = document.querySelector('button[onclick="PauseAudio()"]');
    
    if (playButton && pauseButton) {
        if (musicPlaying) {
            playButton.style.opacity = '0.5';
            pauseButton.style.opacity = '1';
            pauseButton.style.transform = 'scale(1.1)';
            playButton.style.transform = 'scale(0.9)';
        } else {
            playButton.style.opacity = '1';
            pauseButton.style.opacity = '0.5';
            playButton.style.transform = 'scale(1.1)';
            pauseButton.style.transform = 'scale(0.9)';
        }
    }
}

function removeReadyToPlayStyles() {
    const audioButtons = document.querySelectorAll('.epic-audio-btn');
    audioButtons.forEach(btn => {
        btn.classList.remove('ready-to-play');
        btn.style.animation = '';
    });
}

// Funciones adicionales para mejorar la experiencia
function toggleAudio() {
    if (musicPlaying) {
        PauseAudio();
    } else {
        PlayAudio();
    }
}

// Atajos de teclado para control de audio
document.addEventListener('keydown', function(event) {
    // Presionar 'M' para toggle de música
    if (event.key.toLowerCase() === 'm' && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        toggleAudio();
    }
    
    // Presionar Espacio para toggle de música (solo en página principal)
    if (event.code === 'Space' && event.target === document.body) {
        event.preventDefault();
        toggleAudio();
    }
});

// Guardar preferencia de audio en sessionStorage
function saveAudioPreference(isPlaying) {
    sessionStorage.setItem('pixelquest-audio-preference', isPlaying ? 'on' : 'off');
}

function loadAudioPreference() {
    const preference = sessionStorage.getItem('pixelquest-audio-preference');
    return preference === null ? true : preference === 'on'; // Por defecto: encendido
}

// Aplicar preferencias guardadas
window.addEventListener('load', function() {
    if (loadAudioPreference() && !musicPlaying) {
        setTimeout(() => {
            PlayAudio();
        }, 500); // Pequeño delay para que la página cargue completamente
    }
});

// Guardar preferencia cuando cambie el estado
const originalPlayAudio = PlayAudio;
const originalPauseAudio = PauseAudio;

PlayAudio = function() {
    originalPlayAudio();
    saveAudioPreference(true);
};

PauseAudio = function() {
    originalPauseAudio();
    saveAudioPreference(false);
};