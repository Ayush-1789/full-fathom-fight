import { it } from 'vitest';
import { sameMatch } from './party';

// Whole matches take a while, so each map has its own file and they run side by side.
it('shows the guests the same oil zones match as the host, to the end', () => sameMatch('oil', 'zones', 'day'), 60_000);
