# keyv-lmdb [<img width="100" align="right" src="https://rawgit.com/lukechilds/keyv/master/media/logo.svg" alt="keyv">](https://github.com/lukechilds/keyv)

> LMDB storage adapter for Keyv, using lmdb-js for fast and reliable key-value storage.

[![npm](https://img.shields.io/npm/v/keyv-lmdb.svg)](https://www.npmjs.com/package/keyv-lmdb)

LMDB storage adapter for [Keyv](https://github.com/lukechilds/keyv).

Powered by [lmdb-js](https://github.com/kriszyp/lmdb-js), provides high-performance, transactional, and crash-proof key-value storage.

## Install

```shell
npm install --save keyv keyv-lmdb
```

## Usage

### Using with keyv

```js
const Keyv = require('keyv')
const { KeyvLmdb } = require('keyv-lmdb')

const keyv = new Keyv({
  store: new KeyvLmdb()
})
// More options with default value:
const customKeyv = new Keyv({
  store: new KeyvLmdb({
    path: `${process.cwd()}/keyv-lmdb-data`, // the directory path to store the data
    name: undefined, // LMDB database name (for multiple DBs under one root)
  })
})
```

### Using directly

```ts
import { KeyvLmdb } from 'keyv-lmdb'

const kv = new KeyvLmdb({
  path: './my-lmdb-data'
})

await kv.set('key1', 'value1')
await kv.get('key1') // => 'value1'
await kv.delete('key1')
await kv.has('key1') // => false
```

## License

MIT
