const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

// Простое хранилище в памяти: пользователи онлайн и последние 100 сообщений
const users = new Map();   // socket.id -> { name }
const history = [];        // [{ name, text, time }]

io.on('connection', (socket) => {
  socket.on('login', (name) => {
    name = String(name || '').trim().slice(0, 20);
    if (!name) return;
    users.set(socket.id, { name });
    socket.emit('history', history);
    io.emit('userlist', [...new Set([...users.values()].map(u => u.name))]);
    io.emit('system', { text: `${name} вошёл в чат`, time: Date.now() });
  });

  socket.on('message', (text) => {
    const user = users.get(socket.id);
    if (!user) return;
    text = String(text || '').trim().slice(0, 1000);
    if (!text) return;
    const msg = { name: user.name, text, time: Date.now() };
    history.push(msg);
    if (history.length > 100) history.shift();
    io.emit('message', msg);
  });

  socket.on('disconnect', () => {
    const user = users.get(socket.id);
    if (!user) return;
    users.delete(socket.id);
    io.emit('userlist', [...new Set([...users.values()].map(u => u.name))]);
    io.emit('system', { text: `${user.name} вышел из чата`, time: Date.now() });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Сервер запущен: http://localhost:' + PORT));
