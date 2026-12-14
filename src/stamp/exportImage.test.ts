import { describe, expect, it } from 'vitest'
import { canCopyImage, exportFileName } from './exportImage'

describe('exportFileName', () => {
  it('names the PNG after the stamp date with zero padding', () => {
    expect(exportFileName({ year: 2027, month: 1, day: 5 })).toBe('hanko-2027-01-05.png')
  })
})

describe('canCopyImage', () => {
  const write = () => Promise.resolve()
  class FakeClipboardItem {}

  it('is true when both the clipboard write API and ClipboardItem exist', () => {
    expect(canCopyImage({ clipboard: { write }, ClipboardItem: FakeClipboardItem })).toBe(true)
  })

  it.each([
    ['no clipboard', {}],
    ['clipboard without write', { clipboard: {}, ClipboardItem: FakeClipboardItem }],
    ['write is not a function', { clipboard: { write: 'x' }, ClipboardItem: FakeClipboardItem }],
    ['no ClipboardItem', { clipboard: { write } }],
    ['ClipboardItem is not a constructor', { clipboard: { write }, ClipboardItem: {} }],
  ])('is false with %s', (_label, env) => {
    expect(canCopyImage(env)).toBe(false)
  })
})
