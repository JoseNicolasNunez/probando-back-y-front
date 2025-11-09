// src/pages/PaginaProductos.jsx (Versión MUI y apiService)
import React, { useState, useEffect } from 'react';
import { 
    Container, Box, Typography, TextField, Button, Grid,
    Paper, TableContainer, Table, TableHead, TableRow, 
    TableCell, TableBody, Alert, IconButton, Snackbar 
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

// 1. Importa las funciones del servicio de API para Productos
import { 
    getProductos, 
    createProducto, 
    updateProducto, 
    deleteProducto 
} from '../api/api-service'; 

// Inicialización del estado del formulario
const initialFormData = {
    nombre: '',
    descripcion: '',
    stock: '', 
    precio_compra: '',
    precio_venta: ''
};

function PaginaProductos() {
    const [productos, setProductos] = useState([]);
    const [formData, setFormData] = useState(initialFormData);
    const [isSnackbarOpen, setIsSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    // LÓGICA DE CARGA
    const fetchProductos = async () => {
        setIsLoading(true);
        try {
            const data = await getProductos();
            setProductos(data);
        } catch (err) {
            setSnackbarMessage('Error al cargar los productos.');
            setIsSnackbarOpen(true);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProductos();
    }, []);

    // Maneja los cambios del formulario
    const handleChange = (e) => {
        const { name, value, type } = e.target;
        
        // Asegura que stock, compra y venta sean numéricos (y permite decimales en precios)
        let processedValue = value;
        if (type === 'number') {
             processedValue = value; // Permite que el input type="number" maneje la validación básica
        }
        
        setFormData({...formData, [name]: processedValue});
    };

    // LÓGICA DE ENVÍO: Crea o Edita
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        // Prepara los datos (FastAPI requiere stock como INT y precios como Decimal)
        const payload = {
            ...formData,
            stock: parseInt(formData.stock, 10),
            precio_compra: parseFloat(formData.precio_compra),
            precio_venta: parseFloat(formData.precio_venta),
        };

        try {
            let response;
            if (editingId) {
                // Modo EDICIÓN
                response = await updateProducto(editingId, payload);
                setProductos(productos.map(p => p.id === editingId ? response : p));
                setSnackbarMessage(`Producto ID ${editingId} actualizado correctamente.`);
            } else {
                // Modo CREACIÓN
                response = await createProducto(payload);
                setProductos([...productos, response]);
                setSnackbarMessage('Producto creado correctamente.');
            }
            
            // Limpia el formulario y termina la edición
            setFormData(initialFormData);
            setEditingId(null);
            setIsSnackbarOpen(true);

        } catch (err) {
            const detail = err.response?.data?.detail || err.message;
            setSnackbarMessage(`Error: ${detail}`);
            setIsSnackbarOpen(true);
        } finally {
            setIsLoading(false);
        }
    };

    // LÓGICA DE ELIMINAR
    const handleDelete = async (productoId) => {
        if (!window.confirm(`¿Estás seguro de que quieres eliminar el Producto ID ${productoId}?`)) {
            return;
        }
        try {
            await deleteProducto(productoId);
            setProductos(productos.filter(producto => producto.id !== productoId));
            setSnackbarMessage(`Producto ID ${productoId} eliminado.`);
            setIsSnackbarOpen(true);
        } catch (err) {
            setSnackbarMessage('Error al eliminar. Ver consola para más detalles.');
            setIsSnackbarOpen(true);
        }
    };
    
    // LÓGICA DE EDICIÓN
    const handleEdit = (producto) => {
        setEditingId(producto.id);
        // Formatea los números a string para el input
        setFormData({
            ...producto,
            stock: String(producto.stock),
            precio_compra: String(producto.precio_compra),
            precio_venta: String(producto.precio_venta)
        }); 
    };

    return (
        <Container maxWidth="xl" sx={{ mt: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Gestión de Productos
            </Typography>
            
            {/* --- FORMULARIO DE CREACIÓN/EDICIÓN --- */}
            <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
                <Typography variant="h6" gutterBottom color={editingId ? "primary" : "initial"}>
                    {editingId ? `Editar Producto ID ${editingId}` : "Nuevo Producto"}
                </Typography>
                
                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Nombre"
                                name="nombre"
                                value={formData.nombre}
                                onChange={handleChange}
                                fullWidth
                                required
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                label="Descripción"
                                name="descripcion"
                                value={formData.descripcion}
                                onChange={handleChange}
                                fullWidth
                                required
                            />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <TextField
                                label="Stock"
                                name="stock"
                                value={formData.stock}
                                onChange={handleChange}
                                fullWidth
                                required
                                type="number"
                            />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <TextField
                                label="Precio Compra ($)"
                                name="precio_compra"
                                value={formData.precio_compra}
                                onChange={handleChange}
                                fullWidth
                                required
                                type="number"
                                inputProps={{ step: "0.01" }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <TextField
                                label="Precio Venta ($)"
                                name="precio_venta"
                                value={formData.precio_venta}
                                onChange={handleChange}
                                fullWidth
                                required
                                type="number"
                                inputProps={{ step: "0.01" }}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <Button 
                                type="submit" 
                                variant="contained" 
                                color={editingId ? "primary" : "success"}
                                disabled={isLoading}
                                sx={{ mr: 2 }}
                            >
                                {editingId ? "Actualizar Producto" : "Guardar Producto"}
                            </Button>
                            {editingId && (
                                <Button
                                    variant="outlined"
                                    onClick={() => {
                                        setEditingId(null);
                                        setFormData(initialFormData);
                                    }}
                                >
                                    Cancelar Edición
                                </Button>
                            )}
                        </Grid>
                    </Grid>
                </Box>
            </Paper>

            {/* --- LISTADO DE PRODUCTOS --- */}
            <Paper elevation={3}>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                                <TableCell>ID</TableCell>
                                <TableCell>Nombre</TableCell>
                                <TableCell>Descripción</TableCell>
                                <TableCell>Stock</TableCell>
                                <TableCell>P. Compra</TableCell>
                                <TableCell>P. Venta</TableCell>
                                <TableCell align="right">Acciones</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {productos.length > 0 ? (
                                productos.map(producto => (
                                    <TableRow key={producto.id} hover>
                                        <TableCell>{producto.id}</TableCell>
                                        <TableCell>{producto.nombre}</TableCell>
                                        <TableCell>{producto.descripcion}</TableCell>
                                        <TableCell>{producto.stock}</TableCell>
                                        <TableCell>${producto.precio_compra.toFixed(2)}</TableCell>
                                        <TableCell>${producto.precio_venta.toFixed(2)}</TableCell>
                                        <TableCell align="right">
                                            <IconButton 
                                                color="primary" 
                                                onClick={() => handleEdit(producto)}
                                                aria-label="editar"
                                                sx={{ mr: 1 }}
                                            >
                                                <EditIcon />
                                            </IconButton>
                                            <IconButton 
                                                color="error" 
                                                onClick={() => handleDelete(producto.id)}
                                                aria-label="eliminar"
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        {isLoading ? 'Cargando productos...' : 'No hay productos registrados.'}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* --- Notificaciones (Snackbar) --- */}
            <Snackbar
                open={isSnackbarOpen}
                autoHideDuration={4000}
                onClose={() => setIsSnackbarOpen(false)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert 
                    onClose={() => setIsSnackbarOpen(false)} 
                    severity={snackbarMessage.startsWith('Error') ? "error" : "success"}
                    sx={{ width: '100%' }}
                >
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </Container>
    );
}

export default PaginaProductos;