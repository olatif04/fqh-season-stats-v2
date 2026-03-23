import type { Entry, Game, SeasonStat, Team } from './types';

export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function safeNumber(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function formatDate(value: string): string {
  if (!value) return 'No date';
  const d = new Date(`${value}T12:00:00`);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function emptyEntry(team: Team = 'Red', role: 'player' | 'goalie' = 'player'): Entry {
  return {
    id: uid(),
    name: '',
    team,
    role,
    goals: 0,
    assists: 0,
  };
}

export function sumTeamPlayerGoals(rows: Entry[], team: Team): number {
  return rows
    .filter((row) => row.team === team && row.role === 'player')
    .reduce((sum, row) => sum + safeNumber(row.goals), 0);
}

export function goalieGamePoints(row: Entry, redScore: number, blueScore: number): number {
  const assists = safeNumber(row.assists);
  const won = row.team === 'Red' ? redScore > blueScore : blueScore > redScore;
  const diff = won ? Math.abs(redScore - blueScore) : 0;
  return 5 + assists + diff;
}

export function computeSeasonStats(games: Game[]): SeasonStat[] {
  const byName = new Map<string, Omit<SeasonStat, 'ppg'>>();

  for (const game of games) {
    const redScore = safeNumber(game.redScore);
    const blueScore = safeNumber(game.blueScore);

    for (const row of game.entries || []) {
      const name = (row.name || '').trim();
      if (!name) continue;

      if (!byName.has(name)) {
        byName.set(name, {
          name,
          playerGames: 0,
          goals: 0,
          assists: 0,
          points: 0,
          goaliePlayed: 0,
          goalieWins: 0,
          goalieLosses: 0,
          appearances: 0,
        });
      }

      const current = byName.get(name)!;
      current.appearances += 1;

      if (row.role === 'goalie') {
        current.goaliePlayed += 1;
        current.assists += safeNumber(row.assists);
        current.points += goalieGamePoints(row, redScore, blueScore);
        const didWin = row.team === 'Red' ? redScore > blueScore : blueScore > redScore;
        const didLose = row.team === 'Red' ? redScore < blueScore : blueScore < redScore;
        if (didWin) current.goalieWins += 1;
        if (didLose) current.goalieLosses += 1;
      } else {
        const goals = safeNumber(row.goals);
        const assists = safeNumber(row.assists);
        current.playerGames += 1;
        current.goals += goals;
        current.assists += assists;
        current.points += goals + assists;
      }
    }
  }

  return Array.from(byName.values())
    .map((row) => ({
      ...row,
      ppg: row.appearances > 0 ? (row.points / row.appearances).toFixed(2) : '0.00',
    }))
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalieWins !== a.goalieWins) return b.goalieWins - a.goalieWins;
      return a.name.localeCompare(b.name);
    });
}
