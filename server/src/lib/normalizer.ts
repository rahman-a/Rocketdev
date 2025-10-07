interface CharacterMap {
  [key: string]: string
}

export class ArabicNormalizer {
  private readonly diacritics: RegExp
  private readonly tatweel: RegExp
  private readonly hamzaMap: CharacterMap
  private readonly tehMarbutaMap: CharacterMap
  private readonly yehMap: CharacterMap

  constructor() {
    // Arabic diacritics (tashkeel) - Unicode ranges
    this.diacritics = /[\u064B-\u065F\u0670\u06D6-\u06ED]/g

    // Tatweel (kashida)
    this.tatweel = /\u0640/g

    // Hamza variations
    this.hamzaMap = {
      '\u0622': '\u0627', // آ -> ا (Alef with Madda)
      '\u0623': '\u0627', // أ -> ا (Alef with Hamza above)
      '\u0625': '\u0627', // إ -> ا (Alef with Hamza below)
      '\u0624': '\u0648', // ؤ -> و (Waw with Hamza)
      '\u0626': '\u064A', // ئ -> ي (Yeh with Hamza)
    }

    // Teh Marbuta normalization
    this.tehMarbutaMap = {
      '\u0629': '\u0647', // ة -> ه (Teh Marbuta -> Heh)
    }

    // Yeh variations
    this.yehMap = {
      '\u0649': '\u064A', // ى -> ي (Alef Maksura -> Yeh)
      '\u06CC': '\u064A', // ی -> ي (Farsi Yeh -> Arabic Yeh)
    }
  }

  /**
   * Normalize Arabic text similar to Apache Lucene ArabicNormalizer
   * @param text - Input Arabic text
   * @returns Normalized text
   */
  public normalize(text: string | null | undefined): string | null | undefined {
    if (!text || typeof text !== 'string') {
      return text
    }

    let normalized = text

    // Remove diacritics (tashkeel)
    normalized = this.removeDiacritics(normalized)

    // Remove tatweel (kashida)
    normalized = this.removeTatweel(normalized)

    // Normalize hamza variations
    normalized = this.normalizeHamza(normalized)

    // Normalize teh marbuta
    normalized = this.normalizeTehMarbuta(normalized)

    // Normalize yeh variations
    normalized = this.normalizeYeh(normalized)

    // Apply Unicode normalization (NFC)
    normalized = normalized.normalize('NFC')

    return normalized
  }

  /**
   * Remove Arabic diacritics (tashkeel)
   * @param text - Input text
   * @returns Text without diacritics
   */
  private removeDiacritics(text: string): string {
    return text.replace(this.diacritics, '')
  }

  /**
   * Remove tatweel (kashida) - Arabic elongation character
   * @param text - Input text
   * @returns Text without tatweel
   */
  private removeTatweel(text: string): string {
    return text.replace(this.tatweel, '')
  }

  /**
   * Normalize hamza variations to base forms
   * @param text - Input text
   * @returns Text with normalized hamza characters
   */
  private normalizeHamza(text: string): string {
    let normalized = text
    for (const [variant, base] of Object.entries(this.hamzaMap)) {
      normalized = normalized.replace(new RegExp(variant, 'g'), base)
    }
    return normalized
  }

  /**
   * Normalize teh marbuta to heh
   * @param text - Input text
   * @returns Text with normalized teh marbuta
   */
  private normalizeTehMarbuta(text: string): string {
    let normalized = text
    for (const [variant, base] of Object.entries(this.tehMarbutaMap)) {
      normalized = normalized.replace(new RegExp(variant, 'g'), base)
    }
    return normalized
  }

  /**
   * Normalize yeh variations
   * @param text - Input text
   * @returns Text with normalized yeh characters
   */
  private normalizeYeh(text: string): string {
    let normalized = text
    for (const [variant, base] of Object.entries(this.yehMap)) {
      normalized = normalized.replace(new RegExp(variant, 'g'), base)
    }
    return normalized
  }

  /**
   * Additional method for search optimization
   * Removes common Arabic prefixes and suffixes
   * @param text - Input text
   * @returns Basic stemmed text
   */
  public stemBasic(text: string): string {
    if (!text || typeof text !== 'string') {
      return text
    }

    let stemmed = text

    // Remove common prefixes (و، ف، ب، ك، ل، ال)
    const prefixes: RegExp[] = [
      /^وال/,
      /^فال/,
      /^بال/,
      /^كال/,
      /^لل/,
      /^ال/,
      /^و/,
      /^ف/,
      /^ب/,
      /^ك/,
      /^ل/,
    ]

    for (const prefix of prefixes) {
      if (stemmed.match(prefix)) {
        stemmed = stemmed.replace(prefix, '')
        break
      }
    }

    // Remove common suffixes (ها، ان، ات، ون، ين، تم، كم، هن، هم)
    const suffixes: RegExp[] = [
      /ها$/,
      /ان$/,
      /ات$/,
      /ون$/,
      /ين$/,
      /تم$/,
      /كم$/,
      /هن$/,
      /هم$/,
    ]

    for (const suffix of suffixes) {
      if (stemmed.match(suffix)) {
        stemmed = stemmed.replace(suffix, '')
        break
      }
    }

    return stemmed
  }
}

// Create a default instance for easy importing
export const arabicNormalizer = new ArabicNormalizer()

// For backward compatibility, also export as default
export default ArabicNormalizer
