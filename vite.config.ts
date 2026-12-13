import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true, // 0.0.0.0
    open: false,
    // Разрешаем туннелирование через популярные сервисы
    allowedHosts: [
      '.ngrok-free.app',
      '.pinggy.link',
      '.loca.lt',
      '.serveo.net',
      'localhost'
    ]
  }
});