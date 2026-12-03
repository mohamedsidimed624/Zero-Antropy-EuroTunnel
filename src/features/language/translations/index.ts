import type { Language } from '@/types';

import { en, type TranslationDictionary } from './en';
import { fr } from './fr';

export type { TranslationDictionary, TranslationKey } from './en';

export const translations: Record<Language, TranslationDictionary> = { en, fr };
