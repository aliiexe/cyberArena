/* ===== Domain Types for Cyber Arena ===== */

export type Category = 'Web' | 'Pwn' | 'Reversing' | 'Crypto' | 'Forensics' | 'OSINT' | 'Misc';

export type Difficulty = 1 | 2 | 3 | 4 | 5;

export interface Challenge {
  id: string;
  title: string;
  category: Category;
  description: string;
  points: number;
  solveCount: number;
  difficulty: Difficulty;
  tags: string[];
  author: string;
  files: ChallengeFile[];
  hints: Hint[];
  solved: boolean;
  firstBlood: boolean;
  flagFormat: string;
  visible: boolean;
  createdAt: string;
}

export interface ChallengeFile {
  name: string;
  size: number;
  url: string;
  type: string;
}

export interface Hint {
  id: string;
  content: string;
  cost: number;
  revealed: boolean;
}

export type FlagSubmissionResult = 'correct' | 'wrong' | 'already_solved' | 'rate_limited' | 'first_blood';

export interface FlagSubmissionResponse {
  kind: 'goodFlag' | 'badFlag' | 'wrongFlag' | 'alreadySolved' | 'rateLimit';
  message: string;
  points?: number;
  firstBlood?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  teamId: string | null;
  teamName: string | null;
  isAdmin: boolean;
}

export interface Team {
  id: string;
  name: string;
  score: number;
  members: TeamMember[];
  solvedChallenges: string[];
  inviteToken: string;
  captainId: string;
  lastSolveTime: string | null;
}

export interface TeamMember {
  id: string;
  name: string;
  isCaptain: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  teamId: string;
  teamName: string;
  score: number;
  solveCount: number;
  lastSolveTime: string | null;
  scoreHistory: ScorePoint[];
}

export interface ScorePoint {
  time: number; // minutes since event start
  score: number;
}

export interface Announcement {
  id: string;
  content: string;
  createdAt: string;
  dismissed: boolean;
}

export interface EventConfig {
  name: string;
  description: string;
  startTime: string;
  endTime: string;
  scoreboardFrozen: boolean;
  registrationOpen: boolean;
  flagFormat: string;
  teamSizeLimit: number;
}

export type SubmissionState = 'idle' | 'typing' | 'submitting' | 'correct' | 'wrong' | 'rate_limited' | 'already_solved';

export interface MemeAsset {
  src: string;
  caption: string;
  alt: string;
}

export interface SoundAsset {
  src: string;
  name: string;
}
