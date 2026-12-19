import React from 'react';
import { createRoot } from 'react-dom/client';
import 'leaflet/dist/leaflet.css';
import './index.css';
import App from './App.jsx';

// Aplikasi Jalan Kita
createRoot(document.getElementById('root')).render(<App />);
