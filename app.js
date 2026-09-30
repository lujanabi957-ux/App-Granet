//  CONFIGURACIÓN Y CONEXIÓN CON SUPABASE
// ============================================================================
// Colocamos la URL de nuestro proyecto y la Clave Pública (anon key).
// Estos datos los obtenemos desde el panel de Supabase: Settings -> API.
const SUPABASE_URL = "https://vfbsoodqnfucfrmzredo.supabase.co";
const SUPABASE_KEY = "sb_publishable_AzA1TSwwQg5eSKJkGJL2wA_nrjyvaMn";
// Creamos el cliente de conexión que nos permitirá enviar y pedir datos
const clienteSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const formulario = document.getElementById("form-clientes");

// B) Escuchamos el evento 'submit' (cuando se presiona el botón o Enter)
formulario.addEventListener("submit", async function (evento) {
  
  // ¡SÚPER IMPORTANTÍSIMO!
  // Cancelamos el comportamiento por defecto de HTML (recargar la página).
  // Queremos procesar todo mediante JavaScript sin saltos de pantalla.
  evento.preventDefault();

  console.log("Procesando datos del formulario...");

  // PASO 3: CAPTURAR LOS VALORES DE CADA INPUT
  // ==========================================================================
  // Accedemos al valor que escribió el usuario mediante .value
  
  const nombreGuardado = document.getElementById("nombre").value;
  const apellidoGuardado = document.getElementById("apellido").value;
  const telefonoGuardado = document.getElementById("tel").value;
  const mailGuardado = document.getElementById("mail").value;
  const direccionGuardada = document.getElementById("direccion").value;
  const rolGuardada = document.getElementById("rol").value;

// Los nombres a la izquierda deben coincidir EXACTAMENTE con las 
  // columnas que creamos en la tabla de Supabase.

  const nuevoCliente = {
  	nombre: nombreGuardado,
  	apellido: apellidoGuardado,
  	tel: telefonoGuardado,
  	mail: mailGuardado,
  	direccion: direccionGuardada,
  	rol: rolGuardada,
  };

  console.log("Objeto listo para subir a Supabase:", nuevoCliente);

 // ==========================================================================
  // PASO 5: ENVIAR LOS DATOS A SUPABASE (INSERCIÓN)
  // ==========================================================================
  try {
    // Usamos 'await' porque la petición a la base de datos toma unos milisegundos
    const { data, error } = await clienteSupabase
      .from("cliente") // <-- Nombre de tu tabla en Supabase
      .insert([nuevoCliente]); // <-- Le enviamos nuestro objeto adentro de un arreglo
 // Si ocurrió un error en el servidor de Supabase...
    if (error) {
      console.error("Error devuelto por Supabase:", error.message);
      alert(" Error al guardar en la base de datos: " + error.message);
      return; // Frenamos la ejecución aquí
    }

    // Si todo salió bien...
    alert(" ¡Registro guardado exitosamente en Supabase!");
    
    // Limpiamos los campos del formulario para un nuevo ingreso
    formulario.reset();

  } catch (errInesperado) {
    console.error(" Error de conexión o red:", errInesperado);
    alert("Ocurrió un error inesperado de red.");
  }
});
//=======================2da parte : select====================================
// ============================================================================
// PASO 6: LEER Y MOSTRAR DATOS (SELECT)
// ============================================================================

async function cargarCliente() {
  const contenedor = document.getElementById("contenedor-cliente");
  contenedor.innerHTML = "<p>Cargando lista...</p>";

  try {
    // Pedimos todos los registros de la tabla "clente"
    const { data: cliente, error } = await clienteSupabase
      .from("cliente")
      .select("*")
      .order("id", { ascending: false }); // Los más nuevos primero

    if (error) {
      console.error("Error al traer clientes:", error.message);
      contenedor.innerHTML = "<p>Error al cargar la lista.</p>";
      return;
    }

    // Si la tabla está vacía:
    if (cliente.length === 0) {
      contenedor.innerHTML = "<p>No hay clientes registrados aún.</p>";
      return;
    }

    // Limpiamos el contenedor
    contenedor.innerHTML = "";

    // Recorremos cada usuario y lo dibujamos en la pantalla
    cliente.forEach((cli) => {
      const tarjeta = document.createElement("div");
      tarjeta.classList.add("tarjeta-cliente");

      tarjeta.innerHTML = `
        <div class="tarjeta-header">
          <h4>${cli.nombre}</h4>
          <span class="badge">${cli.apellido}</span>
        </div>

        <p><strong>mail:</strong> ${cli.mail}</p>
        <p><strong>direccion:</strong> ${cli.direccion}</p>
        <p><strong>rol:</strong> ${cli.rol}</p>

        <div class="tarjeta-footer">
          <small>ID: ${cli.id}</small>

          <div class="acciones">
            <!-- Botón Editar que carga los datos en el formulario -->
            <button class="btn-editar" onclick="prepararEdicion('')">
              ✏️ Editar
            </button>

            <button class="btn-eliminar" onclick="eliminarUsuario(${cli.id})">
              🗑️ Eliminar
            </button>
          </div>
        </div>
      `;

      contenedor.appendChild(tarjeta);
    });

  } catch (err) {
    console.error("Error de red al cargar:", err);
  }
}


// Llamamos a la función al cargar la página para mostrar la lista inicial

cargarCliente();