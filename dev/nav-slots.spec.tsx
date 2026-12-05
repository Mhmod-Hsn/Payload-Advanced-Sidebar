import type { ServerProps } from 'payload'

import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'

import Nav from '../src/components/Nav/Nav'

vi.mock('@payloadcms/ui', () => ({
  GearIcon: ({ ariaLabel }: { ariaLabel: string }) => <span>{ariaLabel}</span>,
  Logout: () => <button type="button">Log out</button>,
  Popup: ({ button, children }: { button: React.ReactNode; children: React.ReactNode }) => (
    <div>
      {button}
      {children}
    </div>
  ),
}))
vi.mock('../src/components/Nav/Nav.client', () => ({
  NavClient: () => <a href="/admin">Dashboard</a>,
}))
vi.mock('../src/components/Nav/NavWrapper', () => ({
  NavWrapper: ({ children }: { children: React.ReactNode }) => <aside>{children}</aside>,
}))

test('renders Payload navigation slots in order, including the tenant selector and settings items', () => {
  const path = '@payloadcms/plugin-multi-tenant/rsc#TenantSelector'
  const props = {
    i18n: { t: (key: string) => key },
    payload: {
      config: {
        admin: {
          components: {
            afterNav: ['fixture#AfterNav'],
            afterNavLinks: ['fixture#AfterNavLinks'],
            beforeNav: [{ clientProps: { label: 'Filter by Tenant' }, path }],
            beforeNavLinks: ['fixture#BeforeNavLinks'],
            logout: { Button: 'fixture#Logout' },
            settingsMenu: ['fixture#FirstSetting', 'fixture#SecondSetting'],
          },
        },
        collections: [],
        globals: [],
      },
      importMap: {
        'fixture#AfterNav': () => <span>After nav</span>,
        'fixture#AfterNavLinks': () => <span>After links</span>,
        'fixture#BeforeNavLinks': () => <span>Before links</span>,
        'fixture#FirstSetting': () => <span>First setting</span>,
        'fixture#Logout': () => <button type="button">Custom logout</button>,
        'fixture#SecondSetting': () => <span>Second setting</span>,
        [path]: ({ label }: { label: string }) => <select aria-label={label} />,
      },
    },
  } as unknown as ServerProps

  const markup = renderToStaticMarkup(<Nav {...props} />)

  expect(markup).toContain(
    '<select aria-label="Filter by Tenant"></select><span>Before links</span>' +
      '<a href="/admin">Dashboard</a><span>After links</span>' +
      '<div class="nav__controls"><div><span>general:menu</span><span>First setting</span>' +
      '<span>Second setting</span></div><button type="button">Custom logout</button></div><span>After nav</span>',
  )
})

test('renders the default logout without a settings trigger when the menu is empty', () => {
  const props = {
    i18n: { t: (key: string) => key },
    payload: {
      config: {
        admin: { components: { settingsMenu: [] } },
        collections: [],
        globals: [],
      },
      importMap: {},
    },
  } as unknown as ServerProps

  const markup = renderToStaticMarkup(<Nav {...props} />)

  expect(markup).toContain('<div class="nav__controls"><button type="button">Log out</button></div>')
})
