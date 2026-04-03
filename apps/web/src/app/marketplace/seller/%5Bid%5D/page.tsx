import SellerProfileClient from '@/components/marketplace/SellerProfileClient'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function SellerProfilePage({ params }: PageProps) {
  const { id } = await params
  return <SellerProfileClient sellerId={id} />
}
