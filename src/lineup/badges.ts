import argentinaFlag from 'flag-icons/flags/4x3/ar.svg'
import brazilFlag from 'flag-icons/flags/4x3/br.svg'
import englandFlag from 'flag-icons/flags/4x3/gb-eng.svg'
import franceFlag from 'flag-icons/flags/4x3/fr.svg'
import germanyFlag from 'flag-icons/flags/4x3/de.svg'
import irelandFlag from 'flag-icons/flags/4x3/ie.svg'
import italyFlag from 'flag-icons/flags/4x3/it.svg'
import japanFlag from 'flag-icons/flags/4x3/jp.svg'
import netherlandsFlag from 'flag-icons/flags/4x3/nl.svg'
import polandFlag from 'flag-icons/flags/4x3/pl.svg'
import portugalFlag from 'flag-icons/flags/4x3/pt.svg'
import scotlandFlag from 'flag-icons/flags/4x3/gb-sct.svg'
import spainFlag from 'flag-icons/flags/4x3/es.svg'
import unitedStatesFlag from 'flag-icons/flags/4x3/us.svg'
import walesFlag from 'flag-icons/flags/4x3/gb-wls.svg'
import copperfieldBadge from '../assets/lineup/copperfield-rovers.svg'
import harbourBadge from '../assets/lineup/harbour-city.svg'
import krakowBadge from '../assets/lineup/example-crest.svg'
import type { BadgeCategory, BadgeReference } from './model'

export type BadgeCatalogEntry = BadgeReference & {
  name: string
  image: string
}

export const BADGE_CATALOG: Record<
  BadgeCategory,
  readonly BadgeCatalogEntry[]
> = {
  flag: [
    { category: 'flag', id: 'ar', name: 'Argentina', image: argentinaFlag },
    { category: 'flag', id: 'br', name: 'Brazil', image: brazilFlag },
    { category: 'flag', id: 'gb-eng', name: 'England', image: englandFlag },
    { category: 'flag', id: 'fr', name: 'France', image: franceFlag },
    { category: 'flag', id: 'de', name: 'Germany', image: germanyFlag },
    { category: 'flag', id: 'ie', name: 'Ireland', image: irelandFlag },
    { category: 'flag', id: 'it', name: 'Italy', image: italyFlag },
    { category: 'flag', id: 'jp', name: 'Japan', image: japanFlag },
    { category: 'flag', id: 'nl', name: 'Netherlands', image: netherlandsFlag },
    { category: 'flag', id: 'pl', name: 'Poland', image: polandFlag },
    { category: 'flag', id: 'pt', name: 'Portugal', image: portugalFlag },
    { category: 'flag', id: 'gb-sct', name: 'Scotland', image: scotlandFlag },
    { category: 'flag', id: 'es', name: 'Spain', image: spainFlag },
    { category: 'flag', id: 'us', name: 'United States', image: unitedStatesFlag },
    { category: 'flag', id: 'gb-wls', name: 'Wales', image: walesFlag },
  ],
  club: [
    {
      category: 'club',
      id: 'copperfield-rovers',
      name: 'Copperfield Rovers',
      image: copperfieldBadge,
    },
    {
      category: 'club',
      id: 'harbour-city',
      name: 'Harbour City FC',
      image: harbourBadge,
    },
    {
      category: 'club',
      id: 'krakow-athletic',
      name: 'Kraków Athletic',
      image: krakowBadge,
    },
  ],
}

export function findBadge(
  badge: BadgeReference | undefined,
): BadgeCatalogEntry | undefined {
  if (!badge) return undefined

  return BADGE_CATALOG[badge.category].find((entry) => entry.id === badge.id)
}
