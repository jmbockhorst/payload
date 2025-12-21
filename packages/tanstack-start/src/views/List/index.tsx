import { DefaultListView, HydrateAuthProvider, ListQueryProvider } from '@payloadcms/ui'
import React, { Fragment } from 'react'

import type { ListViewLoaderProps } from './index.server.js'

export const ListView: React.FC<ListViewLoaderProps> = (props) => {
  const { collectionSlug, data, modifySearchParams, orderableFieldName, permissions, query } = props
  return (
    <Fragment>
      <HydrateAuthProvider permissions={permissions} />
      <ListQueryProvider
        collectionSlug={collectionSlug}
        data={data}
        modifySearchParams={modifySearchParams}
        orderableFieldName={orderableFieldName}
        query={query}
      >
        <DefaultListView {...props} />
      </ListQueryProvider>
    </Fragment>
  )
}
