import StudyAssistant from '@/components/ai/StudyAssistant';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Aura - Votre Tuteur IA',
  description: 'Assistant d\'apprentissage alimenté par IA pour les étudiants.',
};

export default function AITutorPage() {
  return <StudyAssistant />;
}
