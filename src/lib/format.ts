// Classes de style partagées et fonctions de mise en forme.

export const classeSaisie =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base focus:border-[#1e3a5f] focus:outline-none focus:ring-1 focus:ring-[#1e3a5f]'

export const classeBoutonPrincipal =
  'rounded-xl bg-[#1e3a5f] px-4 py-2.5 font-medium text-white shadow-sm hover:bg-[#2a4d7a] disabled:opacity-50'

export const classeBoutonSecondaire =
  'rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-medium text-slate-700 hover:bg-slate-50'

export function formaterKm(km: number): string {
  return `${km.toLocaleString('fr-FR')} km`
}

export function formaterDate(date: Date): string {
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** Champ numérique : chaîne vide → undefined. */
export function lireNombre(valeur: string): number | undefined {
  const n = Number(valeur.replace(/\s/g, ''))
  return valeur.trim() === '' || Number.isNaN(n) ? undefined : n
}
