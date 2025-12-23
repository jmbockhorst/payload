'use client'

import type { groupNavItems } from '@payloadcms/ui/shared'
import type { NavPreferences } from 'payload'

import { getTranslation } from '@payloadcms/translations'
import {
  BrowseByFolderButton,
  Link,
  Logout,
  NavGroup,
  useConfig,
  useTranslation,
} from '@payloadcms/ui'
import { EntityType } from '@payloadcms/ui/shared'
import { useLocation } from '@tanstack/react-router'
import { formatAdminURL } from 'payload/shared'
import React, { Fragment } from 'react'

import './index.scss'
import { NavHamburger } from './NavHamburger/index.js'
import { NavWrapper } from './NavWrapper/index.js'
import { SettingsMenuButton } from './SettingsMenuButton/index.js'

const baseClass = 'nav'

/**
 * @internal
 */
export const DefaultNav: React.FC<{
  groups: ReturnType<typeof groupNavItems>
  navPreferences: NavPreferences
}> = ({ groups, navPreferences }) => {
  const location = useLocation()

  const {
    config: {
      admin: {
        routes: { browseByFolder: foldersRoute },
      },
      folders,
      routes: { admin: adminRoute },
      serverURL,
    },
  } = useConfig()

  const { i18n } = useTranslation()

  const folderURL = formatAdminURL({
    adminRoute,
    path: foldersRoute,
    serverURL,
  })

  const viewingRootFolderView = location.pathname.startsWith(folderURL)

  return (
    <NavWrapper baseClass={baseClass}>
      <nav className={`${baseClass}__wrap`}>
        {folders && folders.browseByFolder && (
          <BrowseByFolderButton active={viewingRootFolderView} />
        )}
        {groups.map(({ entities, label }, key) => {
          return (
            <NavGroup isOpen={navPreferences?.groups?.[label]?.open} key={key} label={label}>
              {entities.map(({ slug, type, label }, i) => {
                let href: string
                let id: string

                if (type === EntityType.collection) {
                  href = formatAdminURL({ adminRoute, path: `/collections/${slug}`, serverURL })
                  id = `nav-${slug}`
                }

                if (type === EntityType.global) {
                  href = formatAdminURL({ adminRoute, path: `/globals/${slug}`, serverURL })
                  id = `nav-global-${slug}`
                }

                const isActive =
                  location.pathname.startsWith(href) &&
                  ['/', undefined].includes(location.pathname[href.length])

                const Label = (
                  <>
                    {isActive && <div className={`${baseClass}__link-indicator`} />}
                    <span className={`${baseClass}__link-label`}>
                      {getTranslation(label, i18n)}
                    </span>
                  </>
                )

                // If the URL matches the link exactly
                if (location.pathname === href) {
                  return (
                    <div className={`${baseClass}__link`} id={id} key={i}>
                      {Label}
                    </div>
                  )
                }

                return (
                  <Link
                    className={`${baseClass}__link`}
                    href={href}
                    id={id}
                    key={i}
                    prefetch={false}
                  >
                    {Label}
                  </Link>
                )
              })}
            </NavGroup>
          )
        })}
        <div className={`${baseClass}__controls`}>
          <SettingsMenuButton settingsMenu={[]} />
          <Logout />
        </div>
      </nav>
      <div className={`${baseClass}__header`}>
        <div className={`${baseClass}__header-content`}>
          <NavHamburger baseClass={baseClass} />
        </div>
      </div>
    </NavWrapper>
  )
}
