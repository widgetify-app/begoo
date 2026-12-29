import { bar } from './bar'
import { language } from './language'
import { popup } from './popup'
import { welcome } from './welcome'

export const fa = { ...bar, ...language, ...popup, ...welcome } as const
