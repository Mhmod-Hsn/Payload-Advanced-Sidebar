import type { Config } from 'payload'

import { expect, test } from 'vitest'

import { advancedSidebarPlugin } from '../src/index'

test('registers the sidebar alongside existing components and tabs', () => {
  const sidebar = { tabs: [] }
  const config = {
    admin: { components: { beforeNav: ['fixture#Header'], sidebar } },
  } as unknown as Config
  const navLinks = [{ label: 'Help', path: '/help' }]
  const result = advancedSidebarPlugin({ animations: false, navLinks })(config)
  expect(result.admin?.components).toMatchObject({
    beforeNav: ['fixture#Header'],
    Nav: {
      clientProps: { animations: false, navLinks },
      path: 'payload-advanced-sidebar/rsc#NavWithGroups',
    },
    sidebar,
  })
})

test('disabled plugin leaves navigation untouched', () => {
  const config = { admin: { components: { Nav: 'fixture#Original' } } } as Config
  expect(advancedSidebarPlugin({ enabled: false })(config).admin?.components?.Nav).toBe(
    'fixture#Original',
  )
})
