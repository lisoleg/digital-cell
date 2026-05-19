// main.tsx - 应用入口
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// 引入基础样式
import '@mui/material/styles/createTheme';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
