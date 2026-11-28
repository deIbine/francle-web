/*
Les vues retenues de la fenêtre des statistiques (depuis web.9.7) : son dernier onglet (Résumé, Détails, Calendrier,
Classement), et le dernier choix du classement (« Ma ligue » ou « Public »). Un joueur qui regarde le classement chaque
jour y revient directement, au lieu de repartir du résumé et de sa ligue à chaque visite.

Une commodité, gardée dans ce navigateur seulement : si le stockage est refusé ou effacé, la fenêtre repart simplement
du résumé, comme avant. Rien n'en dépend.
 */

export type OngletStats = 'resume' | 'details' | 'calendrier' | 'classement'
export const ONGLETS_STATS: readonly OngletStats[] = ['resume', 'details', 'calendrier', 'classement']

export type VueClassement = 'ligue' | 'public'

export interface Vues {
  readonly onglet?: OngletStats
  readonly classement?: VueClassement
}

export const CLE_VUES = 'francle.vues.v1'

// les vues retenues ; une valeur inconnue (abîmée, ou d'une version future) est ignorée
export function lireVues(stockage: Storage = localStorage): Vues {
  try {
    const lu: Partial<Record<keyof Vues, unknown>> = JSON.parse(stockage.getItem(CLE_VUES) ?? '{}')
    return {
      onglet: ONGLETS_STATS.find((onglet) => onglet === lu.onglet),
      classement: lu.classement === 'ligue' || lu.classement === 'public' ? lu.classement : undefined,
    }
  } catch {
    return {}
  }
}

// retient un choix du joueur, en gardant l'autre
export function retenirVues(changement: Vues, stockage: Storage = localStorage): void {
  try {
    stockage.setItem(CLE_VUES, JSON.stringify({ ...lireVues(stockage), ...changement }))
  } catch {
    // stockage refusé : la fenêtre repartira du résumé à la prochaine visite
  }
}
