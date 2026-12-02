import { getEntries } from '../content/loader'
import { generateLayout } from './layout'

// Computed once: the whole serpentine path, generated from the entry list.
export const museumLayout = generateLayout(getEntries())
