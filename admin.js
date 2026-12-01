
const mensaje = document.getElementById("mensaje");

document.getElementById("loginBtn").addEventListener("click", async () => {
    const correo = document.getElementById("correo").value.trim();
    const contrasena = document.getElementById("contrasena").value;

    mensaje.textContent = "Verificando acceso...";

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: correo,
        password: contrasena
    });

    if (error) {
        mensaje.textContent = "Error al ingresar: " + error.message;
        return;
    }

    mensaje.textContent = "¡Bienvenido! Has iniciado sesión correctamente.";
});

document.getElementById("guardarBtn").addEventListener("click", async () => {
    const { data: sesion } = await supabaseClient.auth.getUser();

    if (!sesion.user) {
        mensaje.textContent = "Primero debes iniciar sesión.";
        return;
    }

    const titulo = document.getElementById("titulo").value.trim();
    const texto = document.getElementById("texto").value.trim();

    const cambios = [
        { clave: "titulo", valor: titulo },
        { clave: "texto", valor: texto }
    ];

    for (const cambio of cambios) {
        const { data, error } = await supabaseClient
            .from("contenido")
            .select("id")
            .eq("clave", cambio.clave)
            .maybeSingle();

        if (error) {
            mensaje.textContent = "Error al consultar: " + error.message;
            return;
        }

        if (data) {
            const { error: errorUpdate } = await supabaseClient
                .from("contenido")
                .update({
                    valor: cambio.valor,
                    actualizado: new Date().toISOString()
                })
                .eq("id", data.id);

            if (errorUpdate) {
                mensaje.textContent = "Error al actualizar: " + errorUpdate.message;
                return;
            }
        } else {
            const { error: errorInsert } = await supabaseClient
                .from("contenido")
                .insert(cambio);

            if (errorInsert) {
                mensaje.textContent = "Error al guardar: " + errorInsert.message;
                return;
            }
        }
    }

    mensaje.textContent = "¡Cambios guardados correctamente!";
});

const imagenArchivo = document.getElementById("imagenArchivo");
const subirImagenBtn = document.getElementById("subirImagenBtn");
const mensajeImagen = document.getElementById("mensajeImagen");
const vistaPreviaImagen = document.getElementById("vistaPreviaImagen");

subirImagenBtn.addEventListener("click", async () => {
    const archivo = imagenArchivo.files[0];

    if (!archivo) {
        mensajeImagen.textContent = "Selecciona una imagen primero.";
        return;
    }

    const { data: usuario } = await supabaseClient.auth.getUser();

    if (!usuario.user) {
        mensajeImagen.textContent = "Primero debes iniciar sesión.";
        return;
    }

    try {
        mensajeImagen.textContent = "Subiendo imagen...";

        const url = await subirImagen(archivo);
        
const { error: errorGaleria } = await supabaseClient
    .from("galeria")
    .insert({
        nombre: archivo.name,
        url: url,
        principal: false
    });

if (errorGaleria) {
    throw errorGaleria;
}

        vistaPreviaImagen.src = url;
        vistaPreviaImagen.style.display = "block";

        
        mensajeImagen.textContent = "¡Imagen subida correctamente!";
        
        await cargarGaleria();
        imagenArchivo.value = "";
        } catch (error) {
        mensajeImagen.textContent = "Error: " + error.message;
        console.error(error);
    }
});


async function cargarGaleria() {
    const contenedor = document.getElementById("galeriaImagenes");

    contenedor.textContent = "Cargando fotografías...";

    const { data, error } = await supabaseClient
        .from("galeria")
        .select("*")
        .order("creado_en", { ascending: false });

    if (error) {
        contenedor.textContent = "Error al cargar: " + error.message;
        return;
    }

    contenedor.replaceChildren();

    if (data.length === 0) {
        contenedor.textContent = "Todavía no hay fotografías.";
        return;
    }

    data.forEach((foto) => {
        const tarjeta = document.createElement("div");

        tarjeta.style.cssText =
            "background:white;padding:12px;border-radius:15px;" +
            "box-shadow:0 5px 15px rgba(0,0,0,.10);";

        const imagen = document.createElement("img");
        imagen.src = foto.url;
        imagen.alt = foto.nombre;

        imagen.style.cssText =
            "width:100%;height:160px;object-fit:cover;border-radius:10px;";

        const nombre = document.createElement("p");
        nombre.textContent = foto.nombre;

        const botonPrincipal = document.createElement("button");
        botonPrincipal.textContent = foto.principal
            ? "⭐ Imagen principal"
            : "Hacer principal";

        botonPrincipal.style.cssText =
            "background:#2563eb;color:white;padding:10px;" +
            "border:0;border-radius:10px;cursor:pointer;margin-top:10px;";

        botonPrincipal.addEventListener("click", async () => {
            const { error: errorAnterior } = await supabaseClient
                .from("galeria")
                .update({ principal: false })
                .neq("id", 0);

            if (errorAnterior) {
                alert("Error: " + errorAnterior.message);
                return;
            }

            const { error: errorNuevo } = await supabaseClient
                .from("galeria")
                .update({ principal: true })
                .eq("id", foto.id);

            if (errorNuevo) {
                alert("Error: " + errorNuevo.message);
                return;
            }

            await cargarGaleria();
        });
        
const botonEditar = document.createElement("button");

botonEditar.textContent = "✏️ Editar fotografía";

botonEditar.style.cssText =
    "background:#7c3aed;color:white;padding:10px;" +
    "border:0;border-radius:10px;cursor:pointer;margin-top:10px;";

botonEditar.addEventListener("click", async () => {
    const nuevoNombre = prompt(
        "Escribe el nuevo nombre:",
        foto.nombre
    );

    if (nuevoNombre === null) return;

    const nuevaDescripcion = prompt(
        "Escribe la descripción de la fotografía:",
        foto.descripcion || ""
    );

    if (nuevaDescripcion === null) return;

    if (!nuevoNombre.trim()) {
        alert("El nombre no puede estar vacío.");
        return;
    }

    const { error } = await supabaseClient
        .from("galeria")
        .update({
            nombre: nuevoNombre.trim(),
            descripcion: nuevaDescripcion.trim()
        })
        .eq("id", foto.id);

    if (error) {
        alert("Error al guardar: " + error.message);
        return;
    }

    alert("¡Fotografía actualizada correctamente!");

    await cargarGaleria();
});

        const botonEliminar = document.createElement("button");
        botonEliminar.textContent = "🗑️ Eliminar fotografía";

        botonEliminar.style.cssText =
            "background:#dc2626;color:white;padding:10px;" +
            "border:0;border-radius:10px;cursor:pointer;margin-top:10px;";

        botonEliminar.addEventListener("click", async () => {
            const confirmar = confirm(
                "¿Seguro que deseas eliminar esta fotografía definitivamente?"
            );

            if (!confirmar) return;

            try {
                const prefijo = "/storage/v1/object/public/imagenes/";
                const url = new URL(foto.url);
                const posicion = url.pathname.indexOf(prefijo);

                if (posicion === -1) {
                    throw new Error("No se pudo identificar el archivo.");
                }

                const ruta = decodeURIComponent(
                    url.pathname.slice(posicion + prefijo.length)
                );

                const { error: errorArchivo } = await supabaseClient
                    .storage
                    .from("imagenes")
                    .remove([ruta]);

                if (errorArchivo) throw errorArchivo;

                const { error: errorRegistro } = await supabaseClient
                    .from("galeria")
                    .delete()
                    .eq("id", foto.id);

                if (errorRegistro) throw errorRegistro;

                alert("¡Fotografía eliminada correctamente!");
                await cargarGaleria();

            } catch (error) {
                alert("Error al eliminar: " + error.message);
                console.error(error);
            }
        });

        tarjeta.append(
            imagen,
            nombre,
            botonPrincipal,
            botonEditar,
            botonEliminar
    );

        if (foto.principal) {
            const etiqueta = document.createElement("strong");
            etiqueta.textContent = "⭐ Foto principal";
            tarjeta.appendChild(etiqueta);
        }

        contenedor.appendChild(tarjeta);
    });
}

cargarGaleria();
