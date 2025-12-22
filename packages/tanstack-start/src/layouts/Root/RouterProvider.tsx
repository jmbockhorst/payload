import type { ReadonlyURLSearchParams } from '@payloadcms/ui/providers/Router'
import type { PropsWithChildren } from 'react'

import {
  ParamsContext,
  PathnameContext,
  RouterContext,
  SearchParamsContext,
} from '@payloadcms/ui/providers/Router'
import { useLocation, useNavigate, useParams, useSearch } from '@tanstack/react-router'
import React from 'react'

export const RouterProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const location = useLocation()
  const searchParams = new URLSearchParams(useSearch({ strict: false }))
  const navigate = useNavigate()
  const params = useParams({ strict: false })

  const push = (url: string) => {
    void navigate({ to: url })
  }

  const refresh = () => {
    void navigate({ to: location.pathname })
  }

  const replace = (url: string) => {
    void navigate({ replace: true, to: url })
  }

  return (
    <RouterContext
      value={{
        push,
        refresh,
        replace,
      }}
    >
      <PathnameContext value={location.pathname}>
        <SearchParamsContext value={searchParams as ReadonlyURLSearchParams}>
          <ParamsContext value={params}>{children}</ParamsContext>
        </SearchParamsContext>
      </PathnameContext>
    </RouterContext>
  )
}
