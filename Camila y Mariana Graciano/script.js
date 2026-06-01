// ── SPARKLES (Destellos) ──
(function(){
  const c = document.getElementById('sparkles');
  if(!c) return;
  for(let i=0; i<28; i++){
    const s = document.createElement('div');
    s.className = 'sparkle';
    s.style.cssText = `
      left:${Math.random()*100}%;
      top:${Math.random()*100}%;
      animation-delay:${Math.random()*4}s;
      animation-duration:${2+Math.random()*3}s;
      width:${3+Math.random()*5}px;
      height:${3+Math.random()*5}px;
      background:${Math.random()>.5 ? '#e8c96b' : '#f4b8cc'};
    `;
    c.appendChild(s);
  }
})();

// ── PÉTALOS ANIMADOS ──
(function(){
  const pc = document.getElementById('petals-container');
  if(!pc) return;
  pc.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:999;overflow:hidden;';
  const colors = ['#f4b8cc', '#fce8f0', '#e8c96b', '#f0b3c6'];
  for(let i=0; i<18; i++){
    const p = document.createElement('div');
    p.className = 'petal';
    p.style.cssText = `
      position:absolute;
      top:-20px;
      left:${Math.random()*100}%;
      background:${colors[Math.floor(Math.random()*colors.length)]};
      width:${8+Math.random()*8}px;
      height:${12+Math.random()*8}px;
      border-radius:50% 0 50% 0;
      opacity:0;
      animation: fall ${8+Math.random()*10}s linear infinite;
      animation-delay: ${Math.random()*12}s;
      transform: rotate(${Math.random()*360}deg);
    `;
    pc.appendChild(p);
  }
})();

const style = document.createElement('style');
style.innerHTML = `
@keyframes fall {
  0% { opacity:0; transform:translateY(0) rotate(0deg); }
  10% { opacity:0.6; }
  90% { opacity:0.3; }
  100% { opacity:0; transform:translateY(100vh) rotate(360deg); }
}`;
document.head.appendChild(style);


// ── LÓGICA DEL SOBRE Y DATOS BASE64 ──
// ⚠️  NO MODIFICAR esta función — aquí vive toda la lógica del parámetro ?d=
// ── FUNCIÓN DE APOYO PARA CARACTERES ESPECIALES (Ñ, Acentos) ──
function decodificarUTF8(str) {
    try {
        const binario = atob(str);
        const bytes = new Uint8Array(binario.length);
        for (let i = 0; i < binario.length; i++) {
            bytes[i] = binario.charCodeAt(i);
        }
        return new TextDecoder().decode(bytes);
    } catch (e) {
        console.error("Error en decodificación UTF8:", e);
        return null;
    }
}

// ── LÓGICA DEL SOBRE Y DATOS BASE64 ──
function obtenerDatosURL() {
    const params = new URLSearchParams(window.location.search);
    const dataEncoded = params.get('d');

    if (dataEncoded) {
        // Usamos la nueva función de decodificación
        const decodedString = decodificarUTF8(dataEncoded);
        
        if (decodedString) {
            const [nombre, invitados, folio, mesa] = decodedString.split('|');

            const elNombreSobre = document.getElementById('nombre-invitado-sobre');
            if (elNombreSobre) elNombreSobre.textContent = nombre;

            if (document.getElementById('ticket-invitado'))
                document.getElementById('ticket-invitado').textContent = nombre;
            if (document.getElementById('ticket-personas'))
                document.getElementById('ticket-personas').textContent = invitados || "1";
// NUEVO: Asignar Mesa
            if (document.getElementById('ticket-mesa'))
                document.getElementById('ticket-mesa').textContent = mesa || "—";

            if (document.getElementById('ticket-folio'))
                document.getElementById('ticket-folio').textContent = "#" + (folio || "0000");

            window._rsvpData = { nombre, invitados: invitados || "1", folio: folio || "0000", mesa: mesa || "—" };

            const elRsvpNombre = document.getElementById('rsvp-nombre-display');
            if (elRsvpNombre) elRsvpNombre.textContent = nombre;
        } else {
            mostrarValoresPorDefecto();
        }
    } else {
        mostrarValoresPorDefecto();
    }
}

function mostrarValoresPorDefecto() {
    const defect = "Invitado Especial";
    if (document.getElementById('nombre-invitado-sobre'))
        document.getElementById('nombre-invitado-sobre').textContent = defect;
    if (document.getElementById('ticket-invitado'))
        document.getElementById('ticket-invitado').textContent = defect;
    if (document.getElementById('ticket-personas'))
        document.getElementById('ticket-personas').textContent = "--";
    if (document.getElementById('ticket-folio'))
        document.getElementById('ticket-folio').textContent = "#0000";

    window._rsvpData = { nombre: defect, invitados: "1", folio: "0000" };
    const elRsvpNombreDef = document.getElementById('rsvp-nombre-display');
    if (elRsvpNombreDef) elRsvpNombreDef.textContent = defect;
}




// ── ABRIR SOBRE ──
function abrirSobre() {
    const sobreImg = document.getElementById('img-sobre');
    const wrapper  = document.getElementById('sobre-wrapper');
    const musica   = document.getElementById('musica-invitacion');

    document.getElementById('btn-musica').style.display = 'block';

    sobreImg.src = "sobre abierto.png";

    if (musica) {
        musica.volume = 0;
        musica.play().catch(err => console.log("Audio bloqueado:", err));
        let vol = 0;
        const fadeIn = setInterval(() => {
            if (vol < 0.3) { vol += 0.05; musica.volume = vol; }
            else clearInterval(fadeIn);
        }, 200);
    }

    setTimeout(() => { wrapper.classList.add('sobre-oculto'); }, 900);
}




// ════════════════════════════════════════════════
// ── RSVP — SELECCIÓN Y ENVÍO ──
// ════════════════════════════════════════════════
let respuestaSeleccionada = "";

function seleccionarRespuesta(valor) {
    // Forzamos a que el valor sea EXACTAMENTE como lo espera Google
    // Asegúrate de que en tu Google Forms diga exactamente esto:
    respuestaSeleccionada = valor; 
    
    const btnSi = document.getElementById('btn-si');
    const btnNo = document.getElementById('btn-no');

    if(btnSi) btnSi.classList.toggle('active', valor === 'Sí asistiré');
    if(btnNo) btnNo.classList.toggle('active', valor === 'No podré asistir');
}

function enviarRSVP() {
    if (!respuestaSeleccionada) {
        alert("Por favor, selecciona una opción para confirmar.");
        return;
    }

    // Usamos los datos ya guardados en memoria para evitar errores de redescifrado
    const { nombre, invitados, folio, mesa } = window._rsvpData || { nombre: "Invitado", invitados: "1", folio: "000" , mesa: "1"};

    // Llenar el formulario oculto
    document.getElementById('f-nombre').value = nombre;
    document.getElementById('f-invitados').value = invitados;
    document.getElementById('f-folio').value = folio;
    document.getElementById('f-mesa').value = mesa;
    document.getElementById('f-asistencia').value = respuestaSeleccionada;

    

    document.getElementById('form-google-oculto').submit();

    // Lógica visual de éxito...
    const titleEl = document.getElementById('success-title');
    const textEl  = document.getElementById('success-text');
    const footEl  = document.getElementById('success-footer');
    const emojiEl = document.getElementById('success-emoji');

    if (respuestaSeleccionada === 'Sí asistiré') {
        titleEl.textContent = "¡Excelente noticia!";
        textEl.textContent  = "Muchas gracias, hemos registrado tu asistencia.";
        footEl.textContent  = "¡Nos vemos el 31 de Marzo para celebrar!";
        emojiEl.textContent = "✨";
    } else {
        titleEl.textContent = "¡Te extrañaremos!";
        textEl.textContent  = "Tu respuesta ha sido registrada. Lamentamos que no puedas acompañarnos.";
        footEl.textContent  = "¡Gracias por avisarnos!";
        emojiEl.textContent = "💌";
    }

    document.getElementById('rsvp-form-content').style.display = 'none';
    document.getElementById('rsvp-success').style.display = 'block';

    document.getElementById('rsvp-success').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function mostrarExitoRSVP() {
    const formContent = document.getElementById('rsvp-form-content');
    const successMsg = document.getElementById('rsvp-success');
    if(formContent) formContent.style.display = 'none';
    if(successMsg) successMsg.style.display = 'block';
}





// ── COUNTDOWN ──
(function(){
  const target   = new Date('2026-07-04T00:00:00');
  const grid     = document.getElementById('countdown-grid');
  const todayMsg = document.getElementById('event-today');

  function update(){
    const now  = new Date();
    const diff = target - now;
    const sameDay = now.getFullYear()===2027 && now.getMonth()===3 && now.getDate()===31;

    if(sameDay || diff <= 0){
      if(grid)     grid.style.display     = 'none';
      if(todayMsg) todayMsg.style.display = 'block';
      return;
    }

    const dias  = Math.floor(diff / 86400000);
    const horas = Math.floor((diff % 86400000) / 3600000);
    const mins  = Math.floor((diff % 3600000)  / 60000);
    const segs  = Math.floor((diff % 60000)    / 1000);

    document.getElementById('cd-dias').textContent  = String(dias).padStart(2,'0');
    document.getElementById('cd-horas').textContent = String(horas).padStart(2,'0');
    document.getElementById('cd-min').textContent   = String(mins).padStart(2,'0');
    document.getElementById('cd-seg').textContent   = String(segs).padStart(2,'0');
  }

  update();
  setInterval(update, 1000);
})();


// ── MÚSICA ──
// ── MÚSICA CON FADE-IN ── 
const musica = document.getElementById('musica-invitacion');
const icon = document.getElementById('musica-icon');

// Configuración interna (modifícala aquí)
const VOLUMEN_MAXIMO = 0.3; // El volumen final que deseas (0.0 a 1.0)
let fadeInterval;

function toggleMusica() {
    if (musica.paused) {
        // Al iniciar, forzamos volumen en 0
        musica.volume = 0; 
        musica.play();
        icon.textContent = "🔊";
        
        // Iniciar el efecto de subida gradual
        fadeInMusica();
    } else {
        // Si se pausa, frenamos cualquier subida activa y pausamos
        clearInterval(fadeInterval);
        musica.pause();
        icon.textContent = "🔇";
    }
}

function fadeInMusica() {
    // Limpiar intervalos previos por seguridad
    clearInterval(fadeInterval); 
    
    fadeInterval = setInterval(() => {
        // Sube el volumen de a 0.05 (5%) en cada paso
        if (musica.volume < VOLUMEN_MAXIMO) {
            // Evitamos pasar el máximo por errores de precisión decimal
            musica.volume = Math.min(musica.volume + 0.05, VOLUMEN_MAXIMO);
        } else {
            // Ya llegó al volumen establecido, detenemos el temporizador
            clearInterval(fadeInterval);
        }
    }, 200); // Se ejecuta cada 200 milisegundos (0.2 segundos)
}


// ── INICIO ──
window.addEventListener('DOMContentLoaded', () => {
    obtenerDatosURL();
});

// ══════════════════════════════════════
// ── GALERÍA · CARRUSEL + LIGHTBOX ──
// ══════════════════════════════════════
(function () {
  const track  = document.getElementById('carrusel-track');
  const dotsEl = document.getElementById('carrusel-dots');
  if (!track) return;

  const items    = Array.from(track.querySelectorAll('.carrusel-item'));
  const total    = items.length;
  const VELOCIDAD = 0.5; // píxeles por frame — ajusta para ir más rápido o lento

  let posX      = 0;
  let pausado   = false;
  let rafId     = null;
  let fotoActual = 0;

  /* ── Clona las tarjetas para bucle infinito ── */
  items.forEach(item => {
    const clon = item.cloneNode(true);
    // Los clones también abren el lightbox
    const idx = items.indexOf(item);
    clon.setAttribute('onclick', `abrirFoto(${idx})`);
    track.appendChild(clon);
  });

  const anchoTotal = () => {
    const primerItem = track.querySelector('.carrusel-item');
    const gap = 19.2; // 1.2rem ≈ 19.2px
    return (primerItem.offsetWidth + gap) * total;
  };

  function animar() {
    if (!pausado) {
      posX -= VELOCIDAD;
      if (Math.abs(posX) >= anchoTotal()) posX = 0;
      track.style.transform = `translateX(${posX}px)`;
      actualizarDot();
    }
    rafId = requestAnimationFrame(animar);
  }

  function actualizarDot() {
    const itemW = track.querySelector('.carrusel-item').offsetWidth + 19.2;
    const idx   = Math.abs(Math.round(posX / itemW)) % total;
    document.querySelectorAll('.carrusel-dot').forEach((d, i) => {
      d.classList.toggle('activo', i === idx);
    });
  }

  /* ── Genera dots ── */
  items.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.className = 'carrusel-dot' + (i === 0 ? ' activo' : '');
    dot.addEventListener('click', () => {
      const itemW = track.querySelector('.carrusel-item').offsetWidth + 19.2;
      posX = -(itemW * i);
    });
    dotsEl.appendChild(dot);
  });

  /* ── Pausa en hover ── */
  track.addEventListener('mouseenter', () => pausado = true);
  track.addEventListener('mouseleave', () => pausado = false);
  track.addEventListener('touchstart',  () => pausado = true,  { passive: true });
  track.addEventListener('touchend',    () => { setTimeout(() => pausado = false, 1200); }, { passive: true });

  animar();

  /* ────────────────────────────────────
     LIGHTBOX
  ──────────────────────────────────── */
  const srcsFotos = items.map(item => item.querySelector('img').src);

  window.abrirFoto = function (idx) {
    fotoActual = idx;
    const overlay = document.getElementById('lightbox-overlay');
    const img     = document.getElementById('lightbox-img');
    img.src = srcsFotos[fotoActual];
    img.alt = items[fotoActual].querySelector('img').alt;
    overlay.classList.add('activo');
    document.body.style.overflow = 'hidden';
    pausado = true;
  };

  window.cerrarLightbox = function (e) {
    // Solo cierra si se hizo clic directo al overlay o al botón ✕
    const overlay = document.getElementById('lightbox-overlay');
    if (e.target === overlay || e.currentTarget === document.querySelector('.lightbox-close')) {
      overlay.classList.remove('activo');
      document.body.style.overflow = '';
      pausado = false;
    }
  };

  window.lightboxNavegar = function (dir, e) {
    e.stopPropagation();
    fotoActual = (fotoActual + dir + total) % total;
    const img = document.getElementById('lightbox-img');
    img.style.opacity = '0';
    setTimeout(() => {
      img.src = srcsFotos[fotoActual];
      img.alt = items[fotoActual].querySelector('img').alt;
      img.style.opacity = '1';
    }, 150);
    img.style.transition = 'opacity .15s ease';
  };

  /* Cierra con teclado Escape y navega con flechas */
  document.addEventListener('keydown', e => {
    const overlay = document.getElementById('lightbox-overlay');
    if (!overlay.classList.contains('activo')) return;
    if (e.key === 'Escape')      window.cerrarLightbox({ target: overlay });
    if (e.key === 'ArrowRight')  window.lightboxNavegar(1, { stopPropagation: () => {} });
    if (e.key === 'ArrowLeft')   window.lightboxNavegar(-1, { stopPropagation: () => {} });
  });

})();


// ══ BOTÓN VOLVER AL INICIO ══
(function () {
  const btnTop = document.getElementById('btn-top');
  if (!btnTop) return;

  // Altura del hero (aparece el botón al pasarlo)
  const UMBRAL = () => document.getElementById('inicio')?.offsetHeight ?? 300;

  window.addEventListener('scroll', () => {
    if (window.scrollY > UMBRAL()) {
      btnTop.classList.add('visible');
    } else {
      btnTop.classList.remove('visible');
    }
  }, { passive: true });
})();