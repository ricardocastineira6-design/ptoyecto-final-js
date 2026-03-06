// Variables globales
let carrito = [];
let productosFiltrados = [...productos];

// Variables para elementos del DOM
let formularioFiltros, buscador, selectCategoria, precioMin, precioMax, btnFiltrar, btnLimpiar;
let contadorCarrito, modalCarrito, overlayModal, btnCarrito, btnCerrarCarrito;

// Inicializar la aplicación cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
  // Inicializar elementos del DOM
  inicializarElementosDOM();
  
  // Inicializar la aplicación
  cargarProductosDestacados();
  cargarTodosLosProductos();
  configurarEventos();
  actualizarContadorCarrito();
});

// Función para inicializar todos los elementos del DOM
function inicializarElementosDOM() {
  formularioFiltros = document.getElementById('formulario-filtros');
  buscador = document.getElementById('buscador');
  selectCategoria = document.getElementById('categoria');
  precioMin = document.getElementById('precio-min');
  precioMax = document.getElementById('precio-max');
  btnFiltrar = document.getElementById('btn-filtrar');
  btnLimpiar = document.getElementById('btn-limpiar');
  contadorCarrito = document.getElementById('carrito-contador');
  modalCarrito = document.getElementById('carrito-modal');
  overlayModal = document.getElementById('modal-overlay');
  btnCarrito = document.getElementById('carrito-btn');
  btnCerrarCarrito = document.getElementById('cerrar-carrito');
}

// Cargar productos destacados
function cargarProductosDestacados() {
  const productosDestacados = productos.filter(producto => producto.destacado);
  mostrarProductos(productosDestacados, 'lista-destacados');
}

// Cargar todos los productos
function cargarTodosLosProductos() {
  // Al inicio, mostrar todos los productos sin filtros
  mostrarProductos(productos, 'lista-productos');
}

// Configurar eventos
function configurarEventos() {
  if (!formularioFiltros || !btnFiltrar || !btnLimpiar) {
    return;
  }
  
  // Formulario de filtros
  formularioFiltros.addEventListener('submit', manejarFormularioFiltros);
  btnLimpiar.addEventListener('click', limpiarFiltros);
  
  // Búsqueda en tiempo real (opcional)
  if (buscador && selectCategoria) {
    buscador.addEventListener('input', aplicarFiltrosEnTiempoReal);
    selectCategoria.addEventListener('change', aplicarFiltrosEnTiempoReal);
  }
  
  // Modal del carrito
  if (btnCarrito && btnCerrarCarrito && overlayModal) {
    btnCarrito.addEventListener('click', abrirCarrito);
    btnCerrarCarrito.addEventListener('click', cerrarCarrito);
    overlayModal.addEventListener('click', cerrarCarrito);
  }
  
  // Botones del carrito
  const vaciarCarritoBtn = document.getElementById('vaciar-carrito');
  const procederPagoBtn = document.getElementById('proceder-pago');
  
  if (vaciarCarritoBtn) vaciarCarritoBtn.addEventListener('click', vaciarCarrito);
  if (procederPagoBtn) procederPagoBtn.addEventListener('click', procederPago);
}

// Manejar el envío del formulario de filtros
function manejarFormularioFiltros(event) {
  event.preventDefault(); // Prevenir envío del formulario
  
  // Extraer datos del formulario
  const filtros = extraerDatosFormulario();
  
  // Aplicar filtros avanzados con precio
  productosFiltrados = filtrarProductosAvanzado(productos, filtros);
  
  // Mostrar productos filtrados en la sección de productos
  mostrarProductos(productosFiltrados, 'lista-productos');
  
  // Mantener destacados sin tocar (parte 3 del requisito)
  // Los destacados SIEMPRE se muestran completos, sin filtrar
  const productosDestacados = productos.filter(producto => producto.destacado);
  mostrarProductos(productosDestacados, 'lista-destacados');
  
  // Mostrar mensaje si no se encontraron productos
  if (productosFiltrados.length === 0) {
    // Mostrar mensaje visual
    const contenedor = document.getElementById('lista-productos');
    contenedor.innerHTML = '<p class="no-productos">🔍 No encontramos productos que cumplan con tus criterios de búsqueda. Intenta con otros filtros.</p>';
  }
}

// Limpiar filtros del formulario
function limpiarFiltros() {
  // Limpiar el formulario
  formularioFiltros.reset();
  
  // Mostrar todos los productos
  productosFiltrados = [...productos];
  mostrarProductos(productos, 'lista-productos');
  
  // Restaurar productos destacados
  cargarProductosDestacados();
}

// Aplicar filtros en tiempo real (para compatibilidad con funcionalidad anterior)
function aplicarFiltrosEnTiempoReal() {
  const termino = buscador.value;
  const categoria = selectCategoria.value;
  
  // Solo aplicar si hay texto o categoría seleccionada
  if (termino || categoria !== 'todas') {
    productosFiltrados = filtrarProductos(productos, termino, categoria);
    mostrarProductos(productosFiltrados, 'lista-productos');
    
    // Los destacados SIEMPRE se mantienen completos, sin filtrar
    const productosDestacados = productos.filter(producto => producto.destacado);
    mostrarProductos(productosDestacados, 'lista-destacados');
  } else if (!precioMin.value && !precioMax.value) {
    // Solo resetear si no hay filtros de precio
    mostrarProductos(productos, 'lista-productos');
    cargarProductosDestacados();
  }
}

// Función para destacar/quitar destacado al hacer click en la estrella
function toggleDestacado(sku) {
  const producto = productos.find(p => p.sku === sku);
  if (producto) {
    producto.destacado = !producto.destacado;
    
    // Recargar las listas
    cargarProductosDestacados();
    aplicarFiltrosEnTiempoReal();
  }
}

// Función para agregar al carrito
function agregarAlCarrito(sku) {
  const producto = productos.find(p => p.sku === sku);
  if (!producto) return;
  
  const itemExistente = carrito.find(item => item.sku === sku);
  
  if (itemExistente) {
    if (itemExistente.cantidad < producto.stock) {
      itemExistente.cantidad++;
    } else {
      alert('No hay suficiente stock disponible');
      return;
    }
  } else {
    carrito.push({
      ...producto,
      cantidad: 1
    });
  }
  
  actualizarContadorCarrito();
  mostrarMensajeAgregado(producto.nombre);
}

// Actualizar contador del carrito
function actualizarContadorCarrito() {
  const totalItems = carrito.reduce((total, item) => total + item.cantidad, 0);
  contadorCarrito.textContent = totalItems;
}

// Mostrar mensaje de producto agregado
function mostrarMensajeAgregado(nombreProducto) {
  // Crear elemento temporal para mostrar mensaje
  const mensaje = document.createElement('div');
  mensaje.className = 'mensaje-agregado';
  mensaje.textContent = `✅ ${nombreProducto} agregado al carrito`;
  mensaje.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #28a745;
    color: white;
    padding: 15px 20px;
    border-radius: 5px;
    z-index: 2000;
    animation: slideIn 0.3s ease;
  `;
  
  document.body.appendChild(mensaje);
  
  setTimeout(() => {
    mensaje.remove();
  }, 3000);
}

// Funciones del modal del carrito
function abrirCarrito() {
  actualizarVistaCarrito();
  modalCarrito.classList.add('show');
  overlayModal.classList.add('show');
}

function cerrarCarrito() {
  modalCarrito.classList.remove('show');
  overlayModal.classList.remove('show');
}

function actualizarVistaCarrito() {
  const contenedorItems = document.getElementById('carrito-items');
  const totalPrecio = document.getElementById('total-precio');
  const carritoVacio = document.getElementById('carrito-vacio');
  
  if (carrito.length === 0) {
    carritoVacio.style.display = 'block';
    contenedorItems.innerHTML = '';
    totalPrecio.textContent = '0,00 €';
    return;
  }
  
  carritoVacio.style.display = 'none';
  
  const itemsHTML = carrito.map(item => `
    <div class="carrito-item">
      <img src="${item.imagen}" alt="${item.nombre}">
      <div class="item-info">
        <h4>${item.nombre}</h4>
        <p class="item-precio">${item.precio.toFixed(2)} €</p>
      </div>
      <div class="item-cantidad">
        <button type="button" class="cantidad-btn" onclick="cambiarCantidad('${item.sku}', -1)">-</button>
        <span>${item.cantidad}</span>
        <button type="button" class="cantidad-btn" onclick="cambiarCantidad('${item.sku}', 1)">+</button>
      </div>
      <button type="button" class="eliminar-item" onclick="eliminarDelCarrito('${item.sku}')">🗑️</button>
    </div>
  `).join('');
  
  contenedorItems.innerHTML = itemsHTML;
  
  const total = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
  totalPrecio.textContent = `${total.toFixed(2)} €`;
}

// Cambiar cantidad en el carrito
function cambiarCantidad(sku, cambio) {
  const item = carrito.find(item => item.sku === sku);
  const producto = productos.find(p => p.sku === sku);
  
  if (item && producto) {
    const nuevaCantidad = item.cantidad + cambio;
    
    if (nuevaCantidad <= 0) {
      eliminarDelCarrito(sku);
    } else if (nuevaCantidad <= producto.stock) {
      item.cantidad = nuevaCantidad;
      actualizarContadorCarrito();
      actualizarVistaCarrito();
    } else {
      alert('No hay suficiente stock disponible');
    }
  }
}

// Eliminar del carrito
function eliminarDelCarrito(sku) {
  carrito = carrito.filter(item => item.sku !== sku);
  actualizarContadorCarrito();
  actualizarVistaCarrito();
}

// Vaciar carrito
function vaciarCarrito() {
  if (confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
    carrito = [];
    actualizarContadorCarrito();
    cerrarCarrito();
  }
}

// Proceder al pago
function procederPago() {
  if (carrito.length === 0) {
    alert('El carrito está vacío');
    return;
  }
  
  const total = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
  alert(`Procesando pago por ${total.toFixed(2)} €\n¡Gracias por tu compra!`);
  
  // Simular compra exitosa
  carrito = [];
  actualizarContadorCarrito();
  cerrarCarrito();
}

// **NUEVAS FUNCIONES PARA LA PARTE 2**

// Función para extraer datos del formulario
function extraerDatosFormulario() {
  const formData = new FormData(formularioFiltros);
  
  const titulo = formData.get('titulo')?.trim() || '';
  const categoria = formData.get('categoria') || 'todas';
  const precioMinValue = formData.get('precioMin');
  const precioMaxValue = formData.get('precioMax');
  
  return {
    titulo: titulo,
    categoria: categoria,
    precioMin: precioMinValue && precioMinValue !== '' ? parseFloat(precioMinValue) : 0,
    precioMax: precioMaxValue && precioMaxValue !== '' ? parseFloat(precioMaxValue) : null
  };
}

// Función para aplicar filtros con rango de precios (usa push, filter, includes)
function filtrarProductosAvanzado(productos, filtros) {
  // Array para almacenar resultados (usamos push como se requiere)
  const resultados = [];
  
  productos.forEach(producto => {
    // Usar filter y includes para verificar condiciones
    const cumpleCondiciones = [
      // Filtro por título (includes)
      filtros.titulo === '' || 
      producto.nombre.toLowerCase().includes(filtros.titulo.toLowerCase()) ||
      producto.categoria.toLowerCase().includes(filtros.titulo.toLowerCase()),
      
      // Filtro por categoría
      filtros.categoria === 'todas' || producto.categoria === filtros.categoria,
      
      // Filtro por precio mínimo
      producto.precio >= filtros.precioMin,
      
      // Filtro por precio máximo (si no hay precio máximo, aceptar todos)
      filtros.precioMax === null || producto.precio <= filtros.precioMax
    ];
    
    // Si cumple todas las condiciones, usar push para agregarlo
    if (cumpleCondiciones.every(condicion => condicion)) {
      resultados.push(producto);
    }
  });
  
  return resultados;
}