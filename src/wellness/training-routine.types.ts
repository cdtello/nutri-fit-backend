export type RoutineExercise = {
  exerciseId: string;
  name: string;
  reps: string;
  variant?: string;
};

export type RoutineLoadMode =
  | 'progressive'
  | 'constant'
  | 'bodyweight'
  | 'fixed';

export type RoutineLoadPrescription = {
  mode: RoutineLoadMode;
  label: string;
  exerciseModes?: Record<string, RoutineLoadMode>;
};

export type RoutineBlock = {
  sets: number;
  rest: string;
  note: string;
  load: RoutineLoadPrescription;
  exercises: RoutineExercise[];
};

export type RoutineDay = {
  title: string;
  blocks: RoutineBlock[];
};
