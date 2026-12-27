import { readFile } from 'node:fs/promises'
import test from 'node:test'
import assert from 'node:assert/strict'

const site = 'https://tianliao.dev/'
for (const [route, card] of [['', 'lab'], ['en/', 'showing-notes'], ['hunt/', 'loopquest']]) {
  test('public share metadata is static and matches its artwork at /' + route, async () => {
    const source = await readFile(new URL('../' + route + 'index.html', import.meta.url), 'utf8')
    const head = source.slice(0, source.indexOf('</head>'))
    const meta = (key) => {
      const matches = [...head.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]+)">/g)]
        .filter(([, k]) => k === key)
      assert.equal(matches.length, 1, key)
      return matches[0][2]
    }
    const image = 'cards/' + card + '.png'
    assert.equal(meta('og:url'), site + route)
    assert.ok(head.includes('<link rel="canonical" href="' + site + route + '">'))
    assert.equal(meta('og:image'), site + image)
    assert.equal(meta('twitter:image'), site + image)
    assert.equal(meta('og:image:type'), 'image/png')
    assert.equal(meta('twitter:card'), 'summary_large_image')
    assert.equal(meta('og:image:alt'), meta('twitter:image:alt'))
    assert.ok(meta('og:image:alt').length > 20)
    assert.ok(meta('og:description').length > 18)
    assert.match(meta('og:title'), /Tian AI Lab/)
    assert.doesNotMatch(head, /<link[^>]+(?:preload|prefetch)[^>]+cards\//)
    const png = await readFile(new URL('../' + image, import.meta.url))
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
    assert.equal(png.readUInt32BE(16), 1200)
    assert.equal(png.readUInt32BE(20), 630)
    assert.equal(Number(meta('og:image:width')), png.readUInt32BE(16))
    assert.equal(Number(meta('og:image:height')), png.readUInt32BE(20))
    assert.ok(png.length > 10000 && png.length <= 256 * 1024)
  })
}
