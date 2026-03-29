'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { 
  ShoppingBag, Upload, X, Loader2, CheckCircle2, ChevronLeft,
  Package, Wrench, Gift, MapPin
} from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { toast } from 'sonner'

const PRODUCT_CATEGORIES = ['Livre', 'Meuble', 'Électronique', 'Vêtement', 'Nourriture', 'Autre']
const SERVICE_CATEGORIES = ['Cours', 'Informatique', 'Autre']

export default function NewListingForm() {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [images, setImages] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    type: 'product' as 'product' | 'service',
    category: 'Autre',
    is_free: false,
    location: ''
  })

  const supabase = createClient()
  const router = useRouter()

  const handleTypeChange = (newType: 'product' | 'service') => {
    setFormData(prev => ({
      ...prev,
      type: newType,
      category: newType === 'service' ? 'Cours' : 'Autre',
      is_free: false
    }))
  }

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

      const { error } = await supabase
        .from('listings')
        .insert({
          seller_id: user.id,
          title: formData.title,
          description: formData.description,
          price_fcfa: formData.is_free ? 0 : parseInt(formData.price) || 0,
          type: formData.type,
          category: formData.category,
          images: imageUrls,
          is_free: formData.is_free,
          location: formData.location || null,
          status: 'active'
        })

      if (error) throw error

      toast.success('Annonce publiée avec succès !')
      setSuccess(true)
      setTimeout(() => router.push('/marketplace'), 2000)
    } catch (err) {
      console.error('Error creating listing:', err)
      toast.error('Erreur lors de la création de l\'annonce.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in-up">
        <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mb-6 ring-8 ring-emerald-500/5">
          <CheckCircle2 className="w-10 h-10 text-emerald-500" />
        </div>
        <h2 className="text-2xl font-black text-white mb-2">Annonce publiée !</h2>
        <p className="text-white/40">Redirection vers la marketplace...</p>
      </div>
    )
  }

  const categories = formData.type === 'service' ? SERVICE_CATEGORIES : PRODUCT_CATEGORIES

  return (
    <div className="min-h-screen bg-[#020617] pt-24 pb-12 px-4">
      <div className="max-w-3xl mx-auto">
        <Link href="/marketplace" className="inline-flex items-center gap-2 text-white/40 hover:text-white mb-8 transition-colors group">
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Retour à la Marketplace</span>
        </Link>

        <div className="bg-white/[0.03] border border-white/[0.06] rounded-[2.5rem] p-8 shadow-2xl">
          
          {/* Header */}
          <div className="flex items-center gap-4 mb-10">
            <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center">
              <ShoppingBag className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">Publier une annonce</h1>
              <p className="text-sm text-white/40">Vends, donne ou propose un service à la communauté</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Type Selector */}
            <div className="space-y-3">
              <label className="text-xs font-black uppercase tracking-widest text-white/40">Type d'annonce</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleTypeChange('product')}
                  className={`relative flex items-center gap-3 p-4 rounded-2xl border font-bold text-sm transition-all ${
                    formData.type === 'product' 
                      ? 'bg-primary/10 border-primary/60 text-white' 
                      : 'bg-white/[0.02] border-white/10 text-white/40 hover:bg-white/[0.04]'
                  }`}
                >
                  <Package className={`w-5 h-5 ${formData.type === 'product' ? 'text-primary' : ''}`} />
                  <div className="text-left">
                    <div className="font-black">Produit</div>
                    <div className="text-[10px] font-normal text-white/30">Livre, meuble, vêtement...</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange('service')}
                  className={`relative flex items-center gap-3 p-4 rounded-2xl border font-bold text-sm transition-all ${
                    formData.type === 'service' 
                      ? 'bg-violet-500/10 border-violet-500/60 text-white' 
                      : 'bg-white/[0.02] border-white/10 text-white/40 hover:bg-white/[0.04]'
                  }`}
                >
                  <Wrench className={`w-5 h-5 ${formData.type === 'service' ? 'text-violet-400' : ''}`} />
                  <div className="text-left">
                    <div className="font-black">Service</div>
                    <div className="text-[10px] font-normal text-white/30">Cours, aide informatique...</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Photos */}
            <div className="space-y-3">
              <label className="text-xs font-black uppercase tracking-widest text-white/40">Photos {formData.type === 'service' ? '(optionnel)' : ''}</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {previews.map((url, i) => (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-white/10 group">
                    <Image src={url} alt="Preview" fill className="object-cover" />
                    <button 
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {previews.length < 4 && (
                  <label className="aspect-square rounded-xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-2 hover:bg-white/[0.02] hover:border-primary/50 cursor-pointer transition-all">
                    <Upload className="w-6 h-6 text-white/20" />
                    <span className="text-[10px] font-bold text-white/20 uppercase">Ajouter</span>
                    <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageChange} />
                  </label>
                )}
              </div>
            </div>

            {/* Title + Category */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-white/40">Titre de l'annonce *</label>
                <input
                  required
                  type="text"
                  placeholder={formData.type === 'service' ? 'Ex: Cours de Mathématiques' : 'Ex: MacBook Pro 2021'}
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="w-full px-4 py-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-white/20"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-white/40">Catégorie *</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                  className="w-full px-4 py-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat} className="bg-slate-900">{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Price + Location */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black uppercase tracking-widest text-white/40">
                    {formData.type === 'service' ? 'Tarif (FCFA / heure)' : 'Prix (FCFA)'}
                  </label>
                  {formData.type === 'product' && (
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, is_free: !prev.is_free }))}
                      className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border transition-all ${
                        formData.is_free 
                          ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'
                          : 'bg-white/5 border-white/10 text-white/30 hover:text-white hover:border-white/20'
                      }`}
                    >
                      <Gift className="w-3 h-3" />
                      Don Gratuit
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    required={!formData.is_free}
                    disabled={formData.is_free}
                    type="number"
                    min="0"
                    placeholder={formData.is_free ? 'Gratuit 🎁' : '0'}
                    value={formData.is_free ? '' : formData.price}
                    onChange={e => setFormData({...formData, price: e.target.value})}
                    className="w-full px-4 py-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-white/20 disabled:opacity-40"
                  />
                  {!formData.is_free && (
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 font-bold text-sm">FCFA</span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-white/40">Lieu de remise</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                  <input
                    type="text"
                    placeholder="Ex: Bibliothèque centrale, Campus A..."
                    value={formData.location}
                    onChange={e => setFormData({...formData, location: e.target.value})}
                    className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-white/20"
                  />
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-white/40">Description *</label>
              <textarea
                required
                rows={4}
                placeholder={formData.type === 'service' 
                  ? 'Décris ton service, ton niveau, tes disponibilités...' 
                  : 'État, dimensions, raison de la vente, informations utiles...'}
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                className="w-full px-4 py-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none placeholder:text-white/20"
              />
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full py-5 rounded-2xl bg-primary text-white font-black uppercase tracking-widest hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-3 disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : `Publier l'annonce`}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
