'use client'

import React from 'react'

export interface RouterContextValue {
  push: (href: string) => void
  refresh: () => void
  replace: (href: string) => void
}

export const RouterContext = React.createContext<RouterContextValue | undefined>(undefined)

export const useRouter = () => React.use(RouterContext)

export declare class ReadonlyURLSearchParams extends URLSearchParams {
  /** @deprecated Method unavailable on `ReadonlyURLSearchParams`. Read more: https://nextjs.org/docs/app/api-reference/functions/use-search-params#updating-searchparams */
  append(): void
  /** @deprecated Method unavailable on `ReadonlyURLSearchParams`. Read more: https://nextjs.org/docs/app/api-reference/functions/use-search-params#updating-searchparams */
  delete(): void
  /** @deprecated Method unavailable on `ReadonlyURLSearchParams`. Read more: https://nextjs.org/docs/app/api-reference/functions/use-search-params#updating-searchparams */
  set(): void
  /** @deprecated Method unavailable on `ReadonlyURLSearchParams`. Read more: https://nextjs.org/docs/app/api-reference/functions/use-search-params#updating-searchparams */
  sort(): void
}

type SearchParamsContextValue = ReadonlyURLSearchParams

export const SearchParamsContext = React.createContext<SearchParamsContextValue | undefined>(
  undefined,
)

export const useSearchParams = () => React.use(SearchParamsContext)

type PathnameContextValue = string

export const PathnameContext = React.createContext<PathnameContextValue | undefined>(undefined)

export const usePathname = () => React.use(PathnameContext)

type ParamsContextValue = Record<string, string>

export const ParamsContext = React.createContext<ParamsContextValue | undefined>(undefined)

export const useParams = () => React.use(ParamsContext)
