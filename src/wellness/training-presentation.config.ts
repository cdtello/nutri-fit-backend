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
        label: 'Smart HIT · caminadora',
        machine: 'treadmill',
      },
    ],
    intensities: [
      { value: 'low', label: 'Baja' },
      { value: 'moderate', label: 'Moderada' },
      { value: 'high', label: 'Alta' },
    ],
    hitLevels: [0, 1, 2, 3, 4, 5],
    hitDurations: [10, 15, 25],
    efforts: [
      { color: 'green', face: '🙂', label: 'Fácil' },
      { color: 'blue', face: '😊', label: 'Moderado' },
      { color: 'yellow', face: '😐', label: 'Medio alto' },
      { color: 'orange', face: '😣', label: 'Intenso' },
      { color: 'red', face: '🥵', label: 'Máximo' },
    ],
    descriptions: {
      hiit: 'Programa Smart HIT oficial de Smart Fit Colombia para caminadora, con niveles 0 a 5 y velocidades por minuto.',
      standard:
        'Mantiene un esfuerzo uniforme. Es más fácil de sostener y controlar durante sesiones largas.',
    },
  },
} as const;
