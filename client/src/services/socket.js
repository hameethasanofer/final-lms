import { io } from 'socket.io-client';

// CRA dev: client runs on :3000, server on :5000
const SERVER_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

export function createSocket() {
  const token = localStorage.getItem('token');

  return io(SERVER_URL, {
    transports: ['websocket', 'polling'],
    auth: { token },
  });
}
