let usuarioLogueado = null;
let categoriaActual = 'Todo';
let bibliotecaJuegos = [];
let perfilRedActual = 'fibra';
let temporizadorBusqueda = null;
let carrito = [];
let descuentoAplicado = false;
let listaWishlist = [];

const aiRespuestas = [
    { pregunta: /tienda|comprar|precio|juego/i, respuesta: "Puedes explorar la tienda desde el panel principal y añadir juegos al carrito usando el botón de compra. Yo te puedo guiar con la experiencia." },
    { pregunta: /carrito|pedido|pago/i, respuesta: "El carrito guarda tus juegos seleccionados y te permite finalizar la compra con los datos obligatorios. Asegúrate de aceptar los Términos antes de procesar el pago." },
    { pregunta: /biblioteca|licencia|mis juegos/i, respuesta: "Tu biblioteca muestra las licencias activas que has comprado. Desde ahí puedes ejecutar el instalador simulado para cada título." },
    { pregunta: /video|trailer|preview/i, respuesta: "Los videos de los juegos se reproducen automáticamente al pasar el cursor sobre las tarjetas y también aparecen en las fichas cuando están disponibles." },
    { pregunta: /ayuda|soporte|problema/i, respuesta: "Estoy aquí para ayudarte con el uso de la tienda, los filtros, las compras y la biblioteca. Describe lo que necesitas y te daré un consejo." }
];

let listaLogros = [
    { id: "primer_logro", titulo: "Primer Enlace", desc: "Iniciaste sesión en la plataforma Async.", desbloqueado: false, icono: "🔐" },
    { id: "comprador_novato", titulo: "Adquisición Digital", desc: "Compraste tu primera licencia de videojuego.", desbloqueado: false, icono: "🎮" },
    { id: "critico_gaming", titulo: "Crítico Profesional", desc: "Escribiste y subiste tu primera reseña.", desbloqueado: false, icono: "✍️" },
    { id: "ahorro_energia", titulo: "Conciencia Eco", desc: "Activaste el modo ecológico para optimizar resources.", desbloqueado: false, icono: "🐢" }
];

let reseñasJuegos = {
    1: [{ usuario: "GamerPro", estrellas: 5, comentario: "Arte puro, mecánicas perfectas." }],
    3: [{ usuario: "CyberPunk", estrellas: 4, comentario: "Inmersivo y futurista al extremo." }]
};

function obtenerRespuestaAI(texto) {
    const pregunta = texto.toLowerCase();
    for (const item of aiRespuestas) {
        if (item.pregunta.test(pregunta)) return item.respuesta;
    }
    return "Parece una consulta interesante. Intenta preguntar sobre la tienda, el carrito, la biblioteca o los videos.";
}

function toggleAIChat() {
    const panel = document.getElementById('aiChatPanel');
    if (!panel) return;
    panel.classList.toggle('d-none');
    if (!panel.classList.contains('d-none')) {
        const input = document.getElementById('aiChatInput');
        if (input) setTimeout(() => input.focus(), 120);
    }
}

function enviarMensajeAI() {
    const input = document.getElementById('aiChatInput');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    appendAIMessage(text, 'user');
    input.value = '';
    const respuesta = obtenerRespuestaAI(text);
    setTimeout(() => appendAIMessage(respuesta, 'bot'), 300);
}

function appendAIMessage(text, clase) {
    const messages = document.getElementById('aiChatMessages');
    if (!messages) return;
    const newMsg = document.createElement('div');
    newMsg.className = `ai-chat-message ${clase}`;
    newMsg.textContent = text;
    messages.appendChild(newMsg);
    messages.scrollTop = messages.scrollHeight;
}

window.onload = function() {
    incrementarContadorVistas();
    crearContenedorLogrosToast();
    cargarDeLocalStorage();
    actualizarInterfazUsuario();
    pintarCatalogo(catalogo);
    pintarSeccionPremium();
    actualizarRecuentoCarritoBadge();
    simularPingEstable();
};

function actualizarContadorVistas() {
    const contadorActual = Number(localStorage.getItem('contador_vistas') || 0);
    const elemento = document.getElementById('contador-vistas');
    if (elemento) elemento.innerText = contadorActual.toLocaleString();
}

function incrementarContadorVistas() {
    const contadorActual = Number(localStorage.getItem('contador_vistas') || 0) + 1;
    localStorage.setItem('contador_vistas', contadorActual);
    actualizarContadorVistas();
}

function crearContenedorLogrosToast() {
    let div = document.createElement('div');
    div.id = 'logro-toast-alert';
    div.className = 'logro-toast';
    div.innerHTML = `<div style="font-size:2rem;" id="logro-toast-icono">🏆</div><div><h6 class="m-0 fw-bold text-warning" style="font-family:'Orbitron';font-size:0.8rem;">¡LOGRO DESBLOQUEADO!</h6><p class="m-0 small text-white" id="logro-toast-titulo" style="font-weight:700;"></p></div>`;
    document.body.appendChild(div);
}

function saltarLogro(idLogro) {
    let logro = listaLogros.find(l => l.id === idLogro);
    if (logro && !logro.desbloqueado) {
        logro.desbloqueado = true;
        document.getElementById('logro-toast-icono').innerText = logro.icono;
        document.getElementById('logro-toast-titulo').innerText = logro.titulo;
        let t = document.getElementById('logro-toast-alert');
        t.classList.add('mostrar');
        setTimeout(() => { t.classList.remove('mostrar'); }, 4000);
        guardarEnLocalStorage();
        pintarLogrosEnBiblioteca();
    }
}

function pintarLogrosEnBiblioteca() {
    let cont = document.getElementById('contenedor-logros');
    if (!cont) return;
    cont.innerHTML = "";
    let desc = listaLogros.filter(l => l.desbloqueado).length;
    document.getElementById('logros-contador').innerText = `${desc}/${listaLogros.length}`;

    listaLogros.forEach(l => {
        cont.innerHTML += `
            <div class="col-12 col-sm-6 col-md-3">
                <div class="p-3 rounded logro-card ${l.desbloqueado ? 'desbloqueado' : 'opacity-50'}">
                    <div class="d-flex align-items-center gap-3">
                        <span class="fs-3">${l.icono}</span>
                        <div>
                            <h6 class="m-0 fw-bold ${l.desbloqueado ? 'text-warning' : 'text-secondary'}" style="font-family:'Orbitron'; font-size:0.85rem;">${l.titulo}</h6>
                            <small class="text-custom-muted d-block" style="font-size:0.75rem;">${l.desc}</small>
                        </div>
                    </div>
                </div>
            </div>`;
    });
}

function alternarWishlist(id, event) {
    if (event) event.stopPropagation();
    let idx = listaWishlist.indexOf(id);
    if (idx === -1) {
        listaWishlist.push(id);
        lanzarToast("Añadido a tu lista de deseos.");
    } else {
        listaWishlist.splice(idx, 1);
        lanzarToast("Eliminado de la lista de deseos.");
    }
    guardarEnLocalStorage();
    let btn = document.getElementById(`btn-wish-${id}`);
    if (btn) btn.classList.toggle('active', idx === -1);
    pintarWishlistEnBiblioteca();
}

function pintarWishlistEnBiblioteca() {
    let cont = document.getElementById('contenedor-wishlist');
    if (!cont) return;
    cont.innerHTML = "";
    document.getElementById('wishlist-contador').innerText = listaWishlist.length;

    if (listaWishlist.length === 0) {
        cont.innerHTML = `<div class="col-12"><p class="text-custom-muted small m-0">// No hay elementos en tu lista de deseos.</p></div>`;
        return;
    }

    listaWishlist.forEach(id => {
        let juego = catalogo.find(j => j.id === id);
        if (juego) {
            cont.innerHTML += `
                <div class="col-6 col-sm-4 col-md-2" id="card-wishlist-${juego.id}">
                    <div class="game-card" onclick="mostrarDetalleJuego(${juego.id})">
                        <div class="card-img-wrapper">
                            <img src="../public/img/${juego.imagen}" alt="${juego.titulo}">
                        </div>
                        <div class="card-body-custom py-2 px-2">
                            <h6 class="m-0 text-white text-truncate small fw-bold">${juego.titulo}</h6>
                            <div class="d-flex justify-content-between align-items-center mt-1">
                                <span class="text-warning small fw-bold">$${juego.precio}</span>
                                <button class="btn btn-sm btn-danger p-1 py-0" onclick="alternarWishlist(${juego.id}, event)" style="font-size:0.6rem;">✕</button>
                            </div>
                        </div>
                    </div>
                </div>`;
        }
    });
}

function alternarPerfilRendimiento() {
    let btn = document.getElementById('btn-rendimiento');
    if (btn.innerText.includes("TURBO")) {
        btn.innerText = "🐢 MODE: ECO-SAVER";
        btn.classList.replace('btn-outline-light', 'btn-outline-success');
        saltarLogro("ahorro_energia");
    } else {
        btn.innerText = "🚀 MODE: TURBO";
        btn.classList.replace('btn-outline-success', 'btn-outline-light');
    }
}

function cambiarPerfilRed() {
    perfilRedActual = document.querySelector('input[name="radioRed"]:checked').value;
    let dot = document.getElementById('ping-dot');
    if (perfilRedActual === 'fibra') dot.style.backgroundColor = '#10b981';
    if (perfilRedActual === 'dsl') dot.style.backgroundColor = '#f59e0b';
    if (perfilRedActual === 'offline') dot.style.backgroundColor = '#ef4444';
}

function simularPingEstable() {
    setInterval(() => {
        let display = document.getElementById('ping-ms');
        if (!display) return;
        if (perfilRedActual === 'fibra') display.innerText = Math.floor(Math.random() * (28 - 14) + 14);
        if (perfilRedActual === 'dsl') display.innerText = Math.floor(Math.random() * (140 - 90) + 90);
        if (perfilRedActual === 'offline') display.innerText = "DISCONNECTED";
    }, 1500);
}

function actualizarTextoPrecioSlider() {
    document.getElementById('val-precio').innerText = document.getElementById('filtro-precio').value;
}

function ejecutarFiltradoConLoader() {
    if (temporizadorBusqueda) clearTimeout(temporizadorBusqueda);

    let overlay = document.getElementById('loader-catalogo');
    let barra = document.getElementById('loader-barra-llenado');
    overlay.style.display = 'flex';
    barra.style.width = '0%';

    let velocidad = perfilRedActual === 'fibra' ? 15 : (perfilRedActual === 'dsl' ? 60 : 0);

    if (perfilRedActual === 'offline') {
        document.getElementById('loader-mensaje').innerText = "❌ ERROR: COMPROBAR CONEXIÓN DE RED REQUERIDA";
        return;
    } else {
        document.getElementById('loader-mensaje').innerText = "ACTUALIZANDO CATÁLOGO...";
    }

    let progreso = 0;
    let intervalo = setInterval(() => {
        progreso += 10;
        barra.style.width = progreso + '%';
        if (progreso >= 100) {
            clearInterval(intervalo);
            overlay.style.display = 'none';
            aplicarFiltrosEfectivos();
        }
    }, velocidad);
}

function aplicarFiltrosEfectivos() {
    let textoBusqueda = document.getElementById('buscador').value.toLowerCase().trim();
    let precioMax = parseFloat(document.getElementById('filtro-precio').value);
    let limitRam = document.getElementById('filtro-hardware').value;

    let filtrados = catalogo.filter(juego => {
        let cumpleCategoria = (categoriaActual === 'Todo' || juego.genero === categoriaActual);
        let cumpleBusqueda = juego.titulo.toLowerCase().includes(textoBusqueda);
        let cumplePrecio = parseFloat(juego.precio) <= precioMax;

        let cumpleHardware = true;
        if (limitRam !== 'all') {
            let ramRequerida = parseInt(juego.requisitosMinimos.replace(/[^0-9]/g, '')) || 0;
            cumpleHardware = ramRequerida <= parseInt(limitRam);
        }

        return cumpleCategoria && cumpleBusqueda && cumplePrecio && cumpleHardware;
    });

    pintarCatalogo(filtrados);
}

function filtrarCategoria(cat, elemento) {
    categoriaActual = cat;
    document.querySelectorAll('.btn-gaming-cat').forEach(b => b.classList.remove('active'));
    elemento.classList.add('active');
    ejecutarFiltradoConLoader();
}

function pintarCatalogo(juegos) {
    let mainCont = document.getElementById('contenedor-juegos');
    mainCont.innerHTML = "";

    if (juegos.length === 0) {
        mainCont.innerHTML = `<div class="w-100 text-center py-5 text-custom-muted"><h5 class="fw-bold"> NO SE ENCONTRARON ARCHIVOS EN LA BASE DE DATOS</h5></div>`;
        return;
    }

    juegos.forEach(juego => {
        let isWish = listaWishlist.includes(juego.id) ? 'active' : '';
        let estructCard = `
            <div class="game-card" onclick="mostrarDetalleJuego(${juego.id})">
                <button class="btn-wishlist ${isWish}" id="btn-wish-${juego.id}" onclick="alternarWishlist(${juego.id}, event)">❤️</button>
                <div class="card-img-wrapper">
                    <img src="../public/img/${juego.imagen}" alt="${juego.titulo}">
                    ${juego.video ? `<video src="${juego.video}" loop muted playsinline></video>` : ''}
                </div>
                <div class="card-body-custom">
                    <div>
                        <small class="text-uppercase tracking-wider fw-bold text-custom-muted" style="font-size:0.75rem;">${juego.genero}</small>
                        <h5 class="my-1 text-white text-truncate" style="font-size: 1.15rem; font-weight:700;">${juego.titulo}</h5>
                        <p class="text-custom-muted small m-0 text-truncate" style="font-size:0.8rem;">${juego.requisitosMinimos}</p>
                    </div>
                    <div class="d-flex justify-content-between align-items-center mt-3">
                        <span class="precio-badge">$${juego.precio}</span>
                        <button class="btn btn-sm btn-outline-primary fw-bold" style="font-family:'Orbitron'; font-size:0.75rem;" onclick="añadirAlCarritoDesdeCatalogo(${juego.id}, event)">+ COMPRAR</button>
                    </div>
                </div>
            </div>`;

        let div = document.createElement('div');
        div.className = "position-relative";
        div.innerHTML = estructCard;
        mainCont.appendChild(div);
    });
    setupHoverPreviews();
}

function pintarSeccionPremium() {
    let cont = document.getElementById('contenedor-premium');
    if (!cont) return;
    cont.innerHTML = "";
    let premiums = catalogo.filter(j => j.premium);

    premiums.forEach(juego => {
        cont.innerHTML += `
            <div class="col-12 col-md-4">
                <div class="game-card premium-card" onclick="mostrarDetalleJuego(${juego.id})">
                    <span class="premium-badge">PREMIUM EDITION</span>
                    <div class="card-img-wrapper">
                        <img src="../public/img/${juego.imagen}" alt="${juego.titulo}">
                        ${juego.video ? `<video src="${juego.video}" loop muted playsinline></video>` : ''}
                    </div>
                    <div class="card-body-custom">
                        <div>
                            <h5 class="my-1 text-warning text-truncate fw-bold" style="font-size: 1.2rem;">${juego.titulo}</h5>
                            <p class="text-custom-muted small m-0">${juego.requisitosMinimos} - Máximo Rendimiento Garantizado.</p>
                        </div>
                        <div class="d-flex justify-content-between align-items-center mt-3">
                            <span class="precio-badge" style="background:#f59e0b; color:#000;">$${juego.precio}</span>
                            <button class="btn btn-sm btn-warning fw-bold text-dark" style="font-family:'Orbitron'; font-size:0.75rem;" onclick="añadirAlCarritoDesdeCatalogo(${juego.id}, event)">ADQUIRIR</button>
                        </div>
                    </div>
                </div>
            </div>`;
    });
    setupHoverPreviews();
}

function cambiarVistaHub(hub) {
    document.getElementById('vista-tienda').style.display = hub === 'tienda' ? 'block' : 'none';
    document.getElementById('vista-biblioteca').style.display = hub === 'biblioteca' ? 'block' : 'none';
    document.getElementById('vista-detail').style.display = 'none';

    document.getElementById('btn-hub-tienda').classList.toggle('active', hub === 'tienda');
    document.getElementById('btn-hub-biblioteca').classList.toggle('active', hub === 'biblioteca');

    if (hub === 'biblioteca') {
        pintarMisLicenciasCompradas();
        pintarLogrosEnBiblioteca();
    }
}

function mostrarDetalleJuego(id) {
    document.getElementById('vista-tienda').style.display = 'none';
    document.getElementById('vista-biblioteca').style.display = 'none';
    let vistaDetalle = document.getElementById('vista-detail');
    vistaDetalle.style.display = 'block';

    let juego = catalogo.find(j => j.id === id);
    let contenedor = document.getElementById('vista-detalle');

    let listaReseñasHTML = (reseñasJuegos[id] || []).map(r => `
        <div class="p-3 mb-2 rounded border-secondary border" style="background: var(--input-bg);">
            <div class="d-flex justify-content-between">
                <strong class="text-warning">${r.usuario}</strong>
                <span class="text-warning">${"★".repeat(r.estrellas)}</span>
            </div>
            <p class="m-0 small text-custom-muted mt-1">${r.comentario}</p>
        </div>
    `).join('');

    contenedor.innerHTML = `
        <div class="row g-5">
            <div class="col-12 col-md-6">
                <div class="detalle-img-wrapper">
                    <img src="../public/img/${juego.imagen}" class="detalle-img" alt="${juego.titulo}">
                </div>
                <button class="btn btn-outline-secondary w-100 mt-3 fw-bold" onclick="cambiarVistaHub('tienda')">⬅ VOLVER AL CATÁLOGO GENERAL</button>
            </div>
            <div class="col-12 col-md-6">
                <span class="badge bg-primary mb-2 text-uppercase fw-bold">${juego.genero}</span>
                <h1 class="display-5 text-white fw-black m-0 mb-2">${juego.titulo}</h1>
                <h2 class="text-success fw-bold mb-4">$${juego.precio} USD</h2>

                <div class="p-4 rounded mb-4 border" style="background: var(--bg-card); border-color: var(--border-color) !important;">
                    <h5 class="text-white small fw-bold mb-3">REQUISITOS DEL SISTEMA</h5>
                    <p class="m-0 text-custom-muted">${juego.requisitosMinimos}</p>
                    <p class="m-0 text-custom-muted mt-1">Almacenamiento: 45 GB de espacio disponible</p>
                </div>

                <button class="btn btn-action-game btn-lg px-5 py-3 w-100 mb-5" onclick="añadirAlCarritoDesdeDetalle(${juego.id})">AÑADIR ESTA LICENCIA AL CARRITO</button>

                <div class="p-4 rounded border" style="background: var(--bg-card); border-color: var(--border-color) !important;">
                    <h4 class="text-white small fw-bold mb-3">VALORACIONES DE LOS USUARIOS</h4>
                    <div id="box-lista-reseñas" class="mb-4">${listaReseñasHTML || '<p class="text-custom-muted small"> No hay valoraciones previas registradas para este título.</p>'}</div>
                    <hr class="border-secondary">
                    <form id="formNuevaReseña" onsubmit="agregarNuevaReseña(event, ${juego.id})">
                        <h6 class="text-warning small fw-bold mb-2">DEJAR UNA VALORACIÓN</h6>
                        <div class="mb-2">
                            <div class="star-rating">
                                <input type="radio" id="star5" name="rating" value="5" required><label for="star5">★</label>
                                <input type="radio" id="star4" name="rating" value="4"><label for="star4">★</label>
                                <input type="radio" id="star3" name="rating" value="3"><label for="star3">★</label>
                                <input type="radio" id="star2" name="rating" value="2"><label for="star2">★</label>
                                <input type="radio" id="star1" name="rating" value="1"><label for="star1">★</label>
                            </div>
                        </div>
                        <div class="mb-2"><input type="text" class="form-control form-control-sm bg-custom-input text-white" id="reseñaAutor" placeholder="Tu alias..." required></div>
                        <div class="mb-2"><textarea class="form-control form-control-sm bg-custom-input text-white" id="reseñaTexto" rows="2" placeholder="Escribe tu análisis aquí..." required></textarea></div>
                        <button type="submit" class="btn btn-sm btn-outline-warning fw-bold px-3">SUBIR RESEÑA</button>
                    </form>
                </div>
            </div>
        </div>`;
}

function agregarNuevaReseña(event, juegoId) {
    event.preventDefault();
    let autor = document.getElementById('reseñaAutor').value.trim();
    let texto = document.getElementById('reseñaTexto').value.trim();
    let estrellas = parseInt(document.querySelector('input[name="rating"]:checked').value);

    if (!reseñasJuegos[juegoId]) reseñasJuegos[juegoId] = [];
    reseñasJuegos[juegoId].push({ usuario: autor, estrellas: estrellas, comentario: texto });
    saltarLogro("critico_gaming");
    guardarEnLocalStorage();
    mostrarDetalleJuego(juegoId);
    lanzarToast("Tu análisis ha sido indexado correctamente.");
}

function abrirModalLogin() {
    new bootstrap.Modal(document.getElementById('modalLogin')).show();
}

function procesarLogin(e) {
    e.preventDefault();
    let correo = document.getElementById('loginCorreo').value.trim();
    usuarioLogueado = correo.split('@')[0].toUpperCase();
    bootstrap.Modal.getInstance(document.getElementById('modalLogin')).hide();

    saltarLogro("primer_logro");
    actualizarInterfazUsuario();
    lanzarToast(`Terminal enlazada al operador: ${usuarioLogueado}`);
}

function actualizarInterfazUsuario() {
    let seccion = document.getElementById('seccion-usuario');
    if (usuarioLogueado) {
        seccion.innerHTML = `
            <div class="d-flex align-items-center gap-2">
                <span class="badge bg-dark border border-secondary text-white fw-bold px-3 py-2" style="font-family:'Orbitron'; font-size:0.8rem;">👤 ${usuarioLogueado}</span>
                <button class="btn btn-sm btn-outline-danger" onclick="cerrarSesion()" style="font-family:'Orbitron'; padding:6px 10px;">✕</button>
            </div>`;
    } else {
        seccion.innerHTML = `<button class="btn btn-action-game py-2 px-3" style="font-size: 0.75rem;" onclick="abrirModalLogin()">LOGIN</button>`;
    }
}

function cerrarSesion() {
    usuarioLogueado = null;
    actualizarInterfazUsuario();
    lanzarToast("Sesión del operador finalizada.");
}

function añadirAlCarritoDesdeCatalogo(id, event) {
    if (event) event.stopPropagation();
    agregarAlCarritoLogica(id);
}

function añadirAlCarritoDesdeDetalle(id) {
    agregarAlCarritoLogica(id);
}

function agregarAlCarritoLogica(id) {
    let juego = catalogo.find(j => j.id === id);
    if (carrito.some(item => item.id === id)) {
        lanzarToast("Esta licencia digital ya se encuentra en tu orden de compra.");
        return;
    }
    carrito.push(juego);
    actualizarRecuentoCarritoBadge();
    lanzarToast(`"${juego.titulo}" añadido al carrito.`);
}

function actualizarRecuentoCarritoBadge() {
    document.getElementById('badge-carrito-recuento').innerText = carrito.length;
}

function abrirModalCarrito() {
    let modal = new bootstrap.Modal(document.getElementById('modalCarrito'));
    let contenedor = document.getElementById('lista-items-carrito');
    contenedor.innerHTML = "";

    if (carrito.length === 0) {
        contenedor.innerHTML = `<p class="text-custom-muted text-center py-3 small">// El carro de adquisición está vacío.</p>`;
    } else {
        carrito.forEach((juego, index) => {
            contenedor.innerHTML += `
                <div class="d-flex justify-content-between align-items-center mb-2 p-2 rounded" style="background: var(--input-bg); border: 1px solid var(--border-color);">
                    <div class="d-flex align-items-center gap-2">
                        <img src="../public/img/${juego.imagen}" style="width:45px; height:30px; object-fit:cover; border-radius:4px;">
                        <span class="text-white small fw-bold text-truncate" style="max-width:180px;">${juego.titulo}</span>
                    </div>
                    <div class="d-flex align-items-center gap-3">
                        <span class="text-success small fw-bold">$${juego.precio}</span>
                        <button class="btn btn-sm btn-danger p-1 py-0" onclick="eliminarDelCarrito(${index})" style="font-size:0.7rem;">✕</button>
                    </div>
                </div>`;
        });
    }

    actualizarPrecioTotalCarrito();
    modal.show();
}

function eliminarDelCarrito(index) {
    carrito.splice(index, 1);
    actualizarRecuentoCarritoBadge();
    abrirModalCarrito();
}

function aplicarCuponDescuento() {
    let codigo = document.getElementById('cupon-input').value.trim();
    let msg = document.getElementById('cupon-mensaje');
    if (codigo === 'NEXUS20') {
        descuentoAplicado = true;
        msg.innerText = "✔ CUPÓN VALIDADOR ADMITIDO: -20% REDUCCIÓN";
        msg.className = "d-block mt-1 small text-success";
    } else {
        msg.innerText = "✕ CÓDIGO INVÁLIDO O CADUCADO";
        msg.className = "d-block mt-1 small text-danger";
    }
    actualizarPrecioTotalCarrito();
}

function actualizarPrecioTotalCarrito() {
    let total = carrito.reduce((acc, juego) => acc + parseFloat(juego.precio), 0);
    if (descuentoAplicado) total = total * 0.8;
    document.getElementById('carrito-precio-total').innerText = `$${total.toFixed(2)}`;
}

function validarYProcesarCompra() {
    const checkLegales = document.getElementById('checkTerminosLegales');
    const nombre = document.getElementById('nombreUsuarioCarrito').value.trim();
    const correo = document.getElementById('correoUsuarioCarrito').value.trim();

    if (carrito.length === 0) {
        alert("El carrito está vacío.");
        return;
    }

    if (!nombre || !correo) {
        alert("Por favor, introduce los datos de operador obligatorios para la facturación.");
        return;
    }

    if (!checkLegales.checked) {
        alert("Para proceder con la compra de licencias digitales, debes leer y aceptar los Términos de Servicio y las Políticas de Reembolso.");
        return;
    }

    procesarCompraCarrito();
}

function procesarCompraCarrito() {
    carrito.forEach(juego => {
        if (!bibliotecaJuegos.includes(juego.id)) {
            bibliotecaJuegos.push(juego.id);
        }
    });

    carrito = [];
    descuentoAplicado = false;
    actualizarRecuentoCarritoBadge();
    saltarLogro("comprador_novato");
    guardarEnLocalStorage();
    bootstrap.Modal.getInstance(document.getElementById('modalCarrito')).hide();

    lanzarToast("💳 Transacción autorizada por la red bancaria. Licencias inyectadas.");
    cambiarVistaHub('biblioteca');
}

function pintarMisLicenciasCompradas() {
    let cont = document.getElementById('contenedor-biblioteca');
    cont.innerHTML = "";
    document.getElementById('badge-total-biblioteca').innerText = bibliotecaJuegos.length;

    if (bibliotecaJuegos.length === 0) {
        cont.innerHTML = `
            <div class="col-12 text-center py-5 rounded" style="background: var(--bg-card); border: 1px dashed var(--border-color);">
                <p class="text-custom-muted m-0">// Tu biblioteca está vacía. No posees licencias de software activas actualmente.</p>
            </div>`;
        return;
    }

    bibliotecaJuegos.forEach(id => {
        let juego = catalogo.find(j => j.id === id);
        if (juego) {
            cont.innerHTML += `
                <div class="col-12 col-sm-6 col-md-4 col-lg-3">
                    <div class="game-card p-0" style="cursor:default;">
                        <div class="card-img-wrapper">
                            <img src="../public/img/${juego.imagen}" alt="${juego.titulo}">
                        </div>
                        <div class="card-body-custom">
                            <div>
                                <h5 class="m-0 text-white fw-bold mb-1 text-truncate" style="font-size:1.1rem;">${juego.titulo}</h5>
                                <span class="badge bg-success" style="font-size:0.65rem; font-family:'Orbitron';">LICENCIA ACTIVA</span>
                            </div>
                            <button class="btn btn-sm btn-action-game w-100 mt-3 py-2" onclick="lanzarSimuladorDescarga('${juego.titulo}')" style="background:#2563eb;">⚡ EJECUTAR INSTALADOR</button>
                        </div>
                    </div>
                </div>`;
        }
    });
}

function lanzarSimuladorDescarga(titulo) {
    lanzarToast(`Preparando ejecución y descifrado de binarios para: ${titulo}`);
}

function alternarTema() {
    let html = document.documentElement;
    let btn = document.getElementById('btn-tema');
    if (html.getAttribute('data-theme') === 'dark') {
        html.setAttribute('data-theme', 'light');
        btn.innerText = "☀️";
    } else {
        html.setAttribute('data-theme', 'dark');
        btn.innerText = "🌙";
    }
}

function lanzarToast(mensaje) {
    document.getElementById('toast-body-contenido').innerText = mensaje;
    let elem = document.getElementById('toast-notificacion');
    let toast = new bootstrap.Toast(elem);
    toast.show();
}

function setupHoverPreviews() {
    document.querySelectorAll('.card-img-wrapper, .aside-img-wrapper').forEach(wrapper => {
        const video = wrapper.querySelector('video');
        if (!video) return;
        if (wrapper._hoverAttached) return;
        wrapper._hoverAttached = true;

        try { video.preload = 'metadata'; } catch (e) {}

        wrapper.addEventListener('mouseenter', () => {
            try {
                video.currentTime = 0;
                const p = video.play();
                if (p && typeof p.catch === 'function') p.catch(() => {});
                video.style.opacity = '1';
            } catch (err) {}
        });

        wrapper.addEventListener('mouseleave', () => {
            try {
                video.pause();
                video.currentTime = 0;
                video.style.opacity = '';
            } catch (err) {}
        });
    });
}

function guardarEnLocalStorage() {
    localStorage.setItem('nexus_biblioteca', JSON.stringify(bibliotecaJuegos));
    localStorage.setItem('nexus_reseñas', JSON.stringify(reseñasJuegos));
    localStorage.setItem('nexus_logros', JSON.stringify(listaLogros));
    localStorage.setItem('nexus_wishlist', JSON.stringify(listaWishlist));
    let status = document.getElementById('msg-disco-status');
    if (status) {
        status.classList.remove('d-none');
        setTimeout(() => status.classList.add('d-none'), 2000);
    }
}

function cargarDeLocalStorage() {
    if (localStorage.getItem('nexus_biblioteca')) bibliotecaJuegos = JSON.parse(localStorage.getItem('nexus_biblioteca'));
    if (localStorage.getItem('nexus_reseñas')) reseñasJuegos = JSON.parse(localStorage.getItem('nexus_reseñas'));
    if (localStorage.getItem('nexus_wishlist')) listaWishlist = JSON.parse(localStorage.getItem('nexus_wishlist'));
    if (localStorage.getItem('nexus_logros')) {
        let guardados = JSON.parse(localStorage.getItem('nexus_logros'));
        listaLogros.forEach(l => {
            let g = guardados.find(x => x.id === l.id);
            if (g) l.desbloqueado = g.desbloqueado;
        });
    }
}

function formatearUnidad() {
    if (confirm("⚠ ATENCIÓN: Se purgarán todas las licencias, logros y listas guardadas del disco local. ¿Proceder con el formateo?")) {
        localStorage.clear();
        bibliotecaJuegos = [];
        listaWishlist = [];
        carrito = [];
        listaLogros.forEach(l => l.desbloqueado = false);
        actualizarRecuentoCarritoBadge();
        cambiarVistaHub('tienda');
        lanzarToast("Unidad formateada. Todos los registros locales eliminados.");
    }
}
