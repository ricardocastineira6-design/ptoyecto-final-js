// Función para crear una tarjeta de producto
function crearTarjetaProducto(producto) {
  return `
    <div class="producto-card" data-categoria="${producto.categoria}">
      <div class="estrella-destacado ${producto.destacado ? 'destacado' : ''}" 
           onclick="toggleDestacado('${producto.sku}')"
           title="${producto.destacado ? 'Quitar de destacados' : 'Marcar como destacado'}">
        <i class="fas fa-star"></i>
      </div>
      <img src="${producto.imagen}" alt="${producto.nombre}">
      <h3>${producto.nombre}</h3>
      <p class="producto-precio">${producto.precio.toFixed(2)} €</p>
      <p class="producto-stock">Stock: ${producto.stock} unidades</p>
      <div class="producto-botones">
        <button type="button" class="btn-carrito" onclick="agregarAlCarrito('${producto.sku}')">
          🛒 Agregar al Carrito
        </button>
      </div>
    </div>
  `;
}

// Función para mostrar productos en un contenedor
function mostrarProductos(productos, contenedorId) {
  const contenedor = document.getElementById(contenedorId);
  if (!contenedor) return;
  
  if (productos.length === 0) {
    contenedor.innerHTML = '<p class="no-productos">No se encontraron productos</p>';
    return;
  }
  
  const html = productos.map(producto => crearTarjetaProducto(producto)).join('');
  contenedor.innerHTML = html;
}

// Función para filtrar productos
function filtrarProductos(productos, termino, categoria) {
  return productos.filter(producto => {
    const coincideTermino = termino === '' || 
                           producto.nombre.toLowerCase().includes(termino.toLowerCase()) ||
                           producto.categoria.toLowerCase().includes(termino.toLowerCase());
    const coincideCategoria = categoria === 'todas' || producto.categoria === categoria;
    
    return coincideTermino && coincideCategoria;
  });
}
