import {backdrops, sounds, soundTags, yctBackdropIds} from '../../../src/lib/libraries/yct-libraries';
import allSounds from '../../../src/lib/libraries/sounds.json';
import yctBackdrops from '../../../src/lib/yct-backdrops';
import yctLibraries from '../../../../../yct/libraries.json';

describe('yct libraries', () => {
    test('offers only sounds with a tag that yct/libraries.json keeps, and only those tags', () => {
        expect(sounds.length).toBeGreaterThan(0);
        expect(sounds.length).toBeLessThan(allSounds.length);
        sounds.forEach(sound => {
            expect(sound.tags.some(tag => yctLibraries.soundTags.includes(tag))).toBe(true);
        });
        expect(soundTags.map(({tag}) => tag)).toEqual(yctLibraries.soundTags);
    });

    test('lists the backdrops from yct/backdrops first, and knows they are served with the editor', () => {
        expect(backdrops.slice(0, yctBackdrops.length)).toEqual(yctBackdrops);
        yctBackdrops.forEach(backdrop => expect(yctBackdropIds.has(backdrop.assetId)).toBe(true));
    });
});
