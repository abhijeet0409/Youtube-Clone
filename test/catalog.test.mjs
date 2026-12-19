import { test } from 'node:test'
import assert from 'node:assert/strict'
import { catalog, filterCatalog } from '../src/catalog.ts'

test('empty search preserves the full catalog', () => {
  assert.deepEqual(filterCatalog(catalog, '   ', 'All'), catalog)
})
test('search combines terms across fields without case sensitivity', () => {
  assert.deepEqual(filterCatalog(catalog, '  COLOR  AFTER ', 'All').map(item => item.id), ['afterglow'])
})
test('category and search filters compose', () => {
  assert.deepEqual(filterCatalog(catalog, 'loop', 'Code').map(item => item.id), ['blueprint'])
  assert.deepEqual(filterCatalog(catalog, 'loop', 'Nature'), [])
})
test('catalog ids are unique', () => {
  assert.equal(new Set(catalog.map(item => item.id)).size, catalog.length)
})
