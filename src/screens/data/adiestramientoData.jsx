// 📁 src/screens/adiestramientoData.js

import i18n from '../../config/i18n';

const getDataPerro = () => ({
  consejos: [
    {
      id: 'p1',
      title: i18n.t('adiestramiento.perro.consejos.p1.title'),
      description: i18n.t('adiestramiento.perro.consejos.p1.description'),
      image:
        'https://images.pexels.com/photos/59523/pexels-photo-59523.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
    {
      id: 'p2',
      title: i18n.t('adiestramiento.perro.consejos.p2.title'),
      description: i18n.t('adiestramiento.perro.consejos.p2.description'),
      image:
        'https://images.pexels.com/photos/58997/pexels-photo-58997.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
    {
      id: 'p3',
      title: i18n.t('adiestramiento.perro.consejos.p3.title'),
      description: i18n.t('adiestramiento.perro.consejos.p3.description'),
      image:
        'https://images.pexels.com/photos/10991696/pexels-photo-10991696.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
    {
      id: 'p4',
      title: i18n.t('adiestramiento.perro.consejos.p4.title'),
      description: i18n.t('adiestramiento.perro.consejos.p4.description'),
      image:
        'https://images.pexels.com/photos/7210748/pexels-photo-7210748.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
    {
      id: 'p5',
      title: i18n.t('adiestramiento.perro.consejos.p5.title'),
      description: i18n.t('adiestramiento.perro.consejos.p5.description'),
      image:
        'https://images.pexels.com/photos/4056462/pexels-photo-4056462.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
  ],
  tutoriales: [
    {
      id: 't-p1',
      icon: 'bone',
      title: i18n.t('adiestramiento.perro.tutoriales.tp1.title'),
      pro_tip: i18n.t('adiestramiento.perro.tutoriales.tp1.pro_tip'),
      steps: [
        i18n.t('adiestramiento.perro.tutoriales.tp1.steps.0'),
        i18n.t('adiestramiento.perro.tutoriales.tp1.steps.1'),
        i18n.t('adiestramiento.perro.tutoriales.tp1.steps.2'),
        i18n.t('adiestramiento.perro.tutoriales.tp1.steps.3'),
      ],
    },
    {
      id: 't-p2',
      icon: 'hand-sparkles',
      title: i18n.t('adiestramiento.perro.tutoriales.tp2.title'),
      pro_tip: i18n.t('adiestramiento.perro.tutoriales.tp2.pro_tip'),
      steps: [
        i18n.t('adiestramiento.perro.tutoriales.tp2.steps.0'),
        i18n.t('adiestramiento.perro.tutoriales.tp2.steps.1'),
        i18n.t('adiestramiento.perro.tutoriales.tp2.steps.2'),
        i18n.t('adiestramiento.perro.tutoriales.tp2.steps.3'),
      ],
    },
    {
      id: 't-p3',
      icon: 'dog',
      title: i18n.t('adiestramiento.perro.tutoriales.tp3.title'),
      pro_tip: i18n.t('adiestramiento.perro.tutoriales.tp3.pro_tip'),
      steps: [
        i18n.t('adiestramiento.perro.tutoriales.tp3.steps.0'),
        i18n.t('adiestramiento.perro.tutoriales.tp3.steps.1'),
        i18n.t('adiestramiento.perro.tutoriales.tp3.steps.2'),
        i18n.t('adiestramiento.perro.tutoriales.tp3.steps.3'),
      ],
    },
    {
      id: 't-p4',
      icon: 'ban',
      title: i18n.t('adiestramiento.perro.tutoriales.tp4.title'),
      pro_tip: i18n.t('adiestramiento.perro.tutoriales.tp4.pro_tip'),
      steps: [
        i18n.t('adiestramiento.perro.tutoriales.tp4.steps.0'),
        i18n.t('adiestramiento.perro.tutoriales.tp4.steps.1'),
        i18n.t('adiestramiento.perro.tutoriales.tp4.steps.2'),
      ],
    },
    {
      id: 't-p5',
      icon: 'running',
      title: i18n.t('adiestramiento.perro.tutoriales.tp5.title'),
      pro_tip: i18n.t('adiestramiento.perro.tutoriales.tp5.pro_tip'),
      steps: [
        i18n.t('adiestramiento.perro.tutoriales.tp5.steps.0'),
        i18n.t('adiestramiento.perro.tutoriales.tp5.steps.1'),
        i18n.t('adiestramiento.perro.tutoriales.tp5.steps.2'),
        i18n.t('adiestramiento.perro.tutoriales.tp5.steps.3'),
      ],
    },
  ],
});

const getDataGato = () => ({
  consejos: [
    {
      id: 'g1',
      title: i18n.t('adiestramiento.gato.consejos.g1.title'),
      description: i18n.t('adiestramiento.gato.consejos.g1.description'),
      image:
        'https://images.pexels.com/photos/104827/cat-pet-animal-domestic-104827.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
    {
      id: 'g2',
      title: i18n.t('adiestramiento.gato.consejos.g2.title'),
      description: i18n.t('adiestramiento.gato.consejos.g2.description'),
      image:
        'https://images.pexels.com/photos/596590/pexels-photo-596590.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
    {
      id: 'g3',
      title: i18n.t('adiestramiento.gato.consejos.g3.title'),
      description: i18n.t('adiestramiento.gato.consejos.g3.description'),
      image:
        'https://images.pexels.com/photos/416160/pexels-photo-416160.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
    {
      id: 'g4',
      title: i18n.t('adiestramiento.gato.consejos.g4.title'),
      description: i18n.t('adiestramiento.gato.consejos.g4.description'),
      image:
        'https://images.pexels.com/photos/1828875/pexels-photo-1828875.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
    {
      id: 'g5',
      title: i18n.t('adiestramiento.gato.consejos.g5.title'),
      description: i18n.t('adiestramiento.gato.consejos.g5.description'),
      image:
        'https://images.pexels.com/photos/979247/pexels-photo-979247.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
    {
      id: 'g6',
      title: i18n.t('adiestramiento.gato.consejos.g6.title'),
      description: i18n.t('adiestramiento.gato.consejos.g6.description'),
      image:
        'https://images.pexels.com/photos/1741205/pexels-photo-1741205.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
    },
  ],
  tutoriales: [
    {
      id: 't-g1',
      icon: 'bullseye',
      title: i18n.t('adiestramiento.gato.tutoriales.tg1.title'),
      pro_tip: i18n.t('adiestramiento.gato.tutoriales.tg1.pro_tip'),
      steps: [
        i18n.t('adiestramiento.gato.tutoriales.tg1.steps.0'),
        i18n.t('adiestramiento.gato.tutoriales.tg1.steps.1'),
        i18n.t('adiestramiento.gato.tutoriales.tg1.steps.2'),
        i18n.t('adiestramiento.gato.tutoriales.tg1.steps.3'),
      ],
    },
    {
      id: 't-g2',
      icon: 'hand-point-up',
      title: i18n.t('adiestramiento.gato.tutoriales.tg2.title'),
      pro_tip: i18n.t('adiestramiento.gato.tutoriales.tg2.pro_tip'),
      steps: [
        i18n.t('adiestramiento.gato.tutoriales.tg2.steps.0'),
        i18n.t('adiestramiento.gato.tutoriales.tg2.steps.1'),
        i18n.t('adiestramiento.gato.tutoriales.tg2.steps.2'),
        i18n.t('adiestramiento.gato.tutoriales.tg2.steps.3'),
      ],
    },
    {
      id: 't-g3',
      icon: 'cat',
      title: i18n.t('adiestramiento.gato.tutoriales.tg3.title'),
      pro_tip: i18n.t('adiestramiento.gato.tutoriales.tg3.pro_tip'),
      steps: [
        i18n.t('adiestramiento.gato.tutoriales.tg3.steps.0'),
        i18n.t('adiestramiento.gato.tutoriales.tg3.steps.1'),
        i18n.t('adiestramiento.gato.tutoriales.tg3.steps.2'),
        i18n.t('adiestramiento.gato.tutoriales.tg3.steps.3'),
      ],
    },
    {
      id: 't-g4',
      icon: 'check-circle',
      title: i18n.t('adiestramiento.gato.tutoriales.tg4.title'),
      pro_tip: i18n.t('adiestramiento.gato.tutoriales.tg4.pro_tip'),
      steps: [
        i18n.t('adiestramiento.gato.tutoriales.tg4.steps.0'),
        i18n.t('adiestramiento.gato.tutoriales.tg4.steps.1'),
        i18n.t('adiestramiento.gato.tutoriales.tg4.steps.2'),
        i18n.t('adiestramiento.gato.tutoriales.tg4.steps.3'),
      ],
    },
    {
      id: 't-g5',
      icon: 'volume-up',
      title: i18n.t('adiestramiento.gato.tutoriales.tg5.title'),
      pro_tip: i18n.t('adiestramiento.gato.tutoriales.tg5.pro_tip'),
      steps: [
        i18n.t('adiestramiento.gato.tutoriales.tg5.steps.0'),
        i18n.t('adiestramiento.gato.tutoriales.tg5.steps.1'),
        i18n.t('adiestramiento.gato.tutoriales.tg5.steps.2'),
        i18n.t('adiestramiento.gato.tutoriales.tg5.steps.3'),
      ],
    },
  ],
});

/**
 * Determina el tipo de mascota (perro o gato) basado en el string de la especie.
 * @param {string} especie
 * @returns {object} { tipo, data, emoji }
 */
export const determinarTipoMascota = (especie) => {
  if (!especie || typeof especie !== 'string') {
    return { tipo: 'desconocido', data: getDataPerro(), emoji: '🐾' };
  }

  const especieLimpia = especie.toLowerCase().trim();

  const palabrasClavePerro = [
    'perro',
    'can',
    'canino',
    'dog',
    'cachorro',
    'pastor',
    'labrador',
    'golden',
    'bulldog',
    'chihuahua',
    'beagle',
    'poodle',
    'cocker',
    'schnauzer',
    'mestizo',
  ];

  const palabrasClaveGato = [
    'gato',
    'felino',
    'cat',
    'gatito',
    'minino',
    'michi',
    'siames',
    'persa',
    'angora',
    'bengala',
    'esfinge',
    'comun europeo',
  ];

  if (palabrasClavePerro.some((p) => especieLimpia.includes(p))) {
    return { tipo: 'perro', data: getDataPerro(), emoji: '🐕' };
  }

  if (palabrasClaveGato.some((p) => especieLimpia.includes(p))) {
    return { tipo: 'gato', data: getDataGato(), emoji: '🐱' };
  }

  return { tipo: 'desconocido', data: getDataPerro(), emoji: '🐾' };
};