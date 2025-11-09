// src/api/api-service.js
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://127.0.0.1:8000', 
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- CLIENTES ---

export const getClientes = async () => {
  const response = await API.get('/clientes');
  return response.data;
};

export const createCliente = async (data) => {
  const response = await API.post('/clientes', data);
  return response.data;
};

export const updateCliente = async (id, data) => {
  const response = await API.put(`/clientes/${id}`, data);
  return response.data;
};

export const deleteCliente = async (id) => {
  await API.delete(`/clientes/${id}`); 
  return id;
};

// --- PRODUCTOS ---

export const getProductos = async () => {
  const response = await API.get('/productos');
  return response.data;
};

export const createProducto = async (data) => {
  const response = await API.post('/productos', data);
  return response.data;
};

export const updateProducto = async (id, data) => {
  const response = await API.put(`/productos/${id}`, data);
  return response.data;
};

export const deleteProducto = async (id) => {
  await API.delete(`/productos/${id}`); 
  return id;
};

// --- FACTURACIÓN ---

export const createFactura = async (clienteId) => {
    const response = await API.post('/facturas', { cliente_id: clienteId });
    return response.data; 
};

export const getDetalleFactura = async (facturaId) => {
    const response = await API.get(`/facturas/${facturaId}/detalle`);
    return response.data;
};

export const addItemFactura = async (facturaId, productoId, cantidad) => {
    const response = await API.post(`/facturas/${facturaId}/items`, { 
        producto_id: productoId, 
        cantidad: cantidad 
    });
    return response.data; 
};

export const removeItemFactura = async (facturaId, productoId) => {
    const response = await API.delete(`/facturas/${facturaId}/items/${productoId}`);
    return response.data; 
};

// --- REPORTES ---

export const getReporteVentasCliente = async () => {
    const response = await API.get('/facturas/reporte/ventas-por-cliente');
    return response.data;
};

export const getReporteClientesSinCompras = async () => {
    const response = await API.get('/facturas/reporte/clientes-sin-compras');
    return response.data;
};

export default API;