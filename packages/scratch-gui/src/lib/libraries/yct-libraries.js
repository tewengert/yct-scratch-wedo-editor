import allSounds from './sounds.json';
import allSoundTags from './sound-tags';
import scratchBackdrops from './backdrops.json';
import yctBackdrops from '../yct-backdrops';
import yctLibraries from '../../../../../yct/libraries.json';

/**
 * The libraries this editor offers, as yct/libraries.json and yct/backdrops set them.
 */

const keptTag = tag => yctLibraries.soundTags.includes(tag);

// Only sounds with one of the kept tags, and only those tags as filters.
const sounds = allSounds.filter(sound => sound.tags.some(keptTag));
const soundTags = allSoundTags.filter(({tag}) => keptTag(tag));

// This editor's own backdrops come first.
const backdrops = [...yctBackdrops, ...scratchBackdrops];

// Asset ids of the backdrops served with the editor, rather than from Scratch's asset server.
const yctBackdropIds = new Set(yctBackdrops.map(backdrop => backdrop.assetId));

export {
    backdrops,
    sounds,
    soundTags,
    yctBackdropIds
};
