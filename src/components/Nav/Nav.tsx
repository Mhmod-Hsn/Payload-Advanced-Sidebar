import type { NavProps as PayloadNavProps } from '@payloadcms/ui/rsc'
import type { EntityToGroup } from '@payloadcms/ui/shared'

import { getTranslation } from '@payloadcms/translations'
import {
  NavSidebarToggle,
  NavWrapper,
  SettingsMenuButton,
  SidebarTabsClient,
  UserMenu,
} from '@payloadcms/ui'
import { RenderServerComponent } from '@payloadcms/ui/elements/RenderServerComponent'
import { getNavPrefs } from '@payloadcms/ui/rsc'
import { groupNavItems } from '@payloadcms/ui/shared'
import { Menu } from 'lucide-react'
import { EntityType } from 'payload'

import type { SidebarGroup } from './nav-utils'

import { NavClient } from './Nav.client'
import './Nav.css'

const baseClass = 'nav'

import type { CustomNavLink } from '../../index'

type NavProps = {
  animations?: boolean
  groupsConfig?: Record<string, { icon?: string }>
  itemsConfig?: Record<string, { icon?: string }>
  navLinks?: CustomNavLink[]
} & PayloadNavProps

const Nav = async (props: NavProps) => {
  const {
    animations,
    documentSubViewType,
    groupsConfig,
    i18n,
    itemsConfig,
    locale,
    navLinks,
    params,
    payload,
    permissions,
    searchParams,
    user,
    viewType,
    visibleEntities,
  } = props
  const {
    admin: {
      components: { afterNav, afterNavLinks, beforeNav, beforeNavLinks, settingsMenu, sidebar },
    },
    collections,
    globals,
  } = payload.config
  const componentProps = {
    clientProps: {
      documentSubViewType,
      viewType,
    },
    importMap: payload.importMap,
    serverProps: {
      i18n,
      locale,
      params,
      payload,
      permissions,
      req: props.req,
      searchParams,
      user,
    },
  }

  const groups: SidebarGroup[] = permissions
    ? groupNavItems(
        [
          ...collections
            .filter(({ slug }) => visibleEntities?.collections.includes(slug))
            .map(
              (collection) =>
                ({
                  type: EntityType.collection,
                  entity: collection,
                }) satisfies EntityToGroup,
            ),
          ...globals
            .filter(({ slug }) => visibleEntities?.globals.includes(slug))
            .map(
              (global) =>
                ({
                  type: EntityType.global,
                  entity: global,
                }) satisfies EntityToGroup,
            ),
        ],
        permissions,
        i18n,
      )
    : []

  const mergedItemsConfig = { ...(itemsConfig || {}) }

  if (navLinks && navLinks.length > 0) {
    navLinks.forEach((link) => {
      const groupLabel = link.group || ''
      let targetGroup = groups.find((g) => g.label === groupLabel)

      if (!targetGroup) {
        targetGroup = {
          entities: [],
          label: groupLabel,
        }
        groups.push(targetGroup)
      }

      const linkSlug = link.slug || link.path

      targetGroup.entities.push({
        slug: linkSlug,
        type: 'custom',
        label: link.label,
        path: link.path,
      })

      if (link.icon) {
        mergedItemsConfig[linkSlug] = { icon: link.icon }
      }
    })
  }

  const tabs = sidebar?.tabs?.filter((tab) => !tab.disabled) ?? []
  const preferences = props.req ? await getNavPrefs(props.req) : undefined
  const active = tabs.find((tab) => tab.slug === preferences?.activeTab)
  const contents: Record<string, React.ReactNode> = {
    nav: (
      <>
        {RenderServerComponent({ ...componentProps, Component: beforeNavLinks })}
        <NavClient
          animations={animations}
          groups={groups}
          groupsConfig={groupsConfig}
          itemsConfig={mergedItemsConfig}
        />
        {RenderServerComponent({ ...componentProps, Component: afterNavLinks })}
      </>
    ),
  }
  if (active) {
    contents[active.slug] = RenderServerComponent({
      ...componentProps,
      Component: active.components.Content,
    })
  }

  return (
    <NavWrapper
      baseClass={baseClass}
      header={
        <div className="nav__header">
          <UserMenu
            CustomAvatar={props.CustomAvatar}
            CustomLogoutButton={props.CustomLogoutButton}
            settingsItemGroups={props.settingsItemGroups}
            showTitle
          />
          <NavSidebarToggle baseClass={baseClass} />
        </div>
      }
    >
      {RenderServerComponent({ ...componentProps, Component: beforeNav })}
      <nav className="nav__wrap">
        <SidebarTabsClient
          baseClass="sidebar-tabs"
          initialActiveTabID={active?.slug ?? 'nav'}
          initialTabContents={contents}
          tabs={[
            {
              slug: 'nav',
              icon: <Menu size={24} />,
              isDefaultActive: true,
              label: i18n.t('general:collections'),
              lazyLoadable: false,
            },
            ...tabs.map((tab) => ({
              slug: tab.slug,
              icon: RenderServerComponent({ ...componentProps, Component: tab.components.Icon }),
              label: tab.label ? getTranslation(tab.label, i18n) : tab.slug,
              lazyLoadable: true,
            })),
          ]}
        />
        <div className="nav__controls">
          <SettingsMenuButton
            settingsMenu={settingsMenu?.map((Component, index) =>
              RenderServerComponent({ ...componentProps, Component, key: 'settings-' + index }),
            )}
          />
        </div>
      </nav>
      {RenderServerComponent({ ...componentProps, Component: afterNav })}
    </NavWrapper>
  )
}

export default Nav
