import readline from 'readline-sync';
import fs from 'fs';

const RUTA_BD = './bd.json';

function cargarBaseDeDatos() {
    try {
        if (fs.existsSync(RUTA_BD)) {
            const datosArchivo = fs.readFileSync(RUTA_BD, 'utf-8');
            return JSON.parse(datosArchivo);
        }
    } catch (error) {
        console.error(" Error al leer el archivo JSON, se iniciará vacío.");
    }
    return { usuarios: [], productos: [], pedidos: [] };
}

function guardarBaseDeDatos(datos) {
    try {
        fs.writeFileSync(RUTA_BD, JSON.stringify(datos, null, 2), 'utf-8');
    } catch (error) {
        console.error(` No se pudo guardar en el JSON: ${error.message}`);
    }
}

const bd = cargarBaseDeDatos();

function validarTexto(texto, campo) {
    if (!texto || texto.trim() === "") {
        throw new Error(`El campo '${campo}' no puede estar vacío.`);
    }
}

function validarNumero(numero, campo) {
    if (isNaN(numero) || numero <= 0) {
        throw new Error(`El campo '${campo}' debe ser un número mayor a 0.`);
    }
}

function crearRegistro(entidad, datos) {
    try {
        if (entidad === 'usuarios') {
            validarTexto(datos.nombre, 'Nombre');
            validarTexto(datos.correo, 'Correo');
        } else if (entidad === 'productos') {
            validarTexto(datos.nombre, 'Nombre del producto');
            validarNumero(datos.precio, 'Precio');
        } else if (entidad === 'pedidos') {
            validarTexto(datos.usuario, 'Usuario del pedido');
            validarTexto(datos.producto, 'Producto solicitado');
        }

        const nuevoItem = { id: bd[entidad].length + 1, ...datos };
        bd[entidad].push(nuevoItem);
        
        guardarBaseDeDatos(bd);
        
        console.log(` ¡${entidad.slice(0, -1)} creado y guardado en JSON con éxito! ID: ${nuevoItem.id}`);
    } catch (error) {
        console.error(` Error de validación (No se guardó): ${error.message}`);
    }
}

function listarEntidad(entidad) {
    console.log(`\nLISTA DE ${entidad.toUpperCase()} ---`);
    if (bd[entidad].length === 0) {
        console.log("No hay registros todavía.");
    } else {
        console.table(bd[entidad]);
    }
}

function eliminarRegistro(entidad, id) {
    try {
        validarNumero(id, 'ID');
        const index = bd[entidad].findIndex(item => item.id === parseInt(id));
        if (index === -1) throw new Error(`No se encontró el ID ${id} en ${entidad}.`);
        
        bd[entidad].splice(index, 1);
        
        guardarBaseDeDatos(bd);
        
        console.log(`Registro eliminado correctamente de ${entidad} y actualizado en JSON.`);
    } catch (error) {
        console.error(` Error al eliminar: ${error.message}`);
    }
}

function menu() {
    let salir = false;
    while (!salir) {
        console.log("\n Sistema de registro ");
        console.log("1. Crear Usuario");
        console.log("2. Ver Usuarios");
        console.log("3. Crear Producto");
        console.log("4. Ver Productos");
        console.log("5. Crear Pedido");
        console.log("6. Ver Pedidos");
        console.log("7. Eliminar un registro");
        console.log("8. Salir");
        
        const opcion = readline.question("Selecciona una opcion: ");

        switch (opcion) {
            case '1':
                const nombre = readline.question("Nombre: ");
                const correo = readline.question("Correo: ");
                crearRegistro('usuarios', { nombre, correo });
                break;
            case '2':
                listarEntidad('usuarios');
                break;
            case '3':
                const prodNombre = readline.question("Nombre del Producto: ");
                const precio = parseFloat(readline.question("Precio: "));
                crearRegistro('productos', { nombre: prodNombre, precio });
                break;
            case '4':
                listarEntidad('productos');
                break;
            case '5':
                const uPedido = readline.question("Nombre del Usuario: ");
                const pPedido = readline.question("Nombre del Producto: ");
                crearRegistro('pedidos', { usuario: uPedido, producto: pPedido });
                break;
            case '6':
                listarEntidad('pedidos');
                break;
            case '7':
                console.log("Entidades: usuarios, productos, pedidos");
                const ent = readline.question("¿De que entidad borrar? ").toLowerCase();
                if(bd[ent]) {
                    const idBorrar = readline.question("ID a eliminar: ");
                    eliminarRegistro(ent, idBorrar);
                } else {
                    console.log(" Entidad no válida.");
                }
                break;
            case '8':
                salir = true;
                console.log("¡Programa finalizado!");
                break;
            default:
                console.log("Opción no válida.");
        }
    }
}

menu();