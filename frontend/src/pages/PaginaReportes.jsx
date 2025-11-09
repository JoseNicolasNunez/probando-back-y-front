// src/pages/PaginaReportes.jsx
import React, { useState, useEffect } from 'react';
import { 
    Container, Box, Typography, Paper, Grid, CircularProgress, 
    TableContainer, Table, TableHead, TableRow, TableCell, TableBody, Tabs, Tab
} from '@mui/material';
import { 
    getReporteVentasCliente, 
    getReporteClientesSinCompras 
} from '../api/api-service'; 

function TabPanel(props) {
    const { children, value, index, ...other } = props;
    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`simple-tabpanel-${index}`}
            aria-labelledby={`simple-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box sx={{ p: 3 }}>
                    {children}
                </Box>
            )}
        </div>
    );
}

function PaginaReportes() {
    const [tabValue, setTabValue] = useState(0);
    const [reporteVentas, setReporteVentas] = useState([]);
    const [reporteSinCompras, setReporteSinCompras] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (event, newValue) => {
        setTabValue(newValue);
    };

    useEffect(() => {
        fetchReportes();
    }, []);

    const fetchReportes = async () => {
        setIsLoading(true);
        try {
            const [ventas, sinCompras] = await Promise.all([
                getReporteVentasCliente(),
                getReporteClientesSinCompras()
            ]);
            setReporteVentas(ventas);
            setReporteSinCompras(sinCompras);
        } catch (error) {
            console.error("Error al cargar reportes:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const renderTablaVentas = () => (
        <TableContainer component={Paper}>
            <Table>
                <TableHead>
                    <TableRow sx={{ backgroundColor: '#e8f5e9' }}>
                        <TableCell>ID Cliente</TableCell>
                        <TableCell>Nombre Completo</TableCell>
                        <TableCell align="right">Total Comprado (USD)</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {reporteVentas.map((row) => (
                        <TableRow key={row.cliente_id} hover>
                            <TableCell>{row.cliente_id}</TableCell>
                            <TableCell>{`${row.nombre} ${row.apellido}`}</TableCell>
                            <TableCell align="right">
                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                                    ${parseFloat(row.total_comprado).toFixed(2)}
                                </Typography>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );

    const renderTablaSinCompras = () => (
        <TableContainer component={Paper}>
            <Table>
                <TableHead>
                    <TableRow sx={{ backgroundColor: '#ffebee' }}>
                        <TableCell>ID Cliente</TableCell>
                        <TableCell>Nombre Completo</TableCell>
                        <TableCell>DNI</TableCell>
                        <TableCell>Teléfono</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {reporteSinCompras.map((row) => (
                        <TableRow key={row.id} hover>
                            <TableCell>{row.id}</TableCell>
                            <TableCell>{`${row.nombre} ${row.apellido}`}</TableCell>
                            <TableCell>{row.dni}</TableCell>
                            <TableCell>{row.telefono || '-'}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );

    return (
        <Container maxWidth="xl" sx={{ mt: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Reportes Generales
            </Typography>

            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                <Tabs value={tabValue} onChange={handleChange} aria-label="basic tabs example">
                    <Tab label="Ventas por Cliente (GROUP BY)" />
                    <Tab label="Clientes sin Compras (SUBCONSULTA)" />
                </Tabs>
            </Box>

            {isLoading ? (
                <CircularProgress sx={{ display: 'block', margin: '20px auto' }} />
            ) : (
                <>
                    <TabPanel value={tabValue} index={0}>
                        <Typography variant="h5" gutterBottom>
                            Reporte de Total de Ventas por Cliente
                        </Typography>
                        {renderTablaVentas()}
                    </TabPanel>
                    
                    <TabPanel value={tabValue} index={1}>
                        <Typography variant="h5" gutterBottom>
                            Reporte de Clientes que No Han Realizado Compras
                        </Typography>
                        {renderTablaSinCompras()}
                    </TabPanel>
                </>
            )}
        </Container>
    );
}

export default PaginaReportes;