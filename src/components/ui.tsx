import type { ReactNode } from 'react'
import type { Situation } from '../lib/echeances'

const LIBELLES: Record<Situation, string> = {
  depasse: 'Dépassé',
  bientot: 'Bientôt',
  a_jour: 'À jour',
  a_renseigner: 'À renseigner',
  sans_intervalle: 'Régulier',
  terminee: 'Fait',
}

const COULEURS: Record<Situation, string> = {
  depasse: 'bg-red-100 text-red-800',
  bientot: 'bg-amber-100 text-amber-800',
  a_jour: 'bg-emerald-100 text-emerald-800',
  a_renseigner: 'bg-slate-200 text-slate-700',
  sans_intervalle: 'bg-sky-100 text-sky-800',
  terminee: 'bg-slate-100 text-slate-500',
}

export function BadgeSituation({ situation }: { situation: Situation }) {
  return (
    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${COULEURS[situation]}`}>
      {LIBELLES[situation]}
    </span>
  )
}

export function Carte({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-xl bg-white p-4 shadow-sm ${className}`}>{children}</section>
}

export function Champ({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-600">{label}</span>
      {children}
    </label>
  )
}
