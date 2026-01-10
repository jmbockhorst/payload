// import type { I18nClient } from '@payloadcms/translations'
// import type {
//   AdminViewClientProps,
//   AdminViewServerPropsOnly,
//   CollectionPreferences,
//   ImportMap,
//   SanitizedCollectionConfig,
//   SanitizedConfig,
//   SanitizedGlobalConfig,
// } from 'payload'

// import { PageConfigProvider } from '@payloadcms/ui'
// import { RenderServerComponent } from '@payloadcms/ui/elements/RenderServerComponent'
// import { getClientConfig } from '@payloadcms/ui/utilities/getClientConfig'
import { notFound, redirect } from '@tanstack/react-router'
// import { createServerFn } from '@tanstack/react-start'
import { applyLocaleFiltering, formatAdminURL } from 'payload/shared'
import * as qs from 'qs-esm'
// import React from 'react'

import type {
  AdminViewServerProps,
  CollectionPreferences,
  ImportMap,
  SanitizedCollectionConfig,
  SanitizedConfig,
  SanitizedGlobalConfig,
} from 'payload'

import { getClientConfig } from '@payloadcms/ui/utilities/getClientConfig'

import { DefaultTemplateLoader } from '../../templates/Default/index.server.js'
import { getPreferences } from '../../utilities/getPreferences.js'
import { getVisibleEntities } from '../../utilities/getVisibleEntities.js'
import { initReq } from '../../utilities/initReq.js'
import { parseRouteSegments } from '../../utilities/parseRouteSegments.js'
import { getCustomViewByRoute } from './getCustomViewByRoute.js'
import { getRouteData } from './getRouteData.js'

type RootParams = {
  readonly config: Promise<SanitizedConfig>
  readonly importMap: ImportMap
  readonly params: {
    _splat?: string | undefined
  }
  readonly searchParams: {
    [key: string]: string | string[]
  }
}

export type RootPageLoaderData = Awaited<ReturnType<typeof RootPageLoader>>
export const RootPageLoader = async ({
  config: configPromise,
  importMap,
  params,
  searchParams,
}: RootParams) => {
  const config = await configPromise

  const {
    admin: {
      routes: { createFirstUser: _createFirstUserRoute },
      user: userSlug,
    },
    routes: { admin: adminRoute },
  } = config

  const segments = parseRouteSegments(params)

  // Intentionally omit `serverURL` to ensure relative path
  const currentRoute = formatAdminURL({
    adminRoute,
    path: segments.length > 0 ? `/${segments.join('/')}` : null,
    relative: true,
    serverURL: config.serverURL,
  })

  const isCollectionRoute = segments[0] === 'collections'
  const isGlobalRoute = segments[0] === 'globals'
  let collectionConfig: SanitizedCollectionConfig = undefined
  let globalConfig: SanitizedGlobalConfig = undefined

  // Redirect `${adminRoute}/collections` to `${adminRoute}`
  if (isCollectionRoute) {
    if (segments.length === 1) {
      const { viewKey } = getCustomViewByRoute({
        config,
        currentRoute: '/collections',
      })

      // Only redirect if there's NO custom view configured for /collections
      if (!viewKey) {
        redirect({ throw: true, to: adminRoute })
      }
    }

    if (segments[1]) {
      collectionConfig = config.collections.find(({ slug }) => slug === segments[1])
    }
  }

  // Redirect `${adminRoute}/globals` to `${adminRoute}`
  if (isGlobalRoute) {
    if (segments.length === 1) {
      const { viewKey } = getCustomViewByRoute({
        config,
        currentRoute: '/globals',
      })

      // Only redirect if there's NO custom view configured for /globals
      if (!viewKey) {
        redirect({ throw: true, to: adminRoute })
      }
    }

    if (segments[1]) {
      globalConfig = config.globals.find(({ slug }) => slug === segments[1])
    }
  }

  if ((isCollectionRoute && !collectionConfig) || (isGlobalRoute && !globalConfig)) {
    notFound({ throw: true })
  }

  const queryString = `${qs.stringify(searchParams ?? {}, { addQueryPrefix: true })}`

  const {
    cookies,
    locale,
    permissions,
    req,
    req: { payload },
  } = await initReq({
    configPromise: config,
    importMap: {},
    key: 'initPage',
    overrides: {
      fallbackLocale: false,
      req: {
        query: qs.parse(queryString, {
          depth: 10,
          ignoreQueryPrefix: true,
        }),
      },
      // intentionally omit `serverURL` to keep URL relative
      urlSuffix: `${currentRoute}${searchParams ? queryString : ''}`,
    },
  })

  let collectionPreferences: CollectionPreferences = undefined

  if (collectionConfig && segments.length === 2) {
    if (config.folders && collectionConfig.folders && segments[1] !== config.folders.slug) {
      await getPreferences<CollectionPreferences>(
        `collection-${collectionConfig.slug}`,
        req.payload,
        req.user.id,
        config.admin.user,
      ).then((res) => {
        if (res && res.value) {
          collectionPreferences = res.value
        }
      })
    }
  }

  const {
    browseByFolderSlugs,
    DefaultView,
    documentSubViewType,
    routeParams,
    templateClassName,
    templateType,
    viewActions,
    viewType,
  } = getRouteData({
    adminRoute,
    collectionConfig,
    collectionPreferences,
    currentRoute,
    globalConfig,
    payload,
    searchParams,
    segments,
  })

  req.routeParams = routeParams

  const dbHasUser =
    req.user ||
    (await req.payload.db
      .findOne({
        collection: userSlug,
        req,
      })
      ?.then((doc) => !!doc))

  /**
   * This function is responsible for handling the case where the view is not found.
   * The current route did not match any default views or custom route views.
   */
  if (!DefaultView?.Component && !DefaultView?.payloadComponent) {
    if (req?.user) {
      notFound()
    }

    if (dbHasUser) {
      redirect({ throw: true, to: adminRoute })
    }
  }

  const usersCollection = config.collections.find(({ slug }) => slug === userSlug)
  const disableLocalStrategy = usersCollection?.auth?.disableLocalStrategy

  const createFirstUserRoute = formatAdminURL({
    adminRoute,
    path: _createFirstUserRoute,
    relative: true,
    serverURL: config.serverURL,
  })

  if (disableLocalStrategy && currentRoute === createFirstUserRoute) {
    redirect({ throw: true, to: adminRoute })
  }

  if (!dbHasUser && currentRoute !== createFirstUserRoute && !disableLocalStrategy) {
    redirect({ throw: true, to: createFirstUserRoute })
  }

  if (dbHasUser && currentRoute === createFirstUserRoute) {
    redirect({ throw: true, to: adminRoute })
  }

  if (
    !DefaultView?.Component &&
    !DefaultView?.payloadComponent &&
    !DefaultView?.loader &&
    !dbHasUser
  ) {
    redirect({ throw: true, to: adminRoute })
  }

  const clientConfig = getClientConfig({
    config,
    i18n: req.i18n,
    importMap,
    user: viewType === 'createFirstUser' ? true : req.user,
  })
  await applyLocaleFiltering({ clientConfig, config, req })

  // Ensure locale on req is still valid after filtering locales
  if (
    clientConfig.localization &&
    req.locale &&
    !clientConfig.localization.localeCodes.includes(req.locale)
  ) {
    redirect({
      throw: true,
      to: `${currentRoute}${qs.stringify(
        {
          ...searchParams,
          locale: clientConfig.localization.localeCodes.includes(
            clientConfig.localization.defaultLocale,
          )
            ? clientConfig.localization.defaultLocale
            : clientConfig.localization.localeCodes[0],
        },
        { addQueryPrefix: true },
      )}`,
    })
  }

  const visibleEntities = getVisibleEntities({ req })

  const folderID = routeParams.folderID

  const serverProps = {
    browseByFolderSlugs,
    clientConfig,
    collectionConfig,
    docID: routeParams.id,
    documentSubViewType,
    folderID,
    globalConfig,
    i18n: req.i18n,
    importMap,
    initPageResult: {
      collectionConfig,
      cookies,
      docID: routeParams.id,
      globalConfig,
      languageOptions: Object.entries(req.payload.config.i18n.supportedLanguages || {}).reduce(
        (acc, [language, languageConfig]) => {
          if (Object.keys(req.payload.config.i18n.supportedLanguages).includes(language)) {
            acc.push({
              label: languageConfig.translations.general.thisLanguage,
              value: language,
            })
          }

          return acc
        },
        [],
      ),
      locale,
      permissions,
      req,
      translations: req.i18n.translations,
      visibleEntities,
    },
    params,
    payload: req.payload,
    searchParams,
    viewActions,
    viewType,
  } satisfies AdminViewServerProps
  // const RenderedView = RenderServerComponent({
  //   clientProps: {
  //     browseByFolderSlugs,
  //     clientConfig,
  //     documentSubViewType,
  //     viewType,
  //   } satisfies AdminViewClientProps,
  //   Component: DefaultView.payloadComponent,
  //   Fallback: DefaultView.Component,
  //   importMap,
  //   serverProps,
  // })

  const templateLoader = templateType === 'default' ? DefaultTemplateLoader : () => undefined
  const viewLoader = DefaultView.loader ?? (() => undefined)

  const [templateLoaderData, viewLoaderData] = await Promise.all([
    templateLoader({
      i18n: req.i18n,
      locale,
      params,
      payload,
      permissions,
      req,
      searchParams,
      user: req.user,
      visibleEntities,
    }),
    viewLoader(serverProps),
  ])

  return {
    clientConfig,
    templateClassName,
    templateLoaderData,
    templateType,
    viewKey: DefaultView.viewKey,
    viewLoaderData,
    visibleEntities,
  }
}

// export const RootPage_ = async ({
//   config: configPromise,
//   importMap,
//   params,
//   searchParams,
// }: {
//   readonly config: Promise<SanitizedConfig>
//   readonly importMap: ImportMap
//   readonly params: {
//     ['*']: string
//   }
//   readonly searchParams: {
//     [key: string]: string | string[]
//   }
// }) => {
//   const config = await configPromise

//   const {
//     admin: {
//       routes: { createFirstUser: _createFirstUserRoute },
//       user: userSlug,
//     },
//     routes: { admin: adminRoute },
//   } = config

//   const segmentsParam = params['*'].split('/')

//   // Intentionally omit `serverURL` to ensure relative path
//   const currentRoute = formatAdminURL({
//     adminRoute,
//     path: Array.isArray(segmentsParam) ? `/${segmentsParam.join('/')}` : null,
//     relative: true,
//     serverURL: config.serverURL,
//   })

//   const segments = Array.isArray(segmentsParam) ? segmentsParam : []
//   const isCollectionRoute = segments[0] === 'collections'
//   const isGlobalRoute = segments[0] === 'globals'
//   let collectionConfig: SanitizedCollectionConfig = undefined
//   let globalConfig: SanitizedGlobalConfig = undefined

//   // Redirect `${adminRoute}/collections` to `${adminRoute}`
//   if (isCollectionRoute) {
//     if (segments.length === 1) {
//       const { viewKey } = getCustomViewByRoute({
//         config,
//         currentRoute: '/collections',
//       })

//       // Only redirect if there's NO custom view configured for /collections
//       if (!viewKey) {
//         redirect({ throw: true, to: adminRoute })
//       }
//     }

//     if (segments[1]) {
//       collectionConfig = config.collections.find(({ slug }) => slug === segments[1])
//     }
//   }

//   // Redirect `${adminRoute}/globals` to `${adminRoute}`
//   if (isGlobalRoute) {
//     if (segments.length === 1) {
//       const { viewKey } = getCustomViewByRoute({
//         config,
//         currentRoute: '/globals',
//       })

//       // Only redirect if there's NO custom view configured for /globals
//       if (!viewKey) {
//         redirect({ throw: true, to: adminRoute })
//       }
//     }

//     if (segments[1]) {
//       globalConfig = config.globals.find(({ slug }) => slug === segments[1])
//     }
//   }

//   if ((isCollectionRoute && !collectionConfig) || (isGlobalRoute && !globalConfig)) {
//     return notFound()
//   }

//   const queryString = `${qs.stringify(searchParams ?? {}, { addQueryPrefix: true })}`

//   const {
//     cookies,
//     locale,
//     permissions,
//     req,
//     req: { payload },
//   } = await initReq({
//     configPromise: config,
//     importMap,
//     key: 'initPage',
//     overrides: {
//       fallbackLocale: false,
//       req: {
//         query: qs.parse(queryString, {
//           depth: 10,
//           ignoreQueryPrefix: true,
//         }),
//       },
//       // intentionally omit `serverURL` to keep URL relative
//       urlSuffix: `${currentRoute}${searchParams ? queryString : ''}`,
//     },
//   })

//   if (
//     !permissions.canAccessAdmin &&
//     !isPublicAdminRoute({ adminRoute, config: payload.config, route: currentRoute }) &&
//     !isCustomAdminView({ adminRoute, config: payload.config, route: currentRoute })
//   ) {
//     redirect({
//       throw: true,
//       to: handleAuthRedirect({
//         config: payload.config,
//         route: currentRoute,
//         searchParams,
//         user: req.user,
//       }),
//     })
//   }

//   let collectionPreferences: CollectionPreferences = undefined

//   if (collectionConfig && segments.length === 2) {
//     if (config.folders && collectionConfig.folders && segments[1] !== config.folders.slug) {
//       await getPreferences<CollectionPreferences>(
//         `collection-${collectionConfig.slug}`,
//         req.payload,
//         req.user.id,
//         config.admin.user,
//       ).then((res) => {
//         if (res && res.value) {
//           collectionPreferences = res.value
//         }
//       })
//     }
//   }

//   const {
//     browseByFolderSlugs,
//     DefaultView,
//     documentSubViewType,
//     routeParams,
//     templateClassName,
//     templateType,
//     viewActions,
//     viewType,
//   } = getRouteData({
//     adminRoute,
//     collectionConfig,
//     collectionPreferences,
//     currentRoute,
//     globalConfig,
//     payload,
//     searchParams,
//     segments,
//   })

//   req.routeParams = routeParams

//   const dbHasUser =
//     req.user ||
//     (await req.payload.db
//       .findOne({
//         collection: userSlug,
//         req,
//       })
//       ?.then((doc) => !!doc))

//   /**
//    * This function is responsible for handling the case where the view is not found.
//    * The current route did not match any default views or custom route views.
//    */
//   if (!DefaultView?.Component && !DefaultView?.payloadComponent) {
//     if (req?.user) {
//       notFound()
//     }

//     if (dbHasUser) {
//       redirect({ throw: true, to: adminRoute })
//     }
//   }

//   const usersCollection = config.collections.find(({ slug }) => slug === userSlug)
//   const disableLocalStrategy = usersCollection?.auth?.disableLocalStrategy

//   const createFirstUserRoute = formatAdminURL({
//     adminRoute,
//     path: _createFirstUserRoute,
//     relative: true,
//     serverURL: config.serverURL,
//   })

//   if (disableLocalStrategy && currentRoute === createFirstUserRoute) {
//     redirect({ throw: true, to: adminRoute })
//   }

//   if (!dbHasUser && currentRoute !== createFirstUserRoute && !disableLocalStrategy) {
//     redirect({ throw: true, to: createFirstUserRoute })
//   }

//   if (dbHasUser && currentRoute === createFirstUserRoute) {
//     redirect({ throw: true, to: adminRoute })
//   }

//   if (!DefaultView?.Component && !DefaultView?.payloadComponent && !dbHasUser) {
//     redirect({ throw: true, to: adminRoute })
//   }

//   const clientConfig = getClientConfig({
//     config,
//     i18n: req.i18n,
//     importMap,
//     user: viewType === 'createFirstUser' ? true : req.user,
//   })
//   await applyLocaleFiltering({ clientConfig, config, req })

//   // Ensure locale on req is still valid after filtering locales
//   if (
//     clientConfig.localization &&
//     req.locale &&
//     !clientConfig.localization.localeCodes.includes(req.locale)
//   ) {
//     redirect({
//       throw: true,
//       to: `${currentRoute}${qs.stringify(
//         {
//           ...searchParams,
//           locale: clientConfig.localization.localeCodes.includes(
//             clientConfig.localization.defaultLocale,
//           )
//             ? clientConfig.localization.defaultLocale
//             : clientConfig.localization.localeCodes[0],
//         },
//         { addQueryPrefix: true },
//       )}`,
//     })
//   }

//   const visibleEntities = getVisibleEntities({ req })

//   const folderID = routeParams.folderID

//   const RenderedView = RenderServerComponent({
//     clientProps: {
//       browseByFolderSlugs,
//       clientConfig,
//       documentSubViewType,
//       viewType,
//     } satisfies AdminViewClientProps,
//     Component: DefaultView.payloadComponent,
//     Fallback: DefaultView.Component,
//     importMap,
//     serverProps: {
//       clientConfig,
//       collectionConfig,
//       docID: routeParams.id,
//       folderID,
//       globalConfig,
//       i18n: req.i18n,
//       importMap,
//       initPageResult: {
//         collectionConfig,
//         cookies,
//         docID: routeParams.id,
//         globalConfig,
//         languageOptions: Object.entries(req.payload.config.i18n.supportedLanguages || {}).reduce(
//           (acc, [language, languageConfig]) => {
//             if (Object.keys(req.payload.config.i18n.supportedLanguages).includes(language)) {
//               acc.push({
//                 label: languageConfig.translations.general.thisLanguage,
//                 value: language,
//               })
//             }

//             return acc
//           },
//           [],
//         ),
//         locale,
//         permissions,
//         req,
//         translations: req.i18n.translations,
//         visibleEntities,
//       },
//       params,
//       payload: req.payload,
//       searchParams,
//       viewActions,
//     } satisfies AdminViewServerPropsOnly,
//   })

//   return (
//     <PageConfigProvider config={clientConfig}>
//       {!templateType && <React.Fragment>{RenderedView}</React.Fragment>}
//       {templateType === 'minimal' && (
//         <MinimalTemplate className={templateClassName}>{RenderedView}</MinimalTemplate>
//       )}
//       {templateType === 'default' && (
//         <DefaultTemplate
//           collectionSlug={collectionConfig?.slug}
//           docID={routeParams.id}
//           documentSubViewType={documentSubViewType}
//           globalSlug={globalConfig?.slug}
//           i18n={req.i18n}
//           locale={locale}
//           params={params}
//           payload={req.payload}
//           permissions={permissions}
//           req={req}
//           searchParams={searchParams}
//           user={req.user}
//           viewActions={viewActions}
//           viewType={viewType}
//           visibleEntities={{
//             // The reason we are not passing in initPageResult.visibleEntities directly is due to a "Cannot assign to read only property of object '#<Object>" error introduced in React 19
//             // which this caused as soon as initPageResult.visibleEntities is passed in
//             collections: visibleEntities?.collections,
//             globals: visibleEntities?.globals,
//           }}
//         >
//           {RenderedView}
//         </DefaultTemplate>
//       )}
//     </PageConfigProvider>
//   )
// }
