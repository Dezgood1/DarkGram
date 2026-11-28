const socket = io();
let myName = null;

const loginScreen = document.getElementById('login-screen');
const chatScreen = document.getElementById('chat-screen');
const nameInput = document.getElementById('name-input');
const loginBtn = document.getElementById('login-btn');
const messagesEl = document.getElementById('messages');
const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');
const userList = document.getElementById('user-list');
const onlineCount = document.getElementById('online-count');

function fmtTime(ts) {
  return new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

function addMessage(msg, isOut) {
  const div = document.createElement('div');
  div.className = 'msg' + (isOut ? ' out' : '');
  const text = document.createElement('div');
  text.innerHTML = '<span class="author"></span><span class="time"></span>';
  text.querySelector('.author').textContent = msg.name;
  text.querySelector('.time').textContent = fmtTime(msg.time);
  const body = document.createElement('div');
  body.textContent = msg.text;
  div.appendChild(text);
  div.appendChild(body);
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function addSystem(text) {
  const div = document.createElement('div');
  div.className = 'msg system';
  div.textContent = text;
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function renderUsers(names) {
  userList.innerHTML = '';
  names.forEach(n => {
    const li = document.createElement('li');
    li.textContent = n;
    userList.appendChild(li);
  });
  onlineCount.textContent = names.length + ' онлайн';
}

function login() {
  const name = nameInput.value.trim();
  if (!name) { nameInput.focus(); return; }
  myName = name;
  socket.emit('login', name);
  loginScreen.classList.add('hidden');
  chatScreen.classList.remove('hidden');
  messageInput.focus();
}

loginBtn.addEventListener('click', login);
nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') login(); });

messageForm.addEventListener('submit', e => {
  e.preventDefault();
  const text = messageInput.value.trim();
  if (!text) return;
  socket.emit('message', text);
  messageInput.value = '';
  messageInput.focus();
});

socket.on('history', msgs => msgs.forEach(m => addMessage(m, m.name === myName)));
socket.on('message', msg => addMessage(msg, msg.name === myName));
socket.on('system', s => addSystem(s.text));
socket.on('userlist', renderUsers);
