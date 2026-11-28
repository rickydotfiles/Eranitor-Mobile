import type { MateriaResponse } from '../api/types';

export interface DistributionEntry {
  materiaId: number;
  nomeMateria: string;
  dificuldade: number;
  horasSugeridas: number;
}

/**
 * Exact reimplementation of the backend's distribution algorithm
 * (proportional to difficulty, largest remainder, ties by id ASC).
 */
export function distributeHours(totalHours: number, subjects: MateriaResponse[]): DistributionEntry[] {
  const active = subjects.filter((subject) => subject.ativa);
  if (active.length === 0 || totalHours <= 0) return [];

  const sumWeights = active.reduce((acc, subject) => acc + subject.dificuldade, 0);
  if (sumWeights <= 0) return [];

  const rows = active.map((subject) => {
    const numerator = totalHours * subject.dificuldade;
    const base = Math.floor(numerator / sumWeights);
    return {
      materiaId: subject.idMateria,
      nomeMateria: subject.nome,
      dificuldade: subject.dificuldade,
      horasSugeridas: base,
      remainder: numerator % sumWeights,
    };
  });

  let missing = totalHours - rows.reduce((acc, row) => acc + row.horasSugeridas, 0);
  const ordered = [...rows].sort((a, b) => {
    if (b.remainder !== a.remainder) return b.remainder - a.remainder;
    return a.materiaId - b.materiaId;
  });

  let index = 0;
  while (missing > 0 && ordered.length > 0) {
    ordered[index % ordered.length].horasSugeridas += 1;
    index += 1;
    missing -= 1;
  }

  return rows
    .map(({ remainder: _remainder, ...row }) => row)
    .sort((a, b) => a.nomeMateria.localeCompare(b.nomeMateria, 'pt-BR', { sensitivity: 'base' }));
}
