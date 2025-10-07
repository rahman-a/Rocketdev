import xss from 'xss'

export function inputSanitizer(input: any): any {
  if (typeof input === 'string') {
    return xss(input)
  }

  if (Array.isArray(input)) {
    return input.map(inputSanitizer)
  }

  if (typeof input === 'object' && input !== null) {
    const sanitized: Record<string, any> = {}
    for (const key in input) {
      sanitized[key] = inputSanitizer(input[key])
    }
    return sanitized
  }

  return input
}
