import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db } from '../firebase'
import type { Operation, Vehicule } from '../types'
import type { OperationModele } from './plans'

const vehiculesRef = (uid: string) => collection(db, 'utilisateurs', uid, 'vehicules')
const vehiculeRef = (uid: string, id: string) => doc(db, 'utilisateurs', uid, 'vehicules', id)
const operationsRef = (uid: string, vehiculeId: string) =>
  collection(db, 'utilisateurs', uid, 'vehicules', vehiculeId, 'operations')

/** Firestore refuse les champs « undefined » : on les retire avant écriture. */
function nettoyer<T extends object>(objet: T): Partial<T> {
  return Object.fromEntries(Object.entries(objet).filter(([, v]) => v !== undefined)) as Partial<T>
}

/** Pour une mise à jour : un champ « undefined » est supprimé du document. */
function pourMiseAJour<T extends object>(objet: T): Record<string, unknown> {
  return Object.fromEntries(Object.entries(objet).map(([k, v]) => [k, v === undefined ? deleteField() : v]))
}

interface Etat<T> {
  donnees: T
  chargement: boolean
  erreur?: string
}

export function useVehicules(uid: string): Etat<Vehicule[]> {
  const [etat, setEtat] = useState<Etat<Vehicule[]>>({ donnees: [], chargement: true })
  useEffect(
    () =>
      onSnapshot(
        query(vehiculesRef(uid), orderBy('nom')),
        (snap) =>
          setEtat({
            donnees: snap.docs.map((d) => ({ ...(d.data() as Omit<Vehicule, 'id'>), id: d.id })),
            chargement: false,
          }),
        (e) => setEtat({ donnees: [], chargement: false, erreur: e.message }),
      ),
    [uid],
  )
  return etat
}

export function useOperations(uid: string, vehiculeId: string): Etat<Operation[]> {
  const [etat, setEtat] = useState<Etat<Operation[]>>({ donnees: [], chargement: true })
  useEffect(
    () =>
      onSnapshot(
        operationsRef(uid, vehiculeId),
        (snap) =>
          setEtat({
            donnees: snap.docs.map((d) => ({ ...(d.data() as Omit<Operation, 'id'>), id: d.id })),
            chargement: false,
          }),
        (e) => setEtat({ donnees: [], chargement: false, erreur: e.message }),
      ),
    [uid, vehiculeId],
  )
  return etat
}

/** Opérations de tous les véhicules, pour afficher l'état de chacun dans la liste. */
export function useOperationsParVehicule(uid: string, vehiculeIds: string[]): Record<string, Operation[]> {
  const [parVehicule, setParVehicule] = useState<Record<string, Operation[]>>({})
  const cle = vehiculeIds.join(',')
  useEffect(() => {
    const desabonnements = vehiculeIds.map((id) =>
      onSnapshot(operationsRef(uid, id), (snap) =>
        setParVehicule((p) => ({
          ...p,
          [id]: snap.docs.map((d) => ({ ...(d.data() as Omit<Operation, 'id'>), id: d.id })),
        })),
      ),
    )
    return () => desabonnements.forEach((f) => f())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, cle])
  return parVehicule
}

/**
 * Crée le véhicule et ses opérations en une seule écriture.
 * L'identifiant est connu tout de suite : hors connexion, Firestore applique l'écriture en local
 * et ne résout la promesse qu'une fois le serveur joint, il ne faut donc pas l'attendre pour naviguer.
 */
export function creerVehicule(
  uid: string,
  vehicule: Omit<Vehicule, 'id'>,
  operations: OperationModele[],
): { id: string; ecriture: Promise<void> } {
  const ref = doc(vehiculesRef(uid))
  const lot = writeBatch(db)
  lot.set(ref, nettoyer(vehicule))
  operations.forEach((op) => lot.set(doc(operationsRef(uid, ref.id)), nettoyer(op)))
  return { id: ref.id, ecriture: lot.commit() }
}

export function modifierVehicule(uid: string, id: string, champs: Partial<Omit<Vehicule, 'id'>>) {
  return updateDoc(vehiculeRef(uid, id), pourMiseAJour(champs))
}

export async function supprimerVehicule(uid: string, id: string) {
  // Firestore ne supprime pas les sous-collections avec le document : on efface d'abord les opérations.
  const ops = await getDocs(operationsRef(uid, id))
  const lot = writeBatch(db)
  ops.docs.forEach((d) => lot.delete(d.ref))
  lot.delete(vehiculeRef(uid, id))
  await lot.commit()
}

export function ajouterOperation(uid: string, vehiculeId: string, op: OperationModele) {
  return addDoc(operationsRef(uid, vehiculeId), nettoyer(op))
}

export function modifierOperation(
  uid: string,
  vehiculeId: string,
  id: string,
  champs: Partial<Omit<Operation, 'id'>>,
) {
  return updateDoc(doc(operationsRef(uid, vehiculeId), id), pourMiseAJour(champs))
}

export function supprimerOperation(uid: string, vehiculeId: string, id: string) {
  return deleteDoc(doc(operationsRef(uid, vehiculeId), id))
}
