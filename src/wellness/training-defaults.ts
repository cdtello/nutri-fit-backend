import type {
  CardioMachine,
  ExerciseIntensity,
  ExerciseType,
} from '../users/entities/user.entity';
import type {
  CardioIntensity,
  CardioHitLevel,
  CardioMode,
  TrainingPreferences,
} from './training-preferences.types';

export type DefaultTrainingSettings = {
  type: ExerciseType;
  intensity: ExerciseIntensity;
  sessionMinutes: number;
  daysPerWeek: number;
  cardioMachine: CardioMachine;
  cardioMode: CardioMode;
  cardioIntensity: CardioIntensity;
  cardioHitLevel: CardioHitLevel;
  cardioHitDuration: 10 | 15 | 25;
};

/**
 * Single backend policy used when a member has not customized training yet.
 * The frontend only renders the plan returned by the wellness API.
 */
export const DEFAULT_TRAINING_SETTINGS: Readonly<DefaultTrainingSettings> =
  Object.freeze({
    type: 'mixed',
    intensity: 'moderate',
    sessionMinutes: 60,
    daysPerWeek: 6,
    cardioMachine: 'treadmill',
    cardioMode: 'standard',
    cardioIntensity: 'moderate',
    cardioHitLevel: 1,
    cardioHitDuration: 15,
  });

export const createDefaultTrainingProfile = () => ({
  exerciseType: DEFAULT_TRAINING_SETTINGS.type,
  exerciseIntensity: DEFAULT_TRAINING_SETTINGS.intensity,
  exerciseMinutes: DEFAULT_TRAINING_SETTINGS.sessionMinutes,
  exerciseDays: DEFAULT_TRAINING_SETTINGS.daysPerWeek,
  cardioMachine: DEFAULT_TRAINING_SETTINGS.cardioMachine,
  trainingPreferences: {
    cardioMode: DEFAULT_TRAINING_SETTINGS.cardioMode,
    cardioIntensity: DEFAULT_TRAINING_SETTINGS.cardioIntensity,
    cardioHitLevel: DEFAULT_TRAINING_SETTINGS.cardioHitLevel,
    cardioHitDuration: DEFAULT_TRAINING_SETTINGS.cardioHitDuration,
  } satisfies TrainingPreferences,
});
