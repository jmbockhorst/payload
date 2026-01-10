import { createSerializationAdapter } from '@tanstack/react-router'
import { createStart } from '@tanstack/react-start'
import { createElement } from 'react'

const REACT_ELEMENT_TYPE = createElement('div').$$typeof

const ReactComponentSerializationPlugin = createSerializationAdapter({
  fromSerializable(value: unknown) {
    console.log('fromSerializable', value)
    return value
  },
  key: 'payload/ReactComponent',
  test(value: unknown): value is unknown {
    if (value.$$typeof === REACT_ELEMENT_TYPE) {
      return true
    }

    return false
  },
  toSerializable(value: unknown) {
    console.log('toSerializable', value)
    return {}
  },
})

export const startInstance = createStart(() => {
  return {
    serializationAdapters: [ReactComponentSerializationPlugin],
  }
})
