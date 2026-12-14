import { Injectable, NotFoundException } from '@nestjs/common';
import { createReadStream, existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import type {
  RoutineBlock,
  RoutineDay,
  RoutineLoadMode,
} from './training-routine.types';
import type {
  CardioHitLevel,
  CardioIntensity,
  CardioMode,
  TrainingPreferences,
} from './training-preferences.types';
import { CARDIO_HIIT_EFFORT, CARDIO_HIIT_PROGRAMS } from './smart-hit-programs';
import { exercisePresentation } from './exercise-presentation.config';

type ExerciseRecord = {
  id: string;
  name: string;
  body_part: string;
  equipment: string;
  target: string;
  instructions: Record<string, string>;
  instruction_steps: Record<string, string[]>;
  gif: string;
};

type SessionTemplate = {
  title: string;
  focuses: string[];
  cardio?: boolean;
  recovery?: boolean;
  exerciseIds?: string[];
  pairedIds?: string[];
  pyramidId?: string;
  tempoId?: string;
};

const splits: Record<number, SessionTemplate[]> = {
  1: [
    {
      title: 'Cuerpo completo',
      focuses: ['upper legs', 'chest', 'back', 'shoulders', 'upper arms'],
    },
  ],
  2: [
    {
      title: 'Tren inferior',
      focuses: ['quads', 'hamstrings', 'glutes', 'lower legs'],
    },
    {
      title: 'Tren superior',
      focuses: ['chest', 'back', 'shoulders', 'biceps', 'triceps'],
    },
  ],
  3: [
    {
      title: 'Empuje · pecho, hombros y tríceps',
      focuses: ['chest', 'chest', 'shoulders', 'triceps'],
    },
    {
      title: 'Tirón · espalda y bíceps',
      focuses: ['back', 'back', 'shoulders', 'biceps'],
    },
    {
      title: 'Piernas y glúteos',
      focuses: ['quads', 'hamstrings', 'glutes', 'lower legs'],
    },
  ],
  4: [
    {
      title: 'Tren inferior A · cuádriceps',
      focuses: ['quads', 'quads', 'hamstrings', 'lower legs'],
    },
    {
      title: 'Tren superior A · empuje',
      focuses: ['chest', 'chest', 'shoulders', 'triceps'],
    },
    {
      title: 'Tren inferior B · glúteos y femoral',
      focuses: ['hamstrings', 'glutes', 'glutes', 'lower legs'],
    },
    {
      title: 'Tren superior B · tirón',
      focuses: ['back', 'back', 'shoulders', 'biceps'],
    },
  ],
  5: [
    {
      title: 'Empuje · pecho, hombros y tríceps',
      focuses: ['chest', 'chest', 'shoulders', 'triceps'],
    },
    {
      title: 'Tirón · espalda y bíceps',
      focuses: ['back', 'back', 'shoulders', 'biceps'],
    },
    {
      title: 'Piernas · cuádriceps',
      focuses: ['quads', 'quads', 'hamstrings', 'lower legs'],
    },
    {
      title: 'Tren superior completo',
      focuses: ['chest', 'back', 'shoulders', 'biceps', 'triceps'],
    },
    {
      title: 'Piernas · glúteos y femoral',
      focuses: ['hamstrings', 'glutes', 'glutes', 'lower legs'],
    },
  ],
  6: [
    { title: 'Empuje A', focuses: ['chest', 'chest', 'shoulders', 'triceps'] },
    { title: 'Tirón A', focuses: ['back', 'back', 'shoulders', 'biceps'] },
    {
      title: 'Piernas A',
      focuses: ['quads', 'quads', 'hamstrings', 'lower legs'],
    },
    {
      title: 'Empuje B',
      focuses: ['chest', 'shoulders', 'shoulders', 'triceps'],
    },
    { title: 'Tirón B', focuses: ['back', 'back', 'biceps', 'shoulders'] },
    {
      title: 'Piernas B',
      focuses: ['hamstrings', 'glutes', 'glutes', 'lower legs'],
    },
  ],
  7: [
    { title: 'Empuje A', focuses: ['chest', 'chest', 'shoulders', 'triceps'] },
    { title: 'Tirón A', focuses: ['back', 'back', 'shoulders', 'biceps'] },
    {
      title: 'Piernas A',
      focuses: ['quads', 'quads', 'hamstrings', 'lower legs'],
    },
    {
      title: 'Empuje B',
      focuses: ['chest', 'shoulders', 'shoulders', 'triceps'],
    },
    { title: 'Tirón B', focuses: ['back', 'back', 'biceps', 'shoulders'] },
    {
      title: 'Piernas B',
      focuses: ['hamstrings', 'glutes', 'glutes', 'lower legs'],
    },
    { title: 'Recuperación activa', focuses: ['cardio'], recovery: true },
  ],
};

const parseRestSeconds = (rest: string) => {
  const values = rest.match(/\d+/g)?.map(Number) ?? [];
  return values.length ? Math.max(...values) : undefined;
};

const warmupMinutesByIntensity: Record<string, number> = {
  light: 10,
  moderate: 12,
  intense: 15,
};

const calorieRange = (calories: number) => ({
  min: Math.round(calories * 0.85),
  max: Math.round(calories * 1.15),
});

const curatedIds: Record<string, string[]> = {
  quads: ['0739', '0585', '0743', '0755'],
  hamstrings: ['0586', '0599', '0157', '0196'],
  glutes: ['0597', '0196', '0768', '2286'],
  biceps: ['0868', '0165', '0195', '0190'],
  triceps: ['0200', '0201', '0194', '0019'],
  'upper legs': [
    '0739',
    '0585',
    '0586',
    '0597',
    '0599',
    '0743',
    '0755',
    '0768',
    '0157',
    '0196',
  ],
  'lower legs': ['0594', '0605', '0738', '1391', '0773'],
  chest: ['0577', '1299', '0596', '0155', '2144', '0748'],
  back: ['2330', '0180', '0861', '0673', '0213', '0017'],
  shoulders: ['0603', '0584', '0602', '0219', '0178', '0765'],
  'upper arms': ['0868', '0165', '0200', '0201', '0194', '0019'],
  waist: ['1452', '0595', '0175', '0874', '0212', '0600'],
  cardio: ['3666', '2138', '2141', '0798'],
};

const spanishNames: Record<string, string> = {
  '0662': 'Flexiones de pecho',
  '0314': 'Press inclinado con mancuernas',
  '0620': 'Elevación de piernas acostado',
  '0292': 'Remo a una mano con mancuerna',
  '1760': 'Sentadilla goblet con mancuerna',
  '3470': 'Zancada hacia adelante',
  '1459': 'Peso muerto rumano con mancuernas',
  '3561': 'Marcha en puente de glúteos',
  '1460': 'Zancadas caminando',
  '3236': 'Empuje de cadera con banda',
  '1373': 'Elevación de pantorrillas de pie',
  '0417': 'Elevación de pantorrillas con mancuernas',
  '1490': 'Elevación de pantorrillas en escalón',
  '0999': 'Elevación unilateral de pantorrilla con banda',
  '3211': 'Flexiones apoyando las rodillas',
  '3785': 'Flexiones inclinadas en caja',
  '3216': 'Flexión con toque de pecho',
  '0025': 'Press de banca con barra',
  '0293': 'Remo inclinado con mancuernas',
  '0499': 'Remo invertido',
  '2330': 'Jalón al pecho en polea',
  '2300': 'Remo invertido con rodillas flexionadas',
  '0405': 'Press de hombros sentado con mancuernas',
  '0361': 'Press de hombro a una mano',
  '0997': 'Press de hombros con banda',
  '0285': 'Curl alterno de bíceps',
  '0968': 'Curl alterno de bíceps con banda',
  '0018': 'Extensión de tríceps de pie',
  '0998': 'Extensión lateral de tríceps con banda',
  '0259': 'Flexión cerrada para tríceps',
  '0276': 'Dead bug',
  '0464': 'Plancha frontal con giro',
  '3239': 'Plancha de rodillas con toque de hombros',
  '0003': 'Abdominal bicicleta',
  '3544': 'Plancha lateral inclinada',
  '1160': 'Burpees',
  '2612': 'Saltar la cuerda',
  '3636': 'Rodillas altas contra la pared',
  '2138': 'Bicicleta estática',
  '2141': 'Caminata en elíptica',
  '3666': 'Caminata inclinada en caminadora',
  '0739': 'Prensa de piernas a 45°',
  '0585': 'Extensión de piernas en máquina',
  '0577': 'Press de pecho en máquina',
  '0673': 'Jalón al pecho en máquina',
  '0748': 'Press de banca en máquina Smith',
  '0586': 'Curl femoral acostado',
  '0597': 'Abducción de cadera en máquina',
  '0599': 'Curl femoral sentado',
  '0743': 'Sentadilla hack',
  '0755': 'Sentadilla hack en Smith',
  '0768': 'Sentadilla búlgara en Smith',
  '0157': 'Peso muerto en polea',
  '0196': 'Pull-through en polea',
  '0594': 'Elevación de pantorrillas sentado',
  '0605': 'Elevación de pantorrillas de pie en máquina',
  '0738': 'Pantorrillas en prensa 45°',
  '1391': 'Pantorrillas en prensa',
  '0773': 'Pantorrillas de pie en Smith',
  '1299': 'Press inclinado de pecho en máquina',
  '0596': 'Aperturas de pecho en máquina',
  '0155': 'Cruce de poleas para pecho',
  '2144': 'Press de pecho sentado en polea',
  '0180': 'Remo sentado en polea baja',
  '0861': 'Remo sentado en polea',
  '0213': 'Remo alto sentado en polea',
  '0017': 'Dominada asistida en máquina',
  '0603': 'Press de hombros en máquina',
  '0584': 'Elevación lateral en máquina',
  '0602': 'Apertura posterior en máquina',
  '0219': 'Press de hombros en polea',
  '0178': 'Elevación lateral en polea',
  '0765': 'Press de hombros sentado en Smith',
  '0868': 'Curl de bíceps en polea',
  '0165': 'Curl martillo con cuerda',
  '0200': 'Extensión de tríceps con cuerda',
  '0201': 'Extensión de tríceps en polea',
  '0194': 'Extensión de tríceps sobre la cabeza con cuerda',
  '0019': 'Fondos de tríceps asistidos',
  '1452': 'Abdominales en máquina',
  '0595': 'Crunch sentado en máquina',
  '0175': 'Crunch de rodillas en polea',
  '0874': 'Crunch de pie con cuerda',
  '0212': 'Crunch sentado en polea',
  '0600': 'Elevación de piernas y crunch en máquina',
  '0796': 'Despliegue abdominal de pie con rodillo',
  '0857': 'Despliegue abdominal con rodillo',
};

const gymEquipment = [
  'leverage machine',
  'sled machine',
  'smith machine',
  'cable',
  'stationary bike',
  'elliptical machine',
  'dumbbell',
  'barbell',
  'body weight',
  'wheel roller',
];
const cardioIds: Record<string, string> = {
  treadmill: '3666',
  bike: '2138',
  elliptical: '2141',
  stairs: '2311',
};

const cardioLabels: Record<string, string> = {
  treadmill: 'Caminadora inclinada',
  bike: 'Bicicleta estática',
  elliptical: 'Elíptica',
  stairs: 'Escaladora',
};

const cardioTargets: Record<
  string,
  Record<CardioIntensity, { easy: string; steady: string; hard: string }>
> = {
  treadmill: {
    low: { easy: '4 km/h', steady: '5 km/h', hard: '6.5 km/h' },
    moderate: { easy: '4.5 km/h', steady: '6 km/h', hard: '9 km/h' },
    high: { easy: '5 km/h', steady: '7.5 km/h', hard: '11 km/h' },
  },
  bike: {
    low: {
      easy: '55 rpm · nivel 2',
      steady: '65 rpm · nivel 3',
      hard: '75 rpm · nivel 5',
    },
    moderate: {
      easy: '60 rpm · nivel 3',
      steady: '75 rpm · nivel 5',
      hard: '90 rpm · nivel 7',
    },
    high: {
      easy: '65 rpm · nivel 4',
      steady: '85 rpm · nivel 7',
      hard: '105 rpm · nivel 10',
    },
  },
  elliptical: {
    low: { easy: 'nivel 2', steady: 'nivel 4', hard: 'nivel 6' },
    moderate: { easy: 'nivel 3', steady: 'nivel 6', hard: 'nivel 9' },
    high: { easy: 'nivel 4', steady: 'nivel 8', hard: 'nivel 12' },
  },
  stairs: {
    low: { easy: 'nivel 2', steady: 'nivel 4', hard: 'nivel 6' },
    moderate: { easy: 'nivel 3', steady: 'nivel 6', hard: 'nivel 9' },
    high: { easy: 'nivel 4', steady: 'nivel 8', hard: 'nivel 12' },
  },
};

@Injectable()
export class ExerciseCatalogService {
  private readonly dataRoot = join(process.cwd(), 'assets', 'exercises');
  private readonly gifRoot = join(process.cwd(), 'exercises');
  private readonly gifCategories = this.loadGifCategories();
  private readonly exercises: ExerciseRecord[] = JSON.parse(
    readFileSync(join(this.dataRoot, 'exercises.json'), 'utf8'),
  ) as ExerciseRecord[];

  buildPlan(
    days: number,
    type: string,
    intensity: string,
    minutes: number,
    weightKg: number,
    cardioMachine = 'treadmill',
    customIds?: string[][],
  ) {
    if (type === 'none' || days === 0) return [];
    const templates = splits[Math.min(7, Math.max(1, days))];
    const used = new Set<string>();
    return templates.map((template, dayIndex) => {
      const recovery = template.recovery === true && type !== 'cardio';
      const sessionIntensity = recovery ? 'light' : intensity;
      const warmupMinutes = warmupMinutesByIntensity[sessionIntensity] ?? 12;
      const cardioOnly = type === 'cardio' || recovery;
      const cardioFocused = template.cardio === true;
      const customExercises = (customIds?.[dayIndex] ?? [])
        .map((id) => this.exercises.find((item) => item.id === id))
        .filter((item): item is ExerciseRecord => Boolean(item));
      const machineId = cardioIds[cardioMachine];
      const cardio =
        cardioOnly || cardioFocused || (type === 'mixed' && machineId)
          ? (customExercises.find((item) => item.body_part === 'cardio') ??
            this.exercises.find(
              (item) => item.id === (machineId ?? cardioIds.treadmill),
            ))
          : undefined;
      const cardioMinutes = cardio
        ? recovery
          ? Math.min(40, minutes)
          : cardioFocused
            ? Math.min(45, Math.round(minutes * 0.75))
            : cardioOnly
              ? Math.min(45, minutes)
              : Math.min(30, Math.round(minutes / 3))
        : 0;
      const durationMinutes = cardioOnly
        ? cardioMinutes
        : cardioFocused
          ? Math.min(minutes, cardioMinutes + 20)
          : minutes;
      const strengthMinutes = durationMinutes - cardioMinutes;
      const coreDays = new Set(
        days <= 2
          ? [0]
          : days <= 4
            ? [0, days - 1]
            : [0, Math.floor(days / 2), days - 1],
      );
      const focuses = [
        ...template.focuses,
        ...(coreDays.has(dayIndex) ? ['waist'] : []),
      ];
      const strengthCount = Math.min(
        5,
        Math.max(1, Math.floor((strengthMinutes - 5) / 9)),
      );
      const customStrength = customExercises.filter(
        (item) => item.body_part !== 'cardio',
      );
      const referenceExercises = (template.exerciseIds ?? [])
        .map((id) => this.exercises.find((item) => item.id === id && item.gif))
        .filter((item): item is ExerciseRecord => Boolean(item));
      const count = cardioFocused
        ? Math.min(3, Math.max(1, Math.floor(strengthMinutes / 6)))
        : strengthCount;
      const chosen = cardioOnly
        ? []
        : customStrength.length
          ? customStrength.slice(0, count)
          : referenceExercises.length
            ? referenceExercises.slice(0, count)
            : Array.from({ length: strengthCount }, (_, index) =>
                this.pick(
                  focuses[index % focuses.length],
                  used,
                  dayIndex + index,
                ),
              );
      if (cardio) chosen.push(cardio);
      const strengthMet =
        { light: 3, moderate: 3.5, intense: 6 }[sessionIntensity] ?? 3.5;
      const cardioMet = cardioOnly
        ? ({ light: 4, moderate: 5, intense: 9 }[sessionIntensity] ?? 5)
        : 5;
      const strengthCalories = Math.round(
        ((strengthMet - 1) * strengthMinutes * weightKg) / 60,
      );
      const cardioCalories = Math.round(
        ((cardioMet - 1) * cardioMinutes * weightKg) / 60,
      );
      const warmupCalories = Math.round((2 * warmupMinutes * weightKg) / 60);
      const calories = strengthCalories + cardioCalories + warmupCalories;
      const series =
        strengthMinutes < 35 || sessionIntensity === 'light' ? 2 : 3;
      const requestedPair = template.pairedIds ?? [];
      const pairStart =
        requestedPair.length > 1
          ? chosen.findIndex((exercise) => exercise.id === requestedPair[0])
          : -1;
      const block =
        sessionIntensity !== 'light' &&
        pairStart >= 0 &&
        requestedPair.every((id, index) => chosen[pairStart + index]?.id === id)
          ? {
              exerciseIds: requestedPair,
              rounds: 2,
              restSeconds: cardioFocused ? 45 : 60,
            }
          : undefined;
      const exercises = chosen.map((exercise) => {
        const isCardio = exercise.body_part === 'cardio';
        const isPyramid =
          exercise.id === template.pyramidId &&
          sessionIntensity === 'intense' &&
          strengthMinutes >= 50;
        const timed = ['3239', '3544'].includes(exercise.id);
        const sets = isCardio
          ? undefined
          : block?.exerciseIds.includes(exercise.id)
            ? block.rounds
            : timed
              ? 2
              : isPyramid
                ? 4
                : series;
        const repetitions = isCardio
          ? `${cardioMinutes} min`
          : timed
            ? '30–40 s'
            : isPyramid
              ? '20 / 15 / 12 / 10'
              : sessionIntensity === 'light'
                ? '12–15'
                : '8–12';
        return {
          sets,
          repetitions,
          id: exercise.id,
          name: spanishNames[exercise.id] ?? exercise.name,
          bodyPart: exercise.body_part,
          ...exercisePresentation(exercise.body_part, exercise.equipment),
          target: exercise.target,
          equipment: exercise.equipment,
          technique: isPyramid
            ? 'Pirámide ascendente · sube la carga con control en cada serie'
            : exercise.id === template.tempoId
              ? 'Tempo controlado · pausa 2 s en la contracción'
              : undefined,
          prescription: isCardio
            ? `${cardioMinutes} min · ${recovery ? 'ritmo suave' : cardioFocused ? 'ritmo moderado · un solo bloque' : cardioOnly ? 'ajusta el ritmo al esfuerzo indicado' : 'ritmo moderado después de la fuerza'}`
            : timed
              ? `${sets} series de ${repetitions}`
              : `${sets} series · ${repetitions} repeticiones`,
          restSeconds:
            exercise.body_part === 'cardio'
              ? undefined
              : exercise.body_part === 'waist'
                ? 45
                : 90,
          instructions: exercise.instruction_steps.es ?? [
            exercise.instructions.es ?? exercise.instructions.en,
          ],
          imageUrl: `/api/wellness/exercise-media/${exercise.gif}`,
          gifUrl: `/api/wellness/exercise-media/${exercise.gif}`,
        };
      });

      return {
        block,
        blocks: this.groupBlocks(exercises, block),
        recovery,
        cardio: cardio
          ? {
              machine: cardioMachine === 'none' ? 'treadmill' : cardioMachine,
              minutes: cardioMinutes,
              pace: recovery ? 'suave' : 'moderado',
              estimatedCalories: {
                min: Math.round(cardioCalories * 0.85),
                max: Math.round(cardioCalories * 1.15),
              },
            }
          : undefined,
        warmup: {
          machine: cardioMachine === 'none' ? 'treadmill' : cardioMachine,
          minutes: warmupMinutes,
          pace: 'suave' as const,
          estimatedCalories: calorieRange(warmupCalories),
        },
        day: dayIndex + 1,
        title: type === 'cardio' ? `Cardio ${dayIndex + 1}` : template.title,
        durationMinutes: durationMinutes + warmupMinutes,
        cardioMinutes,
        strengthMinutes,
        intensity:
          { light: 'Ligera', moderate: 'Moderada', intense: 'Intensa' }[
            sessionIntensity
          ] ?? 'Moderada',
        estimatedCalories: {
          min: Math.round(calories * 0.85),
          max: Math.round(calories * 1.15),
        },
        strengthEstimatedCalories: {
          min: Math.round(strengthCalories * 0.85),
          max: Math.round(strengthCalories * 1.15),
        },
        exercises,
      };
    });
  }

  buildRoutinePlan(
    routineDays: RoutineDay[],
    days: number,
    intensity: string,
    minutes: number,
    weightKg: number,
    cardioMachine: string,
    preferences?: TrainingPreferences,
  ) {
    if (routineDays.length === 0) return [];
    const totalDays = Math.min(7, days);
    const machine =
      cardioMachine === 'none' ? cardioIds.treadmill : cardioMachine;
    const strengthMet =
      { light: 3, moderate: 3.5, intense: 6 }[intensity] ?? 3.5;
    const warmupMinutes = warmupMinutesByIntensity[intensity] ?? 12;

    return Array.from({ length: totalDays }, (_, dayIndex) => {
      const routine = routineDays[dayIndex];
      const day = dayIndex + 1;

      if (!routine) {
        const cardioMinutes = Math.min(40, minutes);
        const cardioCalories = Math.round((3 * cardioMinutes * weightKg) / 60);
        const warmupCalories = Math.round((2 * warmupMinutes * weightKg) / 60);
        const calories = cardioCalories + warmupCalories;
        return {
          blocks: [],
          exercises: [],
          day,
          title: 'Recuperación activa',
          durationMinutes: cardioMinutes + warmupMinutes,
          cardioMinutes,
          strengthMinutes: 0,
          recovery: true,
          intensity: 'Ligera',
          estimatedCalories: {
            min: Math.round(calories * 0.85),
            max: Math.round(calories * 1.15),
          },
          cardio: {
            machine,
            minutes: cardioMinutes,
            pace: 'suave' as const,
            estimatedCalories: {
              min: Math.round(cardioCalories * 0.85),
              max: Math.round(cardioCalories * 1.15),
            },
          },
          warmup: {
            machine,
            minutes: warmupMinutes,
            pace: 'suave' as const,
            estimatedCalories: calorieRange(warmupCalories),
          },
        };
      }

      const exercises: Array<Record<string, unknown>> = [];
      const blocks = routine.blocks
        .map((block: RoutineBlock, blockIndex) => {
          const exerciseKeys: string[] = [];
          const resolvedLoadModes: RoutineLoadMode[] = [];
          block.exercises.forEach((item, exerciseIndex) => {
            const original = this.exercises.find(
              (candidate) => candidate.id === item.exerciseId,
            );
            if (!original) return;
            const key = `d${day}-b${blockIndex}-e${exerciseIndex}`;
            const replacement = this.exercises.find(
              (candidate) =>
                candidate.id === preferences?.exerciseOverrides?.[key] &&
                candidate.gif &&
                candidate.body_part === original.body_part &&
                candidate.target === original.target,
            );
            const record = replacement ?? original;
            const loadMode =
              preferences?.loadModes?.[key] ??
              block.load.exerciseModes?.[item.exerciseId] ??
              block.load.mode;
            resolvedLoadModes.push(loadMode);
            const loadInstruction =
              loadMode === 'progressive'
                ? 'Subir carga en cada serie'
                : loadMode === 'constant'
                  ? 'Mismo peso en todas las series'
                  : loadMode === 'bodyweight'
                    ? 'Trabajo con peso corporal'
                    : block.load.mode === 'fixed'
                      ? block.load.label
                      : 'Carga fija definida para este ejercicio';
            exerciseKeys.push(key);
            exercises.push({
              key,
              id: record.id,
              name: replacement
                ? (spanishNames[record.id] ?? record.name)
                : item.name,
              bodyPart: record.body_part,
              ...exercisePresentation(record.body_part, record.equipment),
              target: record.target,
              equipment: record.equipment,
              prescription: `${block.sets} series · ${item.reps}`,
              sets: block.sets,
              repetitions: item.reps,
              loadMode,
              loadInstruction,
              restSeconds: parseRestSeconds(block.rest),
              technique: replacement ? undefined : item.variant,
              instructions: record.instruction_steps.es ?? [
                record.instructions.es ?? record.instructions.en,
              ],
              imageUrl: `/api/wellness/exercise-media/${record.gif}`,
              gifUrl: `/api/wellness/exercise-media/${record.gif}`,
            });
          });
          const uniqueLoadModes = new Set(resolvedLoadModes);
          const loadLabel =
            uniqueLoadModes.size > 1
              ? 'Carga personalizada por ejercicio'
              : resolvedLoadModes[0] === 'progressive'
                ? 'Subir carga en cada serie'
                : resolvedLoadModes[0] === 'constant'
                  ? 'Mismo peso en todas las series'
                  : resolvedLoadModes[0] === 'bodyweight'
                    ? 'Trabajo con peso corporal'
                    : 'Carga fija';
          return {
            index: blockIndex,
            type:
              block.exercises.length === 3
                ? 'triset'
                : block.exercises.length === 2
                  ? 'superset'
                  : 'single',
            rounds: block.sets,
            restSeconds: parseRestSeconds(block.rest),
            restLabel: block.rest,
            note: block.note,
            loadMode: resolvedLoadModes[0] ?? block.load.mode,
            loadLabel,
            exerciseKeys,
          };
        })
        .filter((block) => block.exerciseKeys.length > 0);

      const cardioMinutes = Math.min(30, Math.round(minutes / 3));
      const durationMinutes = minutes;
      const strengthMinutes = durationMinutes - cardioMinutes;
      const strengthCalories = Math.round(
        ((strengthMet - 1) * strengthMinutes * weightKg) / 60,
      );
      const cardioCalories = Math.round((4 * cardioMinutes * weightKg) / 60);
      const warmupCalories = Math.round((2 * warmupMinutes * weightKg) / 60);
      const calories = strengthCalories + cardioCalories + warmupCalories;

      return {
        blocks,
        exercises,
        day,
        title: routine.title,
        durationMinutes: durationMinutes + warmupMinutes,
        cardioMinutes,
        strengthMinutes,
        recovery: false,
        intensity:
          { light: 'Ligera', moderate: 'Moderada', intense: 'Intensa' }[
            intensity
          ] ?? 'Moderada',
        estimatedCalories: {
          min: Math.round(calories * 0.85),
          max: Math.round(calories * 1.15),
        },
        strengthEstimatedCalories: {
          min: Math.round(strengthCalories * 0.85),
          max: Math.round(strengthCalories * 1.15),
        },
        cardio: {
          machine,
          minutes: cardioMinutes,
          pace: 'moderado' as const,
          estimatedCalories: {
            min: Math.round(cardioCalories * 0.85),
            max: Math.round(cardioCalories * 1.15),
          },
        },
        warmup: {
          machine,
          minutes: warmupMinutes,
          pace: 'suave' as const,
          estimatedCalories: calorieRange(warmupCalories),
        },
      };
    });
  }

  private groupBlocks(
    exercises: Array<{
      id: string;
      sets?: number;
      restSeconds?: number;
      technique?: string;
    }>,
    block?: { exerciseIds: string[]; rounds: number; restSeconds: number },
  ) {
    const start = block
      ? exercises.findIndex((item) => item.id === block.exerciseIds[0])
      : -1;
    const hasBlock = Boolean(
      block &&
      start >= 0 &&
      block.exerciseIds.every(
        (id, index) => exercises[start + index]?.id === id,
      ),
    );
    const blocks: Array<{
      index: number;
      type: 'single' | 'superset' | 'triset';
      rounds?: number;
      restSeconds?: number;
      note?: string;
      exerciseIds: string[];
    }> = [];

    exercises.forEach((exercise, index) => {
      if (hasBlock && block!.exerciseIds.includes(exercise.id)) {
        if (index !== start) return;
        blocks.push({
          index: blocks.length,
          type: block!.exerciseIds.length === 2 ? 'superset' : 'triset',
          rounds: block!.rounds,
          restSeconds: block!.restSeconds,
          note:
            exercises
              .slice(start, start + block!.exerciseIds.length)
              .map((item) => item.technique)
              .filter(Boolean)
              .join(' · ') || undefined,
          exerciseIds: block!.exerciseIds,
        });
        return;
      }
      blocks.push({
        index: blocks.length,
        type: 'single',
        rounds: exercise.sets,
        restSeconds: exercise.restSeconds,
        note: exercise.technique,
        exerciseIds: [exercise.id],
      });
    });

    return blocks;
  }

  cardioOptions() {
    return Object.entries(cardioIds).map(([id, exerciseId]) => {
      const exercise = this.exercises.find((item) => item.id === exerciseId);
      return {
        id,
        name: cardioLabels[id] ?? exercise?.name ?? id,
        gifUrl: exercise ? `/api/wellness/exercise-media/${exercise.gif}` : '',
      };
    });
  }

  cardioGuide(
    machine: string,
    minutes: number,
    mode: CardioMode,
    intensity: CardioIntensity,
    hitLevel: CardioHitLevel = 1,
    hitDuration: 10 | 15 | 25 = 15,
  ) {
    if (mode === 'hiit' && machine === 'treadmill') {
      const program = CARDIO_HIIT_PROGRAMS[`${hitDuration}-${hitLevel}`];
      return program.flatMap(([start, end, speed, effort]) => {
        const presentation = CARDIO_HIIT_EFFORT[effort];
        return Array.from({ length: end - start }, (_, index) => ({
          minute: start + index + 1,
          phase:
            effort === 'facil'
              ? 'recovery'
              : effort === 'intenso' || effort === 'maximo'
                ? 'work'
                : 'steady',
          label: presentation.label,
          target: `${speed} km/h`,
          effort,
          face: presentation.face,
          color: presentation.color,
        }));
      });
    }
    const targets =
      cardioTargets[machine]?.[intensity] ?? cardioTargets.treadmill.moderate;
    const totalMinutes = Math.max(1, Math.trunc(minutes));
    const warmupMinutes = Math.min(mode === 'hiit' ? 3 : 2, totalMinutes);
    const cooldownMinutes = Math.min(
      2,
      Math.max(0, totalMinutes - warmupMinutes),
    );

    return Array.from({ length: totalMinutes }, (_, index) => {
      const minute = index + 1;
      const isWarmup = minute <= warmupMinutes;
      const isCooldown = minute > totalMinutes - cooldownMinutes;
      const isHard =
        mode === 'hiit' &&
        !isWarmup &&
        !isCooldown &&
        (minute - warmupMinutes) % 2 === 1;
      const phase = isWarmup
        ? 'warmup'
        : isCooldown
          ? 'cooldown'
          : isHard
            ? 'work'
            : mode === 'hiit'
              ? 'recovery'
              : 'steady';
      return {
        minute,
        phase,
        label: {
          warmup: 'Entrada en calor',
          cooldown: 'Vuelta a la calma',
          work: 'Intervalo intenso',
          recovery: 'Recuperación activa',
          steady: 'Ritmo estable',
        }[phase],
        target:
          phase === 'work'
            ? targets.hard
            : phase === 'steady'
              ? targets.steady
              : targets.easy,
      };
    });
  }

  catalog(query = '') {
    const normalized = query.trim().toLowerCase();
    return this.exercises
      .filter((item) => item.gif && gymEquipment.includes(item.equipment))
      .filter(
        (item) =>
          !normalized ||
          `${item.name} ${spanishNames[item.id] ?? ''} ${item.body_part} ${item.equipment}`
            .toLowerCase()
            .includes(normalized),
      )
      .map((item) => this.present(item));
  }

  findById(id: string) {
    const exercise = this.exercises.find((item) => item.id === id);
    return exercise ? this.present(exercise) : undefined;
  }

  validIds(ids: string[][]) {
    const known = new Set(this.exercises.map((item) => item.id));
    const selectableCardio = new Set(Object.values(cardioIds));
    return ids.map((day) =>
      day
        .filter((id) => known.has(id) && !selectableCardio.has(id))
        .slice(0, 12),
    );
  }

  private present(exercise: ExerciseRecord) {
    return {
      id: exercise.id,
      name: spanishNames[exercise.id] ?? exercise.name,
      bodyPart: exercise.body_part,
      ...exercisePresentation(exercise.body_part, exercise.equipment),
      target: exercise.target,
      equipment: exercise.equipment,
      instructions: exercise.instruction_steps.es ?? [
        exercise.instructions.es ?? exercise.instructions.en,
      ],
      imageUrl: `/api/wellness/exercise-media/${exercise.gif}`,
      gifUrl: `/api/wellness/exercise-media/${exercise.gif}`,
    };
  }

  private loadGifCategories(): Record<string, string> {
    const indexPath = join(this.gifRoot, 'index.json');
    return existsSync(indexPath)
      ? (JSON.parse(readFileSync(indexPath, 'utf8')) as Record<string, string>)
      : {};
  }

  media(filename: string) {
    if (
      filename !== basename(filename) ||
      !/^[a-zA-Z0-9_.-]+$/.test(filename) ||
      !filename.endsWith('.gif')
    ) {
      throw new NotFoundException();
    }
    const category = this.gifCategories[filename];
    if (typeof category !== 'string' || !/^[a-z-]+$/.test(category)) {
      throw new NotFoundException('Recurso no encontrado');
    }
    const path = join(this.gifRoot, category, filename);
    if (!existsSync(path)) throw new NotFoundException('Recurso no encontrado');
    return {
      stream: createReadStream(path),
      type: 'image/gif',
    };
  }

  private pick(bodyPart: string, used: Set<string>, offset: number) {
    const curated = (curatedIds[bodyPart] ?? [])
      .map((id) => this.exercises.find((item) => item.id === id))
      .filter((item): item is ExerciseRecord =>
        Boolean(item && !used.has(item.id)),
      );
    if (curated.length) {
      const exercise = curated[offset % curated.length];
      used.add(exercise.id);
      return exercise;
    }
    const preferred = this.exercises.filter(
      (item) =>
        item.body_part === bodyPart &&
        item.gif &&
        !used.has(item.id) &&
        gymEquipment.includes(item.equipment),
    );
    const fallback = this.exercises.filter(
      (item) => item.body_part === bodyPart && item.gif && !used.has(item.id),
    );
    const pool = preferred.length
      ? preferred
      : fallback.length
        ? fallback
        : this.exercises;
    const exercise = pool[offset % pool.length];
    used.add(exercise.id);
    return exercise;
  }
}
