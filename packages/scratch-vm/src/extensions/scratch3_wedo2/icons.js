/**
 * Icons that replace the words on the WeDo 2.0 blocks, so children who cannot read yet can use them.
 * Each is white line art on a transparent 24x24 canvas, drawn over the block's own colour.
 */

const svgURI = body => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" ' +
    `stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
)}`;

const WeDo2Icons = {
    // Devices, shown large at the start of each block.
    // A plain gear.
    MOTOR: svgURI(
        '<path d="M19.3 9.8L22 10v4l-2.7.2l-.6 1.3l1.8 2.1l-2.9 2.9l-2.1-1.8l-1.3.6L14 22h-4l-.2-2.7l-1.3-.6' +
        'l-2.1 1.8l-2.9-2.9l1.8-2.1l-.6-1.3L2 14v-4l2.7-.2l.6-1.3l-1.8-2.1l2.9-2.9l2.1 1.8l1.3-.6L10 2h4l.2 2.7' +
        'l1.3.6l2.1-1.8l2.9 2.9l-1.8 2.1z"/>' +
        '<circle cx="12" cy="12" r="3"/>'
    ),
    LIGHT: svgURI(
        '<path d="M9 18h6M10 21h4"/>' +
        '<path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'
    ),
    SOUND: svgURI(
        '<path d="M9 18V5l11-2v13"/>' +
        '<circle cx="6" cy="18" r="3"/>' +
        '<circle cx="17" cy="16" r="3"/>'
    ),
    DISTANCE: svgURI(
        '<rect x="2" y="8" width="7" height="8" rx="1.5"/>' +
        '<path d="M12 9a4 4 0 0 1 0 6M15 7a7 7 0 0 1 0 10M18 5a10 10 0 0 1 0 14"/>'
    ),
    TILT: svgURI(
        '<path d="M5 18l14-6"/>' +
        '<path d="M3 21h18"/>' +
        '<path d="M14 5a7 7 0 0 1 4 5"/>' +
        '<path d="M18 7v3h-3"/>'
    ),

    // Actions, shown inline next to the block's inputs.
    ON: svgURI('<path d="M7 4l13 8-13 8z" fill="#fff"/>'),
    OFF: svgURI('<rect x="5" y="5" width="14" height="14" rx="1.5" fill="#fff"/>'),
    TIMER: svgURI(
        '<circle cx="12" cy="13" r="8"/>' +
        '<path d="M12 9v4l3 2M10 2h4"/>'
    ),
    POWER: svgURI(
        '<path d="M3 17a9 9 0 0 1 18 0"/>' +
        '<path d="M12 17l5-6"/>'
    ),
    DIRECTION: svgURI(
        '<path d="M20 11a8 8 0 0 0-14.9-3"/>' +
        '<path d="M4 4v4h4"/>' +
        '<path d="M4 13a8 8 0 0 0 14.9 3"/>' +
        '<path d="M20 20v-4h-4"/>'
    ),
    MEASURE: svgURI(
        '<path d="M3 12h18"/>' +
        '<path d="M6 9l-3 3 3 3M18 9l3 3-3 3"/>'
    ),
    ANGLE: svgURI(
        '<path d="M4 20h16M4 20L16 6"/>' +
        '<path d="M10 20a7 7 0 0 0-1.6-4.5"/>'
    )
};

module.exports = WeDo2Icons;
