'use client'

import { getTranslation } from '@payloadcms/translations'
import { Link, useConfig, usePathname, useTranslation } from '@payloadcms/ui'
import { ChevronRight, Home } from 'lucide-react'
import { EntityType, formatAdminURL } from 'payload/shared'
import React, { useEffect, useState } from 'react'

import type { SidebarGroup } from './nav-utils'

import { getNavIcon } from './get-nav-icon'
import { getSortedGroups } from './nav-utils'

type NavProps = {
  animations?: boolean
  groups: SidebarGroup[]
  groupsConfig?: Record<string, { icon?: string }>
  itemsConfig?: Record<string, { icon?: string }>
}

let persistedOpenGroups: string[] = []

export const NavClient = ({ animations = true, groups, groupsConfig, itemsConfig }: NavProps) => {
  const pathname = usePathname()
  const {
    config: {
      routes: { admin: adminRoute },
    },
  } = useConfig()
  const { i18n } = useTranslation()

  const sortedGroups = getSortedGroups(groups)
  const hrefFor = ({ slug, type, path }: SidebarGroup['entities'][number]) => {
    if (type === 'custom') {
      if (!path.startsWith('/') || path === adminRoute || path.startsWith(adminRoute + '/')) {
        return path
      }
      return formatAdminURL({ adminRoute, path: path as `/${string}` })
    }
    return formatAdminURL({
      adminRoute,
      path: type === EntityType.collection ? `/collections/${slug}` : `/globals/${slug}`,
    })
  }
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')
  const activeLabel = sortedGroups.find((group) =>
    group.entities.some((entity) => isActive(hrefFor(entity))),
  )?.label
  const [openGroups, setOpenGroups] = useState<string[]>(() => (activeLabel ? [activeLabel] : []))

  useEffect(() => {
    setOpenGroups((previous) =>
      Array.from(
        new Set([...(activeLabel ? [activeLabel] : []), ...persistedOpenGroups, ...previous]),
      ),
    )
  }, [activeLabel, pathname])

  useEffect(() => {
    persistedOpenGroups = openGroups
  }, [openGroups])

  const renderLink = (entity: SidebarGroup['entities'][number], nested: boolean) => {
    const href = hrefFor(entity)
    const Icon = getNavIcon(entity.slug, itemsConfig)
    const link = (
      <Link
        aria-current={isActive(href) ? 'page' : undefined}
        className="sidebar-action"
        href={href}
        key={entity.slug}
      >
        <span className="sidebar-icon">{Icon && <Icon size={nested ? 15 : 16} />}</span>
        <span>{getTranslation(entity.label, i18n)}</span>
      </Link>
    )
    return nested ? link : <li key={entity.slug}>{link}</li>
  }

  return (
    <ul className="advanced-sidebar" data-animate={animations}>
      <li>
        <Link
          aria-current={pathname === adminRoute ? 'page' : undefined}
          className="sidebar-action"
          href={adminRoute}
        >
          <Home size={16} />
          <span>Home</span>
        </Link>
      </li>
      {sortedGroups.map(({ entities, label }) => {
        if (!label) {
          return entities.map((entity) => renderLink(entity, false))
        }
        const Icon = getNavIcon(label, groupsConfig)
        const open = openGroups.includes(label)
        return (
          <li key={label}>
            <button
              aria-expanded={open}
              className="sidebar-action"
              onClick={() =>
                setOpenGroups((prev) =>
                  prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label],
                )
              }
              type="button"
            >
              <span className="sidebar-icon">{Icon && <Icon size={16} />}</span>
              <span>{label}</span>
              <ChevronRight className="sidebar-chevron" size={16} />
            </button>
            <div className="sidebar-children" inert={!open}>
              <div>{entities.map((entity) => renderLink(entity, true))}</div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
