import type { Payload } from 'payload'

import { devUser } from './helpers/credentials'

export const seed = async (payload: Payload) => {
  const { totalDocs } = await payload.count({
    collection: 'users',
    overrideAccess: true,
    where: {
      email: {
        equals: devUser.email,
      },
    },
  })

  const ensureHierarchyItem = async (collection: 'folders' | 'tags', title: string) => {
    const existing = await payload.findOne({
      collection,
      overrideAccess: true,
      where: { title: { equals: title } },
    })
    return existing ?? payload.create({ collection, data: { title }, overrideAccess: true })
  }
  const folder = await ensureHierarchyItem('folders', 'Editorial')
  const tag = await ensureHierarchyItem('tags', 'Featured')

  if (!totalDocs) {
    await payload.create({ collection: 'users', data: devUser, overrideAccess: true })

    // Seed dummy data for sidebar groups
    await payload.create({
      collection: 'posts',
      data: { _h_folders: folder.id, _h_tags: [tag.id], title: 'Welcome to Payload' },
      overrideAccess: true,
    })
    await payload.create({
      collection: 'posts',
      data: { title: 'Advanced Sidebar Plugin' },
      overrideAccess: true,
    })
    await payload.create({
      collection: 'analytics',
      data: { metric: 'Page Views', value: 1200 },
      overrideAccess: true,
    })
    await payload.create({
      collection: 'analytics',
      data: { metric: 'Unique Visitors', value: 450 },
      overrideAccess: true,
    })
    await payload.create({
      collection: 'customers',
      data: { name: 'Alice Smith' },
      overrideAccess: true,
    })
    await payload.create({
      collection: 'customers',
      data: { name: 'Bob Jones' },
      overrideAccess: true,
    })
    await payload.create({ collection: 'orders', data: { total: 199.99 }, overrideAccess: true })
    await payload.create({
      collection: 'custom-data',
      data: { info: 'Special group config test' },
      overrideAccess: true,
    })
  }
}
