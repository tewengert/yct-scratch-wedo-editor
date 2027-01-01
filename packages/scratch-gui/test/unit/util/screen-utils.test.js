import {resolveStageSize} from '../../../src/lib/screen-utils';
import {STAGE_DISPLAY_SIZES, STAGE_SIZE_MODES} from '../../../src/lib/layout-constants';

describe('resolveStageSize', () => {
    test('the small stage button always gives the small stage', () => {
        expect(resolveStageSize(STAGE_SIZE_MODES.small, true, true)).toBe(STAGE_DISPLAY_SIZES.small);
        expect(resolveStageSize(STAGE_SIZE_MODES.small, false, false)).toBe(STAGE_DISPLAY_SIZES.small);
    });

    test('the large stage shrinks a little in a window too narrow for its full size', () => {
        expect(resolveStageSize(STAGE_SIZE_MODES.large, true, true)).toBe(STAGE_DISPLAY_SIZES.large);
        expect(resolveStageSize(STAGE_SIZE_MODES.large, false, true)).toBe(STAGE_DISPLAY_SIZES.largeConstrained);
    });

    test('the stage stays small in a window too narrow for the large stage beside the code', () => {
        expect(resolveStageSize(STAGE_SIZE_MODES.large, false, false)).toBe(STAGE_DISPLAY_SIZES.small);
    });
});
