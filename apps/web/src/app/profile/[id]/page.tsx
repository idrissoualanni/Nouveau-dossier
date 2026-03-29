import ProfileClient from '@/components/ProfileClient'

export const dynamic = 'force-dynamic'

export default function PublicProfilePage({ params }: { params: { id: string } }) {
  return <ProfileClient targetUserId={params.id} />
}
