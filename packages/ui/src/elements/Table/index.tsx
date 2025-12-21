'use client'

import type { Column } from 'payload'

import React from 'react'

import './index.scss'
import { BaseTable } from './BaseTable.js'

const baseClass = 'table'

export type Props = {
  readonly appearance?: 'condensed' | 'default'
  readonly BeforeTable?: React.ReactNode
  readonly columns?: Column[]
  readonly data: Record<string, unknown>[]
}

export const Table: React.FC<Props> = ({ appearance, BeforeTable, columns, data }) => {
  return (
    <BaseTable appearance={appearance} BeforeTable={BeforeTable} columns={columns} data={data} />
  )
}
