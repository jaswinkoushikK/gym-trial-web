export function formatWhatsAppNumber(rawPhone?: string | null): string | null {
  if (!rawPhone) return null
  const digits = rawPhone.replace(/\D/g, '')
  if (digits.length < 10) return null
  if (digits.length === 10) return `91${digits}`
  return digits
}

export function buildWhatsAppUrl(rawPhone: string | undefined | null, message: string): string | null {
  const phone = formatWhatsAppNumber(rawPhone)
  if (!phone) return null
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}

export function openWhatsApp(rawPhone: string | undefined | null, message: string): boolean {
  const url = buildWhatsAppUrl(rawPhone, message)
  if (!url) return false
  window.open(url, '_blank', 'noopener,noreferrer')
  return true
}
