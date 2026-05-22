import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useScoringStore, LeaderboardEntry } from '../store/useScoringStore';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000';

export const useSocket = (clientType: 'admin' | 'display' = 'display') => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const setLeaderboard = useScoringStore((state) => state.setLeaderboard);

  useEffect(() => {
    // Connect to WebSocket server
    const socketInstance = io(SOCKET_URL, {
      transports: ['websocket'],
    });

    socketInstance.on('connect', () => {
      setIsConnected(true);
      // Join specific room based on client type
      socketInstance.emit('join-display', { clientType });
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
    });

    socketInstance.on('leaderboard-update', (data: { leaderboard: LeaderboardEntry[]; timestamp: string }) => {
      setLeaderboard(data.leaderboard);
    });

    socketInstance.on('score-submitted', (data) => {
      // We can also trigger a toast or animation here if needed
      console.log('Score submitted event:', data);
    });

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [clientType, setLeaderboard]);

  return { socket, isConnected };
};
