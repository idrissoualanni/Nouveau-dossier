'use client'

import { useState } from 'react'
import { CheckCircle2, Loader2, Smartphone, ShieldCheck } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface PaymentSimulationProps {
  product: {
    id: string
    title: string
    price_fcfa: number
  }
  onClose: () => void
  onSuccess: (method: string) => void
}

export default function PaymentSimulation({ product, onClose, onSuccess }: PaymentSimulationProps) {
  const [step, setStep] = useState<'method' | 'processing' | 'success'>('method')
  const [method, setMethod] = useState<'wave' | 'orange_money' | null>(null)

  const handlePay = () => {
    setStep('processing')
    setTimeout(() => {
      setStep('success')
      setTimeout(() => {
        onSuccess(method!)
      }, 2000)
    }, 2500)
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA'
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-muted/30 border-white/10 text-white rounded-[2.5rem]">
        <DialogHeader className="p-4 pb-0 items-start">
          <DialogTitle className="text-xl font-bold">Finaliser l&apos;achat</DialogTitle>
        </DialogHeader>

        <div className="p-4">
          {step === 'method' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1">
                <span className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-widest">Article</span>
                <p className="text-white font-medium truncate">{product.title}</p>
                <p className="text-primary font-black text-xl">{formatPrice(product.price_fcfa)}</p>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Choisir le mode de paiement</p>
                
                {/* Wave */}
                <button 
                  onClick={() => setMethod('wave')}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                    method === 'wave' ? 'bg-primary/10 border-primary text-primary' : 'bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/90 flex items-center justify-center font-black text-white italic">W</div>
                    <span className="font-bold">Wave</span>
                  </div>
                  {method === 'wave' && <CheckCircle2 className="w-5 h-5" />}
                </button>

                {/* Orange Money */}
                <button 
                  onClick={() => setMethod('orange_money')}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                    method === 'orange_money' ? 'bg-orange-500/10 border-orange-500 text-orange-400' : 'bg-white/5 border-white/5 text-muted-foreground hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center font-black text-white italic">OM</div>
                    <span className="font-bold">Orange Money</span>
                  </div>
                  {method === 'orange_money' && <CheckCircle2 className="w-5 h-5" />}
                </button>
              </div>

              <Button 
                disabled={!method}
                onClick={handlePay}
                className="w-full py-6 rounded-2xl bg-primary text-white font-black uppercase tracking-widest hover:bg-primary/90 shadow-xl shadow-primary/20 disabled:opacity-50"
              >
                Payer {formatPrice(product.price_fcfa)}
              </Button>

              <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground/50 font-bold uppercase tracking-widest">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Paiement sécurisé par CampusConnect</span>
              </div>
            </div>
          )}

          {step === 'processing' && (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-6">
              <div className="relative">
                <Loader2 className="w-16 h-16 text-primary animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Smartphone className="w-6 h-6 text-muted-foreground" />
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Authentification...</h3>
                <p className="text-muted-foreground text-sm max-w-[200px]">
                  Veuillez confirmer la transaction sur votre application <span className="text-white font-bold capitalize">{method?.replace('_', ' ')}</span>.
                </p>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-6 animate-fade-in-up">
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-white mb-2">Paiement Réussi !</h3>
                <p className="text-muted-foreground text-sm">
                  Ta commande a été enregistrée. Le vendeur a été notifié.
                </p>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

