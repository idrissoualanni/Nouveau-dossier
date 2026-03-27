'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { ShoppingBag, Upload, X, Loader2, CheckCircle2, ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

export default function NewListingForm() {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [images, setImages] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    type: 'product' as 'product' | 'service'
  })

  const supabase = createClient()
  const router = useRouter()

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files)
      setImages(prev => [...prev, ...newFiles])
      
      const newPreviews = newFiles.map(file => URL.createObjectURL(file))
      setPreviews(prev => [...prev, ...newPreviews])
    }
  }

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index))
    setPreviews(previews.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    const sanitizeFilename = (name: string) => {
      return name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9.-]/g, '_')
    }

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Non connecté')

      const imageUrls: string[] = []

      // Upload images helper
      for (const file of images) {
        const sanitizedName = sanitizeFilename(file.name)
        const fileExt = sanitizedName.split('.').pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`
        const filePath = `${user.id}/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('marketplace-media')
          .upload(filePath, file)

        if (uploadError) throw uploadError

        const { data: { publicUrl } } = supabase.storage
          .from('marketplace-media')
          .getPublicUrl(filePath)
        
        imageUrls.push(publicUrl)
      }

      // Create listing
      const { error } = await supabase
        .from('listings')
        .insert({
          seller_id: user.id,
          title: formData.title,
          description: formData.description,
          price_fcfa: parseInt(formData.price),
          type: formData.type,
          images: imageUrls,
          status: 'active'
        })

      if (error) throw error

      setSuccess(true)
      setTimeout(() => router.push('/marketplace'), 2000)
    } catch (err) {
      console.error('Error creating listing:', err)
      alert('Erreur lors de la création de l\'annonce.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in-up">
        <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mb-6">
          <CheckCircle2 className="w-10 h-10 text-green-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Annonce publiée !</h2>
        <p className="text-white/40">Redirection vers la marketplace...</p>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-4">
      <Link href="/marketplace" className="inline-flex items-center gap-2 text-white/40 hover:text-white mb-8 transition-colors group">
        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span>Retour à la Marketplace</span>
      </Link>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-8 shadow-2xl">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/20 flex items-center justify-center">
            <ShoppingBag className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Vendre un article</h1>
            <p className="text-sm text-white/40">Partage ton talent ou vide tes placards.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Images Upload */}
          <div className="space-y-4">
            <label className="text-sm font-bold text-white/60 uppercase tracking-widest">Photos de l&apos;article</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {previews.map((url, i) => (
                <div key={i} className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 group">
                  <Image src={url} alt="Preview" fill className="object-cover" />
                  <button 
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {previews.length < 4 && (
                <label className="aspect-square rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-2 hover:bg-white/[0.02] hover:border-blue-500/50 cursor-pointer transition-all">
                  <Upload className="w-6 h-6 text-white/20" />
                  <span className="text-[10px] font-bold text-white/20 uppercase">Ajouter</span>
                  <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageChange} />
                </label>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Title */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-white/60 uppercase tracking-widest">Titre de l&apos;annonce</label>
              <input
                required
                type="text"
                placeholder="Ex: iPhone 12, Aide cours de Maths..."
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                className="w-full px-5 py-4 rounded-xl bg-white/[0.03] border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>

            {/* Type */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-white/60 uppercase tracking-widest">Catégorie</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({...formData, type: 'product'})}
                  className={`flex-1 py-4 rounded-xl border font-bold text-sm transition-all ${
                    formData.type === 'product' ? 'bg-blue-600/10 border-blue-500 text-blue-400' : 'bg-white/[0.02] border-white/10 text-white/30'
                  }`}
                >
                  Produit
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({...formData, type: 'service'})}
                  className={`flex-1 py-4 rounded-xl border font-bold text-sm transition-all ${
                    formData.type === 'service' ? 'bg-blue-600/10 border-blue-500 text-blue-400' : 'bg-white/[0.02] border-white/10 text-white/30'
                  }`}
                >
                  Service
                </button>
              </div>
            </div>
          </div>

          {/* Price */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-white/60 uppercase tracking-widest">Prix (FCFA)</label>
            <div className="relative">
              <input
                required
                type="number"
                placeholder="0"
                value={formData.price}
                onChange={e => setFormData({...formData, price: e.target.value})}
                className="w-full px-5 py-4 rounded-xl bg-white/[0.03] border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none"
              />
              <span className="absolute right-5 top-1/2 -translate-y-1/2 text-white/20 font-bold">FCFA</span>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-white/60 uppercase tracking-widest">Description</label>
            <textarea
              required
              rows={4}
              placeholder="Décris ton article ou service en quelques lignes..."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full px-5 py-4 rounded-xl bg-white/[0.03] border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none"
            />
          </div>

          <button
            disabled={loading}
            type="submit"
            className="w-full py-5 rounded-2xl bg-blue-600 text-white font-black uppercase tracking-widest hover:bg-blue-500 transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-3"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Publier l\'annonce'}
          </button>
        </form>
      </div>
    </div>
  )
}
