import { it } from 'vitest';
import { sameMatch } from './party';

// Whole matches take a while, so each map has its own file and they run side by side.
it('shows the guests the same ice teams match as the host, to the end', () => sameMatch('ice', 'teams', 'storm'), 60_000);
