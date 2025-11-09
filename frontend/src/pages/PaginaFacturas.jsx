// src/pages/PaginaFacturas.jsx
import React, { useState, useEffect } from 'react';
import { 
    Container, Box, Typography, TextField, Button, Grid,
    Paper, TableContainer, Table, TableHead, TableRow, 
    TableCell, TableBody, Alert, IconButton, Snackbar, MenuItem, Select, InputLabel, FormControl, CircularProgress
} from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import DeleteIcon from '@mui/icons-material/Delete';

import { 
    getClientes, 
    getProductos,
    createFactura, 
    addItemFactura, 
    getDetalleFactura,
    removeItemFactura 
} from '../api/api-service'; 

// Inicialización de los formularios
const initialAddItem = { producto_id: '', cantidad: 1 };

function PaginaFacturas() {
    const [clientes, setClientes] = useState([]);
    const [productos, setProductos] = useState([]);
    const [detalle, setDetalle] = useState([]);
    
    // Estado principal de la facturación
    const [currentFacturaId, setCurrentFacturaId] = useState(null);
    const [selectedClienteId, setSelectedClienteId] = useState('');
    const [addItemForm, setAddItemForm] = useState(initialAddItem);

    const [isSnackbarOpen, setIsSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    // Carga inicial de clientes y productos
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [clientesData, productosData] = await Promise.all([
                    getClientes(),
                    getProductos()
                ]);
                setClientes(clientesData);
                setProductos(productosData);
            } catch (err) {
                setSnackbarMessage('Error al cargar datos iniciales.');
                setIsSnackbarOpen(true);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    // Calcula el total de la factura
    const totalFactura = detalle.reduce((sum, item) => sum + parseFloat(item.importe), 0);

    // --- LÓGICA DE CREACIÓN DE FACTURA ---
    const handleCreateFactura = async () => {
        if (!selectedClienteId) {
            setSnackbarMessage('Debe seleccionar un cliente.');
            setIsSnackbarOpen(true);
            return;
        }
        setIsLoading(true);
        try {
            const result = await createFactura(selectedClienteId);
            setCurrentFacturaId(result.factura_id);
            setDetalle([]); // Reinicia el detalle para la nueva factura
            setSnackbarMessage(`Factura ${result.factura_id} creada. ¡Agregue productos!`);
            setIsSnackbarOpen(true);
        } catch (err) {
            setSnackbarMessage('Error al crear la factura.');
            setIsSnackbarOpen(true);
        } finally {
            setIsLoading(false);
        }
    };
    
    // --- LÓGICA DE AGREGAR ITEM ---
    const handleAddItemChange = (e) => {
        setAddItemForm({ ...addItemForm, [e.target.name]: e.target.value });
    };

    const handleAddItemSubmit = async (e) => {
        e.preventDefault();
        if (!currentFacturaId) return;

        setIsLoading(true);
        try {
            const newDetalle = await addItemFactura(
                currentFacturaId,
                addItemForm.producto_id,
                addItemForm.cantidad
            );
            
            setDetalle(newDetalle);
            setAddItemForm(initialAddItem);
            setSnackbarMessage('Producto agregado/actualizado correctamente.');

        } catch (err) {
            const detail = err.response?.data?.detail || 'Error al agregar item.';
            setSnackbarMessage(`Error: ${detail}`);
        } finally {
            setIsLoading(false);
            setIsSnackbarOpen(true);
        }
    };

    // --- LÓGICA DE QUITAR ITEM ---
    const handleRemoveItem = async (productoId) => {
        if (!window.confirm("¿Desea quitar este producto de la factura?")) return;
        
        setIsLoading(true);
        try {
            const newDetalle = await removeItemFactura(currentFacturaId, productoId);
            setDetalle(newDetalle);
            setSnackbarMessage('Producto quitado y stock restituido.');
        } catch (err) {
            setSnackbarMessage('Error al quitar item. Ver consola.');
        } finally {
            setIsLoading(false);
            setIsSnackbarOpen(true);
        }
    };

    if (isLoading && clientes.length === 0) {
        return <CircularProgress sx={{ display: 'block', margin: '20px auto' }} />;
    }

    return (
        <Container maxWidth="xl" sx={{ mt: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Facturación de Ventas
            </Typography>

            {/* --- SECCIÓN CREAR NUEVA FACTURA --- */}
            <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
                <Typography variant="h6" gutterBottom>
                    {currentFacturaId ? `Factura en curso: #${currentFacturaId}` : '1. Iniciar Nueva Factura'}
                </Typography>

                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={6}>
                        <FormControl fullWidth disabled={currentFacturaId !== null}>
                            <InputLabel id="cliente-select-label">Seleccionar Cliente</InputLabel>
                            <Select
                                labelId="cliente-select-label"
                                value={selectedClienteId}
                                label="Seleccionar Cliente"
                                onChange={(e) => setSelectedClienteId(e.target.value)}
                            >
                                {clientes.map((c) => (
                                    <MenuItem key={c.id} value={c.id}>
                                        {`${c.nombre} ${c.apellido} (DNI: ${c.dni})`}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <Button 
                            variant="contained" 
                            color="primary" 
                            onClick={handleCreateFactura}
                            disabled={!selectedClienteId || currentFacturaId !== null || isLoading}
                            fullWidth
                            sx={{ height: 56 }}
                        >
                            Crear Factura
                        </Button>
                        {currentFacturaId && (
                            <Button 
                                variant="outlined" 
                                color="error" 
                                onClick={() => setCurrentFacturaId(null)}
                                sx={{ mt: 1 }}
                                fullWidth
                            >
                                Cerrar y Cancelar Factura
                            </Button>
                        )}
                    </Grid>
                </Grid>
            </Paper>

            {/* --- SECCIÓN AGREGAR ITEMS --- */}
            {currentFacturaId && (
                <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
                    <Typography variant="h6" gutterBottom>
                        2. Agregar Producto a Factura #{currentFacturaId}
                    </Typography>

                    <Box component="form" onSubmit={handleAddItemSubmit} sx={{ mt: 2 }}>
                        <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} sm={5}>
                                <FormControl fullWidth required>
                                    <InputLabel id="producto-select-label">Producto</InputLabel>
                                    <Select
                                        labelId="producto-select-label"
                                        name="producto_id"
                                        value={addItemForm.producto_id}
                                        label="Producto"
                                        onChange={handleAddItemChange}
                                    >
                                        {productos.map((p) => (
                                            <MenuItem key={p.id} value={p.id}>
                                                {`${p.nombre} - Stock: ${p.stock} ($${p.precio_venta})`}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={3}>
                                <TextField
                                    label="Cantidad"
                                    name="cantidad"
                                    type="number"
                                    value={addItemForm.cantidad}
                                    onChange={handleAddItemChange}
                                    inputProps={{ min: 1 }}
                                    fullWidth
                                    required
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <Button 
                                    type="submit" 
                                    variant="contained" 
                                    color="success" 
                                    startIcon={<AddShoppingCartIcon />}
                                    disabled={!addItemForm.producto_id || addItemForm.cantidad <= 0 || isLoading}
                                    fullWidth
                                >
                                    Agregar Item
                                </Button>
                            </Grid>
                        </Grid>
                    </Box>
                </Paper>
            )}

            {/* --- DETALLE DE LA FACTURA --- */}
            {currentFacturaId && (
                <Paper elevation={3}>
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow sx={{ backgroundColor: '#e0f7fa' }}>
                                    <TableCell>Producto</TableCell>
                                    <TableCell align="right">Cantidad</TableCell>
                                    <TableCell align="right">Precio Unitario</TableCell>
                                    <TableCell align="right">Importe</TableCell>
                                    <TableCell align="center">Quitar</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {detalle.length > 0 ? (
                                    detalle.map((item) => (
                                        <TableRow key={item.producto_id} hover>
                                            <TableCell>{item.nombre}</TableCell>
                                            <TableCell align="right">{item.cantidad}</TableCell>
                                            <TableCell align="right">${parseFloat(item.precio).toFixed(2)}</TableCell>
                                            <TableCell align="right">${parseFloat(item.importe).toFixed(2)}</TableCell>
                                            <TableCell align="center">
                                                <IconButton 
                                                    color="error" 
                                                    onClick={() => handleRemoveItem(item.producto_id)}
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} align="center">
                                            No hay ítems en esta factura.
                                        </TableCell>
                                    </TableRow>
                                )}
                                <TableRow sx={{ backgroundColor: '#fff3e0' }}>
                                    <TableCell colSpan={3} align="right">
                                        <Typography variant="h6">TOTAL FACTURA:</Typography>
                                    </TableCell>
                                    <TableCell align="right">
                                        <Typography variant="h6">${totalFactura.toFixed(2)}</Typography>
                                    </TableCell>
                                    <TableCell></TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            )}
            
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

export default PaginaFacturas;