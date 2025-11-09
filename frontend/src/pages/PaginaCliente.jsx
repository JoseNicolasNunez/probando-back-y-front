// src/pages/PaginaCliente.jsx (Versión MUI y apiService)
import React, { useState, useEffect } from 'react';
import { 
    Container, Box, Typography, TextField, Button, Grid,
    Paper, TableContainer, Table, TableHead, TableRow, 
    TableCell, TableBody, Alert, IconButton, Snackbar 
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

// Importa las funciones del servicio de API
import { 
    getClientes, 
    createCliente, 
    updateCliente, 
    deleteCliente 
} from '../api/api-service'; 

// Inicialización del estado del formulario (mejor tipado para DNI)
const initialFormData = {
    nombre: '',
    apellido: '',
    dni: '', // Lo mantenemos como string para el input y lo parseamos en el submit
    direccion: '',
    telefono: ''
};

function PaginaCliente() {
    const [clientes, setClientes] = useState([]);
    const [formData, setFormData] = useState(initialFormData);
    const [isSnackbarOpen, setIsSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [editingId, setEditingId] = useState(null); // Para saber si estamos editando
    const [isLoading, setIsLoading] = useState(false);

    // 1. LÓGICA DE CARGA: Usa apiService
    const fetchClientes = async () => {
        setIsLoading(true);
        try {
            const data = await getClientes();
            setClientes(data);
        } catch (err) {
            setSnackbarMessage('Error al cargar los clientes.');
            setIsSnackbarOpen(true);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchClientes();
    }, []);

    // Maneja los cambios del formulario
    const handleChange = (e) => {
        // Asegura que DNI sea numérico
        if (e.target.name === 'dni') {
            const value = e.target.value.replace(/\D/g, ''); // Solo permite dígitos
            setFormData({...formData, [e.target.name]: value});
            return;
        }
        setFormData({...formData, [e.target.name]: e.target.value});
    };

    // 2. LÓGICA DE ENVÍO: Crea o Edita
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        // Prepara los datos (FastAPI requiere DNI como INT)
        const payload = {...formData, dni: parseInt(formData.dni, 10)};

        try {
            let response;
            if (editingId) {
                // Modo EDICIÓN
                response = await updateCliente(editingId, payload);
                setClientes(clientes.map(c => c.id === editingId ? response : c));
                setSnackbarMessage(`Cliente ID ${editingId} actualizado correctamente.`);
            } else {
                // Modo CREACIÓN
                response = await createCliente(payload);
                setClientes([...clientes, response]);
                setSnackbarMessage('Cliente creado correctamente.');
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

    // 3. LÓGICA DE ELIMINAR
    const handleDelete = async (clienteId) => {
        if (!window.confirm(`¿Estás seguro de eliminar al cliente ID ${clienteId}?`)) {
            return;
        }
        try {
            await deleteCliente(clienteId);
            setClientes(clientes.filter(cliente => cliente.id !== clienteId));
            setSnackbarMessage(`Cliente ID ${clienteId} eliminado.`);
            setIsSnackbarOpen(true);
        } catch (err) {
            setSnackbarMessage('Error al eliminar. Ver consola para más detalles.');
            setIsSnackbarOpen(true);
        }
    };
    
    // 4. LÓGICA DE EDICIÓN
    const handleEdit = (cliente) => {
        setEditingId(cliente.id);
        // Formatea el DNI a string para que funcione correctamente en el TextField
        setFormData({...cliente, dni: String(cliente.dni)}); 
    };

    return (
        <Container maxWidth="xl" sx={{ mt: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Gestión de Clientes
            </Typography>
            
            {/* --- FORMULARIO DE CREACIÓN/EDICIÓN --- */}
            <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
                <Typography variant="h6" gutterBottom color={editingId ? "primary" : "initial"}>
                    {editingId ? `Editar Cliente ID ${editingId}` : "Nuevo Cliente"}
                </Typography>
                
                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField
                                label="Nombre"
                                name="nombre"
                                value={formData.nombre}
                                onChange={handleChange}
                                fullWidth
                                required
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField
                                label="Apellido"
                                name="apellido"
                                value={formData.apellido}
                                onChange={handleChange}
                                fullWidth
                                required
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField
                                label="DNI"
                                name="dni"
                                value={formData.dni}
                                onChange={handleChange}
                                fullWidth
                                required
                                type="text"
                                inputProps={{ maxLength: 10 }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField
                                label="Teléfono"
                                name="telefono"
                                value={formData.telefono}
                                onChange={handleChange}
                                fullWidth
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                label="Dirección"
                                name="direccion"
                                value={formData.direccion}
                                onChange={handleChange}
                                fullWidth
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
                                {editingId ? "Actualizar Cliente" : "Guardar Cliente"}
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

            {/* --- LISTADO DE CLIENTES --- */}
            <Paper elevation={3}>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                                <TableCell>ID</TableCell>
                                <TableCell>Nombre</TableCell>
                                <TableCell>Apellido</TableCell>
                                <TableCell>DNI</TableCell>
                                <TableCell>Dirección</TableCell>
                                <TableCell>Teléfono</TableCell>
                                <TableCell align="right">Acciones</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {clientes.length > 0 ? (
                                clientes.map(cliente => (
                                    <TableRow key={cliente.id} hover>
                                        <TableCell>{cliente.id}</TableCell>
                                        <TableCell>{cliente.nombre}</TableCell>
                                        <TableCell>{cliente.apellido}</TableCell>
                                        <TableCell>{cliente.dni}</TableCell>
                                        <TableCell>{cliente.direccion}</TableCell>
                                        <TableCell>{cliente.telefono}</TableCell>
                                        <TableCell align="right">
                                            <IconButton 
                                                color="primary" 
                                                onClick={() => handleEdit(cliente)}
                                                aria-label="editar"
                                                sx={{ mr: 1 }}
                                            >
                                                <EditIcon />
                                            </IconButton>
                                            <IconButton 
                                                color="error" 
                                                onClick={() => handleDelete(cliente.id)}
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
                                        {isLoading ? 'Cargando clientes...' : 'No hay clientes registrados.'}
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

export default PaginaCliente;