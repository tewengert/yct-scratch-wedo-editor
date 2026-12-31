import yctBlocks from '../../../../yct/blocks.json';
import log from './log';

const WEDO2_ID = 'wedo2';
const SENSORS_ID = 'wedo2Sensors';
const OUTPUT_ID = 'wedo2Output';

// Menus used only by sensor blocks, so their dropdowns match the sensor blocks' colour.
const SENSOR_MENUS = [
    'wedo2_menu_OP',
    'wedo2_menu_TILT_DIRECTION_ANY',
    'wedo2_menu_TILT_DIRECTION'
];

// Motor blocks are green and sensor blocks orange, like the original LEGO WeDo 2.0 software. The shades are
// darker than Operators' green and Control's and Variables' orange so the categories stay apart.
const WEDO2_COLORS = {
    motor: {
        colourPrimary: '#229954',
        colourSecondary: '#1E8A4B',
        colourTertiary: '#19733F',
        colourQuaternary: '#19733F'
    },
    sensors: {
        colourPrimary: '#E8590C',
        colourSecondary: '#D04F0A',
        colourTertiary: '#B04308',
        colourQuaternary: '#B04308'
    }
};

/**
 * Give the WeDo 2.0 blocks the Motor colour, the sensor blocks and their menus a separate `wedo2Sensors` block
 * style, and the blocks yct/blocks.json puts in Output (the light) a `wedo2Output` block style. The caller fills
 * those styles with the Sensors and Output colours.
 * @param {object} categoryInfo - the WeDo 2.0 category info from the VM's EXTENSION_ADDED event.
 * @returns {object} a copy of the category info with the new colours and styles.
 */
const colorWedo2Blocks = categoryInfo => {
    const style = (entries, types, styleId) => entries.map(entry => (
        entry.json && types.includes(entry.json.type) ?
            {...entry, json: {...entry.json, style: styleId}} :
            entry
    ));
    return {
        ...categoryInfo,
        color1: WEDO2_COLORS.motor.colourPrimary,
        color2: WEDO2_COLORS.motor.colourSecondary,
        color3: WEDO2_COLORS.motor.colourTertiary,
        blocks: style(style(categoryInfo.blocks, yctBlocks.sensors, SENSORS_ID), yctBlocks.output, OUTPUT_ID),
        menus: style(categoryInfo.menus, SENSOR_MENUS, SENSORS_ID)
    };
};

const setCategoryColors = (category, colors) => {
    category.setAttribute('colour', colors.colourPrimary);
    // The category's secondaryColour matches the blocks' tertiary colour; both are used for borders.
    category.setAttribute('secondaryColour', colors.colourTertiary);
};

/**
 * Keep only the blocks yct/blocks.json lists for a category, in its order, with a gap for each "---".
 * @param {Element} category - a copy of the WeDo 2.0 category element, changed in place.
 * @param {string} categoryId - "motor" or "sensors", the category's key in yct/blocks.json.
 */
const fillCategory = (category, categoryId) => {
    const blocks = new Map();
    for (const child of Array.from(category.children)) {
        if (child.tagName === 'block') blocks.set(child.getAttribute('type'), child);
        if (child.tagName === 'block' || child.tagName === 'sep') category.removeChild(child);
    }
    for (const name of yctBlocks[categoryId]) {
        if (name === '---') {
            const gap = category.ownerDocument.createElement('sep');
            gap.setAttribute('gap', '36');
            category.appendChild(gap);
        } else if (blocks.has(name)) {
            category.appendChild(blocks.get(name));
        } else {
            log.warn(`[splitWedo2Category] yct/blocks.json lists "${name}" under "${categoryId}", ` +
                'but the WeDo 2.0 extension has no such block in its palette');
        }
    }
};

/**
 * Keep only the WeDo 2.0 blocks yct/blocks.json lists under "output", for makeToolboxXML to place among the
 * Output category's other blocks.
 * @param {Element} category - a copy of the WeDo 2.0 category element, changed in place.
 */
const keepOutputBlocks = category => {
    for (const child of Array.from(category.children)) {
        if (!(child.tagName === 'block' && yctBlocks.output.includes(child.getAttribute('type')))) {
            category.removeChild(child);
        }
    }
};

/**
 * Split the WeDo 2.0 extension category into a "Motor" category, a "Sensors" category, and the blocks that belong
 * in the Output category (`wedo2Output`, which makeToolboxXML takes apart).
 * The blocks keep their `wedo2_` opcodes, so projects and the VM are unaffected. The Motor category keeps the
 * `wedo2` id, which the connection status button and connection modal are keyed on. Both categories show coloured
 * circles in the category menu, not the extension's icon.
 * @param {Array.<object>} categoriesXML - `{id, xml}` for each extension category, from the VM's getBlocksXML.
 * @param {object} names - translated category names.
 * @param {string} names.motor - name for the motor category.
 * @param {string} names.sensors - name for the sensors category.
 * @returns {Array.<object>} the categories, with the WeDo 2.0 category replaced by the three new ones.
 */
const splitWedo2Category = (categoriesXML, names) => {
    const index = categoriesXML.findIndex(category => category.id === WEDO2_ID);
    if (index === -1) return categoriesXML;

    const parser = new DOMParser();
    const serializer = new XMLSerializer();

    const motorDom = parser.parseFromString(categoriesXML[index].xml, 'text/xml');
    const motor = motorDom.documentElement;
    // Without a menu icon, the category menu shows a circle in the category colour, like the built-in categories.
    motor.removeAttribute('iconURI');
    const sensors = motor.cloneNode(true);
    const output = motor.cloneNode(true);

    fillCategory(motor, 'motor');
    fillCategory(sensors, 'sensors');
    keepOutputBlocks(output);
    output.setAttribute('toolboxitemid', OUTPUT_ID);

    motor.setAttribute('name', names.motor);
    sensors.setAttribute('name', names.sensors);
    sensors.setAttribute('toolboxitemid', SENSORS_ID);
    sensors.removeAttribute('showStatusButton');
    setCategoryColors(motor, WEDO2_COLORS.motor);
    setCategoryColors(sensors, WEDO2_COLORS.sensors);

    const result = categoriesXML.slice();
    result.splice(index, 1,
        {id: WEDO2_ID, xml: serializer.serializeToString(motor)},
        {id: SENSORS_ID, xml: serializer.serializeToString(sensors)},
        {id: OUTPUT_ID, xml: serializer.serializeToString(output)}
    );
    return result;
};

export {
    WEDO2_ID as WEDO2_MOTOR_ID,
    SENSORS_ID as WEDO2_SENSORS_ID,
    OUTPUT_ID as WEDO2_OUTPUT_ID,
    WEDO2_COLORS,
    colorWedo2Blocks,
    splitWedo2Category as default
};
