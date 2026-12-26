import type { NavGroupType } from '@payloadcms/ui/shared'
import type { StaticLabel } from 'payload'

export type SidebarGroup = {
  entities: SidebarEntity[]
  label: string
}

type SidebarEntity =
  | {
      label: StaticLabel
      path: string
      slug: string
      type: 'custom'
    }
  | ({ path?: never } & NavGroupType['entities'][number])

export const getSortedGroups = (groups: SidebarGroup[]) =>
  [...groups].sort((a, b) => (a.label === 'Settings' ? 1 : b.label === 'Settings' ? -1 : 0))
