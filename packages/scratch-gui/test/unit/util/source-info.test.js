import {licenseUrl, sourceCodeUrl} from '../../../src/lib/source-info';

describe('source-info', () => {
    const commit = 'bb4360883d1f0c2a5e6b7d8c9a0f1e2d3c4b5a69';

    test('links to the source of the exact commit the build was made from', () => {
        expect(sourceCodeUrl(commit))
            .toBe(`https://github.com/tewengert/yct-scratch-wedo-editor/tree/${commit}`);
        expect(licenseUrl(commit))
            .toBe(`https://github.com/tewengert/yct-scratch-wedo-editor/blob/${commit}/LICENSE`);
    });

    test('links to the repository when the build does not know its commit', () => {
        expect(sourceCodeUrl('')).toBe('https://github.com/tewengert/yct-scratch-wedo-editor');
        expect(licenseUrl('')).toBe('https://github.com/tewengert/yct-scratch-wedo-editor/blob/develop/LICENSE');
    });
});
