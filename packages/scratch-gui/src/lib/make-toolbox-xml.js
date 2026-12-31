import * as ScratchBlocks from 'scratch-blocks';
import {defaultColors} from './settings/color-mode';
import {WEDO2_MOTOR_ID, WEDO2_OUTPUT_ID, WEDO2_SENSORS_ID} from './split-wedo2-category';
import yctBlocks from '../../../../yct/blocks.json';
import log from './log';

const categorySeparator = '<sep gap="36"/>';

const blockSeparator = '<sep gap="36"/>'; // At default scale, about 28px

// In yct/blocks.json, this marks a gap between groups of blocks.
const GAP = '---';

const input = (name, type, field, value = '') =>
    `<value name="${name}"><shadow type="${type}"><field name="${field}">${value}</field></shadow></value>`;
const numbers = (...names) => names.map(name => input(name, 'math_number', 'NUM')).join('');
const compare = `${input('OPERAND1', 'text', 'TEXT')}${input('OPERAND2', 'text', 'TEXT', '50')}`;
const broadcastMenu = '<value name="BROADCAST_INPUT"><shadow type="event_broadcast_menu"></shadow></value>';
const soundMenu = soundName => input('SOUND_MENU', 'sound_sounds_menu', 'SOUND_MENU', soundName);
const backdropMenu = backdropName => input('BACKDROP', 'looks_backdrops', 'BACKDROP', backdropName);
const apple = () => ScratchBlocks.ScratchMsgs.translate('OPERATORS_JOIN_APPLE', 'apple');

const xmlEscape = unsafe => unsafe.replace(/[<>&'"]/g, c => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', '\'': '&apos;', '"': '&quot;'
})[c]);

/**
 * The palette entry, with its default input values, of each block that yct/blocks.json can list for Events,
 * Pictures, Sounds, Control and Operators. A function gets `{isInitialSetup, targetId, backdropName, soundName}`.
 * Blocks with translated default values are left out of the initial setup toolbox (LLK/scratch-gui#5445).
 */
const BLOCK_XML = {
    event_whenflagclicked: '<block type="event_whenflagclicked"/>',
    event_whenbroadcastreceived: '<block type="event_whenbroadcastreceived"></block>',
    event_broadcast: `<block type="event_broadcast">${broadcastMenu}</block>`,
    event_broadcastandwait: `<block type="event_broadcastandwait">${broadcastMenu}</block>`,

    looks_switchbackdropto: ({backdropName}) =>
        `<block type="looks_switchbackdropto">${backdropMenu(backdropName)}</block>`,
    looks_switchbackdroptoandwait: ({backdropName}) =>
        `<block type="looks_switchbackdroptoandwait">${backdropMenu(backdropName)}</block>`,
    looks_nextbackdrop: '<block type="looks_nextbackdrop"/>',

    sound_play: ({targetId, soundName}) => `<block id="${targetId}_sound_play" type="sound_play">${
        soundMenu(soundName)}</block>`,
    sound_playuntildone: ({targetId, soundName}) =>
        `<block id="${targetId}_sound_playuntildone" type="sound_playuntildone">${soundMenu(soundName)}</block>`,
    sound_stopallsounds: '<block type="sound_stopallsounds"/>',
    sound_changevolumeby: `<block type="sound_changevolumeby">${input('VOLUME', 'math_number', 'NUM', '-10')}</block>`,
    sound_setvolumeto: `<block type="sound_setvolumeto">${input('VOLUME', 'math_number', 'NUM', '100')}</block>`,

    control_wait: `<block type="control_wait">${input('DURATION', 'math_positive_number', 'NUM', '1')}</block>`,
    control_repeat: `<block type="control_repeat">${input('TIMES', 'math_whole_number', 'NUM', '10')}</block>`,
    control_forever: '<block id="forever" type="control_forever"/>',
    control_if: '<block type="control_if"/>',
    control_if_else: '<block type="control_if_else"/>',
    control_wait_until: '<block id="wait_until" type="control_wait_until"/>',
    control_repeat_until: '<block id="repeat_until" type="control_repeat_until"/>',
    control_stop: '<block type="control_stop"/>',

    operator_add: `<block type="operator_add">${numbers('NUM1', 'NUM2')}</block>`,
    operator_subtract: `<block type="operator_subtract">${numbers('NUM1', 'NUM2')}</block>`,
    operator_multiply: `<block type="operator_multiply">${numbers('NUM1', 'NUM2')}</block>`,
    operator_divide: `<block type="operator_divide">${numbers('NUM1', 'NUM2')}</block>`,
    operator_random: `<block type="operator_random">${input('FROM', 'math_number', 'NUM', '1')}${
        input('TO', 'math_number', 'NUM', '10')}</block>`,
    operator_gt: `<block type="operator_gt">${compare}</block>`,
    operator_lt: `<block type="operator_lt">${compare}</block>`,
    operator_equals: `<block type="operator_equals">${compare}</block>`,
    operator_and: '<block type="operator_and"/>',
    operator_or: '<block type="operator_or"/>',
    operator_not: '<block type="operator_not"/>',
    operator_join: ({isInitialSetup}) => (isInitialSetup ? '' : `<block type="operator_join">${
        input('STRING1', 'text', 'TEXT', `${apple()} `)}${
        input('STRING2', 'text', 'TEXT', ScratchBlocks.ScratchMsgs.translate('OPERATORS_JOIN_BANANA', 'banana'))
    }</block>`),
    operator_letter_of: ({isInitialSetup}) => (isInitialSetup ? '' : `<block type="operator_letter_of">${
        input('LETTER', 'math_whole_number', 'NUM', '1')}${input('STRING', 'text', 'TEXT', apple())}</block>`),
    operator_length: ({isInitialSetup}) => (isInitialSetup ? '' :
        `<block type="operator_length">${input('STRING', 'text', 'TEXT', apple())}</block>`),
    operator_contains: ({isInitialSetup}) => (isInitialSetup ? '' :
        `<block type="operator_contains" id="operator_contains">${input('STRING1', 'text', 'TEXT', apple())}${
            input('STRING2', 'text', 'TEXT', ScratchBlocks.ScratchMsgs.translate('OPERATORS_LETTEROF_APPLE', 'a'))
        }</block>`),
    operator_mod: `<block type="operator_mod">${numbers('NUM1', 'NUM2')}</block>`,
    operator_round: `<block type="operator_round">${numbers('NUM')}</block>`,
    operator_mathop: `<block type="operator_mathop">${numbers('NUM')}</block>`
};

/**
 * @param {string} categoryId - the category's key in yct/blocks.json.
 * @param {object} context - what the palette entries depend on.
 * @param {boolean} context.isInitialSetup - whether the toolbox is for initial setup.
 * @param {string} context.targetId - the id of the target being edited.
 * @param {string} context.backdropName - the XML-escaped name of the stage's last backdrop.
 * @param {string} context.soundName - the XML-escaped name of the edited target's last sound.
 * @returns {string} the palette entries for the blocks yct/blocks.json lists for the category, in its order.
 */
const listedBlocks = (categoryId, context) => yctBlocks[categoryId].map(name => {
    if (name === GAP) return blockSeparator;
    if (context.robotBlocks.has(name)) return context.robotBlocks.get(name);
    // The robot's blocks are missing until the WeDo 2.0 extension loads.
    if (name.startsWith('wedo2_')) return '';
    const xml = BLOCK_XML[name];
    if (!xml) {
        log.warn(`[makeToolboxXML] yct/blocks.json lists "${name}" under "${categoryId}", ` +
            'but this editor has no palette entry for it');
        return '';
    }
    return typeof xml === 'function' ? xml(context) : xml;
})
    .join('\n');

/**
 * @param {string} id - the category's toolbox id.
 * @param {string} msgId - the message id of the category's name.
 * @param {string} name - the category's English name.
 * @param {object} colors - the category's colours.
 * @param {string} contents - the category's blocks.
 * @returns {string} the category's XML.
 */
// Note: the category's secondaryColour matches up with the blocks' tertiary color, both used for border color.
const category = (id, msgId, name, colors, contents) => `
    <category name="${ScratchBlocks.ScratchMsgs.translate(msgId, name)}" toolboxitemid="${id}"
        colour="${colors.colourPrimary}" secondaryColour="${colors.colourTertiary}">
        ${contents}
        ${categorySeparator}
    </category>
    `;

const events = (context, colors) =>
    category('events', 'CATEGORY_EVENTS', 'Events', colors, listedBlocks('events', context));

// The robot's light, then blocks from Scratch's Sound and Looks categories (the stage's backdrops).
const output = (context, colors) =>
    category('output', 'YCT_CATEGORY_OUTPUT', 'Output', colors, listedBlocks('output', context));

/**
 * @param {string} [xml] - the `wedo2Output` category from splitWedo2Category.
 * @returns {Map.<string, string>} the XML of each of its blocks, by block type.
 */
const blocksByType = xml => {
    if (!xml) return new Map();
    const serializer = new XMLSerializer();
    return new Map(Array.from(new DOMParser().parseFromString(xml, 'text/xml').documentElement.children)
        .map(block => [block.getAttribute('type'), serializer.serializeToString(block)]));
};

const control = (context, colors) =>
    category('control', 'CATEGORY_CONTROL', 'Control', colors, listedBlocks('control', context));

const operators = (context, colors) =>
    category('operators', 'CATEGORY_OPERATORS', 'Operators', colors, listedBlocks('operators', context));

const variables = function (isInitialSetup, isStage, targetId, colors) {
    // Note: the category's secondaryColour matches up with the blocks' tertiary color, both used for border color.
    return `
    <category
        name="${ScratchBlocks.ScratchMsgs.translate(
            'CATEGORY_VARIABLES',
            'Variables'
        )}"
        toolboxitemid="variables"
        colour="${colors.colourPrimary}"
        secondaryColour="${colors.colourTertiary}"
        custom="VARIABLE">
    </category>
    `;
};

const myBlocks = function (isInitialSetup, isStage, targetId, colors) {
    // Note: the category's secondaryColour matches up with the blocks' tertiary color, both used for border color.
    return `
    <category
        name="${ScratchBlocks.ScratchMsgs.translate(
            'CATEGORY_MYBLOCKS',
            'My Blocks'
        )}"
        toolboxitemid="myBlocks"
        colour="${colors.colourPrimary}"
        secondaryColour="${colors.colourTertiary}"
        custom="PROCEDURE">
    </category>
    `;
};


const xmlOpen = '<xml style="display: none">';
const xmlClose = '</xml>';

/**
 * @param {!boolean} isInitialSetup - Whether the toolbox is for initial setup. If the mode is "initial setup",
 * blocks with localized default parameters (e.g. ask and wait) should not be loaded. (LLK/scratch-gui#5445)
 * @param {?boolean} isStage - Whether the toolbox is for a stage-type target. This is always set to true
 * when isInitialSetup is true.
 * @param {?string} targetId - The current editing target
 * @param {?Array.<object>} categoriesXML - optional array of `{id,xml}` for categories. This can include both core
 * and other extensions: core extensions and the robot's Motor and Sensors are placed in this editor's order; others
 * go at the bottom.
 * @property {string} id - the extension / category ID.
 * @property {string} xml - the `<category>...</category>` XML for this extension / category.
 * @param {?string} _costumeName - Unused: this editor has no costume blocks.
 * @param {?string} backdropName - The name of the stage's last backdrop, for the Pictures blocks.
 * @param {?string} soundName - The name of the edited target's last sound, for the Sounds blocks.
 * @param {?object} colors - The colors for the color mode.
 * @returns {string} - a ScratchBlocks-style XML document for the contents of the toolbox.
 */
const makeToolboxXML = function (isInitialSetup, isStage = true, targetId, categoriesXML = [],
    _costumeName, backdropName = '', soundName = '', colors = defaultColors) {
    isStage = isInitialSetup || isStage;
    const gap = [categorySeparator];
    const context = {
        isInitialSetup,
        targetId,
        backdropName: xmlEscape(backdropName),
        soundName: xmlEscape(soundName)
    };


    categoriesXML = categoriesXML.slice();
    const moveCategory = categoryId => {
        const index = categoriesXML.findIndex(categoryInfo => categoryInfo.id === categoryId);
        if (index >= 0) {
            // remove the category from categoriesXML and return its XML
            const [categoryInfo] = categoriesXML.splice(index, 1);
            return categoryInfo.xml;
        }
        // return `undefined`
    };
    // The categories yct/blocks.json hides are left out, including any replacement XML given for them.
    yctBlocks.hiddenCategories.forEach(moveCategory);
    // Any category's list may use the robot blocks that splitWedo2Category set aside for Output.
    context.robotBlocks = blocksByType(moveCategory(WEDO2_OUTPUT_ID));
    const eventsXML = moveCategory('event') || events(context, colors.event);
    // The robot's Motor and Sensors come right after Events; they are absent until the WeDo 2.0 extension loads.
    const robotXML = [moveCategory(WEDO2_MOTOR_ID), moveCategory(WEDO2_SENSORS_ID)]
        .filter(Boolean)
        .flatMap(xml => [xml, gap]);
    // Output takes the place of Scratch's Looks and Sound categories, so replacement XML given for those is unused.
    moveCategory('looks');
    moveCategory('sound');
    const outputXML = output(context, colors.looks);
    const controlXML = moveCategory('control') || control(context, colors.control);
    const operatorsXML = moveCategory('operators') || operators(context, colors.operators);
    const variablesXML = moveCategory('data') || variables(isInitialSetup, isStage, targetId, colors.data);
    const myBlocksXML = moveCategory('procedures') || myBlocks(isInitialSetup, isStage, targetId, colors.more);

    const everything = [
        xmlOpen,
        eventsXML, gap,
        ...robotXML,
        outputXML, gap,
        controlXML, gap,
        operatorsXML, gap,
        variablesXML, gap,
        myBlocksXML
    ];

    for (const extensionCategory of categoriesXML) {
        everything.push(gap, extensionCategory.xml);
    }

    everything.push(xmlClose);
    return everything.join('\n');
};

export default makeToolboxXML;
