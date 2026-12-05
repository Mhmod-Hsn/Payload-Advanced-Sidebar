import type { ServerProps } from 'payload'

import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'

import Nav from '../src/components/Nav/Nav'

vi.mock('@payloadcms/ui', () => ({ Logout: () => null }))
vi.mock('../src/components/Nav/Nav.client', () => ({ NavClient: () => <a href="/admin">Dashboard</a> }))
vi.mock('../src/components/Nav/NavWrapper', () => ({
  NavWrapper: ({ children }: { children: React.ReactNode }) => <aside>{children}</aside>,
}))

test('renders the imported tenant selector before the navigation links', () => {
  const path = '@payloadcms/plugin-multi-tenant/rsc#TenantSelector'
  const props = {
    i18n: { t: (key: string) => key },
    payload: {
      config: {
        admin: {
          components: {
            beforeNav: [{ clientProps: { label: 'Filter by Tenant' }, path }],
            beforeNavLinks: ['fixture#BeforeNavLinks'],
          },
        },
        collections: [],
        globals: [],
      },
      importMap: {
        'fixture#BeforeNavLinks': () => <span>Before links</span>,
        [path]: ({ label }: { label: string }) => <select aria-label={label} />,
      },
    },
  } as unknown as ServerProps

  const markup = renderToStaticMarkup(<Nav {...props} />)

  expect(markup).toContain(
    '<select aria-label="Filter by Tenant"></select><span>Before links</span><a href="/admin">Dashboard</a>',
  )
})
