import { it } from 'vitest';
import { sameMatch } from './party';

// Whole matches take a while, so each map has its own file and they run side by side.
it('shows the guests the same match at the dam as the host, to the end', () => sameMatch('dam', 'teams', 'day'), 60_000);
