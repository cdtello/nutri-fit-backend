import type { RoutineLoadMode } from './training-routine.types';

export const TRAINING_PRESENTATION = {
  defaults: { restSeconds: 60 },
  blockLabels: {
    single: '',
    superset: 'Biserie',
    triset: 'Triserie',
  },
  loadModes: [
    {
      value: 'progressive',
      label: 'Peso progresivo',
      advantage:
        'Empieza con una carga manejable y aumenta por serie. Facilita el calentamiento específico y permite terminar con una serie pesada sin comenzar al máximo.',
    },
    {
      value: 'constant',
      label: 'Peso máximo constante',
      advantage:
        'Mantiene el mismo peso de trabajo en todas las series. Ayuda a medir el volumen total y comparar con claridad si puedes completar más repeticiones con la misma carga.',
    },
    {
      value: 'bodyweight',
      label: 'Peso corporal',
      advantage:
        'Prioriza control, estabilidad y calidad del movimiento sin añadir carga externa.',
    },
    {
      value: 'fixed',
      label: 'Carga fija indicada',
      advantage:
        'Conserva una instrucción concreta de la rutina, por ejemplo usar solamente la barra o una resistencia determinada.',
    },
  ] satisfies Array<{
    value: RoutineLoadMode;
    label: string;
    advantage: string;
  }>,
  cardio: {
    modes: [
      { value: 'standard', label: 'Cardio estándar' },
      {
        value: 'hiit',
        label: 'Cardio HIIT · caminadora',
        machine: 'treadmill',
      },
    ],
    intensities: [
      { value: 'low', label: 'Baja' },
      { value: 'moderate', label: 'Moderada' },
      { value: 'high', label: 'Alta' },
    ],
    hitLevels: [
      { value: 1, color: 'green', face: '🙂', label: 'Fácil' },
      { value: 2, color: 'blue', face: '😊', label: 'Moderado' },
      { value: 3, color: 'yellow', face: '😐', label: 'Medio alto' },
      { value: 4, color: 'orange', face: '😣', label: 'Intenso' },
      { value: 5, color: 'red', face: '🥵', label: 'Máximo' },
    ],
    hitDurations: [10, 15, 25],
    descriptions: {
      hiit: 'Alterna ritmos de recuperación y esfuerzo. Elige el nivel que mejor represente tu capacidad actual.',
      standard:
        'Mantiene un esfuerzo uniforme. Es más fácil de sostener y controlar durante sesiones largas.',
    },
  },
} as const;
