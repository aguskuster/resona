import type { Meeting } from './types';

export const RESONA_SEED: Meeting[] = [
  {
    id: 'm1',
    sentiment: 'pos',
    loaded: '2026-05-30',
    meetingDate: '2026-05-29',
    duration: '00:34:12',
    durSecs: 2052,
    client: {
      name: 'Lucía Ferrante',
      company: 'NorOeste Logística',
      role: 'Gerente de Operaciones',
      email: 'lucia.ferrante@noroeste.com',
      phone: '+54 11 5521 9087',
    },
    tags: {
      es: ['cliente-nuevo', 'logística', 'presupuesto', 'urgente'],
      en: ['new-client', 'logistics', 'pricing', 'urgent'],
    },
    title: {
      es: 'Reunión con Lucía Ferrante — NorOeste Logística',
      en: 'Meeting with Lucía Ferrante — NorOeste Logística',
    },
    summary: {
      es: 'Primera reunión con NorOeste, una operadora logística de 40 camiones que hoy gestiona rutas en planillas. Lucía busca reducir tiempos muertos de flota y tener visibilidad en tiempo real. Mostró fuerte interés en el módulo de ruteo y pidió una propuesta para su comité antes de fin de mes.',
      en: 'First meeting with NorOeste, a 40-truck logistics operator currently managing routes in spreadsheets. Lucía wants to cut fleet idle time and get real-time visibility. Strong interest in the routing module; she asked for a proposal for her committee before month-end.',
    },
    keyPoints: {
      es: [
        'Flota de 40 camiones, ruteo manual en Excel hoy.',
        'Dolor principal: tiempos muertos y falta de visibilidad en tiempo real.',
        'Decisión pasa por un comité de 3 personas; Lucía es sponsor.',
        'Presupuesto tentativo de implementación cerrado para Q3.',
        'Competencia evaluada: una solución internacional que les resultó cara.',
      ],
      en: [
        '40-truck fleet, routing done manually in Excel today.',
        'Main pain: idle time and lack of real-time visibility.',
        'Decision goes through a 3-person committee; Lucía is the sponsor.',
        'Tentative implementation budget locked for Q3.',
        'Evaluated competitor: an international tool they found expensive.',
      ],
    },
    nextSteps: {
      es: [
        { t: 'Enviar propuesta comercial con módulo de ruteo', done: false },
        { t: 'Agendar demo técnica con su equipo de IT', done: false },
        { t: 'Compartir caso de éxito de flota similar', done: true },
      ],
      en: [
        { t: 'Send commercial proposal with routing module', done: false },
        { t: 'Schedule technical demo with their IT team', done: false },
        { t: 'Share success story from a similar fleet', done: true },
      ],
    },
    transcript: {
      es: [
        ['Vos', 'Contame un poco cómo gestionan hoy las rutas.'],
        [
          'Lucía',
          'Hoy es todo Excel. Cada mañana el coordinador arma las hojas a mano, y si un camión se atrasa nos enteramos tarde.',
        ],
        ['Vos', '¿Y cuánto les cuesta ese tiempo muerto?'],
        [
          'Lucía',
          'Muchísimo. Calculamos que perdemos como un 15% de eficiencia de flota.',
        ],
      ],
      en: [
        ['You', 'Walk me through how you manage routes today.'],
        [
          'Lucía',
          "Today it's all Excel. Every morning the coordinator builds the sheets by hand, and if a truck runs late we find out too late.",
        ],
        ['You', 'And what does that idle time cost you?'],
        ['Lucía', 'A lot. We figure we lose about 15% of fleet efficiency.'],
      ],
    },
  },
  {
    id: 'm2',
    sentiment: 'warn',
    loaded: '2026-05-28',
    meetingDate: '2026-05-28',
    duration: '00:21:47',
    durSecs: 1307,
    client: {
      name: 'Martín Oliveira',
      company: 'Estudio Vértice',
      role: 'Socio',
      email: '',
      phone: '+54 351 644 2210',
    },
    tags: {
      es: ['seguimiento', 'legal', 'objeción-precio'],
      en: ['follow-up', 'legal', 'price-objection'],
    },
    title: {
      es: 'Reunión con Martín Oliveira — Estudio Vértice',
      en: 'Meeting with Martín Oliveira — Estudio Vértice',
    },
    summary: {
      es: 'Seguimiento con un estudio jurídico de 12 personas. Les gusta el producto pero frenaron por precio: el plan por usuario les resulta alto para su tamaño. Martín pidió ver una opción intermedia. Hay riesgo de que elijan seguir con su herramienta actual si no aparece flexibilidad.',
      en: "Follow-up with a 12-person law firm. They like the product but stalled on price: per-seat pricing feels high for their size. Martín asked to see a mid-tier option. There's a risk they stick with their current tool if no flexibility shows up.",
    },
    keyPoints: {
      es: [
        'Estudio de 12 personas, sensible al precio por usuario.',
        'Valoran la organización automática de minutas.',
        'Comparan contra su herramienta actual, más barata pero manual.',
        'Martín necesita aprobación de su socio mayoritario.',
      ],
      en: [
        '12-person firm, sensitive to per-seat pricing.',
        'They value automatic meeting-minutes organization.',
        'Comparing against their current tool — cheaper but manual.',
        'Martín needs sign-off from his senior partner.',
      ],
    },
    nextSteps: {
      es: [
        {
          t: 'Preparar propuesta con plan por equipo (no por usuario)',
          done: false,
        },
        { t: 'Llamar al socio mayoritario la semana próxima', done: false },
      ],
      en: [
        { t: 'Prepare a team-plan proposal (not per-seat)', done: false },
        { t: 'Call the senior partner next week', done: false },
      ],
    },
    transcript: {
      es: [
        [
          'Martín',
          'El producto está bárbaro, pero por usuario se nos va de presupuesto.',
        ],
        ['Vos', '¿Qué número les cerraría para el equipo completo?'],
        [
          'Martín',
          'Tendría que hablarlo con mi socio, pero por usuario no va.',
        ],
      ],
      en: [
        ['Martín', 'The product is great, but per-seat it blows our budget.'],
        ['You', 'What number would work for the whole team?'],
        ['Martín', "I'd have to talk to my partner, but per-seat is a no."],
      ],
    },
  },
  {
    id: 'm3',
    sentiment: 'pos',
    loaded: '2026-05-26',
    meetingDate: '2026-05-26',
    duration: '00:18:05',
    durSecs: 1085,
    client: {
      name: 'Carolina Méndez',
      company: 'Bloom Studio',
      role: 'Fundadora',
      email: 'caro@bloomstudio.co',
      phone: '',
    },
    tags: {
      es: ['cliente-nuevo', 'diseño', 'onboarding'],
      en: ['new-client', 'design', 'onboarding'],
    },
    title: {
      es: 'Reunión con Carolina Méndez — Bloom Studio',
      en: 'Meeting with Carolina Méndez — Bloom Studio',
    },
    summary: {
      es: 'Kickoff con un estudio de diseño boutique. Carolina quiere ordenar las reuniones con clientes y dejar de perder pedidos en chats. Le cerró el flujo de subir audio y exportar la ficha. Arranca con el plan individual y evalúa sumar a su socia.',
      en: 'Kickoff with a boutique design studio. Carolina wants to organize client meetings and stop losing requests in chats. She loved the upload-and-export flow. Starting on the individual plan and considering adding her partner.',
    },
    keyPoints: {
      es: [
        'Estudio de 2 personas, muchas reuniones con clientes.',
        'Pierden pedidos que quedan sueltos en WhatsApp.',
        'Le interesa exportar a documento para mandar al cliente.',
        'Arranca sola, posible upgrade a 2 usuarios.',
      ],
      en: [
        '2-person studio, lots of client meetings.',
        'They lose requests scattered across WhatsApp.',
        'Interested in exporting to a document to send the client.',
        'Starting solo, possible upgrade to 2 seats.',
      ],
    },
    nextSteps: {
      es: [
        { t: 'Enviar guía de primeros pasos', done: true },
        { t: 'Seguimiento en 2 semanas para evaluar upgrade', done: false },
      ],
      en: [
        { t: 'Send getting-started guide', done: true },
        { t: 'Follow up in 2 weeks to evaluate upgrade', done: false },
      ],
    },
    transcript: {
      es: [
        [
          'Carolina',
          'Tengo mil reuniones y los pedidos se me pierden en los chats.',
        ],
        ['Vos', 'Con esto subís el audio y te queda la ficha lista para mandar.'],
        ['Carolina', 'Eso es justo lo que necesito.'],
      ],
      en: [
        [
          'Carolina',
          'I have a million meetings and requests get lost in chats.',
        ],
        ['You', 'With this you upload the audio and get a card ready to send.'],
        ['Carolina', "That's exactly what I need."],
      ],
    },
  },
  {
    id: 'm4',
    sentiment: 'neu',
    loaded: '2026-05-22',
    meetingDate: '2026-05-21',
    duration: '00:42:33',
    durSecs: 2553,
    client: {
      name: 'Diego Salgado',
      company: 'Andes Health',
      role: 'Director Comercial',
      email: 'd.salgado@andeshealth.com',
      phone: '+54 261 488 3320',
    },
    tags: {
      es: ['enterprise', 'salud', 'integración', 'seguridad'],
      en: ['enterprise', 'healthcare', 'integration', 'security'],
    },
    title: {
      es: 'Reunión con Diego Salgado — Andes Health',
      en: 'Meeting with Diego Salgado — Andes Health',
    },
    summary: {
      es: 'Reunión exploratoria con una empresa de salud de tamaño enterprise. Interés genuino pero proceso largo: requieren integración con su CRM y un repaso de seguridad y cumplimiento. Diego no decide solo; entra el área de IT y legales. Oportunidad grande pero a varios meses.',
      en: "Exploratory meeting with an enterprise healthcare company. Genuine interest but a long process: they need CRM integration and a security & compliance review. Diego doesn't decide alone; IT and legal get involved. Big opportunity but several months out.",
    },
    keyPoints: {
      es: [
        'Enterprise: ~400 empleados, ciclo de venta largo.',
        'Requisito duro de integración con su CRM existente.',
        'Revisión de seguridad y cumplimiento obligatoria.',
        'Múltiples decisores: comercial, IT y legales.',
      ],
      en: [
        'Enterprise: ~400 employees, long sales cycle.',
        'Hard requirement to integrate with their existing CRM.',
        'Mandatory security & compliance review.',
        'Multiple deciders: commercial, IT and legal.',
      ],
    },
    nextSteps: {
      es: [
        { t: 'Enviar documentación de seguridad y cumplimiento', done: false },
        {
          t: 'Coordinar llamada técnica de integración con IT',
          done: false,
        },
        { t: 'Mapear a los decisores del proceso', done: false },
      ],
      en: [
        { t: 'Send security & compliance documentation', done: false },
        { t: 'Set up technical integration call with IT', done: false },
        { t: 'Map out the deciders in the process', done: false },
      ],
    },
    transcript: {
      es: [
        [
          'Diego',
          'Nos interesa, pero sin integrar con nuestro CRM no avanzamos.',
        ],
        ['Vos', 'Lo tenemos vía API. ¿Quién lleva esa parte de su lado?'],
        ['Diego', 'IT. Y después pasa por seguridad, que es lo que más demora.'],
      ],
      en: [
        ["Diego", "We're interested, but without CRM integration we can't move."],
        ['You', 'We support it via API. Who owns that on your side?'],
        [
          'Diego',
          'IT. And then it goes through security, which is the slowest part.',
        ],
      ],
    },
  },
];
