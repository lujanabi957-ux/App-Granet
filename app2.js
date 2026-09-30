const SUPABASE_URL = "https://vfbsoodqnfucfrmzredo.supabase.co";
const SUPABASE_KEY = "sb_publishable_AzA1TSwwQg5eSKJkGJL2wA_nrjyvaMn";

const clienteSupabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// ============================================================
// AUTENTICACIÓN Y ROLES
// ============================================================

let modoAuth = "login";


// ============================================================
// CAMBIAR ENTRE LOGIN / REGISTRO / RECUPERAR
// ============================================================

function cambiarModoAuth(nuevoModo) {

    modoAuth = nuevoModo;

    const tabLogin =
        document.getElementById("tab-login");

    const tabRegistro =
        document.getElementById("tab-registro");

    const titulo =
        document.getElementById("auth-titulo");

    const subtitulo =
        document.getElementById("auth-subtitulo");

    const boton =
        document.getElementById("btn-auth-submit");

    const campoPassword =
        document.getElementById("campo-password");

    const linkOlvido =
        document.getElementById("link-olvido");

    const textoCambio =
        document.getElementById("texto-cambio-modo");

    const linkVolver =
        document.getElementById("link-volver");


    // ==========================
    // LOGIN
    // ==========================

    if (nuevoModo === "login") {

        tabLogin.classList.add("active");
        tabRegistro.classList.remove("active");

        titulo.textContent = "¡Bienvenido!";

        subtitulo.textContent =
            "Ingresá tus credenciales para acceder.";

        boton.textContent =
            "Iniciar Sesión";

        campoPassword.classList.remove(
            "seccion-oculta"
        );

        document.getElementById(
            "auth-password"
        ).required = true;

        linkOlvido.classList.remove(
            "seccion-oculta"
        );

        textoCambio.classList.remove(
            "seccion-oculta"
        );

        linkVolver.classList.add(
            "seccion-oculta"
        );
    }


    // ==========================
    // REGISTRO
    // ==========================

    else if (nuevoModo === "registro") {

        tabRegistro.classList.add("active");
        tabLogin.classList.remove("active");

        titulo.textContent =
            "Crear nueva cuenta";

        subtitulo.textContent =
            "Registrate para comenzar a usar la plataforma.";

        boton.textContent =
            "Registrarme";

        campoPassword.classList.remove(
            "seccion-oculta"
        );

        document.getElementById(
            "auth-password"
        ).required = true;

        linkOlvido.classList.add(
            "seccion-oculta"
        );

        textoCambio.classList.add(
            "seccion-oculta"
        );

        linkVolver.classList.add(
            "seccion-oculta"
        );
    }


    // ==========================
    // RECUPERAR CONTRASEÑA
    // ==========================

    else if (nuevoModo === "recuperar") {

        tabLogin.classList.remove("active");
        tabRegistro.classList.remove("active");

        titulo.textContent =
            "Recuperar contraseña";

        subtitulo.textContent =
            "Ingresá tu correo y te enviaremos un enlace.";

        boton.textContent =
            "Enviar correo de recuperación";

        campoPassword.classList.add(
            "seccion-oculta"
        );

        document.getElementById(
            "auth-password"
        ).required = false;

        linkOlvido.classList.add(
            "seccion-oculta"
        );

        textoCambio.classList.add(
            "seccion-oculta"
        );

        linkVolver.classList.remove(
            "seccion-oculta"
        );
    }
}


// ============================================================
// REGISTRO / LOGIN / RECUPERAR
// ============================================================

const formularioAuth =
    document.getElementById("form-auth");


if (formularioAuth) {

    formularioAuth.addEventListener(
        "submit",
        async function (evento) {

            evento.preventDefault();


            const email =
                document.getElementById(
                    "auth-email"
                ).value.trim();


            const password =
                document.getElementById(
                    "auth-password"
                ).value;


            // ==================================================
            // LOGIN
            // ==================================================

            if (modoAuth === "login") {

                const { error } =
                    await clienteSupabase.auth
                        .signInWithPassword({

                            email: email,

                            password: password

                        });


                if (error) {

                    alert(
                        "Error al ingresar: " +
                        error.message
                    );

                    return;
                }


                await verificarSesionYRol();

            }


            // ==================================================
            // REGISTRO
            // ==================================================

            else if (modoAuth === "registro") {

                const {
                    data: authData,
                    error: authError
                } =
                    await clienteSupabase.auth.signUp({

                        email: email,

                        password: password

                    });


                if (authError) {

                    alert(
                        "Error al registrarse: " +
                        authError.message
                    );

                    return;
                }


                if (!authData.user) {

                    alert(
                        "No se pudo crear la cuenta."
                    );

                    return;
                }


                // ----------------------------------------------
                // CREAR REGISTRO COMO CLIENTE
                // ----------------------------------------------

                const nuevoCliente = {

                    nombre:
                        email.split("@")[0],

                    apellido: "",

                    tel: "",

                    mail: email,

                    direccion: "",

                    rol: "cliente"

                };


                const {
                    error: clienteError
                } =
                    await clienteSupabase
                        .from("cliente")
                        .insert([
                            nuevoCliente
                        ]);


                if (clienteError) {

                    console.error(
                        "Error al crear el cliente:",
                        clienteError.message
                    );

                    alert(
                        "La cuenta se creó, pero no se pudo guardar el cliente:\n" +
                        clienteError.message
                    );

                    return;
                }


                alert(
                    "¡Cuenta creada correctamente! " +
                    "Tu usuario fue registrado como cliente."
                );


                // Intentar iniciar sesión
                await verificarSesionYRol();

            }


            // ==================================================
            // RECUPERAR CONTRASEÑA
            // ==================================================

            else if (modoAuth === "recuperar") {

                const { error } =
                    await clienteSupabase.auth
                        .resetPasswordForEmail(
                            email,
                            {
                                redirectTo:
                                    window.location.href
                            }
                        );


                if (error) {

                    alert(
                        "Error al enviar el correo: " +
                        error.message
                    );

                    return;
                }


                alert(
                    "¡Correo enviado! Revisá tu bandeja de entrada."
                );


                cambiarModoAuth("login");
            }

        }
    );

}


// ============================================================
// VERIFICAR SESIÓN Y ROL
// ============================================================

async function verificarSesionYRol() {

    const {data: { user } } = await clienteSupabase.auth.getUser();


    const pantallaAuth =
        document.getElementById(
            "pantalla-auth"
        );


    const pantallaApp =
        document.getElementById(
            "pantalla-app"
        );


    const userDisplay =
        document.getElementById(
            "user-email-display"
        );


    const rolBadge =
        document.getElementById(
            "user-rol-badge"
        );


    // ==============================================
    // NO HAY USUARIO LOGUEADO
    // ==============================================

    if (!user) {

        if (pantallaAuth) {

            pantallaAuth.classList.remove(
                "seccion-oculta"
            );

        }


        if (pantallaApp) {

            pantallaApp.classList.add(
                "seccion-oculta"
            );

        }


        return;
    }


    // ==============================================
    // HAY USUARIO LOGUEADO
    // ==============================================

    if (pantallaAuth) {

        pantallaAuth.classList.add(
            "seccion-oculta"
        );

    }


    if (pantallaApp) {

        pantallaApp.classList.remove(
            "seccion-oculta"
        );

    }


    if (userDisplay) {

        userDisplay.textContent =
            user.email;

    }


    // ==============================================
    // BUSCAR ROL EN TABLA CLIENTE
    // ==============================================

    const {
        data: usuario,
        error
    } =
        await clienteSupabase
            .from("cliente")
            .select("rol")
            .eq("mail", user.email)
            .single();


    let rol = "cliente";


    if (!error && usuario) {

        rol =
            usuario.rol || "cliente";

    }


    // ==============================================
    // MOSTRAR ROL
    // ==============================================

    if (rolBadge) {

        rolBadge.textContent =
            rol.toUpperCase();

    }


    // ==============================================
    // APLICAR PERMISOS
    // ==============================================

    aplicarPermisosRol(rol);

}


// ============================================================
// MOSTRAR / OCULTAR PANTALLAS DE ADMIN
// ============================================================

function aplicarPermisosRol(rol) {

    const elementosAdmin =
        document.querySelectorAll(
            ".solo-admin"
        );


    elementosAdmin.forEach(
        function (elemento) {

            if (rol === "admin") {

                elemento.classList.remove(
                    "seccion-oculta"
                );

            } else {

                elemento.classList.add(
                    "seccion-oculta"
                );

            }

        }
    );

}


// ============================================================
// CERRAR SESIÓN
// ============================================================

async function cerrarSesion() {

    await clienteSupabase.auth.signOut();

    alert("Sesión cerrada.");

    await verificarSesionYRol();

}


// ============================================================
// VERIFICAR AL ABRIR LA APP
// ============================================================



let idEnEdicion = null;

const formulario = document.getElementById("form-clientes");

formulario.addEventListener("submit", async function (evento) {
    evento.preventDefault();

    const nombreGuardado = document.getElementById("nombre").value;
    const apellidoGuardado = document.getElementById("apellido").value;
    const telefonoGuardado = document.getElementById("tel").value;
    const mailGuardado = document.getElementById("mail").value;
    const direccionGuardada = document.getElementById("direccion").value;
    const rolGuardada = document.getElementById("rol").value;

    const nuevoCliente = {
        nombre: nombreGuardado,
        apellido: apellidoGuardado,
        tel: telefonoGuardado,
        mail: mailGuardado,
        direccion: direccionGuardada,
        rol: rolGuardada,
    };

    try {
        let respuesta;

        if (idEnEdicion) {

            respuesta = await clienteSupabase
                .from("cliente")
                .update(nuevoCliente)
                .eq("id", idEnEdicion);

        } else {

            respuesta = await clienteSupabase
                .from("cliente")
                .insert([nuevoCliente]);

        }

        const { error } = respuesta;

        if (error) {
            alert("Error en Supabase: " + error.message);
            return;
        }

        if (idEnEdicion) {

            alert("¡Registro actualizado exitosamente!");

            idEnEdicion = null;

            const btnGuardar = document.getElementById("btn-guardar");

            btnGuardar.textContent = "Guardar Datos en Supabase";
            btnGuardar.classList.remove("btn-actualizar");

        } else {

            alert("¡Registro guardado exitosamente!");

        }

        formulario.reset();

        cargarCliente();

    } catch (errInesperado) {

        console.error("Error de conexión:", errInesperado);

        alert("Ocurrió un error inesperado de red.");

    }
});


async function cargarCliente() {

    const contenedor = document.getElementById("contenedor-cliente");

    if (!contenedor) return;

    contenedor.innerHTML = "<p>Cargando lista de clientes...</p>";

    try {

        const { data: cliente, error } = await clienteSupabase
            .from("cliente")
            .select("*")
            .order("id", { ascending: false });


        if (error) {

            console.error(
                "Error al traer usuarios:",
                error.message
            );

            contenedor.innerHTML =
                "<p>Error al cargar la lista.</p>";

            return;
        }


        if (cliente.length === 0) {

            contenedor.innerHTML =
                "<p>No hay clientes registrados aún.</p>";

            return;
        }


        contenedor.innerHTML = "";


        cliente.forEach((cli) => {

            const tarjeta = document.createElement("div");

            tarjeta.classList.add("tarjeta-cliente");


            const nombreEscapado =
                (cli.nombre || "").replace(/'/g, "\\'");

            const direccionEscapada =
                (cli.direccion || "").replace(/'/g, "\\'");


            tarjeta.innerHTML = `

                <div class="tarjeta-header">

                    <h4>${cli.nombre}</h4>

                    <span class="badge">
                        ${cli.apellido}
                    </span>

                </div>


                <p>
                    <strong>tel:</strong>
                    ${cli.tel}
                </p>


                <p>
                    <strong>mail:</strong>
                    ${cli.mail}
                </p>


                <p>
                    <strong>direccion:</strong>
                    ${cli.direccion}
                </p>


                <p>
                    <strong>rol:</strong>
                    ${cli.rol}
                </p>


                <div class="tarjeta-footer">

                    <small>
                        ID: ${cli.id}
                    </small>


                    <div class="acciones">

                        <button
                            class="btn-editar"
                            onclick="prepararEdicion(
                                ${cli.id},
                                '${nombreEscapado}',
                                '${cli.apellido}',
                                '${cli.tel}',
                                '${cli.mail}',
                                '${direccionEscapada}',
                                '${cli.rol}'
                            )"
                        >
                            ✏️ Editar
                        </button>


                        <button
                            class="btn-eliminar"
                            onclick="eliminarUsuario(${cli.id})"
                        >
                            🗑️ Eliminar
                        </button>

                    </div>

                </div>

            `;


            contenedor.appendChild(tarjeta);

        });


    } catch (err) {

        console.error(
            "Error de red al cargar:",
            err
        );

    }
}


function prepararEdicion(
    id,
    nombre,
    apellido,
    tel,
    mail,
    direccion,
    rol
) {

    idEnEdicion = id;


    document.getElementById("nombre").value =
        nombre;

    document.getElementById("apellido").value =
        apellido;

    document.getElementById("tel").value =
        tel;

    document.getElementById("mail").value =
        mail;

    document.getElementById("direccion").value =
        (direccion !== "undefined" &&
         direccion !== "null")
            ? direccion
            : "";


    document.getElementById("rol").value =
        (rol !== "undefined" &&
         rol !== "null")
            ? rol
            : "cliente";


    const btnGuardar =
        document.getElementById("btn-guardar");


    btnGuardar.textContent =
        "💾 Actualizar Cambios";

    btnGuardar.classList.add("btn-actualizar");


    const contenedor =
        document.getElementById("clientes");

    if (contenedor) {

        contenedor.scrollIntoView({
            behavior: "smooth"
        });

    }

}


async function eliminarUsuario(idParaBorrar) {

    const confirmacion = confirm(
        `¿Estás seguro de que deseas borrar el registro ID: ${idParaBorrar}?`
    );


    if (!confirmacion) return;


    try {

        const { error } = await clienteSupabase
            .from("cliente")
            .delete()
            .eq("id", idParaBorrar);


        if (error) {

            alert(
                "Error al eliminar: " +
                error.message
            );

            return;
        }


        alert(
            "¡Registro eliminado correctamente!"
        );


        cargarCliente();


    } catch (err) {

        console.error(
            "Error al borrar:",
            err
        );

    }

}


cargarCliente();

// ========================================
// CÓDIGO DE CAMPOS
// ========================================

let idCampoEnEdicion = null;

const formularioCampo =
    document.getElementById("form-campo");


// ========================================
// CARGAR CLIENTES EN EL SELECT
// ========================================

async function cargarClientesEnSelect() {

    const selectCliente =
        document.getElementById("cliente-id");

    if (!selectCliente) return;


    try {

        const { data: clientes, error } =
            await clienteSupabase
                .from("cliente")
                .select("id, nombre, apellido")
                .order("nombre", {
                    ascending: true
                });


        if (error) {

            console.error(
                "Error al cargar clientes:",
                error.message
            );

            return;
        }


        selectCliente.innerHTML = `
            <option value="">
                Seleccioná un cliente
            </option>
        `;


        clientes.forEach((cli) => {

            const opcion =
                document.createElement("option");


            opcion.value = cli.id;


            opcion.textContent =
                `${cli.nombre} ${cli.apellido}`;


            selectCliente.appendChild(opcion);

        });


    } catch (error) {

        console.error(
            "Error de conexión al cargar clientes:",
            error
        );

    }

}


// ========================================
// GUARDAR / EDITAR CAMPO
// ========================================

if (formularioCampo) {

    formularioCampo.addEventListener(
        "submit",
        async function (evento) {

            evento.preventDefault();


            const nombreCampoGuardado =
                document.getElementById(
                    "nombre-campo"
                ).value;


            const ubicacionGuardada =
                document.getElementById(
                    "ubicacion"
                ).value;


            const estadoGuardado =
                document.getElementById(
                    "estado"
                ).value;


            const clienteIdGuardado =
                document.getElementById(
                    "cliente-id"
                ).value;


            const nuevoCampo = {

                nombre: nombreCampoGuardado,

                ubicacion: ubicacionGuardada,

                estado: estadoGuardado,

                cliente_id: clienteIdGuardado

            };


            try {

                let respuesta;


                // ==========================
                // EDITAR
                // ==========================

                if (idCampoEnEdicion) {

                    respuesta =
                        await clienteSupabase
                            .from("campo")
                            .update(nuevoCampo)
                            .eq(
                                "id",
                                idCampoEnEdicion
                            );


                } else {

                    // ==========================
                    // GUARDAR
                    // ==========================

                    respuesta =
                        await clienteSupabase
                            .from("campo")
                            .insert([
                                nuevoCampo
                            ]);

                }


                const { error } = respuesta;


                if (error) {

                    alert(
                        "Error en Supabase: " +
                        error.message
                    );

                    console.error(error);

                    return;
                }


                // ==========================
                // MENSAJE
                // ==========================

                if (idCampoEnEdicion) {

                    alert(
                        "¡Campo actualizado exitosamente!"
                    );


                    idCampoEnEdicion = null;


                } else {

                    alert(
                        "¡Campo guardado exitosamente!"
                    );

                }


                // Volver a poner el botón
                const btnGuardar =
                    formularioCampo.querySelector(
                        "#btn-guardar"
                    );


                btnGuardar.textContent =
                    "Guardar";


                btnGuardar.classList.remove(
                    "btn-actualizar"
                );


                // Limpiar formulario
                formularioCampo.reset();


                // Actualizar lista
                cargarCampos();

            } catch (errorInesperado) {

                console.error(
                    "Error de conexión:",
                    errorInesperado
                );


                alert(
                    "Ocurrió un error inesperado de red."
                );

            }

        }
    );

}


// ========================================
// CARGAR CAMPOS
// ========================================

async function cargarCampos() {

    const contenedor =
        document.getElementById(
            "contenedor-campos"
        );


    if (!contenedor) return;


    contenedor.innerHTML =
        "<p>Cargando lista de campos...</p>";


    try {

        const {
            data: campos,
            error
        } = await clienteSupabase
            .from("campo")
            .select("*")
            .order("id", {
                ascending: false
            });


        if (error) {

            console.error(
                "Error al traer campos:",
                error.message
            );


            contenedor.innerHTML =
                "<p>Error al cargar la lista.</p>";


            return;
        }


        if (campos.length === 0) {

            contenedor.innerHTML =
                "<p>No hay campos registrados aún.</p>";


            return;
        }


        contenedor.innerHTML = "";


        campos.forEach((cam) => {

            const tarjeta =
                document.createElement("div");


            tarjeta.classList.add(
                "tarjeta-campo"
            );


            tarjeta.innerHTML = `

                <div class="tarjeta-header">

                    <h4>
                        ${cam.nombre}
                    </h4>

                    <span class="badge">
                        ${cam.estado}
                    </span>

                </div>


                <p>
                    <strong>Ubicación:</strong>
                    ${cam.ubicacion}
                </p>


                <p>
                    <strong>Cliente ID:</strong>
                    ${cam.cliente_id}
                </p>


                <div class="tarjeta-footer">

                    <small>
                        ID: ${cam.id}
                    </small>


                    <div class="acciones">

                        <button
                            class="btn-editar"
                            onclick="prepararEdicionCampo(
                                ${cam.id},
                                '${(cam.nombre || "").replace(/'/g, "\\'")}',
                                '${(cam.ubicacion || "").replace(/'/g, "\\'")}',
                                '${(cam.estado || "").replace(/'/g, "\\'")}',
                                '${cam.cliente_id || ""}'
                            )"
                        >
                            ✏️ Editar
                        </button>


                        <button
                            class="btn-eliminar"
                            onclick="eliminarCampo(${cam.id})"
                        >
                            🗑️ Eliminar
                        </button>

                    </div>

                </div>

            `;


            contenedor.appendChild(tarjeta);

        });


    } catch (error) {

        console.error(
            "Error de red al cargar campos:",
            error
        );

    }

}


// ========================================
// PREPARAR EDICIÓN DE CAMPO
// ========================================

function prepararEdicionCampo(
    id,
    nombre,
    ubicacion,
    estado,
    clienteId
) {

    idCampoEnEdicion = id;


    document.getElementById(
        "nombre-campo"
    ).value = nombre;


    document.getElementById(
        "ubicacion"
    ).value = ubicacion;


    document.getElementById(
        "estado"
    ).value = estado;


    document.getElementById(
        "cliente-id"
    ).value = clienteId;


    const btnGuardar =
        formularioCampo.querySelector(
            "#btn-guardar"
        );


    btnGuardar.textContent =
        "💾 Actualizar Cambios";


    btnGuardar.classList.add(
        "btn-actualizar"
    );


    const contenedor =
        document.getElementById("campo");


    if (contenedor) {

        contenedor.scrollIntoView({
            behavior: "smooth"
        });

    }

}


// ========================================
// ELIMINAR CAMPO
// ========================================

async function eliminarCampo(
    idParaBorrar
) {

    const confirmacion = confirm(
        `¿Estás seguro de que deseas borrar el campo ID: ${idParaBorrar}?`
    );


    if (!confirmacion) return;


    try {

        const { error } =
            await clienteSupabase
                .from("campo")
                .delete()
                .eq(
                    "id",
                    idParaBorrar
                );


        if (error) {

            alert(
                "Error al eliminar: " +
                error.message
            );

            return;
        }


        alert(
            "¡Campo eliminado correctamente!"
        );


        cargarCampos();


    } catch (error) {

        console.error(
            "Error al borrar campo:",
            error
        );

    }

}


// ========================================
// INICIAR
// ========================================

cargarClientesEnSelect();

cargarCampos();


// ============================================================
// GESTIÓN DE SILOBOLSAS
// ============================================================

let idSiloEnEdicion = null;

const formularioSilo = document.getElementById("form-silobolsa");


// ============================================================
// CARGAR CAMPOS EN EL SELECT
// ============================================================

async function cargarCamposEnSelectSilo() {

    const selectCampo = document.getElementById("campo-id-silo");

    if (!selectCampo) return;

    try {

        const { data: campos, error } = await clienteSupabase
            .from("campo")
            .select("id, nombre")
            .order("nombre", { ascending: true });

        if (error) {

            console.error(
                "Error al cargar los campos:",
                error.message
            );

            return;
        }

        selectCampo.innerHTML = "";

        const opcionInicial = document.createElement("option");

        opcionInicial.value = "";
        opcionInicial.textContent = "Seleccioná el campo";
        opcionInicial.selected = true;

        selectCampo.appendChild(opcionInicial);

        campos.forEach((campo) => {

            const opcion = document.createElement("option");

            opcion.value = campo.id;
            opcion.textContent = campo.nombre;

            selectCampo.appendChild(opcion);

        });

    } catch (error) {

        console.error(
            "Error inesperado al cargar campos:",
            error
        );

    }
}


// ============================================================
// GUARDAR / ACTUALIZAR SILOBOLSA
// ============================================================

if (formularioSilo) {

    formularioSilo.addEventListener(
        "submit",
        async function (evento) {

            evento.preventDefault();

            const identificacion =
                document.getElementById(
                    "identificacion-sil"
                ).value.trim();

            const tipoGrano =
                document.getElementById(
                    "tipo-grano-silo"
                ).value;

            const capacidad =
                parseFloat(
                    document.getElementById(
                        "capacidad-toneladas"
                    ).value
                );

            const fechaInstalacion =
                document.getElementById(
                    "fecha-instalacion-silo"
                ).value;

            const estado =
                document.getElementById(
                    "estado-silo"
                ).value;

            const campoId =
                parseInt(
                    document.getElementById(
                        "campo-id-silo"
                    ).value
                );

            if (!campoId) {

                alert(
                    "Seleccioná un campo antes de guardar el silobolsa."
                );

                return;
            }

            // IMPORTANTE:
            // El nombre de la columna en Supabase es
            // identificacion_silo

            const nuevoSilo = {

                identificacion_silo: identificacion,

                tipo_grano: tipoGrano,

                capacidad_toneladas: capacidad,

                fecha_instalacion: fechaInstalacion,

                estado: estado,

                campo_id: campoId

            };


            try {

                let respuesta;

                // ACTUALIZAR
                if (idSiloEnEdicion) {

                    respuesta =
                        await clienteSupabase
                            .from("silos_bolsa")
                            .update(nuevoSilo)
                            .eq(
                                "id",
                                idSiloEnEdicion
                            );

                }

                // INSERTAR
                else {

                    respuesta =
                        await clienteSupabase
                            .from("silos_bolsa")
                            .insert([
                                nuevoSilo
                            ]);

                }

                const { error } = respuesta;

                if (error) {

                    console.error(
                        "Error de Supabase:",
                        error
                    );

                    alert(
                        "Error al guardar el silobolsa:\n" +
                        error.message
                    );

                    return;
                }


                if (idSiloEnEdicion) {

                    alert(
                        "¡Silobolsa actualizado correctamente!"
                    );

                } else {

                    alert(
                        "¡Silobolsa guardado correctamente!"
                    );

                }


                idSiloEnEdicion = null;

                formularioSilo.reset();


                const boton =
                    document.getElementById(
                        "btn-guardar-silobolsa"
                    );

                if (boton) {

                    boton.textContent = "Guardar";

                    boton.classList.remove(
                        "btn-actualizar"
                    );

                }


                await cargarSilobolsas();


            } catch (error) {

                console.error(
                    "Error inesperado:",
                    error
                );

                alert(
                    "Ocurrió un error inesperado."
                );

            }

        }
    );

}


// ============================================================
// MOSTRAR SILOBOLSAS
// ============================================================

async function cargarSilobolsas() {

    const contenedor =
        document.getElementById(
            "contenedor-silobolsas"
        );

    if (!contenedor) return;

    try {

        const {
            data: silos,
            error
        } = await clienteSupabase
            .from("silos_bolsa")
            .select("*")
            .order(
                "id",
                {
                    ascending: false
                }
            );


        if (error) {

            console.error(
                "Error al cargar silobolsas:",
                error.message
            );

            contenedor.innerHTML = `
                <p>
                    Error al cargar los silobolsas.
                </p>
            `;

            return;
        }


        if (!silos || silos.length === 0) {

            contenedor.innerHTML = `
                <p>
                    No hay silobolsas registrados.
                </p>
            `;

            return;
        }


        contenedor.innerHTML = "";


        silos.forEach((silo) => {

            const tarjeta =
                document.createElement("div");

            tarjeta.classList.add(
                "tarjeta-silobolsa"
            );


            tarjeta.innerHTML = `

                <div class="tarjeta-header">

                    <h4>
                        ${silo.identificacion_silo}
                    </h4>

                    <span class="badge">
                        ${silo.estado}
                    </span>

                </div>


                <p>
                    <strong>
                        Tipo de grano:
                    </strong>

                    ${silo.tipo_grano}
                </p>


                <p>
                    <strong>
                        Capacidad:
                    </strong>

                    ${silo.capacidad_toneladas}
                    toneladas
                </p>


                <p>
                    <strong>
                        Fecha de instalación:
                    </strong>

                    ${silo.fecha_instalacion}
                </p>


                <p>
                    <strong>
                        Campo ID:
                    </strong>

                    ${silo.campo_id}
                </p>


                <div class="tarjeta-footer">

                    <small>
                        ID: ${silo.id}
                    </small>

                    <div class="acciones">

                        <button
                            type="button"
                            class="btn-editar"
                            onclick="prepararEdicionSilo(${silo.id})"
                        >
                            ✏️ Editar
                        </button>

                        <button
                            type="button"
                            class="btn-eliminar"
                            onclick="eliminarSilo(${silo.id})"
                        >
                            🗑️ Eliminar
                        </button>

                    </div>

                </div>

            `;

            contenedor.appendChild(tarjeta);

        });

    } catch (error) {

        console.error(
            "Error inesperado al mostrar silobolsas:",
            error
        );

    }

}


// ============================================================
// PREPARAR EDICIÓN
// ============================================================

async function prepararEdicionSilo(id) {

    try {

        const {
            data: silo,
            error
        } = await clienteSupabase
            .from("silos_bolsa")
            .select("*")
            .eq("id", id)
            .single();


        if (error) {

            console.error(
                "Error al buscar silobolsa:",
                error.message
            );

            alert(
                "No se pudo cargar el silobolsa."
            );

            return;
        }


        idSiloEnEdicion = id;


        document.getElementById(
            "identificacion-sil"
        ).value =
            silo.identificacion_silo || "";


        document.getElementById(
            "tipo-grano-silo"
        ).value =
            silo.tipo_grano || "";


        document.getElementById(
            "capacidad-toneladas"
        ).value =
            silo.capacidad_toneladas || "";


        document.getElementById(
            "fecha-instalacion-silo"
        ).value =
            silo.fecha_instalacion || "";


        document.getElementById(
            "estado-silo"
        ).value =
            silo.estado || "";


        document.getElementById(
            "campo-id-silo"
        ).value =
            silo.campo_id || "";


        const boton =
            document.getElementById(
                "btn-guardar-silobolsa"
            );


        if (boton) {

            boton.textContent =
                "Actualizar";

            boton.classList.add(
                "btn-actualizar"
            );

        }


        formularioSilo.scrollIntoView({
            behavior: "smooth"
        });


    } catch (error) {

        console.error(
            "Error inesperado:",
            error
        );

    }

}


// ============================================================
// ELIMINAR SILOBOLSA
// ============================================================

async function eliminarSilo(id) {

    const confirmar = confirm(
        "¿Querés eliminar este silobolsa?"
    );

    if (!confirmar) return;


    try {

        const { error } =
            await clienteSupabase
                .from("silos_bolsa")
                .delete()
                .eq("id", id);


        if (error) {

            console.error(
                "Error al eliminar:",
                error.message
            );

            alert(
                "Error al eliminar el silobolsa:\n" +
                error.message
            );

            return;
        }


        alert(
            "¡Silobolsa eliminado correctamente!"
        );


        await cargarSilobolsas();


    } catch (error) {

        console.error(
            "Error inesperado:",
            error
        );

    }

}


// ============================================================
// INICIAR
// ============================================================

cargarCamposEnSelectSilo();

cargarSilobolsas();