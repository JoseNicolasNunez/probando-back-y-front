import React from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Box, Container } from '@mui/material'; // Importa componentes de MUI

// Páginas
import PaginaHome from './pages/PaginaHome.jsx';
import PaginaCliente from './pages/PaginaCliente.jsx';
import PaginaProductos from './pages/PaginaProductos.jsx';
import PaginaFacturas from './pages/PaginaFacturas.jsx'; // NUEVA PAGINA DE FACTURACION
import PaginaReportes from './pages/PaginaReportes.jsx'; // NUEVA PAGINA DE REPORTES

function App() {
  // Define los enlaces para el menú
  const navLinks = [
    { title: 'Inicio', path: '/' },
    { title: 'Clientes', path: '/clientes' },
    { title: 'Productos', path: '/productos' },
    { title: 'Facturación', path: '/facturas' },
    { title: 'Reportes', path: '/reportes' },
  ];

  return (
    // Usa un contenedor principal de MUI
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static" color="primary">
        <Toolbar>
          <Typography 
            variant="h6" 
            component="div" 
            sx={{ flexGrow: 1, fontWeight: 'bold' }}
          >
            TP Final - Sistema de Ventas
          </Typography>
          
          {/* Mapea los enlaces con NavLink y el componente Button de MUI */}
          <Box sx={{ display: 'flex' }}>
            {navLinks.map((link) => (
              <Button
                key={link.title}
                color="inherit"
                component={NavLink} // Usa NavLink de react-router-dom
                to={link.path}
                // Aplica estilos condicionales para el link activo
                sx={{
                  '&.active': {
                    borderBottom: '3px solid white', 
                    borderRadius: 0,
                  },
                  marginRight: 2
                }}
              >
                {link.title}
              </Button>
            ))}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Contenedor principal para el contenido de la página */}
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Routes>
          <Route path="/" element={<PaginaHome />} />
          <Route path="/clientes" element={<PaginaCliente />} />
          <Route path="/productos" element={<PaginaProductos />} />
          <Route path="/facturas" element={<PaginaFacturas />} /> 
          <Route path="/reportes" element={<PaginaReportes />} /> 
        </Routes>
      </Container>
    </Box>
  );
}

export default App;