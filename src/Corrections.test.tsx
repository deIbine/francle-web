/*
Les tests des corrections relevées le 29 octobre 2026 (web.7.18), puis le 30 octobre 2026 (web.7.19, à la fin du
fichier), et le 21 novembre 2026 (web.9.6, tout à la fin ; le classement à jour est dans Public.test.tsx), voir docs/plan.md : un test par point qui se vérifie dans le faux navigateur (jsdom). Les points de pure mise
en page (la place du chargement de la carte, les noms longs du tableau) se vérifient à l'œil, dans un vrai navigateur.
 */
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRef, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App.tsx'
import { Fenetre } from './composants/Fenetre.tsx'
import { DUREE_MESSAGE, Partager } from './composants/Partager.tsx'
import { nouvellePartie, proposer as proposerDomaine, type Partie } from './domaine/partie.ts'
import { regionDuJour } from './domaine/regionDuJour.ts'
import { parId, tirables } from './domaine/regions.ts'
import { PanneauVisible } from './panneau.ts'
import { CLE_AIDE, CLE_REGLAGES } from './reglages.ts'
import { TEXTES } from './textes.ts'

// le jour où l'horloge des tests est arrêtée (voir preparationTests.ts)
const DATE = new Date(2026, 9, 14, 12)
const CIBLE = regionDuJour(DATE)
const AUTRES = tirables('nouvelles').filter((region) => region !== CIBLE)
// une partie gagnée en 3 essais, pour les textes de fin
const gagneeEn3 = ['Normandie', 'Pays de la Loire', 'Bretagne'].reduce<Partie>(
  (partie, nom) => proposerDomaine(partie, nom) ?? partie,
  nouvellePartie(parId('bretagne'), 'nouvelles'),
)

type Joueur = ReturnType<typeof userEvent.setup>

function demarrer() {
  const joueur = userEvent.setup()
  render(<App />)
  return joueur
}

// le panneau de l'onglet affiché (l'autre est caché, donc ignoré par getByRole)
// le panneau de l'onglet affiché (partie du jour ou libre) : le premier de la page. Depuis web.9.1.2, la fenêtre des
// statistiques a aussi ses onglets, et donc un second panneau, à l'intérieur du premier
const panneau = () => screen.getAllByRole('tabpanel')[0]

async function proposer(joueur: Joueur, nom: string) {
  const champ = within(panneau()).getByRole('combobox')
  await joueur.clear(champ)
  await joueur.type(champ, `${nom}{Escape}{Enter}`)
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('(1) Changer d’époque pendant le bonus de la partie libre', () => {
  it('demande confirmation, et « Non » garde le bonus', async () => {
    // Math.random truqué : 0 tire la première région de l'époque
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const cible = tirables('nouvelles')[0]
    const joueur = demarrer()
    await joueur.click(screen.getByRole('tab', { name: 'Partie libre' }))
    await proposer(joueur, cible.nom.fr)
    const bonus = () => within(panneau()).queryByRole('heading', { name: /^Bonus/ })
    expect(bonus()).not.toBeNull()

    const anciennes = () => screen.getByRole('radio', { name: 'Anciennes régions (avant 2016)' }) as HTMLInputElement
    // getByText remplace les espaces, insécables comprises, par des espaces simples
    const question = 'Changer d’époque ? Le bonus en cours sera perdu.'
    await joueur.click(anciennes())
    expect(anciennes().checked).toBe(false)
    expect(within(panneau()).getByText(question)).toBeDefined()
    await joueur.click(within(panneau()).getByRole('button', { name: 'Non' }))
    expect(bonus()).not.toBeNull()

    // « Oui » : une nouvelle partie, dans l'autre époque
    await joueur.click(anciennes())
    await joueur.click(within(panneau()).getByRole('button', { name: 'Oui' }))
    expect(anciennes().checked).toBe(true)
    expect(bonus()).toBeNull()
  })
})

describe('(3, 4) La fenêtre', () => {
  // une fenêtre, un bouton de repli, et de quoi l'ouvrir ou la fermer
  function Essai({ onFermer }: { onFermer?: () => void }) {
    const [ouverte, setOuverte] = useState(true)
    const repli = useRef<HTMLButtonElement>(null)
    return (
      <>
        <button ref={repli} type="button">
          Repli
        </button>
        <button type="button" onClick={() => setOuverte(false)}>
          Fermer de dehors
        </button>
        <Fenetre
          ouverte={ouverte}
          onFermer={() => {
            onFermer?.()
            setOuverte(false)
          }}
          titre="Essai"
          repli={repli}
        >
          <p>Le contenu</p>
        </Fenetre>
      </>
    )
  }

  it('rend le focus au repli quand il est retombé sur la page', () => {
    render(<Essai />)
    // ce qui avait le focus à l'ouverture a disparu : le navigateur le laisse sur <body>
    ;(document.activeElement as HTMLElement | null)?.blur()
    expect(document.activeElement).toBe(document.body)
    fireEvent.click(screen.getByRole('button', { name: 'Fermer de dehors' }))
    // le clic de fireEvent ne donne pas le focus : il est toujours sur <body> quand la fenêtre se ferme
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Repli' }))
  })

  it('rend aussi le focus au repli quand il est encore dans la fenêtre qui se ferme', () => {
    // le cas vu dans un vrai navigateur : à l'évènement « close », le focus est encore sur ✕, puis tombe sur <body>
    render(<Essai />)
    const croix = screen.getByRole('button', { name: 'Fermer' })
    croix.focus()
    fireEvent.click(croix)
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Repli' }))
  })

  it('laisse le focus là où il est, s’il est ailleurs que sur la page', () => {
    render(<Essai />)
    const dehors = screen.getByRole('button', { name: 'Fermer de dehors' })
    dehors.focus()
    fireEvent.click(dehors)
    expect(document.activeElement).toBe(dehors)
  })

  it('ne se ferme pas quand une sélection commencée dedans finit sur le fond grisé', () => {
    const onFermer = vi.fn()
    render(<Essai onFermer={onFermer} />)
    const fenetre = screen.getByRole('dialog', { name: 'Essai' })
    // le bouton enfoncé sur le texte, relâché sur le fond : le « click » va au <dialog>, leur ancêtre commun
    fireEvent.mouseDown(screen.getByText('Le contenu'))
    fireEvent.click(fenetre)
    expect(onFermer).not.toHaveBeenCalled()
    // un vrai clic sur le fond la ferme toujours (onFermer est appelé par le clic, puis par l'évènement close)
    fireEvent.mouseDown(fenetre)
    fireEvent.click(fenetre)
    expect(onFermer).toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('(5) La première visite, une partie du jour déjà finie', () => {
  it('n’ouvre que « Comment jouer », pas les résultats par-dessus', async () => {
    const joueur = demarrer()
    await joueur.click(screen.getByRole('button', { name: 'Abandonner' }))
    await joueur.click(screen.getByRole('button', { name: 'Oui' }))
    expect(screen.getByRole('dialog', { name: 'Résultats' })).toBeDefined()

    cleanup()
    localStorage.removeItem(CLE_AIDE)
    render(<App />)
    // une fenêtre fermée est cachée, donc ignorée par getAllByRole
    expect(screen.getAllByRole('dialog')).toHaveLength(1)
    expect(screen.getByRole('dialog', { name: 'Comment jouer' })).toBeDefined()
  })
})

describe('(7) Les suggestions', () => {
  it('ne proposent plus une région déjà jouée', async () => {
    const joueur = demarrer()
    const deja = AUTRES[0]
    await proposer(joueur, deja.nom.fr)
    await joueur.type(within(panneau()).getByRole('combobox'), deja.nom.fr.slice(0, 4))
    expect(screen.queryAllByRole('option').map((option) => option.textContent)).not.toContain(deja.nom.fr)
  })
})

describe('(8, 9) Le message du partage', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('n’apparaît qu’après un clic, puis s’efface tout seul', async () => {
    // les minuteries aussi sont truquées ici, pour avancer de 3 secondes sans attendre
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] })
    const ecrire = vi.fn(() => Promise.resolve())
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: ecrire }, configurable: true })
    render(<Partager texte="#Francle n° 2 3/6" />)
    const message = () => screen.getByRole('button', { name: /Partager/ }).nextElementSibling!
    expect(message().textContent).toBe('')
    // vide, il ne prend pas de place : pas de marge (mt-1) sous le bouton
    expect(message().className).not.toContain('mt-1')

    // act : attendre que React ait fini (ici, la promesse de la copie, puis l'affichage)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Partager/ }))
    })
    expect(ecrire).toHaveBeenCalledWith('#Francle n° 2 3/6')
    expect(message().textContent).toBe(TEXTES.fr.copie)

    act(() => {
      vi.advanceTimersByTime(DUREE_MESSAGE)
    })
    expect(message().textContent).toBe('')
  })

  it('(web.7.20, 1) un second clic : le message reste 3 secondes après lui, dans un élément neuf', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] })
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.resolve() }, configurable: true })
    render(<Partager texte="#Francle n° 2 3/6" />)
    const bouton = screen.getByRole('button', { name: /Partager/ })
    const message = () => bouton.nextElementSibling!
    await act(async () => {
      fireEvent.click(bouton)
    })
    const premier = message().firstElementChild
    act(() => {
      vi.advanceTimersByTime(2500)
    })
    await act(async () => {
      fireEvent.click(bouton)
    })
    // le texte est le même, mais l'élément est neuf : le lecteur d'écran l'annonce une seconde fois
    expect(message().textContent).toBe(TEXTES.fr.copie)
    expect(message().firstElementChild).not.toBe(premier)
    // 2,5 s après le second clic (5 s après le premier) : toujours là
    act(() => {
      vi.advanceTimersByTime(2500)
    })
    expect(message().textContent).toBe(TEXTES.fr.copie)
    act(() => {
      vi.advanceTimersByTime(500)
    })
    expect(message().textContent).toBe('')
  })
})

describe('(10, 12) Les textes', () => {
  it('le nombre d’essais reste collé à « essais »', () => {
    expect(TEXTES.fr.resultat(gagneeEn3, 'Bretagne')).toBe('🎉 Bretagne, trouvée en 3 essais')
    expect(TEXTES.en.resultat(gagneeEn3, 'Brittany')).toBe('🎉 Brittany, found in 3 tries')
  })

  it('la superficie suit l’unité des distances', () => {
    // 84 060 km² / 1,609344² = 32 456,1 mi²
    expect(TEXTES.en.superficie(84060, 'mi')).toBe('32,456 mi²')
    expect(TEXTES.en.superficie(84060, 'km')).toBe('84,060 km²')
    expect(TEXTES.fr.superficie(84060, 'mi')).toBe(`${(32456).toLocaleString('fr-FR')} mi²`)
  })

  it('en miles, l’indice « Superficie » est en mi²', async () => {
    const joueur = demarrer()
    await joueur.click(screen.getByRole('button', { name: 'Ouvrir les réglages' }))
    const reglages = screen.getByRole('dialog', { name: 'Réglages' })
    await joueur.click(within(reglages).getByLabelText('Miles', { exact: false }))
    await joueur.click(within(reglages).getByRole('button', { name: 'Fermer' }))
    await proposer(joueur, AUTRES[0].nom.fr)
    expect(within(panneau()).getByText('Superficie').nextElementSibling?.textContent).toMatch(/\d\smi²$/)
  })
})

// web.7.19, les corrections relevées le 30 octobre 2026 (le dégradé de la carte, point 2, est vérifié dans
// domaine/partage.test.ts ; l'infobulle du bouton grisé, point 5, dans ListeDepartements.test.tsx)

describe('web.7.19 (1) Une fenêtre demandée dans un onglet caché', () => {
  function Essai({ visible }: { visible: boolean }) {
    return (
      <PanneauVisible value={visible}>
        <Fenetre ouverte onFermer={() => {}} titre="Résultats">
          <p>Le contenu</p>
        </Fenetre>
      </PanneauVisible>
    )
  }

  it('attend que son onglet soit affiché pour s’ouvrir : sinon, invisible, elle bloquerait toute la page', () => {
    const { rerender } = render(<Essai visible={false} />)
    const fenetre = () => document.querySelector('dialog') as HTMLDialogElement
    expect(fenetre().open).toBe(false)
    rerender(<Essai visible />)
    expect(fenetre().open).toBe(true)
  })
})

describe('web.7.19 (3) La silhouette à la fin de la partie', () => {
  it('en modes 🙈 et 🌀, la vraie silhouette, à l’endroit, une fois la partie abandonnée', async () => {
    localStorage.setItem(CLE_REGLAGES, JSON.stringify({ cachee: true, rotation: true }))
    // 0,5 : une région au milieu de la liste, et un angle de 180°
    vi.spyOn(Math, 'random').mockReturnValue(0.5)
    const joueur = demarrer()
    await joueur.click(screen.getByRole('tab', { name: 'Partie libre' }))
    expect(within(panneau()).getByRole('img', { name: /^Silhouette cachée/ })).toBeDefined()

    await joueur.click(within(panneau()).getByRole('button', { name: 'Abandonner' }))
    await joueur.click(within(panneau()).getByRole('button', { name: 'Oui' }))
    const image = within(panneau()).getByRole('img', { name: TEXTES.fr.silhouette })
    expect(image.style.transform).toBe('')
  })
})

describe('web.7.19 (4) Les résultats de la partie libre', () => {
  it('se rouvrent par « Voir les résultats », qui reprend le focus à la fermeture', async () => {
    const joueur = demarrer()
    await joueur.click(screen.getByRole('tab', { name: 'Partie libre' }))
    await joueur.click(within(panneau()).getByRole('button', { name: 'Abandonner' }))
    await joueur.click(within(panneau()).getByRole('button', { name: 'Oui' }))
    const resultats = () => screen.queryByRole('dialog', { name: 'Résultats' })
    await joueur.click(within(resultats()!).getByRole('button', { name: 'Fermer' }))
    expect(resultats()).toBeNull()

    const bouton = within(panneau()).getByRole('button', { name: 'Voir les résultats' })
    await joueur.click(bouton)
    expect(resultats()).not.toBeNull()
    expect(within(resultats()!).getByRole('img', { name: /^Carte de France/ })).toBeDefined()
    await joueur.click(within(resultats()!).getByRole('button', { name: 'Fermer' }))
    expect(document.activeElement).toBe(bouton)
  })
})

describe('web.7.19 (6) Le résultat', () => {
  it('la même phrase dans la fenêtre et dans le bilan sous le plateau', async () => {
    const joueur = demarrer()
    await joueur.click(screen.getByRole('button', { name: 'Abandonner' }))
    await joueur.click(screen.getByRole('button', { name: 'Oui' }))
    const phrase = `Partie abandonnée. La réponse : ${CIBLE.nom.fr}`
    expect(within(screen.getByRole('dialog', { name: 'Résultats' })).getByText(phrase)).toBeDefined()
    expect(within(screen.getByRole('region', { name: 'Résumé de la partie' })).getByText(phrase)).toBeDefined()
  })
})

describe('web.7.19 (7) Les barres des statistiques', () => {
  it('ont un rôle d’image, pour que leur nom soit lu', async () => {
    const joueur = demarrer()
    await joueur.click(screen.getByRole('button', { name: 'Voir les statistiques' }))
    const stats = screen.getByRole('dialog', { name: 'Statistiques' })
    expect(within(stats).getByRole('img', { name: '0 victoire en 1 essai' })).toBeDefined()
    expect(within(stats).getAllByRole('img', { name: /victoire/ })).toHaveLength(6)
  })
})

// web.9.6 (2) et (3) : jsdom ne mesure rien et ne connaît pas les contrastes élevés. Ces tests disent seulement que les
// règles sont posées ; leur effet a été vérifié dans le navigateur intégré (l'en-tête mesuré à 360 pixels, les règles
// des contrastes élevés appliquées hors de leur @media)
describe('web.9.6 (2) L’en-tête à 360 pixels', () => {
  it('passe le numéro sous le titre sous 375 pixels', () => {
    render(<App />)
    const numero = screen.getByRole('heading', { level: 1 }).querySelector('span')
    expect(numero?.textContent).toMatch(/^n°\s2$/)
    expect(numero?.className).toContain('max-[375px]:block')
  })
})

describe('web.9.6 (3) Les contrastes élevés', () => {
  it('dessinent les interrupteurs et les choix actifs avec les couleurs du système', async () => {
    const joueur = demarrer()
    await joueur.click(screen.getByRole('button', { name: 'Ouvrir les réglages' }))
    const fenetre = screen.getByRole('dialog', { name: 'Réglages' })
    const rail = within(fenetre).getByRole('checkbox', { name: /Rotation/ }).nextElementSibling
    expect(rail?.className).toContain('forced-colors:peer-checked:bg-[Highlight]')
    const choix = within(fenetre).getByRole('radio', { name: 'Sombre' }).closest('label')
    expect(choix?.className).toContain('forced-colors:has-[:checked]:bg-[Highlight]')
  })
})

describe('web.9.6 Le détail d’un joueur du classement', () => {
  it('dit « pas encore joué » sans partie, et met « games » au pluriel dès 0 en anglais', () => {
    expect(TEXTES.fr.ligue.detail('0', 0)).toBe('pas encore joué ce mois-ci')
    expect(TEXTES.en.ligue.detail('0', 0)).toBe('no game yet this month')
    expect(TEXTES.en.ligue.detail('6', 1)).toBe('average 6 · 1 game')
    expect(TEXTES.en.ligue.detail('5,5', 2)).toBe('average 5,5 · 2 games')
    expect(TEXTES.fr.ligue.detail('6', 1)).toMatch(/^moyenne 6 · 1\spartie$/)
  })
})
