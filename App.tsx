import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  TextPromptData, 
  ImagePromptData,
  VideoPromptData,
  AudioPromptData,
  CodePromptData,
  Tone, 
  PromptType,
  SavedPrompt,
  AnyPromptData
} from './types';
import { AVAILABLE_TONES } from './constants';
import { improvePrompt } from './services/geminiService';
import { PromptInput } from './components/PromptInput';
import { ToneSelector } from './components/ToneSelector';
import { Header } from './components/Header';
import { AssembledPrompt } from './components/AssembledPrompt';
import { SavedPrompts } from './components/SavedPrompts';
import { PromptImprover } from './components/PromptImprover';
import { TextIcon, ImageIcon, VideoIcon, AudioIcon, CodeIcon } from './components/icons';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PromptType>(PromptType.TEXTO);
  const [assembledPrompt, setAssembledPrompt] = useState<string>('');
  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>([]);

  const [textPromptData, setTextPromptData] = useState<TextPromptData>({
    role: '', task: '', context: '', format: '', constraints: '', tone: Tone.PROFESIONAL,
  });
  const [imagePromptData, setImagePromptData] = useState<ImagePromptData>({
    subject: '', style: '', composition: '', lighting: '', colorPalette: '', negativePrompt: '',
  });
  const [videoPromptData, setVideoPromptData] = useState<VideoPromptData>({
    sceneDescription: '', action: '', cameraAngle: '', videoStyle: '', mood: '', duration: '',
  });
  const [audioPromptData, setAudioPromptData] = useState<AudioPromptData>({
    topic: '', speakerProfile: '', soundEffects: '', musicStyle: '', format: '', targetAudience: '',
  });
  const [codePromptData, setCodePromptData] = useState<CodePromptData>({
    language: '', task: '', requirements: '', context: '', constraints: '', outputFormat: '',
  });

  // State for prompt improvement
  const [isImproving, setIsImproving] = useState(false);
  const [improvementError, setImprovementError] = useState<string | null>(null);
  const [improvedPromptData, setImprovedPromptData] = useState<AnyPromptData | null>(null);
  const [improvedAssembledPrompt, setImprovedAssembledPrompt] = useState('');

  // Load saved prompts from localStorage on initial render
  useEffect(() => {
    try {
      const storedPrompts = localStorage.getItem('savedPrompts');
      if (storedPrompts) {
        setSavedPrompts(JSON.parse(storedPrompts));
      }
    } catch (error) {
      console.error("Failed to load prompts from localStorage", error);
    }
  }, []);

  // Assemble the prompt whenever data changes
  const assemblePromptFromData = useCallback((type: PromptType, data: AnyPromptData): string => {
    let prompt = '';
    switch(type) {
      case PromptType.TEXTO:
        const d_text = data as TextPromptData;
        prompt = `
Actúa como ${d_text.role || 'un asistente útil'}.

### TAREA PRINCIPAL
${d_text.task || '(Define la tarea principal que debe realizar la IA)'}

### CONTEXTO
${d_text.context || '(Proporciona información de fondo relevante)'}

### FORMATO DE SALIDA
${d_text.format || '(Describe cómo debe ser la respuesta, ej: JSON, lista, etc.)'}

### RESTRICCIONES Y REGLAS
${d_text.constraints || '(Especifica qué NO debe hacer la IA)'}

### TONO
El tono de la respuesta debe ser: ${d_text.tone}.
`.trim();
        break;
      case PromptType.IMAGEN:
        const d_img = data as ImagePromptData;
        prompt = `
### Sujeto Principal
${d_img.subject || '(Describe el sujeto, objetos o personajes principales)'}

### Estilo Visual
${d_img.style || '(Ej: Fotorrealista, Anime, Acuarela, Arte 3D)'}

### Composición y Encuadre
${d_img.composition || '(Ej: Primer plano, Plano general, Vista desde arriba)'}

### Iluminación
${d_img.lighting || '(Ej: Luz de atardecer, Neón, Iluminación dramática)'}

### Paleta de Colores
${d_img.colorPalette || '(Ej: Vibrante, Colores pastel, Monocromático)'}

### Prompts Negativos (Qué evitar)
${d_img.negativePrompt || '(Ej: Manos mal dibujadas, borroso, texto ilegible)'}
`.trim();
        break;
      case PromptType.VIDEO:
        const d_vid = data as VideoPromptData;
        prompt = `
### Descripción de la Escena
${d_vid.sceneDescription || '(Describe el entorno y la atmósfera)'}

### Acción Principal
${d_vid.action || '(Describe qué sucede en el video, los movimientos clave)'}

### Ángulo de Cámara
${d_vid.cameraAngle || '(Ej: Plano aéreo, Cámara lenta, Travelling)'}

### Estilo del Video
${d_vid.videoStyle || '(Ej: Cinematográfico, Estilo documental, Animación)'}

### Mood / Emoción
${d_vid.mood || '(Ej: Épico, Melancólico, Energético)'}

### Duración Sugerida
${d_vid.duration || '(Ej: 5 segundos, Bucle corto)'}
`.trim();
        break;
      case PromptType.SONIDO:
        const d_aud = data as AudioPromptData;
        prompt = `
### Tema o Tópico
${d_aud.topic || '(Describe el tema central del audio o podcast)'}

### Perfil del Orador/Voz
${d_aud.speakerProfile || '(Ej: Voz masculina profunda y calmada, Voz femenina enérgica)'}

### Efectos de Sonido
${d_aud.soundEffects || '(Ej: Sonido de lluvia de fondo, Pasos en la grava)'}

### Estilo Musical
${d_aud.musicStyle || '(Ej: Música lofi de fondo, Banda sonora orquestal épica)'}

### Formato
${d_aud.format || '(Ej: Monólogo, Entrevista, Narración de historia)'}

### Audiencia Objetivo
${d_aud.targetAudience || '(Ej: Niños, Jóvenes adultos, Profesionales)'}
`.trim();
        break;
      case PromptType.CODIGO:
        const d_code = data as CodePromptData;
        prompt = `
### Lenguaje de Programación
${d_code.language || '(Ej: Python, JavaScript, TypeScript)'}

### Tarea de Programación
${d_code.task || '(Describe la función, clase o algoritmo a crear)'}

### Requisitos Funcionales
${d_code.requirements || '(Enumera los requisitos específicos que debe cumplir el código)'}

### Contexto de Código Existente
${d_code.context || '(Opcional: proporciona código existente con el que debe integrarse)'}

### Restricciones
${d_code.constraints || '(Ej: No usar librerías externas, debe tener una complejidad O(n))'}

### Formato de Salida
${d_code.outputFormat || '(Ej: Una única función, una clase completa, un script ejecutable)'}
`.trim();
        break;
    }
    return prompt;
  }, []);

  useEffect(() => {
    const dataMap = {
      [PromptType.TEXTO]: textPromptData,
      [PromptType.IMAGEN]: imagePromptData,
      [PromptType.VIDEO]: videoPromptData,
      [PromptType.SONIDO]: audioPromptData,
      [PromptType.CODIGO]: codePromptData,
    };
    setAssembledPrompt(assemblePromptFromData(activeTab, dataMap[activeTab]));
  }, [activeTab, textPromptData, imagePromptData, videoPromptData, audioPromptData, codePromptData, assemblePromptFromData]);
  
  // Assemble the IMPROVED prompt whenever improved data changes
  useEffect(() => {
    if (improvedPromptData) {
      setImprovedAssembledPrompt(assemblePromptFromData(activeTab, improvedPromptData));
    } else {
      setImprovedAssembledPrompt('');
    }
  }, [improvedPromptData, activeTab, assemblePromptFromData]);


  const handleInputChange = useCallback((tab: PromptType, field: string, value: string | Tone) => {
    switch(tab) {
      case PromptType.TEXTO: setTextPromptData(prev => ({ ...prev, [field]: value })); break;
      case PromptType.IMAGEN: setImagePromptData(prev => ({ ...prev, [field]: value })); break;
      case PromptType.VIDEO: setVideoPromptData(prev => ({ ...prev, [field]: value })); break;
      case PromptType.SONIDO: setAudioPromptData(prev => ({ ...prev, [field]: value })); break;
      case PromptType.CODIGO: setCodePromptData(prev => ({ ...prev, [field]: value })); break;
    }
  }, []);
  
  const updateLocalStorage = (prompts: SavedPrompt[]) => {
    try {
      localStorage.setItem('savedPrompts', JSON.stringify(prompts));
    } catch (error) {
      console.error("Failed to save prompts to localStorage", error);
    }
  };

  const handleSavePrompt = () => {
    let data: AnyPromptData;
    let title = '';

    switch(activeTab) {
      case PromptType.TEXTO: data = textPromptData; title = textPromptData.task; break;
      case PromptType.IMAGEN: data = imagePromptData; title = imagePromptData.subject; break;
      case PromptType.VIDEO: data = videoPromptData; title = videoPromptData.sceneDescription; break;
      case PromptType.SONIDO: data = audioPromptData; title = audioPromptData.topic; break;
      case PromptType.CODIGO: data = codePromptData; title = codePromptData.task; break;
      default: return;
    }

    const newPrompt: SavedPrompt = {
      id: Date.now(),
      type: activeTab,
      title: title || `Prompt de ${activeTab} sin título`,
      data,
    };

    const newSavedPrompts = [newPrompt, ...savedPrompts];
    setSavedPrompts(newSavedPrompts);
    updateLocalStorage(newSavedPrompts);
  };

  const handleLoadPrompt = (promptToLoad: SavedPrompt) => {
    setActiveTab(promptToLoad.type);
    switch(promptToLoad.type) {
      case PromptType.TEXTO: setTextPromptData(promptToLoad.data as TextPromptData); break;
      case PromptType.IMAGEN: setImagePromptData(promptToLoad.data as ImagePromptData); break;
      case PromptType.VIDEO: setVideoPromptData(promptToLoad.data as VideoPromptData); break;
      case PromptType.SONIDO: setAudioPromptData(promptToLoad.data as AudioPromptData); break;
      case PromptType.CODIGO: setCodePromptData(promptToLoad.data as CodePromptData); break;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeletePrompt = (id: number) => {
    const newSavedPrompts = savedPrompts.filter(p => p.id !== id);
    setSavedPrompts(newSavedPrompts);
    updateLocalStorage(newSavedPrompts);
  };

  const handleImprovePrompt = useCallback(async () => {
      setIsImproving(true);
      setImprovementError(null);
      setImprovedPromptData(null);

      const dataMap = {
        [PromptType.TEXTO]: textPromptData,
        [PromptType.IMAGEN]: imagePromptData,
        [PromptType.VIDEO]: videoPromptData,
        [PromptType.SONIDO]: audioPromptData,
        [PromptType.CODIGO]: codePromptData,
      };
      const currentData = dataMap[activeTab];

      try {
        const result = await improvePrompt(currentData, activeTab);
        setImprovedPromptData(result);
      } catch (error) {
        if (error instanceof Error) {
          setImprovementError(error.message);
        } else {
          setImprovementError("Ocurrió un error desconocido al mejorar el prompt.");
        }
      } finally {
        setIsImproving(false);
      }
  }, [activeTab, textPromptData, imagePromptData, videoPromptData, audioPromptData, codePromptData]);

  const handleApplyImprovedPrompt = useCallback(() => {
    if (!improvedPromptData) return;

    switch(activeTab) {
      case PromptType.TEXTO: setTextPromptData(improvedPromptData as TextPromptData); break;
      case PromptType.IMAGEN: setImagePromptData(improvedPromptData as ImagePromptData); break;
      case PromptType.VIDEO: setVideoPromptData(improvedPromptData as VideoPromptData); break;
      case PromptType.SONIDO: setAudioPromptData(improvedPromptData as AudioPromptData); break;
      case PromptType.CODIGO: setCodePromptData(improvedPromptData as CodePromptData); break;
    }
    
    setImprovedPromptData(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [improvedPromptData, activeTab]);

  const TABS = useMemo(() => [
    { type: PromptType.TEXTO, icon: TextIcon },
    { type: PromptType.IMAGEN, icon: ImageIcon },
    { type: PromptType.VIDEO, icon: VideoIcon },
    { type: PromptType.SONIDO, icon: AudioIcon },
    { type: PromptType.CODIGO, icon: CodeIcon },
  ], []);
  
  const TAB_ICONS: { [key in PromptType]: React.FC<{className?: string}> } = {
    [PromptType.TEXTO]: TextIcon,
    [PromptType.IMAGEN]: ImageIcon,
    [PromptType.VIDEO]: VideoIcon,
    [PromptType.SONIDO]: AudioIcon,
    [PromptType.CODIGO]: CodeIcon,
  };

  const renderCurrentTabForm = () => {
    switch(activeTab) {
      case PromptType.TEXTO:
        return <>
          <PromptInput label="Rol / Persona" placeholder="Ej: Un desarrollador senior de React" value={textPromptData.role} onChange={(e) => handleInputChange(PromptType.TEXTO, 'role', e.target.value)} tooltip="Define la personalidad o el rol que debe adoptar la IA." />
          <PromptInput label="Tarea / Objetivo" isTextArea placeholder="Ej: Crear un componente de login con validación" value={textPromptData.task} onChange={(e) => handleInputChange(PromptType.TEXTO, 'task', e.target.value)} tooltip="Describe claramente la tarea principal que quieres que la IA realice." />
          <PromptInput label="Contexto / Información" isTextArea placeholder="Ej: La aplicación usa TypeScript y Tailwind CSS..." value={textPromptData.context} onChange={(e) => handleInputChange(PromptType.TEXTO, 'context', e.target.value)} tooltip="Proporciona cualquier información de fondo necesaria." />
          <PromptInput label="Formato de Salida" isTextArea placeholder="Ej: Un único bloque de código en formato tsx" value={textPromptData.format} onChange={(e) => handleInputChange(PromptType.TEXTO, 'format', e.target.value)} tooltip="Especifica cómo quieres que se formatee la respuesta." />
          <PromptInput label="Restricciones / Qué evitar" isTextArea placeholder="Ej: No usar librerías externas, no incluir explicaciones" value={textPromptData.constraints} onChange={(e) => handleInputChange(PromptType.TEXTO, 'constraints', e.target.value)} tooltip="Indica lo que la IA no debe hacer." />
          <ToneSelector label="Tono" tones={AVAILABLE_TONES} value={textPromptData.tone} onChange={(e) => handleInputChange(PromptType.TEXTO, 'tone', e.target.value as Tone)} tooltip="Elige el estilo de la respuesta." />
        </>;
      case PromptType.IMAGEN:
        return <>
          <PromptInput label="Sujeto Principal" isTextArea placeholder="Ej: Un astronauta montando un caballo en Marte" value={imagePromptData.subject} onChange={(e) => handleInputChange(PromptType.IMAGEN, 'subject', e.target.value)} tooltip="Describe el sujeto, objetos o personajes principales." />
          <PromptInput label="Estilo Visual" placeholder="Ej: Fotorrealista, Anime, Acuarela, Arte 3D" value={imagePromptData.style} onChange={(e) => handleInputChange(PromptType.IMAGEN, 'style', e.target.value)} tooltip="Define el estilo artístico de la imagen." />
          <PromptInput label="Composición y Encuadre" placeholder="Ej: Primer plano, Plano general, Vista desde arriba" value={imagePromptData.composition} onChange={(e) => handleInputChange(PromptType.IMAGEN, 'composition', e.target.value)} tooltip="Describe cómo se deben organizar los elementos." />
          <PromptInput label="Iluminación" placeholder="Ej: Luz de atardecer, Neón, Iluminación dramática" value={imagePromptData.lighting} onChange={(e) => handleInputChange(PromptType.IMAGEN, 'lighting', e.target.value)} tooltip="Define el tipo y la dirección de la luz." />
          <PromptInput label="Paleta de Colores" placeholder="Ej: Vibrante, Colores pastel, Monocromático" value={imagePromptData.colorPalette} onChange={(e) => handleInputChange(PromptType.IMAGEN, 'colorPalette', e.target.value)} tooltip="Especifica los colores predominantes." />
          <PromptInput label="Prompts Negativos (Qué evitar)" isTextArea placeholder="Ej: Manos mal dibujadas, borroso, texto ilegible" value={imagePromptData.negativePrompt} onChange={(e) => handleInputChange(PromptType.IMAGEN, 'negativePrompt', e.target.value)} tooltip="Describe los elementos que no deben aparecer." />
        </>;
      case PromptType.VIDEO:
        return <>
            <PromptInput label="Descripción de la Escena" isTextArea placeholder="Ej: Un bosque misterioso por la noche" value={videoPromptData.sceneDescription} onChange={(e) => handleInputChange(PromptType.VIDEO, 'sceneDescription', e.target.value)} tooltip="Describe el entorno y la atmósfera." />
            <PromptInput label="Acción Principal" isTextArea placeholder="Ej: Un ciervo luminoso camina hacia un lago" value={videoPromptData.action} onChange={(e) => handleInputChange(PromptType.VIDEO, 'action', e.target.value)} tooltip="Describe qué sucede en el video, los movimientos clave." />
            <PromptInput label="Ángulo de Cámara" placeholder="Ej: Plano aéreo, Cámara lenta, Travelling" value={videoPromptData.cameraAngle} onChange={(e) => handleInputChange(PromptType.VIDEO, 'cameraAngle', e.target.value)} tooltip="Define los movimientos y ángulos de la cámara." />
            <PromptInput label="Estilo del Video" placeholder="Ej: Cinematográfico, Estilo documental, Animación" value={videoPromptData.videoStyle} onChange={(e) => handleInputChange(PromptType.VIDEO, 'videoStyle', e.target.value)} tooltip="Define el estilo visual general del video." />
            <PromptInput label="Mood / Emoción" placeholder="Ej: Épico, Melancólico, Energético" value={videoPromptData.mood} onChange={(e) => handleInputChange(PromptType.VIDEO, 'mood', e.target.value)} tooltip="La emoción o sentimiento que debe evocar el video." />
            <PromptInput label="Duración Sugerida" placeholder="Ej: 5 segundos, Bucle corto" value={videoPromptData.duration} onChange={(e) => handleInputChange(PromptType.VIDEO, 'duration', e.target.value)} tooltip="La duración deseada para el video." />
        </>;
      case PromptType.SONIDO:
        return <>
            <PromptInput label="Tema o Tópico" isTextArea placeholder="Ej: La historia de la inteligencia artificial" value={audioPromptData.topic} onChange={(e) => handleInputChange(PromptType.SONIDO, 'topic', e.target.value)} tooltip="Describe el tema central del audio o podcast." />
            <PromptInput label="Perfil del Orador/Voz" placeholder="Ej: Voz masculina profunda y calmada" value={audioPromptData.speakerProfile} onChange={(e) => handleInputChange(PromptType.SONIDO, 'speakerProfile', e.target.value)} tooltip="Describe el tipo de voz para la narración." />
            <PromptInput label="Efectos de Sonido" isTextArea placeholder="Ej: Sonido de lluvia de fondo, Pasos en la grava" value={audioPromptData.soundEffects} onChange={(e) => handleInputChange(PromptType.SONIDO, 'soundEffects', e.target.value)} tooltip="Sonidos ambientales o efectos a incluir." />
            <PromptInput label="Estilo Musical" placeholder="Ej: Música lofi de fondo, Banda sonora épica" value={audioPromptData.musicStyle} onChange={(e) => handleInputChange(PromptType.SONIDO, 'musicStyle', e.target.value)} tooltip="Describe la música de acompañamiento." />
            <PromptInput label="Formato" placeholder="Ej: Monólogo, Entrevista, Narración" value={audioPromptData.format} onChange={(e) => handleInputChange(PromptType.SONIDO, 'format', e.target.value)} tooltip="La estructura del contenido de audio." />
            <PromptInput label="Audiencia Objetivo" placeholder="Ej: Niños, Jóvenes adultos, Profesionales" value={audioPromptData.targetAudience} onChange={(e) => handleInputChange(PromptType.SONIDO, 'targetAudience', e.target.value)} tooltip="A quién va dirigido el audio." />
        </>;
      case PromptType.CODIGO:
        return <>
            <PromptInput label="Lenguaje de Programación" placeholder="Ej: Python, JavaScript, TypeScript" value={codePromptData.language} onChange={(e) => handleInputChange(PromptType.CODIGO, 'language', e.target.value)} tooltip="El lenguaje para el código." />
            <PromptInput label="Tarea de Programación" isTextArea placeholder="Ej: Crear una función que ordene una lista de objetos por fecha" value={codePromptData.task} onChange={(e) => handleInputChange(PromptType.CODIGO, 'task', e.target.value)} tooltip="Describe la función, clase o algoritmo a crear." />
            <PromptInput label="Requisitos Funcionales" isTextArea placeholder="Ej: Debe manejar fechas nulas, debe ser performante" value={codePromptData.requirements} onChange={(e) => handleInputChange(PromptType.CODIGO, 'requirements', e.target.value)} tooltip="Enumera los requisitos específicos del código." />
            <PromptInput label="Contexto de Código Existente" isTextArea placeholder="Opcional: proporciona código existente..." value={codePromptData.context} onChange={(e) => handleInputChange(PromptType.CODIGO, 'context', e.target.value)} tooltip="Código con el que debe integrarse." />
            <PromptInput label="Restricciones" isTextArea placeholder="Ej: No usar librerías externas, complejidad O(n)" value={codePromptData.constraints} onChange={(e) => handleInputChange(PromptType.CODIGO, 'constraints', e.target.value)} tooltip="Límites o reglas que el código debe seguir." />
            <PromptInput label="Formato de Salida" placeholder="Ej: Una única función, una clase completa" value={codePromptData.outputFormat} onChange={(e) => handleInputChange(PromptType.CODIGO, 'outputFormat', e.target.value)} tooltip="Cómo debe estructurarse el código final." />
        </>;
      default: return null;
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <Header />
        <main className="flex flex-col gap-8 mt-8">

          {/* Sección de Pestañas */}
          <div className="flex items-center justify-center border-b border-slate-700">
            {TABS.map(({ type, icon: Icon }) => (
              <button 
                key={type} 
                onClick={() => setActiveTab(type)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors duration-200 ${
                  activeTab === type 
                  ? 'border-cyan-400 text-cyan-400' 
                  : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="hidden sm:inline">{type}</span>
              </button>
            ))}
          </div>
          
          {/* Sección 1: Constructor de Prompt */}
          <div className="flex flex-col gap-6 p-6 bg-slate-800/50 rounded-2xl border border-slate-700">
            <h2 className="text-2xl font-bold text-cyan-400">1. Construye tu Prompt ({activeTab})</h2>
            {renderCurrentTabForm()}
          </div>

          {/* Sección 2: Prompt Final */}
          <div className="flex flex-col gap-6 p-6 bg-slate-800/50 rounded-2xl border border-slate-700">
            <h2 className="text-2xl font-bold text-cyan-400">2. Prompt Final</h2>
            <AssembledPrompt prompt={assembledPrompt} />
          </div>

          {/* Sección 3: Mis Prompts Guardados */}
          <div className="flex flex-col gap-6 p-6 bg-slate-800/50 rounded-2xl border border-slate-700">
             <h2 className="text-2xl font-bold text-cyan-400">3. Mis Prompts Guardados</h2>
             <SavedPrompts 
                prompts={savedPrompts}
                onSave={handleSavePrompt}
                onLoad={handleLoadPrompt}
                onDelete={handleDeletePrompt}
                icons={TAB_ICONS}
             />
          </div>
          
           {/* Sección 4: Mejorar Prompt con IA */}
          <div className="flex flex-col gap-6 p-6 bg-slate-800/50 rounded-2xl border border-slate-700">
             <h2 className="text-2xl font-bold text-cyan-400">4. Mejorar Prompt con IA</h2>
             <PromptImprover 
                isImproving={isImproving}
                error={improvementError}
                improvedPrompt={improvedAssembledPrompt}
                onImprove={handleImprovePrompt}
                onApply={handleApplyImprovedPrompt}
             />
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;