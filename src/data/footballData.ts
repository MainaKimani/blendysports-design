import type {
  Competition,
  CompetitionId,
  KeyMoment,
  Match,
  MatchStatus,
  ServerOption,
  Team,
} from '../types/football';

export function isLiveMatchStatus(status: MatchStatus): boolean {
  return (
    status === 'live' ||
    status === 'halftime' ||
    status === 'extra_time' ||
    status === 'penalties'
  );
}

/** Returns YYYY-MM-DD in the user's local timezone for a Unix-seconds timestamp */
export function getMatchLocalDateISO(matchTimeSeconds: number): string {
  const d = new Date(matchTimeSeconds * 1000);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Formats kick-off time in the user's local timezone (e.g. "19:45") */
export function formatLocalKickoff(matchTimeSeconds: number): string {
  const d = new Date(matchTimeSeconds * 1000);
  const hrs = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${hrs}:${mins}`;
}

/** Returns local YYYY-MM-DD for offset days from today */
export function getLocalDateISO(offsetDays = 0): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Computes Unix timestamp (seconds) for a local day offset + HH:MM */
function unixAtLocal(offsetDays: number, hour: number, minute: number): number {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hour, minute, 0, 0);
  return Math.floor(d.getTime() / 1000);
}

export function formatHeaderTodayDate(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatShortDayMonth(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d, 12, 0, 0);
  const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
  const day = dateObj.getDate();
  const month = dateObj.toLocaleDateString('en-US', { month: 'short' });
  return `${weekday} ${day} ${month}`;
}

export function formatReadableDate(isoDate: string): string {
  const today = getLocalDateISO(0);
  const yesterday = getLocalDateISO(-1);
  const tomorrow = getLocalDateISO(1);

  if (isoDate === today) return 'Today';
  if (isoDate === yesterday) return 'Yesterday';
  if (isoDate === tomorrow) return 'Tomorrow';
  return formatShortDayMonth(isoDate);
}

export function formatStatusBadge(match: Match): string {
  switch (match.status) {
    case 'live':
      return `LIVE ${match.clock}`;
    case 'halftime':
      return 'HT';
    case 'extra_time':
      return match.clock.startsWith('ET') ? match.clock : `ET ${match.clock}`;
    case 'penalties':
      return 'PENS';
    case 'finished':
      return 'FT';
    case 'upcoming':
      return `Starts ${formatLocalKickoff(match.match_time)}`;
  }
}

export const COMPETITIONS: Competition[] = [
  { id: 'jednm9whz0ryox8', name: 'Premier League', logo: 'PL', country: 'England', cur_round: 13 },
  { id: 'vl7oqdehggyr10z', name: 'LaLiga', logo: 'LL', country: 'Spain', cur_round: 15 },
  { id: '4zp5rzghp5q82w1', name: 'Serie A', logo: 'SA', country: 'Italy', cur_round: 13 },
  { id: 'gy0or5jhg6qwzv3', name: 'Bundesliga', logo: 'BL', country: 'Germany', cur_round: 12 },
  { id: '9dn1m1gh64moe2p', name: 'Ligue 1', logo: 'L1', country: 'France', cur_round: 13 },
  { id: 'z8y319ph4x7k2m5', name: 'Champions League', logo: 'UCL', country: 'Europe', cur_round: 5, round_label: 'Round 5' },
  { id: 'p4x92klm18nq7v6', name: 'Europa League', logo: 'UEL', country: 'Europe', cur_round: 5, round_label: 'Round 5' },
  { id: 'c6w18zrt29mp4y7', name: 'MLS', logo: 'MLS', country: 'North America', cur_round: 4, round_label: 'Playoffs' },
  { id: 'n3b74qvx51kz8w2', name: 'Eredivisie', logo: 'ERE', country: 'Netherlands', cur_round: 14 },
  { id: 'k5m29jlp73rx1n8', name: 'Liga Portugal', logo: 'LP', country: 'Portugal', cur_round: 12 },
  { id: 'r8t46hwy12vc9b4', name: 'FA Cup', logo: 'FAC', country: 'England', cur_round: 2, round_label: 'Round 2' },
  { id: 'd2f61npk84mz3q9', name: 'Championship', logo: 'EFL', country: 'England', cur_round: 18 },
];

// First 10 tiles shown on Home's Leagues row
export const HOME_LEAGUE_TILES: Competition[] = COMPETITIONS.slice(0, 10);

const T: Record<string, Team> = {
  nfo: { name: 'Nottingham Forest', short: 'NFO', logo: 'NFO', color: '#DD0000', accent: '#FFFFFF' },
  che: { name: 'Chelsea', short: 'CHE', logo: 'CHE', color: '#034694', accent: '#DBA111' },
  ars: { name: 'Arsenal', short: 'ARS', logo: 'ARS', color: '#EF0107', accent: '#FFFFFF' },
  liv: { name: 'Liverpool', short: 'LIV', logo: 'LIV', color: '#C8102E', accent: '#00B2A9' },
  mci: { name: 'Manchester City', short: 'MCI', logo: 'MCI', color: '#6CABDD', accent: '#1C2C5B' },
  tot: { name: 'Tottenham', short: 'TOT', logo: 'TOT', color: '#FFFFFF', accent: '#132257' },
  new: { name: 'Newcastle Utd', short: 'NEW', logo: 'NEW', color: '#1D1D24', accent: '#FFFFFF' },
  avl: { name: 'Aston Villa', short: 'AVL', logo: 'AVL', color: '#670E36', accent: '#95BFE5' },
  mun: { name: 'Manchester Utd', short: 'MUN', logo: 'MUN', color: '#DA291C', accent: '#FBE122' },
  bha: { name: 'Brighton', short: 'BHA', logo: 'BHA', color: '#0057B8', accent: '#FFFFFF' },
  whu: { name: 'West Ham', short: 'WHU', logo: 'WHU', color: '#7A263A', accent: '#1BB1E7' },
  bre: { name: 'Brentford', short: 'BRE', logo: 'BRE', color: '#E30613', accent: '#FFFFFF' },
  ful: { name: 'Fulham', short: 'FUL', logo: 'FUL', color: '#FFFFFF', accent: '#111118' },
  wol: { name: 'Wolves', short: 'WOL', logo: 'WOL', color: '#FDB913', accent: '#231F20' },
  eve: { name: 'Everton', short: 'EVE', logo: 'EVE', color: '#003399', accent: '#FFFFFF' },
  cry: { name: 'Crystal Palace', short: 'CRY', logo: 'CRY', color: '#1B458F', accent: '#C4122E' },
  bou: { name: 'Bournemouth', short: 'BOU', logo: 'BOU', color: '#DA291C', accent: '#111118' },
  lei: { name: 'Leicester City', short: 'LEI', logo: 'LEI', color: '#003090', accent: '#FDBE11' },
  ips: { name: 'Ipswich Town', short: 'IPS', logo: 'IPS', color: '#0044A9', accent: '#FFFFFF' },
  sou: { name: 'Southampton', short: 'SOU', logo: 'SOU', color: '#D71920', accent: '#FFFFFF' },

  rma: { name: 'Real Madrid', short: 'RMA', logo: 'RMA', color: '#FFFFFF', accent: '#FEBE10' },
  bar: { name: 'Barcelona', short: 'BAR', logo: 'BAR', color: '#A50044', accent: '#004D98' },
  atm: { name: 'Atlético Madrid', short: 'ATM', logo: 'ATM', color: '#CB3524', accent: '#FFFFFF' },
  ath: { name: 'Athletic Club', short: 'ATH', logo: 'ATH', color: '#EE2523', accent: '#FFFFFF' },
  rso: { name: 'Real Sociedad', short: 'RSO', logo: 'RSO', color: '#0067B1', accent: '#FFFFFF' },
  vil: { name: 'Villarreal', short: 'VIL', logo: 'VIL', color: '#FBE100', accent: '#005187' },

  int: { name: 'Inter Milan', short: 'INT', logo: 'INT', color: '#010E80', accent: '#111118' },
  mil: { name: 'AC Milan', short: 'MIL', logo: 'MIL', color: '#FB090B', accent: '#111118' },
  juv: { name: 'Juventus', short: 'JUV', logo: 'JUV', color: '#FFFFFF', accent: '#16161E' },
  nap: { name: 'Napoli', short: 'NAP', logo: 'NAP', color: '#12A0D7', accent: '#FFFFFF' },
  ata: { name: 'Atalanta', short: 'ATA', logo: 'ATA', color: '#1E71B8', accent: '#111118' },
  rom: { name: 'AS Roma', short: 'ROM', logo: 'ROM', color: '#8E1F2F', accent: '#F0BC42' },

  bay: { name: 'Bayern Munich', short: 'BAY', logo: 'BAY', color: '#DC052D', accent: '#FFFFFF' },
  bvb: { name: 'Borussia Dortmund', short: 'BVB', logo: 'BVB', color: '#FDE100', accent: '#111118' },
  b04: { name: 'Bayer Leverkusen', short: 'B04', logo: 'B04', color: '#E32221', accent: '#111118' },
  rbl: { name: 'RB Leipzig', short: 'RBL', logo: 'RBL', color: '#DD0741', accent: '#FFFFFF' },
  vfb: { name: 'VfB Stuttgart', short: 'VFB', logo: 'VFB', color: '#FFFFFF', accent: '#E32219' },
  sge: { name: 'Eintracht Frankfurt', short: 'SGE', logo: 'SGE', color: '#E1000F', accent: '#111118' },

  psg: { name: 'Paris Saint-Germain', short: 'PSG', logo: 'PSG', color: '#004170', accent: '#DA291C' },
  om: { name: 'Marseille', short: 'OM', logo: 'OM', color: '#2FAEE0', accent: '#FFFFFF' },
  asm: { name: 'AS Monaco', short: 'ASM', logo: 'ASM', color: '#E51B22', accent: '#FFFFFF' },
  ol: { name: 'Olympique Lyon', short: 'OL', logo: 'OL', color: '#FFFFFF', accent: '#0C3B88' },
  lil: { name: 'LOSC Lille', short: 'LIL', logo: 'LIL', color: '#E01E13', accent: '#1D294D' },
  nic: { name: 'OGC Nice', short: 'NIC', logo: 'NIC', color: '#D61E24', accent: '#111118' },

  aja: { name: 'Ajax', short: 'AJA', logo: 'AJA', color: '#FFFFFF', accent: '#D2122E' },
  psv: { name: 'PSV Eindhoven', short: 'PSV', logo: 'PSV', color: '#ED1C24', accent: '#FFFFFF' },
  slb: { name: 'Benfica', short: 'SLB', logo: 'SLB', color: '#E83030', accent: '#FFFFFF' },
  por: { name: 'FC Porto', short: 'POR', logo: 'POR', color: '#00428C', accent: '#FFFFFF' },
  scp: { name: 'Sporting CP', short: 'SCP', logo: 'SCP', color: '#008057', accent: '#FFFFFF' },
  lafc: { name: 'LAFC', short: 'LAFC', logo: 'LAFC', color: '#181820', accent: '#C39E6D' },
  mia: { name: 'Inter Miami', short: 'MIA', logo: 'MIA', color: '#F7B5CD', accent: '#111118' },
};

// Mock content: 3 live matches (one at HT), 15 matches today across 6 competitions
export const INITIAL_MATCHES: Match[] = [
  // === TODAY: 3 LIVE MATCHES (1 at HT) ===
  {
    id: 'k82rekhgd4y0rep',
    competition_id: 'jednm9whz0ryox8',
    match_time: unixAtLocal(0, 17, 30),
    status: 'live',
    clock: "67'",
    home_team: T.nfo,
    away_team: T.che,
    home_score: 1,
    away_score: 2,
    round: 13,
    has_stream: true,
  },
  {
    id: 'm-live-ht-2',
    competition_id: 'vl7oqdehggyr10z',
    match_time: unixAtLocal(0, 18, 0),
    status: 'halftime',
    clock: 'HT',
    home_team: T.bar,
    away_team: T.atm,
    home_score: 1,
    away_score: 0,
    round: 15,
    has_stream: true,
  },
  {
    id: 'm-live-3',
    competition_id: '4zp5rzghp5q82w1',
    match_time: unixAtLocal(0, 18, 0),
    status: 'live',
    clock: "45+'",
    home_team: T.int,
    away_team: T.mil,
    home_score: 2,
    away_score: 1,
    round: 13,
    has_stream: false, // Demonstrates "No stream for this match" + live suggestions
  },

  // === TODAY: 9 UPCOMING MATCHES (across 6 competitions) ===
  {
    id: 'm-today-up-1',
    competition_id: 'jednm9whz0ryox8',
    match_time: unixAtLocal(0, 20, 0),
    status: 'upcoming',
    clock: '',
    home_team: T.ars,
    away_team: T.liv,
    home_score: 0,
    away_score: 0,
    round: 13,
    has_stream: true,
  },
  {
    id: 'm-today-up-2',
    competition_id: 'jednm9whz0ryox8',
    match_time: unixAtLocal(0, 20, 30),
    status: 'upcoming',
    clock: '',
    home_team: T.bre,
    away_team: T.ful,
    home_score: 0,
    away_score: 0,
    round: 13,
    has_stream: false,
  },
  {
    id: 'm-today-up-3',
    competition_id: 'vl7oqdehggyr10z',
    match_time: unixAtLocal(0, 21, 0),
    status: 'upcoming',
    clock: '',
    home_team: T.rma,
    away_team: T.ath,
    home_score: 0,
    away_score: 0,
    round: 15,
    has_stream: true,
  },
  {
    id: 'm-today-up-4',
    competition_id: 'vl7oqdehggyr10z',
    match_time: unixAtLocal(0, 21, 30),
    status: 'upcoming',
    clock: '',
    home_team: T.rso,
    away_team: T.vil,
    home_score: 0,
    away_score: 0,
    round: 15,
    has_stream: false,
  },
  {
    id: 'm-today-up-5',
    competition_id: '4zp5rzghp5q82w1',
    match_time: unixAtLocal(0, 20, 45),
    status: 'upcoming',
    clock: '',
    home_team: T.juv,
    away_team: T.nap,
    home_score: 0,
    away_score: 0,
    round: 13,
    has_stream: true,
  },
  {
    id: 'm-today-up-6',
    competition_id: 'gy0or5jhg6qwzv3',
    match_time: unixAtLocal(0, 19, 30),
    status: 'upcoming',
    clock: '',
    home_team: T.bay,
    away_team: T.bvb,
    home_score: 0,
    away_score: 0,
    round: 12,
    has_stream: true,
  },
  {
    id: 'm-today-up-7',
    competition_id: 'gy0or5jhg6qwzv3',
    match_time: unixAtLocal(0, 20, 30),
    status: 'upcoming',
    clock: '',
    home_team: T.b04,
    away_team: T.vfb,
    home_score: 0,
    away_score: 0,
    round: 12,
    has_stream: false,
  },
  {
    id: 'm-today-up-8',
    competition_id: '9dn1m1gh64moe2p',
    match_time: unixAtLocal(0, 21, 0),
    status: 'upcoming',
    clock: '',
    home_team: T.psg,
    away_team: T.om,
    home_score: 0,
    away_score: 0,
    round: 13,
    has_stream: true,
  },
  {
    id: 'm-today-up-9',
    competition_id: 'z8y319ph4x7k2m5',
    match_time: unixAtLocal(0, 21, 0),
    status: 'upcoming',
    clock: '',
    home_team: T.mci,
    away_team: T.sge,
    home_score: 0,
    away_score: 0,
    round: 5,
    has_stream: true,
  },

  // === TODAY: 3 FINISHED EARLIER TODAY (Total Today = 3 + 9 + 3 = 15 matches) ===
  {
    id: 'm-today-fin-1',
    competition_id: 'jednm9whz0ryox8',
    match_time: unixAtLocal(0, 12, 30),
    status: 'finished',
    clock: 'FT',
    home_team: T.tot,
    away_team: T.new,
    home_score: 1,
    away_score: 1,
    round: 13,
    has_stream: false,
  },
  {
    id: 'm-today-fin-2',
    competition_id: 'gy0or5jhg6qwzv3',
    match_time: unixAtLocal(0, 14, 30),
    status: 'finished',
    clock: 'FT',
    home_team: T.rbl,
    away_team: T.sge,
    home_score: 2,
    away_score: 0,
    round: 12,
    has_stream: false,
  },
  {
    id: 'm-today-fin-3',
    competition_id: '9dn1m1gh64moe2p',
    match_time: unixAtLocal(0, 15, 0),
    status: 'finished',
    clock: 'FT',
    home_team: T.asm,
    away_team: T.ol,
    home_score: 3,
    away_score: 2,
    round: 13,
    has_stream: false,
  },

  // === YESTERDAY (Completes Premier League Round 13 + other leagues) ===
  {
    id: 'm-yest-1',
    competition_id: 'jednm9whz0ryox8',
    match_time: unixAtLocal(-1, 20, 0),
    status: 'finished',
    clock: 'FT',
    home_team: T.avl,
    away_team: T.mun,
    home_score: 2,
    away_score: 0,
    round: 13,
    has_stream: false,
  },
  {
    id: 'm-yest-2',
    competition_id: 'jednm9whz0ryox8',
    match_time: unixAtLocal(-1, 17, 30),
    status: 'finished',
    clock: 'FT',
    home_team: T.wol,
    away_team: T.eve,
    home_score: 1,
    away_score: 2,
    round: 13,
    has_stream: false,
  },
  {
    id: 'm-yest-3',
    competition_id: 'z8y319ph4x7k2m5',
    match_time: unixAtLocal(-1, 20, 45),
    status: 'finished',
    clock: 'FT',
    home_team: T.slb,
    away_team: T.por,
    home_score: 2,
    away_score: 2,
    round: 5,
    has_stream: false,
  },

  // === TOMORROW (Completes all 10 matches of Premier League Round 13 + other leagues) ===
  {
    id: 'm-tom-1',
    competition_id: 'jednm9whz0ryox8',
    match_time: unixAtLocal(1, 15, 0),
    status: 'upcoming',
    clock: '',
    home_team: T.bha,
    away_team: T.whu,
    home_score: 0,
    away_score: 0,
    round: 13,
    has_stream: true,
  },
  {
    id: 'm-tom-2',
    competition_id: 'jednm9whz0ryox8',
    match_time: unixAtLocal(1, 15, 0),
    status: 'upcoming',
    clock: '',
    home_team: T.cry,
    away_team: T.bou,
    home_score: 0,
    away_score: 0,
    round: 13,
    has_stream: true,
  },
  {
    id: 'm-tom-3',
    competition_id: 'jednm9whz0ryox8',
    match_time: unixAtLocal(1, 15, 0),
    status: 'upcoming',
    clock: '',
    home_team: T.lei,
    away_team: T.ips,
    home_score: 0,
    away_score: 0,
    round: 13,
    has_stream: false,
  },
  {
    id: 'm-tom-4',
    competition_id: 'jednm9whz0ryox8',
    match_time: unixAtLocal(1, 17, 30),
    status: 'upcoming',
    clock: '',
    home_team: T.sou,
    away_team: T.mci,
    home_score: 0,
    away_score: 0,
    round: 13,
    has_stream: true,
  },
  {
    id: 'm-tom-5',
    competition_id: '4zp5rzghp5q82w1',
    match_time: unixAtLocal(1, 20, 45),
    status: 'upcoming',
    clock: '',
    home_team: T.ata,
    away_team: T.rom,
    home_score: 0,
    away_score: 0,
    round: 13,
    has_stream: true,
  },
  {
    id: 'm-tom-6',
    competition_id: 'n3b74qvx51kz8w2',
    match_time: unixAtLocal(1, 18, 45),
    status: 'upcoming',
    clock: '',
    home_team: T.aja,
    away_team: T.psv,
    home_score: 0,
    away_score: 0,
    round: 14,
    has_stream: true,
  },
  {
    id: 'm-tom-7',
    competition_id: 'k5m29jlp73rx1n8',
    match_time: unixAtLocal(1, 20, 30),
    status: 'upcoming',
    clock: '',
    home_team: T.scp,
    away_team: T.slb,
    home_score: 0,
    away_score: 0,
    round: 12,
    has_stream: true,
  },

  // === NEXT 7 DAYS (d+2 deliberately empty for PL so Empty + "Next matchday" works) ===
  {
    id: 'm-fut-1',
    competition_id: 'jednm9whz0ryox8',
    match_time: unixAtLocal(3, 15, 0),
    status: 'upcoming',
    clock: '',
    home_team: T.liv,
    away_team: T.mci,
    home_score: 0,
    away_score: 0,
    round: 14,
    has_stream: true,
  },
  {
    id: 'm-fut-2',
    competition_id: 'jednm9whz0ryox8',
    match_time: unixAtLocal(3, 17, 30),
    status: 'upcoming',
    clock: '',
    home_team: T.che,
    away_team: T.ars,
    home_score: 0,
    away_score: 0,
    round: 14,
    has_stream: true,
  },
  {
    id: 'm-fut-3',
    competition_id: '9dn1m1gh64moe2p',
    match_time: unixAtLocal(2, 20, 0),
    status: 'upcoming',
    clock: '',
    home_team: T.lil,
    away_team: T.nic,
    home_score: 0,
    away_score: 0,
    round: 13,
    has_stream: true,
  },
  {
    id: 'm-fut-4',
    competition_id: 'p4x92klm18nq7v6',
    match_time: unixAtLocal(2, 20, 0),
    status: 'upcoming',
    clock: '',
    home_team: T.rom,
    away_team: T.aja,
    home_score: 0,
    away_score: 0,
    round: 5,
    has_stream: true,
  },
  {
    id: 'm-fut-5',
    competition_id: 'c6w18zrt29mp4y7',
    match_time: unixAtLocal(3, 21, 30),
    status: 'upcoming',
    clock: '',
    home_team: T.lafc,
    away_team: T.mia,
    home_score: 0,
    away_score: 0,
    round: 4,
    has_stream: true,
  },
  {
    id: 'm-fut-6',
    competition_id: 'jednm9whz0ryox8',
    match_time: unixAtLocal(7, 16, 30),
    status: 'upcoming',
    clock: '',
    home_team: T.mun,
    away_team: T.tot,
    home_score: 0,
    away_score: 0,
    round: 14,
    has_stream: true,
  },
];

// Key moments per match (Match screen only, live or finished)
export const INITIAL_KEY_MOMENTS: Record<string, KeyMoment[]> = {
  k82rekhgd4y0rep: [
    { side: 'home', type: 'goal', minute: 12 },
    { side: 'away', type: 'yellow', minute: 34 },
    { side: 'away', type: 'goal', minute: 51 },
    { side: 'away', type: 'goal', minute: 63 },
  ],
  'm-live-ht-2': [
    { side: 'away', type: 'yellow', minute: 22 },
    { side: 'home', type: 'goal', minute: 39 },
  ],
  'm-live-3': [
    { side: 'home', type: 'goal', minute: 8 },
    { side: 'away', type: 'goal', minute: 26 },
    { side: 'home', type: 'goal', minute: 41 },
  ],
  'm-today-fin-1': [
    { side: 'home', type: 'goal', minute: 28 },
    { side: 'home', type: 'yellow', minute: 54 },
    { side: 'away', type: 'goal', minute: 76 },
  ],
  'm-today-fin-2': [
    { side: 'home', type: 'goal', minute: 19 },
    { side: 'away', type: 'red', minute: 61 },
    { side: 'home', type: 'goal', minute: 82 },
  ],
  'm-yest-1': [
    { side: 'home', type: 'goal', minute: 41 },
    { side: 'home', type: 'goal', minute: 79 },
  ],
};

// Servers for a match (opened on the Match screen)
export function getServersForMatch(match: Match): ServerOption[] {
  if (!match.has_stream) return [];
  if (match.id === 'm-live-ht-2') {
    return [
      { id: 1, label: 'Server 1', badge: 'HD', status: 'ready' },
      { id: 2, label: 'Server 2', badge: 'Backup', status: 'checking' },
    ];
  }
  return [
    { id: 1, label: 'Server 1', badge: 'HD', status: 'ready' },
    { id: 2, label: 'Server 2', badge: 'Backup', status: 'ready' },
  ];
}

export function getCompetitionById(id: CompetitionId): Competition {
  return COMPETITIONS.find((c) => c.id === id) ?? COMPETITIONS[0];
}

export function getCompetitionRoundLabel(comp: Competition, round?: number): string {
  const r = round ?? comp.cur_round;
  if (comp.round_label) return comp.round_label;
  return `Matchweek ${r}`;
}

export function getCompetitionsGroupedByCountry(): Array<{
  country: string;
  competitions: Competition[];
}> {
  const map = new Map<string, Competition[]>();
  for (const comp of COMPETITIONS) {
    const arr = map.get(comp.country) ?? [];
    arr.push(comp);
    map.set(comp.country, arr);
  }
  return Array.from(map.entries()).map(([country, competitions]) => ({
    country,
    competitions,
  }));
}

export function getMatchesForCompetitionAndDate(
  matches: Match[],
  competitionId: CompetitionId,
  isoDate: string
): Match[] {
  const rank = (s: MatchStatus) => {
    if (isLiveMatchStatus(s)) return 0;
    if (s === 'upcoming') return 1;
    return 2;
  };
  return matches
    .filter((m) => m.competition_id === competitionId && getMatchLocalDateISO(m.match_time) === isoDate)
    .sort((a, b) => {
      const diff = rank(a.status) - rank(b.status);
      if (diff !== 0) return diff;
      return a.match_time - b.match_time;
    });
}

export function getNextMatchdayForCompetition(
  matches: Match[],
  competitionId: CompetitionId,
  afterIsoDate: string
): string | null {
  const futureDates = matches
    .filter((m) => m.competition_id === competitionId)
    .map((m) => getMatchLocalDateISO(m.match_time))
    .filter((d) => d > afterIsoDate)
    .sort();
  return futureDates[0] ?? null;
}

export function getCurrentRoundMatchesGrouped(
  matches: Match[],
  competition: Competition
): Array<{ date: string; matches: Match[] }> {
  const roundMatches = matches.filter(
    (m) => m.competition_id === competition.id && m.round === competition.cur_round
  );
  const rank = (s: MatchStatus) => {
    if (isLiveMatchStatus(s)) return 0;
    if (s === 'upcoming') return 1;
    return 2;
  };
  const byDate = new Map<string, Match[]>();

  for (const m of roundMatches) {
    const iso = getMatchLocalDateISO(m.match_time);
    const list = byDate.get(iso) ?? [];
    list.push(m);
    byDate.set(iso, list);
  }

  return Array.from(byDate.entries())
    .sort(([dA], [dB]) => dA.localeCompare(dB))
    .map(([date, list]) => ({
      date,
      matches: list.sort((a, b) => {
        const diff = rank(a.status) - rank(b.status);
        if (diff !== 0) return diff;
        return a.match_time - b.match_time;
      }),
    }));
}
