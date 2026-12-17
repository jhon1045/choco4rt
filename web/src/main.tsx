import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import './styles.css';

// Si llegamos desde el 404 del host (enlace directo a una ruta interna),
// restauramos la ruta original antes de montar la app.
const parametros = new URLSearchParams(window.location.search);
const rutaOriginal = parametros.get('r');
if (rutaOriginal) {
    window.history.replaceState(null, '', rutaOriginal);
}

createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </React.StrictMode>,
);
