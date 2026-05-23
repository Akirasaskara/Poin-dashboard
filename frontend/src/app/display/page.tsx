'use client';

import { useEffect, useState } from 'react';
import { useSocket } from '@/hooks/useSocket';
import apiClient from '@/lib/api';
import { useScoringStore } from '@/store/useScoringStore';

export default function DisplayPage() {
  const { isConnected, socket } = useSocket('display');
  const { leaderboard, setLeaderboard } = useScoringStore();
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    // Initial fetch of leaderboard
    const fetchLeaderboard = async () => {
      try {
        const res = await apiClient.get('/scores/leaderboard');
        setLeaderboard(res.data);
      } catch (error) {
        console.error('Failed to fetch leaderboard', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchLeaderboard();
  }, [setLeaderboard]);

  // Listen for real-time updates via WebSocket
  useEffect(() => {
    if (!socket) return;

    // useSocket hook already updates leaderboard store on 'leaderboard-update'
    // Here we just track the last-updated timestamp for UI feedback
    const handleLeaderboardUpdate = (data: { timestamp: string }) => {
      setLastUpdated(new Date(data.timestamp));
      setLoading(false);
    };

    const handleScoresReset = () => {
      // Re-fetch to get zeroed leaderboard (broadcast also triggers leaderboard-update,
      // but we fetch explicitly here as a safety fallback)
      apiClient.get('/scores/leaderboard')
        .then((res) => {
          setLeaderboard(res.data);
          setLastUpdated(new Date());
        })
        .catch(console.error);
    };

    socket.on('leaderboard-update', handleLeaderboardUpdate);
    socket.on('scores-reset', handleScoresReset);

    return () => {
      socket.off('leaderboard-update', handleLeaderboardUpdate);
      socket.off('scores-reset', handleScoresReset);
    };
  }, [socket, setLeaderboard]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-primary text-2xl font-bold animate-pulse">
        Memuat Papan Skor...
      </div>
    );
  }

  const rank1 = leaderboard[0];
  const otherRanks = leaderboard.slice(1, 8); // Display ranks 2 through 8

  return (
    <div 
      className="min-h-screen text-white p-4 md:p-8 flex flex-col relative overflow-hidden"
      style={{
        backgroundColor: '#0a0a0a',
        backgroundImage: `repeating-linear-gradient(-45deg, #0a0a0a, #0a0a0a 10px, #121212 10px, #121212 20px)`
      }}
    >
      {/* Header Info (Absolute to not disturb the flex layout) */}
      <div className="absolute top-6 right-8 z-20 flex items-center gap-3 bg-black/50 px-4 py-2 rounded-full border border-white/10">
        {lastUpdated && (
          <span className="text-xs text-slate-500 tracking-wide">
            {lastUpdated.toLocaleTimeString('id-ID')}
          </span>
        )}
        <div className="w-px h-4 bg-white/10" />
        <span className="relative flex h-3 w-3">
          {isConnected && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          )}
          <span className={`relative inline-flex rounded-full h-3 w-3 ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
        </span>
        <span className="text-sm font-bold tracking-widest text-slate-300">
          {isConnected ? 'LIVE' : 'OFFLINE'}
        </span>
      </div>

      <main className="flex-1 max-w-[1400px] w-full mx-auto z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        
        {/* Left Column - Rank 1 */}
        <div className="lg:col-span-5 flex items-center justify-center h-full">
          {rank1 ? (
            <div className="w-full max-w-sm aspect-3/4 bg-[#3B1967] rounded-xl flex flex-col items-center justify-center p-8 border border-[#5a2b9c] shadow-[0_0_50px_rgba(72,29,122,0.6)] relative overflow-hidden">
              {/* Inner subtle glow */}
              <div className="absolute inset-0 bg-linear-to-b from-white/5 to-transparent pointer-events-none" />

              {/* Team Name */}
              <h2 className="text-white font-black text-4xl text-center leading-tight mb-4 uppercase tracking-wide">
                {rank1.name}
              </h2>
              {/*school Name */}
              <h2 className="text-white font-black text-2xl text-center leading-tight mb-4 uppercase tracking-wide">
                {rank1.schoolName}
              </h2>
              
              {/* Score */}
              <div className="text-[#FFE86C] font-black text-6xl text-center drop-shadow-md">
                {rank1.totalScore.toLocaleString('id-ID')}
              </div>
            </div>
          ) : (
            <div className="text-slate-500 text-2xl font-bold">Belum ada tim</div>
          )}
        </div>

        
        <div className="lg:col-span-7 flex flex-col gap-3 w-full">
          {otherRanks.length > 0 ? (
            otherRanks.map((team, index) => {
              const rank = index + 2; 
              const isTop3 = rank === 2 || rank === 3;
              
              return (
                <div 
                  key={team.id}
                  className="flex items-center p-4 rounded-lg border border-white/5 bg-[#111111]/80 shadow-md backdrop-blur-sm"
                >
                  {/* Rank Number */}
                  <div className={`w-12 text-2xl font-black text-center ${isTop3 ? 'text-[#FFD700]' : 'text-slate-500'}`}>
                    {rank}
                  </div>
                  
                  {/* Team Name */}
                  <div className="flex-1 text-white font-bold text-xl md:text-2xl uppercase ml-6 tracking-wide truncate">
                    {team.name}
                  </div>

                  {/*school Name */}  
                  <div className="flex-1 text-white font-bold text-xl md:text-2xl uppercase ml-6 tracking-wide truncate">
                    {team.schoolName}
                  </div>
                  
                  {/* Dash Separator */}
                  <div className="text-slate-600 font-bold text-2xl mx-6">
                    -
                  </div>
                  
                  {/* Score */}
                  <div className="text-white font-black text-3xl md:text-4xl tabular-nums tracking-tight min-w-[100px] text-right">
                    {team.totalScore.toLocaleString('id-ID')}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-slate-500 text-xl font-bold text-center p-10 bg-[#111111]/50 rounded-lg">
              Belum ada data tim lainnya
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
