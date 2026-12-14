const BODY_PART_LABELS: Readonly<Record<string, string>> = Object.freeze({
  waist: 'Abdominales y core',
  'upper legs': 'Piernas y glúteos',
  back: 'Espalda',
  'lower legs': 'Pantorrillas',
  chest: 'Pecho',
  'upper arms': 'Brazos',
  'lower arms': 'Antebrazos',
  cardio: 'Cardio',
  shoulders: 'Hombros',
  neck: 'Cuello',
});

const EQUIPMENT_LABELS: Readonly<Record<string, string>> = Object.freeze({
  'body weight': 'Peso corporal',
  dumbbell: 'Mancuernas',
  barbell: 'Barra',
  cable: 'Polea',
  'leverage machine': 'Máquina',
  'sled machine': 'Prensa / trineo',
  'smith machine': 'Máquina Smith',
  'stationary bike': 'Bicicleta',
  'elliptical machine': 'Elíptica',
  'stepmill machine': 'Escaladora',
  'wheel roller': 'Rodillo abdominal',
});

export const exercisePresentation = (bodyPart: string, equipment: string) => ({
  bodyPartLabel: BODY_PART_LABELS[bodyPart] ?? bodyPart,
  equipmentLabel: EQUIPMENT_LABELS[equipment] ?? equipment,
});
