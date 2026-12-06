import React from 'react';
import { createRoot } from 'react-dom/client';
import 'leaflet/dist/leaflet.css';
import './index.css';
import App from './App.jsx';

// NOTE: React.StrictMode is intentionally omitted. StrictMode double-invokes
// effects in dev, which conflicts with Leaflet's one-time map container init
// (the markers effect would not re-run after the forced remount). The app runs
// fine without StrictMode.
createRoot(document.getElementById('root')).render(<App />);
