import ClubDetailClient from '@/components/ClubDetailClient'

export const dynamic = 'force-dynamic'

export default async function ClubPage({ params }: { params: { id: string } }) {
  const { id } = await params
  return <ClubDetailClient clubId={id} />
}
