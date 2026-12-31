/**
 * Icons that replace the words on the WeDo 2.0 blocks, so children who cannot read yet can use them.
 * The pictures are in yct/icons at the top of the repository. Line art is drawn in white over the block's colour.
 */
const icons = require('./yct-icons');

/**
 * Turn a picture from yct/icons into a data URI.
 * @param {string} name - the picture's file name, without ".svg".
 * @returns {string} the picture as a data URI.
 */
const iconURI = name => {
    const icon = icons[name];
    if (!icon) throw new Error(`[wedo2 icons] There is no picture yct/icons/${name}.svg`);
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(icon.svg ??
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${icon.width} 24" fill="none" stroke="#fff" ` +
        'stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        `${icon.body.replace(/currentColor/g, '#fff')}</svg>`
    )}`;
};

const WeDo2Icons = {
    // Devices, shown large at the start of each block.
    MOTOR: iconURI('motor'),
    LIGHT: iconURI('light'),
    SOUND: iconURI('sound'),
    DISTANCE: iconURI('distance'),
    TILT: iconURI('tilt'),

    // Actions, shown inline next to the block's inputs.
    ON: iconURI('on'),
    OFF: iconURI('off'),
    TIMER: iconURI('stopwatch'),
    POWER: iconURI('power'),
    DIRECTION: iconURI('direction'),
    MEASURE: iconURI('measure'),
    ANGLE: iconURI('angle')
};

module.exports = WeDo2Icons;
