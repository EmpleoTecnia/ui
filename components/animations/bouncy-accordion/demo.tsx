import type { Demo } from '../../../lib/demo'
import { BouncyAccordion } from './BouncyAccordion'

const numero = (n: string) => <span className="font-ui-display text-lg font-bold">{n}</span>

const programa = [
  { id: 'm1', icon: numero('01'), title: 'Transformación de la información en Power Query', description: 'Programación en lenguaje M. Transformaciones más importantes. Trabajo con fechas.' },
  { id: 'm2', icon: numero('02'), title: 'Modelado de la información', description: 'Lenguaje DAX y sus funciones más comunes. Medidas y columnas calculadas. Indicadores.' },
  { id: 'm3', icon: numero('03'), title: 'Visualizaciones y reportes', description: 'Las distintas visualizaciones, formato de reportes, filtros e interacciones.' },
  { id: 'm4', icon: numero('04'), title: 'Trabajo final', description: 'Un tablero completo con tus propios datos, con devolución del docente.' },
]

const preguntas = [
  { id: 'p1', title: '¿Las clases quedan grabadas?', description: 'Sí: las ves cuando quieras, sin fecha de caducidad.' },
  { id: 'p2', title: '¿Hay certificado?', description: 'De asistencia al completar las actividades, y de aprobación si rendís el examen.' },
  { id: 'p3', title: '¿Necesito saber algo antes?', description: 'Depende del nivel: cada curso dice qué necesitás saber.' },
]

const demos: Demo[] = [
  {
    nombre: 'Programa de un curso',
    render: () => (
      <div className="w-[420px]">
        <BouncyAccordion items={programa} defaultValue="m2" />
      </div>
    ),
  },
  {
    nombre: 'Preguntas frecuentes',
    render: () => (
      <div className="w-[420px]">
        <BouncyAccordion items={preguntas} />
      </div>
    ),
  },
  {
    nombre: 'Siempre uno abierto',
    render: () => (
      <div className="w-[420px]">
        <BouncyAccordion items={preguntas} defaultValue="p1" collapsible={false} />
      </div>
    ),
  },
]
export default demos
