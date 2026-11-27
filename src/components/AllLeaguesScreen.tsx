import React from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { getCompetitionRoundLabel, getCompetitionsGroupedByCountry } from '../data/footballData';
import type { CompetitionId } from '../types/football';
import { LeagueEmblem } from './Crests';

interface AllLeaguesScreenProps {
  onBack: () => void;
  onSelectLeague: (competitionId: CompetitionId, focusId: string) => void;
}

export const AllLeaguesScreen: React.FC<AllLeaguesScreenProps> = ({ onBack, onSelectLeague }) => {
  const groups = getCompetitionsGroupedByCountry();

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          data-nav-focusable="true"
          onClick={onBack}
          aria-label="Back"
          className="min-h-[44px] min-w-[44px] rounded-xl bg-[#0B0B10] border border-[#24242E] flex items-center justify-center text-[#F2F2F5] hover:bg-[#15151D] cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div>
          <h1 className="font-display text-xl sm:text-2xl lg:text-[28px] font-bold tracking-tight text-[#F2F2F5]">
            All leagues
          </h1>
          <p className="text-xs sm:text-sm text-[#9A9AA8]">Competitions grouped by country</p>
        </div>
      </div>

      <div className="space-y-7">
        {groups.map((group, gIdx) => (
          <section key={group.country} className="space-y-3">
            <h2 className="font-display text-sm sm:text-base font-bold text-[#9A9AA8] border-b border-[#24242E] pb-2">
              {group.country}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {group.competitions.map((comp, lIdx) => {
                const focusId = `all-leagues-${comp.id}`;
                return (
                  <button
                    key={comp.id}
                    type="button"
                    data-nav-focusable="true"
                    data-focus-id={focusId}
                    data-nav-default={gIdx === 0 && lIdx === 0 ? 'true' : undefined}
                    onClick={() => onSelectLeague(comp.id, focusId)}
                    className="group min-h-[68px] rounded-2xl border border-[#24242E] bg-[#0B0B10] px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#15151D] hover:border-[#B82FAA] cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <LeagueEmblem competition={comp} size={36} />
                      <div className="min-w-0">
                        <div className="font-display font-bold text-sm sm:text-base text-[#F2F2F5] truncate">
                          {comp.name}
                        </div>
                        <div className="text-xs text-[#9A9AA8] truncate">
                          {getCompetitionRoundLabel(comp)}
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#9A9AA8] group-hover:text-[#FF3DF0] shrink-0" />
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
