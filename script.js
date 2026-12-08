let audioCtx = null;
let silenciado = false;
let historial = [];

// Referencias a los botones
const btnSilencio = document.getElementById("btnSilencio");
const btnMoneda = document.getElementById("btnMoneda");
const btnDados = document.getElementById("btnDados");
const btnLimpiar = document.getElementById("btnLimpiar");

// Asignar eventos de clic de forma limpia
btnSilencio.addEventListener("click", alternarSilencio);
btnMoneda.addEventListener("click", lanzarMoneda);
btnDados.addEventListener("click", lanzarDados);
btnLimpiar.addEventListener("click", limpiarHistorial);

function alternarSilencio() {
    silenciado = !silenciado;
    btnSilencio.innerText = silenciado ? "🔇 Sonido: OFF" : "🔊 Sonido: ON";
}

function iniciarAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
        audioCtx.resume();
    }
}

function sonidoMoneda(esFinal = false) {
    if (silenciado) return;
    iniciarAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const ahora = audioCtx.currentTime;

    osc.type = "sine";
    osc.frequency.setValueAtTime(esFinal ? 1800 : 1200, ahora);
    osc.frequency.exponentialRampToValueAtTime(esFinal ? 2600 : 1600, ahora + 0.12);

    gain.gain.setValueAtTime(0.15, ahora);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + (esFinal ? 0.35 : 0.12));

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(ahora);
    osc.stop(ahora + (esFinal ? 0.35 : 0.12));
}

function sonidoGolpeDado(esFinal = false) {
    if (silenciado) return;
    iniciarAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const ahora = audioCtx.currentTime;

    osc.type = "triangle";
    osc.frequency.setValueAtTime(esFinal ? 180 : 240, ahora);
    osc.frequency.exponentialRampToValueAtTime(45, ahora + 0.08);

    gain.gain.setValueAtTime(esFinal ? 0.35 : 0.2, ahora);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.09);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(ahora);
    osc.stop(ahora + 0.09);
}

function agregarAlHistorial(texto) {
    const horaActual = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });
    historial.unshift({ texto, hora: horaActual });

    if (historial.length > 10) {
        historial.pop();
    }
    renderizarHistorial();
}

function renderizarHistorial() {
    const lista = document.getElementById("listaHistorial");
    if (historial.length === 0) {
        lista.innerHTML = `<div class="vacio">Aún no hay tiradas registradas.</div>`;
        return;
    }
    lista.innerHTML = historial.map(item => `
        <li>
            <span>${item.texto}</span>
            <span class="hora">${item.hora}</span>
        </li>
    `).join("");
}

function limpiarHistorial() {
    historial = [];
    renderizarHistorial();
}

function lanzarMoneda() {
    const icono = document.getElementById("iconoMoneda");
    const cajaResultado = document.getElementById("resMoneda");

    btnMoneda.disabled = true;
    cajaResultado.innerText = "Girando...";
    icono.classList.remove("girar-moneda");
    void icono.offsetWidth;
    icono.classList.add("girar-moneda");

    sonidoMoneda(false);
    setTimeout(() => sonidoMoneda(false), 180);
    setTimeout(() => sonidoMoneda(false), 360);

    setTimeout(() => {
        sonidoMoneda(true);
        const opciones = ["Cara", "Cruz"];
        const resultado = opciones[Math.floor(Math.random() * opciones.length)];
        cajaResultado.innerText = `Salió: ${resultado}`;
        agregarAlHistorial(`🪙 Moneda: <strong>${resultado}</strong>`);
        btnMoneda.disabled = false;
    }, 600);
}

function lanzarDados() {
    const cantidad = parseInt(document.getElementById("cantidad").value);
    const caras = parseInt(document.getElementById("caras").value);
    const cajaResultado = document.getElementById("resDados");
    const icono = document.getElementById("iconoDado");

    if (isNaN(cantidad) || cantidad < 1 || cantidad > 50) {
        cajaResultado.innerHTML = `<span class="error">⚠️ Ingresa entre 1 y 50 dados.</span>`;
        return;
    }
    if (isNaN(caras) || caras < 2 || caras > 100) {
        cajaResultado.innerHTML = `<span class="error">⚠️ El dado debe tener entre 2 y 100 caras.</span>`;
        return;
    }

    btnDados.disabled = true;
    cajaResultado.innerText = "Lanzando...";
    icono.classList.remove("agitar-dado");
    void icono.offsetWidth;
    icono.classList.add("agitar-dado");

    sonidoGolpeDado(false);
    setTimeout(() => sonidoGolpeDado(false), 130);
    setTimeout(() => sonidoGolpeDado(false), 260);
    setTimeout(() => sonidoGolpeDado(false), 380);

    setTimeout(() => {
        sonidoGolpeDado(true);
        let resultados = [];
        let suma = 0;

        for (let i = 0; i < cantidad; i++) {
            const tiro = Math.floor(Math.random() * caras) + 1;
            resultados.push(tiro);
            suma += tiro;
        }

        cajaResultado.innerHTML = `Resultados: [${resultados.join(", ")}]<br>Suma total: ${suma}`;
        agregarAlHistorial(`🎲 ${cantidad}d${caras}: [${resultados.join(", ")}] = <strong>${suma}</strong>`);
        btnDados.disabled = false;
    }, 500);
}
