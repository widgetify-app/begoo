import { formatNumber, getLocale, type Locale, type MessageKey } from './i18n'

export type LanguageId = keyof typeof LANGUAGES

export type PackId = keyof typeof PACKS

export interface ModelFile {
	file: string
	size: number
	sha256: string
}

interface Language {
	name: MessageKey
	greeting: string
	pack: string
	code: string
	direction: 'rtl' | 'ltr'
}

export const MODELS_URL = 'https://cdn.widgetapp.ir/voice/models/0b8ad96c/'

export const VOICE_DETECTOR: ModelFile = {
	file: 'silero_vad.onnx.gz',
	size: 1936861,
	sha256: '4f4fd094f7d05a852d037c5c190c91fd2c0b87047f4f788da63ad7322e7fbc13',
}

export const PACKS = {
	fa: {
		file: 'fa.tzf.gz',
		size: 35815690,
		sha256: '88dce8f9af55e337f325834222808017fe5764a35e5a8ac52375b4779808e71f',
	},
	'en-fa': {
		file: 'en-fa.tzf.gz',
		size: 30111631,
		sha256: '026ec5da9f9eede7619f2c18e1fe2766a389dd6368f998572d2edc7cb9e36411',
	},
	'en-ru-uk': {
		file: 'en-ru-uk.tzf.gz',
		size: 33400935,
		sha256: '5215d4e6c90b9c119f1267862d83833ba5b6ea9c28c5df4ebefe4265e26f2f53',
	},
	ar: {
		file: 'ar.tzf.gz',
		size: 31288180,
		sha256: 'ab77dcb6a17fd2b4b0d0ecf1534f6b1147ab28dbabcd6e5a4c4340bdd5eeb4e3',
	},
	ku: {
		file: 'ku.tzf.gz',
		size: 36787158,
		sha256: '142e1985f19571e75761fecd7d40d27d67f6c21090e4245cdebbb28205b08ae8',
	},
	'tr-az': {
		file: 'tr-az.tzf.gz',
		size: 31313496,
		sha256: '8c24de3262e4615cb0734a32be7ebf9e48eaddf60d9a9bfd4f95d16bb0691a78',
	},
	'fr-de': {
		file: 'fr-de.tzf.gz',
		size: 32274593,
		sha256: 'bad824503ae2250abab9004e36e863746e540209e01200a2294314e185a6b226',
	},
	'en-es-it-pt': {
		file: 'en-es-it-pt.tzf.gz',
		size: 32201841,
		sha256: '7f2dcfcf16abd076769291aff538afa48ae08697c1ec69b90c7b9896f28b2e20',
	},
} as const satisfies Record<string, ModelFile>

export const LANGUAGES = {
	fa: {
		name: 'language.fa',
		greeting: 'سلام',
		pack: 'fa',
		code: 'fa',
		direction: 'rtl',
	},
	enfa: {
		name: 'language.enfa',
		greeting: 'سلام Hi',
		pack: 'en-fa',
		code: 'fa',
		direction: 'rtl',
	},
	en: {
		name: 'language.en',
		greeting: 'Hello',
		pack: 'en-ru-uk',
		code: 'en',
		direction: 'ltr',
	},
	ar: {
		name: 'language.ar',
		greeting: 'مرحبا',
		pack: 'ar',
		code: 'ar',
		direction: 'rtl',
	},
	ckb: {
		name: 'language.ckb',
		greeting: 'سڵاو',
		pack: 'ku',
		code: 'ku-Sorani',
		direction: 'rtl',
	},
	tr: {
		name: 'language.tr',
		greeting: 'Merhaba',
		pack: 'tr-az',
		code: 'tr',
		direction: 'ltr',
	},
	az: {
		name: 'language.az',
		greeting: 'Salam',
		pack: 'tr-az',
		code: 'az',
		direction: 'ltr',
	},
	kmr: {
		name: 'language.kmr',
		greeting: 'Silav',
		pack: 'ku',
		code: 'ku-Kurmanji',
		direction: 'ltr',
	},
	fr: {
		name: 'language.fr',
		greeting: 'Bonjour',
		pack: 'fr-de',
		code: 'fr',
		direction: 'ltr',
	},
	de: {
		name: 'language.de',
		greeting: 'Hallo',
		pack: 'fr-de',
		code: 'de',
		direction: 'ltr',
	},
	es: {
		name: 'language.es',
		greeting: 'Hola',
		pack: 'en-es-it-pt',
		code: 'es',
		direction: 'ltr',
	},
	it: {
		name: 'language.it',
		greeting: 'Ciao',
		pack: 'en-es-it-pt',
		code: 'it',
		direction: 'ltr',
	},
	pt: {
		name: 'language.pt',
		greeting: 'Olá',
		pack: 'en-es-it-pt',
		code: 'pt',
		direction: 'ltr',
	},
	ru: {
		name: 'language.ru',
		greeting: 'Привет',
		pack: 'en-ru-uk',
		code: 'ru',
		direction: 'ltr',
	},
	uk: {
		name: 'language.uk',
		greeting: 'Привіт',
		pack: 'en-ru-uk',
		code: 'uk',
		direction: 'ltr',
	},
} as const satisfies Record<string, Language>

export const LANGUAGE_IDS = Object.keys(LANGUAGES) as LanguageId[]

const SHOWN_FIRST: Record<Locale, LanguageId[]> = {
	en: ['en', 'fa', 'es', 'fr', 'de', 'ar'],
	fa: ['fa', 'enfa', 'en', 'ar', 'ckb', 'tr'],
}

export function firstLanguages(): LanguageId[] {
	return SHOWN_FIRST[getLocale()]
}

export function packOf(language: LanguageId): PackId {
	return LANGUAGES[language].pack
}

export function toMegabytes(bytes: number): string {
	return formatNumber(Math.round(bytes / 1024 / 1024))
}
