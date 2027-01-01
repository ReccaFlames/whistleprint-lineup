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
import type { BadgeCategory, BadgeReference } from './model'

export type BadgeCatalogEntry = BadgeReference & {
  name: string
  image: string
  aliases?: readonly string[]
}

export type ClubCatalogStatus = 'loading' | 'ready' | 'unavailable'

export const FLAG_CATALOG: readonly BadgeCatalogEntry[] = [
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
]

let clubCatalogRequest: Promise<readonly BadgeCatalogEntry[]> | null = null

export function loadClubCatalog(): Promise<readonly BadgeCatalogEntry[]> {
  if (!clubCatalogRequest) {
    clubCatalogRequest = fetch(`${import.meta.env.BASE_URL}badges/clubs.json`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `Club catalogue request failed with status ${response.status}.`,
          )
        }
        return response.json() as Promise<unknown>
      })
      .then(parseClubCatalog)
      .catch((error: unknown) => {
        clubCatalogRequest = null
        throw error
      })
  }

  return clubCatalogRequest
}

export function getBadgeSearchResults(
  category: BadgeCategory,
  search: string,
  clubCatalog: readonly BadgeCatalogEntry[],
  displayName: (name: string) => string = (name) => name,
): readonly BadgeCatalogEntry[] {
  const catalog = category === 'club' ? clubCatalog : FLAG_CATALOG
  const normalizedSearch = normalizeSearch(search)

  return catalog.filter((badge) =>
    [badge.name, displayName(badge.name), badge.id, ...(badge.aliases ?? [])].some((value) =>
      normalizeSearch(value).includes(normalizedSearch),
    ),
  )
}

export function findBadge(
  badge: BadgeReference | undefined,
  clubCatalog: readonly BadgeCatalogEntry[],
): BadgeCatalogEntry | undefined {
  if (!badge) return undefined

  const catalog = badge.category === 'club' ? clubCatalog : FLAG_CATALOG
  return catalog.find((entry) => entry.id === badge.id)
}

function parseClubCatalog(value: unknown): readonly BadgeCatalogEntry[] {
  if (
    !isRecord(value) ||
    value.schemaVersion !== 1 ||
    !Array.isArray(value.clubs) ||
    value.clubs.length === 0
  ) {
    throw new Error('Club catalogue has an unsupported format.')
  }

  const ids = new Set<string>()
  return value.clubs.map((entry: unknown) => {
    if (
      !isRecord(entry) ||
      typeof entry.id !== 'string' ||
      !/^[a-z0-9-]+$/.test(entry.id) ||
      typeof entry.name !== 'string' ||
      entry.name.trim().length === 0 ||
      !Array.isArray(entry.aliases) ||
      !entry.aliases.every((alias: unknown) => typeof alias === 'string') ||
      typeof entry.src !== 'string' ||
      !/^badges\/clubs\/[a-z0-9-]+\.svg$/.test(entry.src) ||
      ids.has(entry.id)
    ) {
      throw new Error('Club catalogue contains an invalid entry.')
    }

    ids.add(entry.id)
    return {
      category: 'club',
      id: entry.id,
      name: entry.name,
      aliases: entry.aliases,
      image: `${import.meta.env.BASE_URL}${entry.src}`,
    }
  })
}

function normalizeSearch(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
