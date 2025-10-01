
export enum Tone {
  PROFESIONAL = 'Profesional',
  AMIGABLE = 'Amigable',
  CONCISO = 'Conciso',
  CREATIVO = 'Creativo',
  TECNICO = 'Técnico',
  DIVERTIDO = 'Divertido',
}

export enum PromptType {
  TEXTO = 'Texto',
  IMAGEN = 'Imagen',
  VIDEO = 'Video',
  SONIDO = 'Sonido/Podcast',
  CODIGO = 'Código',
}

export interface TextPromptData {
  role: string;
  task: string;
  context: string;
  format: string;
  constraints: string;
  tone: Tone;
}

export interface ImagePromptData {
  subject: string;
  style: string;
  composition: string;
  lighting: string;
  colorPalette: string;
  negativePrompt: string;
}

export interface VideoPromptData {
  sceneDescription: string;
  action: string;
  cameraAngle: string;
  videoStyle: string;
  mood: string;
  duration: string;
}

export interface AudioPromptData {
  topic: string;
  speakerProfile: string;
  soundEffects: string;
  musicStyle: string;
  format: string;
  targetAudience: string;
}

export interface CodePromptData {
  language: string;
  task: string;
  requirements: string;
  context: string;
  constraints: string;
  outputFormat: string;
}

export type AnyPromptData = TextPromptData | ImagePromptData | VideoPromptData | AudioPromptData | CodePromptData;

export interface SavedPrompt {
  id: number;
  type: PromptType;
  title: string;
  data: AnyPromptData;
}