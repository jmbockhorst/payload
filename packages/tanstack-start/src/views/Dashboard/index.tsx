import type { EntityToGroup, groupNavItems } from '@payloadcms/ui/shared'
import type {
  AdminViewServerProps,
  ClientUser,
  SanitizedPermissions,
  TypedUser,
  User,
} from 'payload'

import { HydrateAuthProvider, SetStepNav } from '@payloadcms/ui'
import { RenderServerComponent } from '@payloadcms/ui/elements/RenderServerComponent'
import { EntityType } from '@payloadcms/ui/shared'
import React, { Fragment } from 'react'

import type { ViewKey } from '../Root/getRouteData.js'
import type { DashboardViewClientProps, DashboardViewServerPropsOnly } from './Default/index.js'

import { DefaultDashboard } from './Default/index.js'

const globalLockDurationDefault = 300

export function DashboardView(props: {
  adminRoute: string
  globalData: Array<{
    data: { _isLocked: boolean; _lastEditedAt: string; _userEditing: ClientUser | number | string }
    lockDuration?: number
    slug: string
  }>
  navGroups?: ReturnType<typeof groupNavItems>
  permissions: SanitizedPermissions
  serverURL: string
  user: ClientUser
}) {
  return (
    <Fragment>
      <HydrateAuthProvider permissions={props.permissions} />
      <SetStepNav nav={[]} />
      <DefaultDashboard {...props} />
    </Fragment>
  )
}
