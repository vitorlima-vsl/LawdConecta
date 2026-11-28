import type { IngredientId, IngredientProfile } from '../entities/Ingredient';

export const INGREDIENTS: Record<IngredientId, IngredientProfile> = {
  amendoim: {
    id: 'amendoim',
    name: 'Amendoim',
    trait: 'Afetuoso',
    tagline: 'Aconchego em cada detalhe e presença que marca.',
    description:
      'Assim como o amendoim cozido que aquece qualquer roda de conversa em Sergipe, você chega devagar, cria laços genuínos e faz todo mundo se sentir em casa. Seu jeito carinhoso transforma encontros simples em memórias inesquecíveis.',
    culturalNote:
      'Presença garantida nas feiras, praias e no São João sergipano — impossível comer só um, impossível não se apegar.',
    stickerPhrase: 'Sou Amendoim: 100% afeto e presença!',
    maxAvailablePoints: 2,
    accentColor: '#E89B48',
    gradientFrom: '#D97706',
    gradientTo: '#92400E',
    badgeBg: 'rgba(232, 155, 72, 0.16)',
    keywords: ['Carinho', 'Conexão', 'Presença', 'Acolhimento'],
  },
  milho: {
    id: 'milho',
    name: 'Milho',
    trait: 'Generoso',
    tagline: 'Coração aberto que faz todo mundo se sentir parte da mesa.',
    description:
      'Você é a alma da partilha! Igual ao milho que vira pamonha, canjica, bolo e cuscuz para alimentar a turma inteira, você multiplica boas ideias, inclui quem chega por último e transborda generosidade por onde passa.',
    culturalNote:
      'Base afetiva da mesa nordestina e estrela do São João de Sergipe: nasce em espiga para nunca ser vivido sozinho.',
    stickerPhrase: 'Sou Milho: generoso e sempre pronto pra somar!',
    maxAvailablePoints: 1,
    accentColor: '#FACC15',
    gradientFrom: '#EAB308',
    gradientTo: '#A16207',
    badgeBg: 'rgba(250, 204, 21, 0.16)',
    keywords: ['Partilha', 'Inclusão', 'Empatia', 'Abundância'],
  },
  macaxeira: {
    id: 'macaxeira',
    name: 'Macaxeira',
    trait: 'Versátil',
    tagline: 'Jogo de cintura, criatividade e mil jeitos de brilhar.',
    description:
      'Cozida, frita, no escondidinho ou no café da manhã — a macaxeira se reinventa sem perder a raiz, e você é exatamente assim! Diante de qualquer imprevisto, encontra um caminho criativo e se encaixa em qualquer projeto com naturalidade.',
    culturalNote:
      'Raiz forte da culinária sergipana, símbolo de resiliência e versatilidade na mesa de todos os dias.',
    stickerPhrase: 'Sou Macaxeira: raiz forte e 100% versátil!',
    maxAvailablePoints: 1,
    accentColor: '#D6B892',
    gradientFrom: '#C29B6C',
    gradientTo: '#78563A',
    badgeBg: 'rgba(214, 184, 146, 0.16)',
    keywords: ['Adaptação', 'Criatividade', 'Resiliência', 'Versatilidade'],
  },
  caranguejo: {
    id: 'caranguejo',
    name: 'Caranguejo',
    trait: 'Protetor',
    tagline: 'Foco firme, lealdade inabalável e cuidado com quem importa.',
    description:
      'Ícone maior da nossa cultura, você carrega casco firme e coração gigante. Quando assume um propósito ou escolhe seus parceiros, vai até o fim: protege a equipe, transmite segurança e não desiste no primeiro obstáculo.',
    culturalNote:
      'Patrimônio vivo da Passarela do Caranguejo na Orla de Atalaia — símbolo de união em volta da mesa sergipana.',
    stickerPhrase: 'Sou Caranguejo: foco, lealdade e proteção!',
    maxAvailablePoints: 3,
    accentColor: '#F45D48',
    gradientFrom: '#E11D48',
    gradientTo: '#9F1239',
    badgeBg: 'rgba(244, 93, 72, 0.16)',
    keywords: ['Proteção', 'Foco', 'Confiança', 'Determinação'],
  },
  coco: {
    id: 'coco',
    name: 'Coco',
    trait: 'Tranquilo',
    tagline: 'Brisa serena, mente clara e equilíbrio sob pressão.',
    description:
      'Como água de coco gelada na brisa de Aracaju, sua presença acalma o ambiente. Você observa com inteligência antes de agir, evita tempestades desnecessárias e sabe a hora exata de entrar em ação com precisão e leveza.',
    culturalNote:
      'Do coqueiral da costa sergipana ao leite de coco nas receitas tradicionais: refresca, equilibra e sustenta.',
    stickerPhrase: 'Sou Coco: brisa boa, calma e clareza!',
    maxAvailablePoints: 2,
    accentColor: '#34D399',
    gradientFrom: '#10B981',
    gradientTo: '#047857',
    badgeBg: 'rgba(52, 211, 153, 0.16)',
    keywords: ['Calma', 'Equilíbrio', 'Observação', 'Leveza'],
  },
  aratu: {
    id: 'aratu',
    name: 'Aratu',
    trait: 'Ágil',
    tagline: 'Energia elétrica, iniciativa rápida e movimento constante.',
    description:
      'Ninguém te segura parado! Igual ao aratu ligeiro dos manguezais sergipanos, você tem faro rápido para oportunidades, entra de cabeça nos desafios e contagia todo mundo com seu ritmo vibrante e cheio de atitude.',
    culturalNote:
      'Tesouro dos manguezais de Sergipe e estrela das moquecas e catados — pequeno no tamanho, gigante na agilidade.',
    stickerPhrase: 'Sou Aratu: energia pura e ação rápida!',
    maxAvailablePoints: 2,
    accentColor: '#FB7185',
    gradientFrom: '#F97316',
    gradientTo: '#BE123C',
    badgeBg: 'rgba(251, 113, 133, 0.16)',
    keywords: ['Agilidade', 'Energia', 'Iniciativa', 'Movimento'],
  },
};

export const INGREDIENT_LIST: readonly IngredientProfile[] = Object.values(INGREDIENTS);
