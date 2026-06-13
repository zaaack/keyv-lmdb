import Keyv from 'keyv'
import KeyvLmdb from '../lib/index.js'
import keyvTestSuite, { keyvIteratorTests } from '@keyv/test-suite'
import * as test from 'vitest'

const store = () => new KeyvLmdb({
  path: `./node_modules/.cache/test-lmdb-${Math.random().toString(36).slice(2)}`,
})

keyvTestSuite(test, Keyv, store)
keyvIteratorTests(test, Keyv, store)
