import type { RoutineDay } from './training-routine.types';

// Rutina de referencia (fit1) que se siembra en la base de datos. Solo referencia IDs del
// catálogo; nombres, GIF e instrucciones se resuelven desde exercises-dataset.
export const FIT1_ROUTINE: RoutineDay[] = [
  {
    title: 'Pecho y abdomen',
    blocks: [
      {
        sets: 4,
        rest: '40–60 s',
        note: 'Subir carga en el press',
        load: {
          mode: 'constant',
          label: 'Progresiva en el press · mismo peso en aperturas',
          exerciseModes: { '0314': 'progressive' },
        },
        exercises: [
          {
            exerciseId: '0314',
            name: 'Press inclinado con mancuernas',
            reps: '15 / 12 / 10 / 10',
          },
          {
            exerciseId: '0319',
            name: 'Aperturas en banco inclinado',
            reps: '20',
          },
        ],
      },
      {
        sets: 4,
        rest: '60–90 s',
        note: 'Máximo peso constante',
        load: { mode: 'constant', label: 'Máximo peso en todas las series' },
        exercises: [
          { exerciseId: '0025', name: 'Press plano con barra', reps: '12' },
          { exerciseId: '0596', name: 'Pec deck', reps: '20' },
        ],
      },
      {
        sets: 6,
        rest: '60–90 s',
        note: 'Máximo peso constante',
        load: { mode: 'constant', label: 'Máximo peso en todas las series' },
        exercises: [
          {
            exerciseId: '0302',
            name: 'Aperturas con mancuernas en banco declinado',
            reps: '20',
          },
          {
            exerciseId: '0158',
            name: 'Cruce de poleas altas para pectoral inferior',
            reps: '20',
            variant:
              'El GIF corresponde a la variante de apertura en polea hacia abajo',
          },
        ],
      },
      {
        sets: 7,
        rest: '30 s',
        note: 'Peso corporal',
        load: { mode: 'bodyweight', label: 'Trabajo con peso corporal' },
        exercises: [
          {
            exerciseId: '0620',
            name: 'Elevación de piernas',
            reps: 'Trabajo por tiempo; cifras pequeñas en el PDF',
          },
          {
            exerciseId: '0003',
            name: 'Laterales sentado',
            reps: 'Trabajo por tiempo',
            variant: 'El GIF muestra un giro abdominal equivalente',
          },
          {
            exerciseId: '0271',
            name: 'Crunch sobre balón',
            reps: 'Trabajo por tiempo',
          },
        ],
      },
    ],
  },
  {
    title: 'Cuádriceps y pantorrilla',
    blocks: [
      {
        sets: 5,
        rest: '60 s',
        note: 'Mismo peso',
        load: { mode: 'constant', label: 'Mismo peso en todas las series' },
        exercises: [
          {
            exerciseId: '0770',
            name: 'Sentadilla en Smith',
            reps: '20 lentas al subir y bajar',
          },
        ],
      },
      {
        sets: 5,
        rest: '60 s',
        note: 'Mismo peso',
        load: { mode: 'constant', label: 'Mismo peso en todas las series' },
        exercises: [
          {
            exerciseId: '0739',
            name: 'Prensa con pies bajos',
            reps: '20 lentas al subir y bajar',
            variant:
              'El GIF muestra prensa a 45°; el PDF indica la posición baja de los pies',
          },
        ],
      },
      {
        sets: 5,
        rest: '30 s',
        note: 'Mismo peso',
        load: { mode: 'constant', label: 'Mismo peso en todas las series' },
        exercises: [
          { exerciseId: '0585', name: 'Extensión de cuádriceps', reps: '20' },
        ],
      },
      {
        sets: 5,
        rest: '30 s',
        note: 'Mismo peso',
        load: { mode: 'constant', label: 'Mismo peso en todas las series' },
        exercises: [
          {
            exerciseId: '0585',
            name: 'Extensión de cuádriceps unilateral',
            reps: '20 por pierna',
            variant: 'El GIF es bilateral; el PDF pide una pierna a la vez',
          },
        ],
      },
      {
        sets: 6,
        rest: '40–60 s',
        note: 'Subir carga',
        load: { mode: 'progressive', label: 'Subir carga en cada serie' },
        exercises: [
          {
            exerciseId: '0594',
            name: 'Elevación de pantorrilla sentado',
            reps: '50 pesadas',
          },
          {
            exerciseId: '0605',
            name: 'Elevación de pantorrilla de pie',
            reps: '50 pesadas',
          },
        ],
      },
    ],
  },
  {
    title: 'Hombro y abdomen',
    blocks: [
      {
        sets: 4,
        rest: '60 s',
        note: 'Subir carga',
        load: { mode: 'progressive', label: 'Subir carga en cada serie' },
        exercises: [
          {
            exerciseId: '2137',
            name: 'Press Arnold',
            reps: '20 / 15 / 12 / 10',
          },
          {
            exerciseId: '0310',
            name: 'Elevaciones frontales',
            reps: '15; un lado, el otro y luego ambos',
          },
        ],
      },
      {
        sets: 4,
        rest: '60 s',
        note: 'Subir carga',
        load: { mode: 'progressive', label: 'Subir carga en cada serie' },
        exercises: [
          {
            exerciseId: '1457',
            name: 'Press militar',
            reps: '20 / 15 / 12 / 10',
          },
          {
            exerciseId: '0041',
            name: 'Elevación frontal con barra',
            reps: '15',
          },
        ],
      },
      {
        sets: 4,
        rest: '60 s',
        note: 'Subir carga',
        load: { mode: 'progressive', label: 'Subir carga en cada serie' },
        exercises: [
          {
            exerciseId: '0334',
            name: 'Elevación lateral con mancuernas',
            reps: '12 pesadas; sostener 2 s arriba',
          },
          {
            exerciseId: '0334',
            name: 'Elevación lateral corta',
            reps: '20',
            variant: 'GIF de recorrido completo; el PDF pide recorrido corto',
          },
        ],
      },
      {
        sets: 4,
        rest: '60 s',
        note: 'Subir carga',
        load: { mode: 'progressive', label: 'Subir carga en cada serie' },
        exercises: [
          {
            exerciseId: '0326',
            name: 'Aperturas posteriores en banco',
            reps: '15; sostener 2 s en la contracción',
          },
          {
            exerciseId: '0602',
            name: 'Apertura posterior en máquina',
            reps: '20 / 15 / 12 / 10',
          },
        ],
      },
      {
        sets: 7,
        rest: '30 s',
        note: 'Peso corporal',
        load: { mode: 'bodyweight', label: 'Trabajo con peso corporal' },
        exercises: [
          {
            exerciseId: '2429',
            name: 'Crunch en V',
            reps: '40 s',
            variant: 'Demostración aproximada de flexión abdominal',
          },
          { exerciseId: '0459', name: 'Patadas alternadas', reps: '40 s' },
          {
            exerciseId: '2135',
            name: 'Plancha isométrica',
            reps: '40 s',
            variant: 'GIF con carga; el PDF muestra plancha sin carga',
          },
        ],
      },
    ],
  },
  {
    title: 'Bíceps, tríceps y pantorrilla',
    blocks: [
      {
        sets: 4,
        rest: '60–90 s',
        note: 'Subir carga en el curl con mancuerna',
        load: {
          mode: 'constant',
          label: 'Progresiva en curl con mancuerna · mismo peso en polea',
          exerciseModes: { '0285': 'progressive' },
        },
        exercises: [
          {
            exerciseId: '0285',
            name: 'Curl de bíceps con mancuernas',
            reps: '20 / 15 / 12 / 10 por brazo',
          },
          {
            exerciseId: '0868',
            name: 'Curl de bíceps en polea',
            reps: '15; sostener 2 s en la contracción',
          },
        ],
      },
      {
        sets: 4,
        rest: '40–60 s',
        note: 'Carga constante',
        load: { mode: 'constant', label: 'Mismo peso en todas las series' },
        exercises: [
          {
            exerciseId: '0372',
            name: 'Curl predicador',
            reps: 'M.T.U.T. · 2 repeticiones con subida de 10 s y 3 rápidas; repetir la secuencia 3 veces por serie',
          },
          {
            exerciseId: '0298',
            name: 'Curl martillo hacia adentro',
            reps: '15 por brazo',
          },
        ],
      },
      {
        sets: 4,
        rest: '40–60 s',
        note: 'Subir carga',
        load: { mode: 'progressive', label: 'Subir carga en cada serie' },
        exercises: [
          {
            exerciseId: '0060',
            name: 'Rompecráneos',
            reps: '20 / 15 / 12 / 10',
          },
          {
            exerciseId: '0207',
            name: 'Extensión invertida en polea con barra',
            reps: '20 / 20 / 15 / 15 pesadas',
          },
        ],
      },
      {
        sets: 4,
        rest: '40–60 s',
        note: 'Subir carga',
        load: { mode: 'progressive', label: 'Subir carga en cada serie' },
        exercises: [
          {
            exerciseId: '0194',
            name: 'Extensión sobre la cabeza con mancuerna',
            reps: '20 / 15 / 12 / 10',
            variant: 'GIF de extensión sobre la cabeza en polea',
          },
          {
            exerciseId: '1723',
            name: 'Extensión individual en polea',
            reps: '15; sostener 1 s en extensión',
          },
        ],
      },
      {
        sets: 6,
        rest: '30 s',
        note: 'Peso corporal',
        load: { mode: 'bodyweight', label: 'Trabajo con peso corporal' },
        exercises: [
          { exerciseId: '0129', name: 'Fondos de tríceps', reps: '15' },
        ],
      },
      {
        sets: 6,
        rest: '40–60 s',
        note: 'Subir carga',
        load: { mode: 'progressive', label: 'Subir carga en cada serie' },
        exercises: [
          {
            exerciseId: '0594',
            name: 'Elevación de pantorrilla sentado',
            reps: '50 pesadas',
          },
          {
            exerciseId: '0605',
            name: 'Elevación de pantorrilla de pie',
            reps: '50 pesadas',
          },
        ],
      },
    ],
  },
  {
    title: 'Femoral, aductor y abductor',
    blocks: [
      {
        sets: 5,
        rest: '30 s',
        note: 'Barra sin discos',
        load: { mode: 'fixed', label: 'Barra sin discos' },
        exercises: [
          { exerciseId: '0032', name: 'Peso muerto con barra', reps: '20' },
        ],
      },
      {
        sets: 5,
        rest: '30 s',
        note: 'Mismo peso',
        load: { mode: 'constant', label: 'Mismo peso en todas las series' },
        exercises: [
          { exerciseId: '0586', name: 'Curl femoral acostado', reps: '20' },
        ],
      },
      {
        sets: 5,
        rest: '30 s',
        note: 'Mismo peso',
        load: { mode: 'constant', label: 'Mismo peso en todas las series' },
        exercises: [
          {
            exerciseId: '0582',
            name: 'Curl femoral unilateral',
            reps: '20 por pierna',
            variant: 'Demostración de curl unilateral en máquina',
          },
        ],
      },
      {
        sets: 5,
        rest: '30 s',
        note: 'Mismo peso',
        load: { mode: 'constant', label: 'Mismo peso en todas las series' },
        exercises: [
          {
            exerciseId: '0739',
            name: 'Prensa con pies altos',
            reps: '20',
            variant:
              'El GIF muestra prensa a 45°; el PDF indica la posición alta de los pies',
          },
        ],
      },
      {
        sets: 5,
        rest: '40–60 s',
        note: 'Mismo peso',
        load: { mode: 'constant', label: 'Mismo peso en todas las series' },
        exercises: [
          {
            exerciseId: '0598',
            name: 'Aducción de cadera en máquina',
            reps: '20; sostener 2 s en la contracción',
          },
        ],
      },
    ],
  },
  {
    title: 'Espalda, trapecio y abdomen',
    blocks: [
      {
        sets: 4,
        rest: '40 s',
        note: 'Subir carga en el remo',
        load: {
          mode: 'bodyweight',
          label: 'Progresiva en remo · peso corporal en dominadas',
          exerciseModes: { '0027': 'progressive' },
        },
        exercises: [
          {
            exerciseId: '0027',
            name: 'Remo con barra',
            reps: '20 / 15 / 12 / 10',
          },
          { exerciseId: '0652', name: 'Dominadas', reps: '12' },
        ],
      },
      {
        sets: 4,
        rest: '40–60 s',
        note: 'Subir carga',
        load: { mode: 'progressive', label: 'Subir carga en cada serie' },
        exercises: [
          {
            exerciseId: '0150',
            name: 'Jalón en polea con agarre abierto',
            reps: '15 / 15 / 12 / 8; sostener abajo 2 s',
          },
          {
            exerciseId: '2616',
            name: 'Jalón en polea con agarre cerrado',
            reps: '20 rápidas',
          },
        ],
      },
      {
        sets: 4,
        rest: '60 s',
        note: 'Carga constante',
        load: { mode: 'constant', label: 'Mismo peso en todas las series' },
        exercises: [
          {
            exerciseId: '0180',
            name: 'Remo en máquina',
            reps: 'M.T.U.T. · 2 repeticiones con subida de 10 s y 3 rápidas; repetir la secuencia 3 veces por serie',
            variant: 'GIF de remo sentado en polea',
          },
          {
            exerciseId: '0292',
            name: 'Remo unilateral',
            reps: '15 por brazo',
            variant: 'El PDF muestra un remo unilateral; GIF con mancuerna',
          },
        ],
      },
      {
        sets: 4,
        rest: '90 s',
        note: 'Carga constante',
        load: { mode: 'constant', label: 'Mismo peso en todas las series' },
        exercises: [
          {
            exerciseId: '0220',
            name: 'Encogimientos en polea',
            reps: '12 pesadas / 20 sosteniendo 2 s en la contracción',
          },
        ],
      },
      {
        sets: 7,
        rest: '30 s',
        note: 'Peso corporal',
        load: { mode: 'bodyweight', label: 'Trabajo con peso corporal' },
        exercises: [
          {
            exerciseId: '0620',
            name: 'Elevación de piernas',
            reps: 'Trabajo por tiempo; cifras pequeñas en el PDF',
          },
          {
            exerciseId: '0003',
            name: 'Laterales sentado',
            reps: 'Trabajo por tiempo',
            variant: 'El GIF muestra un giro abdominal equivalente',
          },
          {
            exerciseId: '0271',
            name: 'Crunch sobre balón',
            reps: 'Trabajo por tiempo',
          },
        ],
      },
    ],
  },
];
