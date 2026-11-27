import React from 'react';
import type { Competition, Team } from '../types/football';

interface TeamCrestProps {
  team: Team;
  size?: number;
}

export const TeamCrest: React.FC<TeamCrestProps> = ({ team, size = 40 }) => {
  const isLight =
    team.color.toUpperCase() === '#FFFFFF' ||
    team.color.toUpperCase() === '#FDE100' ||
    team.color.toUpperCase() === '#FBE100' ||
    team.color.toUpperCase() === '#FEDD00' ||
    team.color.toUpperCase() === '#FDB913' ||
    team.color.toUpperCase() === '#F7B5CD';

  return (
    <span
      aria-label={`${team.name} crest`}
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${team.color} 60%, ${team.accent} 100%)`,
      }}
      className="relative inline-flex items-center justify-center rounded-full border border-white/25 shrink-0 select-none overflow-hidden"
    >
      <span
        className={`font-display font-bold leading-none tracking-tight ${
          isLight ? 'text-black' : 'text-[#F2F2F5]'
        }`}
        style={{
          fontSize: Math.max(9, Math.round(size * (team.short.length > 3 ? 0.25 : 0.3))),
          textShadow: isLight ? 'none' : '0 1px 2px rgba(0,0,0,0.75)',
        }}
      >
        {team.short}
      </span>
    </span>
  );
};

interface LeagueEmblemProps {
  competition: Competition;
  size?: number;
}

const COMP_ACCENTS: Record<string, string> = {
  jednm9whz0ryox8: '#3AE6F5',
  vl7oqdehggyr10z: '#FF3DF0',
  '4zp5rzghp5q82w1': '#2FB1BE',
  gy0or5jhg6qwzv3: '#E0243A',
  '9dn1m1gh64moe2p': '#B82FAA',
  z8y319ph4x7k2m5: '#3AE6F5',
  p4x92klm18nq7v6: '#FF3DF0',
  c6w18zrt29mp4y7: '#2FB1BE',
  n3b74qvx51kz8w2: '#3AE6F5',
  k5m29jlp73rx1n8: '#2FB1BE',
  r8t46hwy12vc9b4: '#E0243A',
  d2f61npk84mz3q9: '#B82FAA',
};

export const LeagueEmblem: React.FC<LeagueEmblemProps> = ({ competition, size = 32 }) => {
  const accent = COMP_ACCENTS[competition.id] ?? '#3AE6F5';

  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderColor: accent,
      }}
      className="inline-flex items-center justify-center rounded-full bg-[#15151D] border shrink-0 select-none"
    >
      <span
        className="font-display font-bold leading-none text-[#F2F2F5]"
        style={{ fontSize: Math.max(8, Math.round(size * 0.32)) }}
      >
        {competition.logo}
      </span>
    </span>
  );
};
