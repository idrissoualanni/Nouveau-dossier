import ProjectDetailClient from '@/components/ProjectDetailClient'

export const dynamic = 'force-dynamic'

export default function ProjectPage({ params }: { params: { id: string } }) {
  return <ProjectDetailClient projectId={params.id} />
}
