const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function createQuoteId(date = new Date(), randomBytes?: Uint8Array): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const bytes = randomBytes ?? randomFour()
  let suffix = ''
  for (const byte of bytes) {
    suffix += ALPHABET[byte % ALPHABET.length]
  }
  return `DN-${year}${month}${day}-${suffix}`
}

function randomFour(): Uint8Array {
  const bytes = new Uint8Array(4)
  crypto.getRandomValues(bytes)
  return bytes
}
