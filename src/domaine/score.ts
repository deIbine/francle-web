/*
Le score Francle : des points par partie du jour, 10 au plus. Le barème de web.9.7 (décidé le 28 novembre 2026) :
10 sur 10 se gagne en mode classique, sans les modes difficiles.

    victoire en n essais     9 − n        (1 essai : 8 points … 6 essais : 3 points)
    bonus des départements   0, 1 ou 2    (moins de la moitié trouvée : 0 ; au moins la moitié : 1 ; tous : 2)
    défaite ou abandon       0, et rien d'autre (le bonus n'existe qu'après une victoire)

Les modes 🌀 et 🙈 ne rapportent plus de points (avant web.9.7 : +1 chacun, et 8 au plus sans eux) : ils restent un
défi, que l'emoji du partage montre. 10 sur 10 veut dire « parfait » : trouvée du premier coup, et tous les
départements nommés.

Écrite une seule fois, ici, et reprise partout : la fenêtre des statistiques, le lien de comparaison, les chiffres de
tous et les classements, que le serveur calcule avec ce même fichier. Deux écrans ne peuvent donc jamais montrer deux
scores différents pour la même partie. Le serveur range les points dans sa base à l'arrivée de chaque partie : changer
ce barème demande de recalculer ceux qui y sont déjà : fait une fois par la CI à web.9.7 (le script, retiré à web.9.7.4,
reste dans l'historique de git : serveur/src/recalculer.ts, au commit de l'étiquette web-9.7).

La borne est comparée en nombres entiers (2 × trouvés ≥ total), et non en pourcentages : 6 sur 13 donnerait
46,15… %, et une comparaison de nombres à virgule peut se tromper d'un cheveu sur une borne.
 */
import { moisDuNumero } from './regionDuJour.ts'
import type { Resultat, ScoreBonus } from './statistiques.ts'

export const POINTS_MAX = 10

// les points du bonus des départements fini (aucun s'il n'est pas fini, ou pas joué)
export function pointsBonus(bonus: ScoreBonus | undefined): number {
  if (bonus === undefined || bonus.total === 0) {
    return 0
  }
  // tous trouvés : 2
  if (bonus.score >= bonus.total) {
    return 2
  }
  // au moins la moitié : score / total ≥ 1/2, c'est-à-dire 2 × score ≥ total
  return 2 * bonus.score >= bonus.total ? 1 : 0
}

// les points d'une partie : 0 si elle n'est pas gagnée (en cours, perdue, abandonnée). Les modes difficiles ne
// comptent pas (depuis web.9.7)
export function points(resultat: Resultat): number {
  if (resultat.etat !== 'gagnee') {
    return 0
  }
  return 9 - resultat.essais + pointsBonus(resultat.bonus)
}

// les points d'un ensemble de parties finies : leur nombre, le total, et la moyenne par partie (arrondie au dixième,
// 0 sans partie)
export interface Cumul {
  readonly parties: number
  readonly points: number
  readonly moyenne: number
}

const AUCUN: Cumul = { parties: 0, points: 0, moyenne: 0 }

// le cumul des parties finies de l'historique (numéro du jour -> résultat) qui passent le filtre. Une partie en cours
// ne compte pas encore : ni dans le total, ni dans le nombre de parties qui divise la moyenne
export function cumul(
  historique: ReadonlyMap<number, Resultat>,
  filtre: (numeroDuJour: number) => boolean = () => true,
): Cumul {
  const finies = [...historique].filter(([jour, resultat]) => resultat.etat !== 'en-cours' && filtre(jour))
  if (finies.length === 0) {
    return AUCUN
  }
  const total = finies.reduce((somme, [, resultat]) => somme + points(resultat), 0)
  return { parties: finies.length, points: total, moyenne: Math.round((total * 10) / finies.length) / 10 }
}

// le cumul du mois de la partie n° numeroDuJour (le mois en cours, si c'est aujourd'hui)
export function cumulDuMois(historique: ReadonlyMap<number, Resultat>, numeroDuJour: number): Cumul {
  const mois = moisDuNumero(numeroDuJour)
  return cumul(historique, (jour) => moisDuNumero(jour) === mois)
}

// le cumul de chaque mois où au moins une partie est finie : mois (voir moisDuNumero) -> cumul
export function cumulsParMois(historique: ReadonlyMap<number, Resultat>): Map<number, Cumul> {
  const mois = new Set(
    [...historique].filter(([, resultat]) => resultat.etat !== 'en-cours').map(([jour]) => moisDuNumero(jour)),
  )
  return new Map([...mois].map((m) => [m, cumul(historique, (jour) => moisDuNumero(jour) === m)]))
}
