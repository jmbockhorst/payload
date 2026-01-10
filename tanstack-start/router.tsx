// src/router.tsx
import type { AnySerializationAdapter } from '@tanstack/react-router'
import type { Plugin } from 'seroval'

import { createRouter, createSerializationAdapter } from '@tanstack/react-router'

import { routeTree } from './routeTree.gen'

export function getRouter() {
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
  })

  // router.options.serializationAdapters = [ReactComponentSerializationPlugin]

  return router
}
