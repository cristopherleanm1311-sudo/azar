let audioCtx = null;
let silenciado = false;
let historial = [];

const btnSilencio = document.getElementById("btnSilencio");
const btnMoneda = document.getElementById("btnMoneda");
const btnDados = document.getElementById("btnDados");
const btnLimpiar = document.getElementById("btnLimpiar");

btnSilencio.addEventListener("click", alternarSilencio);
btnMoneda.addEventListener("click", lanzarMoneda);
btnDados.addEventListener("click", lanzarDados);
btnLimpiar.addEventListener("click", limpiarHistorial);

function alternarSilencio() {
    silenciado = !silenciado;
    btnSilencio.innerText = silenciado ? "🔇 OFF" : "🔊 ON";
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
    osc.frequency.setValueAtTime(esFinal ? 1900 : 1200, ahora);
    osc.frequency.exponentialRampToValueAtTime(esFinal ? 2700 : 1650, ahora + 0.12);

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
    osc.frequency.setValueAtTime(esFinal ? 170 : 250, ahora);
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
    if (historial.length > 10) historial.pop();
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
    const moneda = document.getElementById("moneda3D");
    const cajaResultado = document.getElementById("resMoneda");

    btnMoneda.disabled = true;
    cajaResultado.innerText = "En el aire...";

    // Elegir resultado antes para animar hacia la cara correcta
    const esCara = Math.random() < 0.5;
    const resultado = esCara ? "Cara" : "Cruz";

    moneda.classList.remove("animar-moneda-cara", "animar-moneda-cruz");
    void moneda.offsetWidth;
    moneda.classList.add(esCara ? "animar-moneda-cara" : "animar-moneda-cruz");

    sonidoMoneda(false);
    setTimeout(() => sonidoMoneda(false), 220);
    setTimeout(() => sonidoMoneda(false), 440);

    setTimeout(() => {
        sonidoMoneda(true);
        cajaResultado.innerHTML = `Resultado: <strong>${resultado}</strong>`;
        agregarAlHistorial(`🪙 Moneda: <strong>${resultado}</strong>`);
        btnMoneda.disabled = false;
    }, 900);
}

function lanzarDados() {
    const cantidad = parseInt(document.getElementById("cantidad").value);
    const caras = parseInt(document.getElementById("caras").value);
    const cajaResultado = document.getElementById("resDados");
    const dado = document.getElementById("dado3D");
    const valorVisual = document.getElementById("valorDadoVisual");

    if (isNaN(cantidad) || cantidad < 1 || cantidad > 50) {
        cajaResultado.innerHTML = `<span class="error">⚠️ Ingresa entre 1 y 50 dados.</span>`;
        return;
    }
    if (isNaN(caras) || caras < 2 || caras > 100) {
        cajaResultado.innerHTML = `<span class="error">⚠️ El dado debe tener entre 2 y 100 caras.</span>`;
        return;
    }

    btnDados.disabled = true;
    cajaResultado.innerText = "Rodando...";

    dado.classList.remove("animar-dado");
    void dado.offsetWidth;
    dado.classList.add("animar-dado");

    // Efecto de video: cambiar números rápidamente mientras el dado rueda
    const intervaloVisual = setInterval(() => {
        valorVisual.innerText = Math.floor(Math.random() * caras) + 1;
    }, 65);

    sonidoGolpeDado(false);
    setTimeout(() => sonidoGolpeDado(false), 180);
    setTimeout(() => sonidoGolpeDado(false), 360);
    setTimeout(() => sonidoGolpeDado(false), 540);

    setTimeout(() => {
        clearInterval(intervaloVisual);
        sonidoGolpeDado(true);

        let resultados = [];
        let suma = 0;

        for (let i = 0; i < cantidad; i++) {
            const tiro = Math.floor(Math.random() * caras) + 1;
            resultados.push(tiro);
            suma += tiro;
        }

        // Mostrar en el dado el primer resultado (o el único si lanzaste 1 dado)
        valorVisual.innerText = resultados[0];

        cajaResultado.innerHTML = `Tiros: [${resultados.join(", ")}] — Total: <strong>${suma}</strong>`;
        agregarAlHistorial(`🎲 ${cantidad}d${caras}: [${resultados.join(", ")}] = <strong>${suma}</strong>`);
        btnDados.disabled = false;
    }, 750);
}
