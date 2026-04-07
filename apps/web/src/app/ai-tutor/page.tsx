import StudyAssistant from '@/components/ai/StudyAssistant';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Auras - Votre Tuteur IA',
  description: 'Assistant d\'apprentissage alimenté par IA pour les étudiants africains.',
};

export default function AITutorPage() {
  return <StudyAssistant />;
}
