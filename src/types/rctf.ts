// rCTF API type definitions — no 'any' types allowed

// ── Generic response wrapper ──────────────────────────────────────────────────
export interface RCTFResponse<T = null> {
  kind: string;
  message: string;
  data: T | null;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export interface LoginRequest {
  teamToken: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  division: string;
}

export interface AuthData {
  authToken: string;
}

// kind values for auth
export type LoginKind =
  | 'goodLogin'
  | 'badTokenVerification'
  | 'badToken'
  | 'badRateLimit';

export type RegisterKind =
  | 'goodRegister'
  | 'badEmail'
  | 'badName'
  | 'badDivision'
  | 'badKnownEmail'
  | 'badRateLimit';

export type VerifyKind =
  | 'goodVerify'
  | 'badToken'
  | 'badAlreadyVerified'
  | 'badRateLimit';

// ── Team / User ───────────────────────────────────────────────────────────────
export interface TeamMember {
  id: string;
  name: string;
  email?: string;
}

export interface TeamSolve {
  id: string;
  name: string;
  category: string;
  points: number;
  solves: number;    // solve count for this challenge
  createdAt: number; // unix ms
}

export interface TeamData {
  id: string;
  name: string;
  score: number;
  solves: TeamSolve[];
  teamToken: string;
  email?: string;
  division?: string;
  globalPlace: number | null;
  divisionPlace: number | null;
  perms?: number;
}

// ── Challenges ────────────────────────────────────────────────────────────────
export interface ChallengeFile {
  name: string;
  url: string;
}

export interface ChallengeHint {
  id: string;
  cost: number;
  body?: string; // present after purchase
  purchased?: boolean;
}

export interface ChallengeSolve {
  teamId: string;
  teamName: string;
  solvedAt: number; // unix ms
  points: number;
}

export type ChallengeDifficulty = 'easy' | 'medium' | 'hard' | 'insane';

export interface Challenge {
  id: string;
  name: string;
  description: string;
  category: string;
  author: string;
  points: number;
  solves: number;
  difficulty?: ChallengeDifficulty;
  files?: ChallengeFile[];
  hints?: ChallengeHint[];
}

// rCTF GET /challs returns the challenges array directly as `data` (not wrapped in an object).
export type ChallengesData = Challenge[];

// ── Flag submission ───────────────────────────────────────────────────────────
export type SubmitKind =
  | 'goodFlag'
  | 'badFlag'
  | 'badAlreadySolvedChallenge'
  | 'badRateLimit'
  | 'badNotStarted'
  | 'badEnded'
  | 'badChallenge'
  | 'badSelf'; // first blood by own team (shouldn't normally occur)

export interface SubmitData {
  points: number;
  isFirstBlood: boolean;
}

export interface FlagSubmitRequest {
  flag: string;
}

// ── Scoreboard / Leaderboard ──────────────────────────────────────────────────
export interface LeaderboardTeamEntry {
  id: string;
  name: string;
  score: number;
  solves: number;
  division?: string;
}

export interface LeaderboardData {
  total: number;
  leaderboard: LeaderboardTeamEntry[];
  /** True when the CTF hasn't started yet — scores are 0, order is join date */
  preStart?: boolean;
}

export interface GraphPoint {
  time: number; // unix ms
  score: number;
}

export interface GraphTeam {
  id: string;
  name: string;
  points: GraphPoint[];
}

export interface LeaderboardGraphData {
  teams: GraphTeam[];
}

// ── Hints ─────────────────────────────────────────────────────────────────────
export type HintKind =
  | 'goodHint'
  | 'badHint'
  | 'badInsufficientPoints'
  | 'badChallenge'
  | 'badAlreadyPurchased'
  | 'badRateLimit';

export interface HintData {
  body: string;
}

export interface HintUnlockRequest {
  hintId: string;
}

// ── Admin ─────────────────────────────────────────────────────────────────────
export interface AdminChallenge extends Challenge {
  flag: string;
  enabled: boolean;
}

export interface AdminTeam extends TeamData {
  members: TeamMember[];
}

// ── Meme manifest ─────────────────────────────────────────────────────────────
export interface MemePair {
  id: string;
  /** Trigger events for this meme pair */
  trigger: 'correct' | 'firstblood' | 'wrong';
  image: string; // path relative to /public/memes/
  sound: string; // path relative to /public/memes/
  label?: string;
}

export interface MemeManifest {
  version: 1;
  pairs: MemePair[];
}

// ── Submission UI state machine ───────────────────────────────────────────────
export type SubmitState =
  | 'idle'
  | 'submitting'
  | 'correct'
  | 'firstblood'
  | 'wrong'
  | 'ratelimited'
  | 'cooldown'
  | 'ended'
  | 'notStarted'
  | 'solved';
