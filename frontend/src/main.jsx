// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
// 1. Importaciones esenciales para el routing y el diseño
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import App from './App.jsx';

// 2. Definición básica del tema de Material UI
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2', // Azul estándar de Material
    },
    secondary: {
      main: '#dc004e', // Rojo/Rosa
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* 3. El componente CRUCIAL que faltaba para la navegación */}
    <BrowserRouter>
      {/* 4. Componentes para aplicar estilos profesionales de MUI */}
      <ThemeProvider theme={theme}>
        {/* CssBaseline reinicia el CSS del navegador para estilos consistentes */}
        <CssBaseline /> 
        <App />
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>,
);