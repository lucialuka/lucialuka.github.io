import React from 'react';
import { createRoot } from 'react-dom/client';
import './glass.css';
import '../styles.css';
import { LiquidControls } from './liquid-controls';

const root = document.getElementById('liquid-root');
if (root) createRoot(root).render(<LiquidControls />);
