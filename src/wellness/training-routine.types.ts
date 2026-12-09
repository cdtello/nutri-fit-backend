export type RoutineExercise = {
  exerciseId: string;
  name: string;
  reps: string;
  variant?: string;
};

export type RoutineBlock = {
  sets: number;
  rest: string;
  note: string;
  exercises: RoutineExercise[];
};

export type RoutineDay = {
  title: string;
  blocks: RoutineBlock[];
};
