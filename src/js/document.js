// Coordinates are in half-resolution print units. Both exports use the same drawing.
const width = 1500,
  height = 1060
async function load(name) {
  const image = new Image()
  image.src = '/images/' + name
  await image.decode()
  return image
}
function encode(canvas, type) {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Imagem indisponível'))),
      type,
      0.97,
    ),
  )
}
export async function makeDocument(signature) {
  const [art, paper, leaf, { PDFDocument }] = await Promise.all([
    load('book.webp'),
    load('paper.webp'),
    load('leaf.svg'),
    import('pdf-lib'),
    ...['Pen', 'Klimt', 'Cinzel', 'italic 45px Klimt'].map((font) =>
      document.fonts.load(font.startsWith('italic') ? font : '45px ' + font),
    ),
  ])
  const canvas = document.createElement('canvas')
  canvas.width = width * 2
  canvas.height = height * 2
  const c = canvas.getContext('2d')
  c.scale(2, 2)
  c.fillStyle = c.createPattern(paper, 'repeat')
  c.fillRect(0, 0, width, height)
  c.fillStyle = '#fff8e3ac'
  c.fillRect(0, 0, width, height)
  const ink = '#35230f',
    bronze = '#78501f'
  const gold = c.createLinearGradient(0, 0, width, height)
  ;['#73421a', '#dfb760', '#8d581c', '#f4d684', '#85551a'].forEach((v, i) =>
    gold.addColorStop(i / 4, v),
  )
  function line(x, y, x2, y2, color = bronze) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x2, y2)
    c.lineWidth = 1
    c.strokeStyle = color
    c.stroke()
  }
  function circle(x, y, r, color, fill = false) {
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    if (fill) {
      c.fillStyle = color
      c.fill()
    } else {
      c.strokeStyle = color
      c.stroke()
    }
  }
  function type(text, font, y, x = 950, color = ink, max = 880) {
    c.font = font
    c.fillStyle = color
    c.textAlign = 'center'
    c.fillText(text, x, y, max)
  }
  for (const [offset, size] of [
    [23, 2],
    [32, 6],
    [43, 1],
  ]) {
    c.strokeStyle = gold
    c.lineWidth = size
    c.strokeRect(offset, offset, width - 2 * offset, height - 2 * offset)
  }
  for (const sx of [1, -1])
    for (const sy of [1, -1]) {
      c.save()
      c.translate(sx === 1 ? 46 : width - 46, sy === 1 ? 46 : height - 46)
      c.scale(sx, sy)
      c.drawImage(leaf, 0, 0, 130, 130)
      c.restore()
    }
  // Arched miniature and concentric gilt frame
  function arch(r) {
    c.beginPath()
    c.arc(288, 307, r, Math.PI, 2 * Math.PI)
    c.lineTo(288 + r, 743)
    c.arc(288, 743, r, 0, Math.PI)
    c.closePath()
  }
  c.save()
  arch(170)
  c.clip()
  c.drawImage(art, -140, 137, 776, 776)
  c.restore()
  for (const r of [171, 178, 183]) {
    arch(r)
    c.lineWidth = r === 171 ? 6 : 1.6
    c.strokeStyle = gold
    c.stroke()
  }
  // Serrated commemorative seal
  c.save()
  c.translate(288, 836)
  for (let i = 0; i < 64; i++) {
    c.rotate(Math.PI / 32)
    c.fillStyle = i % 2 ? '#ad7426' : '#d2a244'
    c.fillRect(-5, -101, 10, 40)
  }
  const foil = c.createLinearGradient(-80, -70, 70, 70)
  ;['#845019', '#ffe389', '#bd862e', '#f1cb75', '#946026'].forEach((v, i) =>
    foil.addColorStop(i / 4, v),
  )
  circle(0, 0, 96, foil, true)
  for (const r of [90, 85, 72]) circle(0, 0, r, bronze)
  for (let i = 0; i < 40; i++) {
    c.rotate(Math.PI / 20)
    circle(0, 79, 2, bronze, true)
  }
  type('✦', '27px serif', -29, 0)
  type('Nº 1', '49px Cinzel', 20, 0)
  type('THE KISS', '16px Cinzel', 48, 0)
  c.restore()
  type('THE KISS — CERTIFICATE OF APPRECIATION', '22px Cinzel', 142, 950, bronze)
  for (const x of [650, 990]) line(x, 183, x + 260, 183)
  type('✦', '32px serif', 193, 950, bronze)
  type('Certificado de reconhecimento', '60px Klimt', 276)
  type('Certifica-se que', 'italic 34px Klimt', 353)
  type('Mayara K.', '113px Pen', 473)
  type('recebe simbolicamente o título de', '32px Klimt', 549)
  type('Fã Nº 1 de The Kiss — Gustav Klimt', '47px Klimt', 619, 950, bronze)
  type('Em reconhecimento ao seu apreço, admiração e interesse pela obra.', '28px Klimt', 680)
  c.drawImage(signature, 584, 709, 320, 100)
  type('FruFru', '69px Pen', 795, 1156)
  for (const [x, name] of [
    [744, 'Mayara K.'],
    [1156, 'FruFru'],
  ]) {
    line(x - 156, 820, x + 156, 820)
    type(name, '21px Cinzel', 856, x, bronze)
  }
  const date = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date())
  type(date + '    ·    MK-20052026-001', '26px Klimt', 925)
  type('Certificado comemorativo, sem vínculo institucional.', 'italic 22px Klimt', 964, 950, bronze)
  const png = await encode(canvas, 'image/png')
  const jpeg = await encode(canvas, 'image/jpeg')
  canvas.width = canvas.height = 1
  const pdf = await PDFDocument.create()
  const page = pdf.addPage([841.89, 595.28])
  const image = await pdf.embedJpg(await jpeg.arrayBuffer())
  page.drawImage(image, { x: 0, y: 0, ...page.getSize() })
  return { png, pdf: new Blob([await pdf.save()], { type: 'application/pdf' }) }
}
