/*
Un classement demandé au serveur (web.9.3.2), pour la ligue et le classement public : redemandé quand la clé change
(le mois, et ce qui peut changer le classement, comme les membres de la ligue).

Le « chargement » n'est pas un état qu'on pose au début de la demande (un setState au début d'un effet relance un
affichage pour rien) : on garde la clé de la dernière réponse reçue, et tant qu'elle n'est pas la clé demandée, c'est
qu'on attend. useEffectEvent (React 19.2) donne à l'effet la dernière version de demander sans le relancer quand
demander change (une nouvelle fonction à chaque affichage).

Depuis web.9.6, il est aussi redemandé, à clé égale, à chaque ouverture de la fenêtre des statistiques et dès que des
parties arrivent au profil (évènement PARTIES_AU_PROFIL d'envoi.ts) : avant, il restait celui de la première
demande tant que la page restait ouverte, sans la partie qu'on venait de jouer. Pendant cette nouvelle demande, la
clé de la réponse gardée est toujours la bonne : l'ancien classement reste affiché, sans « Chargement… » qui clignote.
 */
import { useContext, useEffect, useEffectEvent, useState } from 'react'
import { FenetreOuverte } from './panneau.ts'
import type { Classement } from './domaine/classement.ts'
import { PARTIES_AU_PROFIL } from './envoi.ts'

export function useClassement(
  demander: () => Promise<Classement | undefined>,
  cle: string,
): Classement | undefined | 'chargement' {
  // la fenêtre des statistiques est-elle ouverte ? Fermée, on ne demande rien ; rouverte, on redemande
  const ouverte = useContext(FenetreOuverte)
  const [recu, setRecu] = useState<{ cle: string; classement: Classement | undefined }>()
  // augmente à chaque arrivée de parties au profil : un changement relance l'effet ci-dessous
  const [arrivees, setArrivees] = useState(0)
  const demanderMaintenant = useEffectEvent(demander)
  useEffect(() => {
    const compter = () => setArrivees((avant) => avant + 1)
    window.addEventListener(PARTIES_AU_PROFIL, compter)
    return () => window.removeEventListener(PARTIES_AU_PROFIL, compter)
  }, [])
  useEffect(() => {
    if (!ouverte) {
      return
    }
    // « annule » : une réponse arrivée après un changement de clé (ou la fenêtre fermée) est ignorée
    let annule = false
    void demanderMaintenant().then((classement) => {
      if (!annule) {
        setRecu({ cle, classement })
      }
    })
    return () => {
      annule = true
    }
  }, [cle, ouverte, arrivees])
  return recu?.cle === cle ? recu.classement : 'chargement'
}
