import { afterEach, describe, expect, it, vi } from 'vitest'
import { canCopyImage, downloadBlob, exportFileName, REVOKE_DELAY_MS } from './exportImage'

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

describe('downloadBlob', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('clicks a link to the blob and revokes the URL only after a delay', () => {
    vi.useFakeTimers()
    const link = { href: '', download: '', click: vi.fn() }
    vi.stubGlobal('document', { createElement: vi.fn(() => link) })
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:stamp')
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})

    downloadBlob(new Blob(['png']), 'hanko-2026-12-14.png')

    expect(link).toMatchObject({ href: 'blob:stamp', download: 'hanko-2026-12-14.png' })
    expect(link.click).toHaveBeenCalledOnce()
    vi.advanceTimersByTime(REVOKE_DELAY_MS - 1)
    expect(revoke).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(revoke).toHaveBeenCalledWith('blob:stamp')
  })
})
