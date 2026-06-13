'use strict'

import { open, type RootDatabase, type Database } from 'lmdb'
import EventEmitter from 'events'
import type { KeyvStoreAdapter } from 'keyv'

export interface Options {
  /** Path to the LMDB database directory */
  path: string
  /** LMDB database name (for multiple DBs under one root) */
  name?: string
  /** Compression setting */
  compression?: boolean
  /** Transaction commit delay in ms */
  commitDelay?: number
  /** Event turn batching */
  eventTurnBatching?: boolean
  dialect: string
  url: string
}

export const defaultOpts: Options = {
  path: `${process.cwd()}/keyv-lmdb-data`,
  dialect: 'lmdb',
  url: 'lmdb://',
}

export class KeyvLmdb extends EventEmitter implements KeyvStoreAdapter {
  public ttlSupport = false
  public namespace?: string
  public opts: Options
  private _db: Database
  private _root: RootDatabase

  constructor(options?: Partial<Options>) {
    super()
    this.opts = Object.assign({}, defaultOpts, options)

    const openOpts: Record<string, any> = {
      compression: this.opts.compression ?? true,
      useVersions: false,
      eventTurnBatching: this.opts.eventTurnBatching ?? true,
      commitDelay: this.opts.commitDelay ?? 0,
    }

    if (this.opts.name) {
      this._root = open(this.opts.path, openOpts)
      this._db = this._root.openDB({ name: this.opts.name })
    } else {
      this._root = open(this.opts.path, openOpts)
      this._db = this._root
    }
  }

  private _prefixKey(key: string): string {
    return this.namespace ? `${this.namespace}:${key}` : key
  }

  private _unwrapKey(prefixedKey: string): string {
    if (this.namespace && prefixedKey.startsWith(this.namespace + ':')) {
      return prefixedKey.slice(this.namespace.length + 1)
    }
    return prefixedKey
  }

  public async get<Value>(key: string): Promise<Value | undefined> {
    try {
      return this._db.get(this._prefixKey(key))
    } catch {
      return undefined
    }
  }

  public async getMany<Value>(keys: string[]): Promise<Array<Value | undefined>> {
    return Promise.all(keys.map((key) => this.get<Value>(key)))
  }

  public async set(key: string, value: any, _ttl?: number) {
    await this._db.put(this._prefixKey(key), value)
  }

  public async delete(key: string): Promise<boolean> {
    const prefixedKey = this._prefixKey(key)
    const existed = this._db.doesExist(prefixedKey)
    await this._db.remove(prefixedKey)
    return existed
  }

  public async deleteMany(keys: string[]): Promise<boolean> {
    let allDeleted = true
    for (const key of keys) {
      const deleted = await this.delete(key)
      if (!deleted) allDeleted = false
    }
    return allDeleted
  }

  public async clear(): Promise<void> {
    const prefix = this.namespace ? this.namespace + ':' : ''
    const keysToDelete: string[] = []
    for (const { key } of this._db.getRange({
      start: prefix,
      end: prefix ? prefix + '\xFF' : undefined,
    })) {
      keysToDelete.push(key as string)
    }
    for (const k of keysToDelete) {
      await this._db.remove(k)
    }
  }

  public async has(key: string): Promise<boolean> {
    return this._db.doesExist(this._prefixKey(key))
  }

  public async disconnect(): Promise<void> {
    this._db.close()
  }

  public async *iterator(namespace?: string) {
    const prefix = namespace ? namespace : ''
    const end = prefix ? prefix + '\xFF' : undefined
    for (const { key, value } of this._db.getRange({ start: prefix, end })) {
      const unwrappedKey = this._unwrapKey(key as string)
      yield [unwrappedKey, value]
    }
  }
}

export default KeyvLmdb
