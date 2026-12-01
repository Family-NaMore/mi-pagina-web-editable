
async function cargarContenido() {
    const { data, error } = await supabaseClient
        .from("contenido")
        .select("clave, valor");

    if (error) {
        console.error("Error al cargar contenido:", error.message);
        return;
    }

    data.forEach((elemento) => {
        if (elemento.clave === "titulo") {
            document.getElementById("tituloPagina").textContent = elemento.valor;
        }

        if (elemento.clave === "texto") {
            document.getElementById("textoPagina").textContent = elemento.valor;
        }
    });
}

cargarContenido();

async function cargarImagenPrincipal() {
    const { data, error } = await supabaseClient
        .from("galeria")
        .select("url")
        .eq("principal", true)
        .maybeSingle();

    if (error) {
        console.error("Error al cargar imagen:", error.message);
        return;
    }

    const imagen = document.getElementById("imagenPrincipal");

    if (data && imagen) {
        imagen.src = data.url;
        imagen.style.display = "block";
    }
}

cargarImagenPrincipal();


let fotografiasPublicas = [];
let indiceFotografiaActual = 0;

async function cargarGaleriaPublica() {
    const contenedor = document.getElementById("galeriaPublica");

    const { data, error } = await supabaseClient
        .from("galeria")
        .select("id, nombre, url")
        .order("creado_en", { ascending: false });

    if (error) {
        contenedor.textContent = "No se pudo cargar la galería.";
        console.error(error.message);
        return;
    }

    contenedor.replaceChildren();

    if (!data || data.length === 0) {
        contenedor.textContent = "Pronto tendremos fotografías.";
        fotografiasPublicas = [];
        return;
    }

    fotografiasPublicas = data;

    data.forEach((foto, indice) => {
        const imagen = document.createElement("img");

        imagen.src = foto.url;
        imagen.alt = "";
        imagen.loading = "lazy";

        imagen.style.cssText =
            "width:100%;height:220px;object-fit:cover;" +
            "border-radius:18px;cursor:pointer;";

        imagen.addEventListener("click", () => {
            abrirFotografia(indice);
        });

        contenedor.appendChild(imagen);
    });
}

function abrirFotografia(indice) {
    if (!fotografiasPublicas.length) return;

    indiceFotografiaActual = indice;

    const visor = document.getElementById("visorImagen");
    const imagenAmpliada = document.getElementById("imagenAmpliada");

    imagenAmpliada.src = fotografiasPublicas[indice].url;
    imagenAmpliada.alt = "";

    visor.classList.remove("cerrando");
    visor.classList.add("activo");
    document.body.classList.add("visor-abierto");
}

function cambiarFotografia(direccion) {
    if (!fotografiasPublicas.length) return;

    const total = fotografiasPublicas.length;

    indiceFotografiaActual =
        (indiceFotografiaActual + direccion + total) % total;

    const imagenAmpliada = document.getElementById("imagenAmpliada");

    imagenAmpliada.src = fotografiasPublicas[indiceFotografiaActual].url;
}

let inicioToqueX = 0;
let inicioToqueY = 0;

const imagenAmpliada = document.getElementById("imagenAmpliada");

imagenAmpliada.addEventListener("touchstart", (evento) => {
    inicioToqueX = evento.changedTouches[0].screenX;
    inicioToqueY = evento.changedTouches[0].screenY;
}, { passive: true });

imagenAmpliada.addEventListener("touchend", (evento) => {
    const finalX = evento.changedTouches[0].screenX;
    const finalY = evento.changedTouches[0].screenY;

    const diferenciaX = finalX - inicioToqueX;
    const diferenciaY = finalY - inicioToqueY;

    if (Math.abs(diferenciaX) > 50 &&
        Math.abs(diferenciaX) > Math.abs(diferenciaY)) {

        if (diferenciaX < 0) {
            cambiarFotografia(1);
        } else {
            cambiarFotografia(-1);
        }
    }
}, { passive: true });

document.getElementById("fotoAnterior").addEventListener("click", () => {
    cambiarFotografia(-1);
});

document.getElementById("fotoSiguiente").addEventListener("click", () => {
    cambiarFotografia(1);
});

cargarGaleriaPublica();

const visor = document.getElementById("visorImagen");
const cerrarVisor = document.getElementById("cerrarVisor");

function cerrarFotografia() {
    visor.classList.add("cerrando");

    setTimeout(() => {
        visor.classList.remove("activo", "cerrando");
        document.body.classList.remove("visor-abierto");
    }, 250);
}

cerrarVisor.addEventListener("click", cerrarFotografia);

visor.addEventListener("click", (evento) => {
    if (evento.target === visor) {
        cerrarFotografia();
    }
});

