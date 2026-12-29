/**
 * Application Entry Point
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { asksAgain } from './asksAgain';
import './index.css';
import './styles/lab.css';
// Here and nowhere else, so that they stand before the styles of any game (`frameFirst` in vite.config.ts).
import './table/table.css';
import './table/kit/kit.css';

asksAgain();
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
