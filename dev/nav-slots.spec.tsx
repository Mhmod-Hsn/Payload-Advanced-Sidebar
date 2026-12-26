import type { SidebarTabsClientProps } from '@payloadcms/ui'
import type { NavProps } from '@payloadcms/ui/rsc'
import type { ReactNode } from 'react'

import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'

import Nav from '../src/components/Nav/Nav'

vi.mock('@payloadcms/ui/rsc', () => ({ getNavPrefs: () => ({ activeTab: 'reports' }) }))
vi.mock('@payloadcms/ui', () => ({
  NavSidebarToggle: () => null,
  NavWrapper: ({ children, header }: { children: ReactNode; header: ReactNode }) => (
    <aside>
      {header}
      {children}
    </aside>
  ),
  SettingsMenuButton: ({ settingsMenu }: { settingsMenu: ReactNode[] }) => settingsMenu,
  SidebarTabsClient: ({
    initialActiveTabID,
    initialTabContents,
    tabs,
  }: SidebarTabsClientProps) => (
    <div data-tabs={tabs.map((t) => t.slug).join(',')}>
      {initialTabContents[initialActiveTabID]}
    </div>
  ),
  UserMenu: ({ CustomLogoutButton }: { CustomLogoutButton: ReactNode }) => CustomLogoutButton,
}))
vi.mock('../src/components/Nav/Nav.client', () => ({
  NavClient: ({ groups }: { groups: unknown[] }) => <span>{JSON.stringify(groups)}</span>,
}))

const fixture = {
  CustomLogoutButton: <button type="button">Sign out</button>,
  i18n: { t: (key: string) => key },
  payload: {
    config: {
      admin: {
        components: {
          afterNav: ['fixture#Footer'],
          afterNavLinks: ['fixture#After'],
          beforeNav: ['fixture#Tenant'],
          beforeNavLinks: ['fixture#Before'],
          settingsMenu: ['fixture#Settings'],
          sidebar: {
            tabs: [
              { slug: 'reports', components: { Content: 'fixture#Reports', Icon: 'fixture#Icon' } },
              { slug: 'hidden', disabled: true },
            ],
          },
        },
      },
      collections: ['posts', 'private'].map((slug) => ({
        slug,
        admin: { group: 'Content' },
        labels: { plural: slug },
      })),
      globals: [],
    },
    importMap: Object.fromEntries(
      ['Tenant', 'Before', 'After', 'Footer', 'Settings', 'Reports', 'Icon'].map((name) => [
        'fixture#' + name,
        () => <b>{name}</b>,
      ]),
    ),
  },
  permissions: { collections: { posts: { read: true }, private: { read: true } } },
  visibleEntities: { collections: ['posts'], globals: [] },
} as unknown as NavProps

test('keeps visible entities, custom links and server slots in order', async () => {
  const html = renderToStaticMarkup(
    await Nav({ ...fixture, navLinks: [{ group: 'Content', label: 'Help', path: '/help' }] }),
  )
  expect(html).toMatch(/Sign out.*Tenant.*Before.*posts.*Help.*After.*Settings.*Footer/)
  expect(html).not.toContain('private')
})
test('restores the saved tab and excludes disabled tabs', async () => {
  const html = renderToStaticMarkup(
    await Nav({ ...fixture, req: {} as NonNullable<NavProps['req']> }),
  )
  expect(html).toContain('data-tabs="nav,reports"><b>Reports</b>')
})
