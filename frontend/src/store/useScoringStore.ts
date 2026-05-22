import { create } from 'zustand';

interface Team {
  id: string;
  name: string;
  schoolName: string | null;
  totalScore: number;
}

export interface LeaderboardEntry extends Team {
  rank: number;
  answersCount: number;
}

interface Round {
  id: string;
  name: string;
  correctPoint: number;
  wrongPoint: number;
  emptyPoint: number;
  isActive: boolean;
}

interface ScoringState {
  teams: Team[];
  leaderboard: LeaderboardEntry[];
  activeRound: Round | null;
  setTeams: (teams: Team[]) => void;
  setLeaderboard: (leaderboard: LeaderboardEntry[]) => void;
  setActiveRound: (round: Round | null) => void;
}

export const useScoringStore = create<ScoringState>((set) => ({
  teams: [],
  leaderboard: [],
  activeRound: null,
  setTeams: (teams) => set({ teams }),
  setLeaderboard: (leaderboard) => set({ leaderboard }),
  setActiveRound: (activeRound) => set({ activeRound }),
}));
