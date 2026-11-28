import type { QuizQuestion } from '../entities/Question';

/**
 * Exact 4 questions and 12 options defined in Section 9 & 10 of
 * "LAWD no Café com Case À MESA.txt".
 * Each selected option adds +1 point to its mapped ingredient.
 */
export const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'q1',
    order: 1,
    contextTag: 'Imprevistos',
    prompt: 'Quando surge uma situação inesperada, como você reage?',
    options: [
      {
        id: 'q1_a',
        label: 'A',
        text: 'Entro de cabeça e procuro uma solução rapidamente.',
        ingredientId: 'aratu',
        points: 1,
      },
      {
        id: 'q1_b',
        label: 'B',
        text: 'Mantenho a calma e observo antes de agir.',
        ingredientId: 'coco',
        points: 1,
      },
      {
        id: 'q1_c',
        label: 'C',
        text: 'Penso em quem está comigo e em como podemos resolver juntos.',
        ingredientId: 'caranguejo',
        points: 1,
      },
    ],
  },
  {
    id: 'q2',
    order: 2,
    contextTag: 'Relações',
    prompt: 'O que você mais valoriza nas suas relações com outras pessoas?',
    options: [
      {
        id: 'q2_a',
        label: 'A',
        text: 'Criar conexões, demonstrar carinho e estar presente.',
        ingredientId: 'amendoim',
        points: 1,
      },
      {
        id: 'q2_b',
        label: 'B',
        text: 'Transmitir confiança, cuidar e proteger quem é importante para mim.',
        ingredientId: 'caranguejo',
        points: 1,
      },
      {
        id: 'q2_c',
        label: 'C',
        text: 'Compartilhar, ajudar e fazer todos se sentirem incluídos.',
        ingredientId: 'milho',
        points: 1,
      },
    ],
  },
  {
    id: 'q3',
    order: 3,
    contextTag: 'Objetivos',
    prompt: 'Quando você tem um objetivo para alcançar, qual é sua postura?',
    options: [
      {
        id: 'q3_a',
        label: 'A',
        text: 'Mantenho o foco e sigo determinado até conseguir.',
        ingredientId: 'caranguejo',
        points: 1,
      },
      {
        id: 'q3_b',
        label: 'B',
        text: 'Se algo não funciona, me adapto e encontro outro caminho.',
        ingredientId: 'macaxeira',
        points: 1,
      },
      {
        id: 'q3_c',
        label: 'C',
        text: 'Não desisto facilmente, mesmo quando aparecem dificuldades.',
        ingredientId: 'caranguejo',
        points: 1,
      },
    ],
  },
  {
    id: 'q4',
    order: 4,
    contextTag: 'Essência',
    prompt: 'Qual frase mais representa sua personalidade?',
    options: [
      {
        id: 'q4_a',
        label: 'A',
        text: 'Gosto de deixar minha marca por onde passo.',
        ingredientId: 'amendoim',
        points: 1,
      },
      {
        id: 'q4_b',
        label: 'B',
        text: 'Tenho energia de sobra e gosto de movimentar as coisas.',
        ingredientId: 'aratu',
        points: 1,
      },
      {
        id: 'q4_c',
        label: 'C',
        text: 'Sou tranquilo, mas sei agir rapidamente quando necessário.',
        ingredientId: 'coco',
        points: 1,
      },
    ],
  },
] as const;
