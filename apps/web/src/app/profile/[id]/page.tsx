import ProfileClient from '@/components/ProfileClient'

export const dynamic = 'force-dynamic'

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <ProfileClient targetUserId={id} />
}
