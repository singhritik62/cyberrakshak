import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [threats, setThreats] = useState([]);

  useEffect(() => {
    const socketInstance = io('http://localhost:5003');

    socketInstance.on('connect', () => {
      setIsConnected(true);
      socketInstance.emit('join-dashboard');
      socketInstance.emit('join-alerts');
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
    });

    socketInstance.on('new-alert', (alert) => {
      setAlerts(prev => [alert, ...prev.slice(0, 9)]); // Keep last 10
    });

    socketInstance.on('new-threat', (threat) => {
      setThreats(prev => [threat, ...prev.slice(0, 19)]); // Keep last 20
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const value = {
    socket,
    isConnected,
    alerts,
    threats,
    setAlerts,
    setThreats
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};