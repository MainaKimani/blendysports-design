export type CompetitionId = string;

export interface Competition {
  id: CompetitionId;
  name: string;
  logo: string;
  country: string;
  cur_round: number;
  round_label?: string;
}

export interface Team {
  name: string;
  short: string;
  logo: string;
  color: string;
  accent: string;
}

export type MatchStatus =
  | 'upcoming'
  | 'live'
  | 'halftime'
  | 'extra_time'
  | 'penalties'
  | 'finished';

export interface Match {
  id: string;
  competition_id: CompetitionId;
  match_time: number; // Unix seconds
  status: MatchStatus;
  clock: string; // e.g. "23'", "45+'", "HT", "67'", "90+'", "ET 104'", "PENS"
  home_team: Team;
  away_team: Team;
  home_score: number;
  away_score: number;
  round: number;
  has_stream: boolean;
}

export interface KeyMoment {
  side: 'home' | 'away';
  type: 'goal' | 'yellow' | 'red';
  minute: number;
}

export type ServerStatus = 'ready' | 'checking' | 'unavailable';

export interface ServerOption {
  id: number;
  label: string;
  badge?: 'HD' | 'Backup';
  status: ServerStatus;
}

export type AppScreen =
  | { name: 'home'; focusOriginId?: string }
  | { name: 'all-leagues'; focusOriginId?: string }
  | { name: 'league'; competitionId: CompetitionId; focusOriginId?: string }
  | { name: 'match'; matchId: string; focusOriginId?: string }
  | { name: 'player'; matchId: string; serverId: number; focusOriginId?: string };
