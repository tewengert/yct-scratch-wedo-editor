import {getColorsForMode} from './settings/color-mode';
import icons from './yct-icons';

/**
 * Picture versions of the core blocks young WeDo 2.0 coders use most, so they can be read without words.
 * Only the drawing changes: inputs keep their names, so projects and the VM are unaffected.
 */

/**
 * Turn a picture from yct/icons into a data URI.
 * @param {string} name - the picture's file name, without ".svg".
 * @param {string} colour - the colour for line art. Other pictures keep their own colours.
 * @returns {string} the picture as a data URI.
 */
const iconURI = (name, colour) => {
    const icon = icons[name];
    if (!icon) throw new Error(`[icon-blocks] There is no picture yct/icons/${name}.svg`);
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(icon.svg ??
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${icon.width} 24" fill="none" stroke="${colour}" ` +
        `color="${colour}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon.body}</svg>`
    )}`;
};

/**
 * Replace the word labels of a few core blocks with icons.
 * @param {ScratchBlocks} ScratchBlocks - the scratch-blocks module to redefine the blocks on.
 */
const defineIconBlocks = function (ScratchBlocks) {
    const translate = (id, english) => ScratchBlocks.ScratchMsgs.translate(id, english);

    // Icons drawn here follow the text colour of the active colour mode (white, or black in high contrast).
    // The flag from pathToMedia already comes in a version for each mode.
    const mediaWorkspace = block => block.workspace.options.parentWorkspace ?? block.workspace;
    const textColour = block => getColorsForMode(mediaWorkspace(block).getTheme().name).text;
    const image = (src, alt, size = 28) => ({type: 'field_image', src, width: size, height: size, alt});
    const loopImage = (block, alt) => image(iconURI('loop', textColour(block)), alt);
    const forkImage = block => ({
        ...image(iconURI('if', textColour(block)),
            translate('CONTROL_IF', 'if %1 then').replace(' %1', '')),
        width: 28 * icons.if.width / 24
    });
    const until = {type: 'field_label', text: translate('YCT_CONTROL_UNTIL', 'until')};

    ScratchBlocks.Blocks.event_whenflagclicked.init = function () {
        this.jsonInit({
            id: 'event_whenflagclicked',
            message0: '%1',
            args0: [
                image(`${mediaWorkspace(this).options.pathToMedia}green-flag.svg`,
                    translate('EVENT_WHENFLAGCLICKED', 'when %1 clicked').replace('%1', 'flag'), 32)
            ],
            extensions: ['colours_event', 'shape_hat']
        });
    };

    ScratchBlocks.Blocks.event_whenbroadcastreceived.init = function () {
        this.jsonInit({
            id: 'event_whenbroadcastreceived',
            message0: '%1 %2',
            args0: [
                image(iconURI('listening-ear', textColour(this)),
                    translate('EVENT_WHENBROADCASTRECEIVED', 'when I receive %1').replace(' %1', '')),
                {
                    type: 'field_variable',
                    name: 'BROADCAST_OPTION',
                    variableTypes: [ScratchBlocks.BROADCAST_MESSAGE_VARIABLE_TYPE],
                    defaultType: ScratchBlocks.BROADCAST_MESSAGE_VARIABLE_TYPE,
                    variable: ScratchBlocks.Msg.DEFAULT_BROADCAST_MESSAGE_NAME
                }
            ],
            extensions: ['colours_event', 'shape_hat']
        });
    };

    ScratchBlocks.Blocks.event_broadcast.init = function () {
        this.jsonInit({
            id: 'event_broadcast',
            message0: '%1 %2',
            args0: [
                image(iconURI('speaking-head', textColour(this)),
                    translate('EVENT_BROADCAST', 'broadcast %1').replace(' %1', '')),
                {type: 'input_value', name: 'BROADCAST_INPUT'}
            ],
            extensions: ['colours_event', 'shape_statement']
        });
    };

    ScratchBlocks.Blocks.event_broadcastandwait.init = function () {
        this.jsonInit({
            message0: '%1 %2 %3',
            args0: [
                image(iconURI('speaking-head', textColour(this)),
                    translate('EVENT_BROADCASTANDWAIT', 'broadcast %1 and wait').replace(' %1', '')),
                {type: 'input_value', name: 'BROADCAST_INPUT'},
                image(iconURI('stopwatch', textColour(this)), '*')
            ],
            extensions: ['colours_event', 'shape_statement']
        });
    };

    ScratchBlocks.Blocks.control_wait.init = function () {
        this.jsonInit({
            id: 'control_wait',
            message0: '%1 %2',
            args0: [
                image(iconURI('stopwatch', textColour(this)), translate('CONTROL_WAIT', 'wait %1 seconds')),
                {type: 'input_value', name: 'DURATION'}
            ],
            extensions: ['colours_control', 'shape_statement']
        });
    };

    ScratchBlocks.Blocks.control_repeat.init = function () {
        this.jsonInit({
            id: 'control_repeat',
            message0: '%1 %2',
            message1: '%1', // Statement
            args0: [
                loopImage(this, translate('CONTROL_REPEAT', 'repeat %1')),
                {type: 'input_value', name: 'TIMES'}
            ],
            args1: [{type: 'input_statement', name: 'SUBSTACK'}],
            extensions: ['colours_control', 'shape_statement']
        });
    };

    ScratchBlocks.Blocks.control_forever.init = function () {
        this.jsonInit({
            id: 'control_forever',
            message0: '%1 %2',
            message1: '%1', // Statement
            args0: [
                loopImage(this, translate('CONTROL_FOREVER', 'forever')),
                image(iconURI('forever', textColour(this)), translate('CONTROL_FOREVER', 'forever'))
            ],
            args1: [{type: 'input_statement', name: 'SUBSTACK'}],
            extensions: ['colours_control', 'shape_end']
        });
    };

    // The loop blocks leave out Scratch's arrow at the bottom of the loop: the loop icon at the top already shows it.

    ScratchBlocks.Blocks.control_repeat_until.init = function () {
        this.jsonInit({
            message0: '%1 %2 %3',
            message1: '%1', // Statement
            args0: [
                loopImage(this, translate('CONTROL_REPEATUNTIL', 'repeat until %1').replace(' %1', '')),
                until,
                {type: 'input_value', name: 'CONDITION', check: 'Boolean'}
            ],
            args1: [{type: 'input_statement', name: 'SUBSTACK'}],
            extensions: ['colours_control', 'shape_statement']
        });
    };

    ScratchBlocks.Blocks.control_wait_until.init = function () {
        this.jsonInit({
            message0: '%1 %2 %3',
            args0: [
                image(iconURI('stopwatch', textColour(this)),
                    translate('CONTROL_WAITUNTIL', 'wait until %1').replace(' %1', '')),
                until,
                {type: 'input_value', name: 'CONDITION', check: 'Boolean'}
            ],
            extensions: ['colours_control', 'shape_statement']
        });
    };

    ScratchBlocks.Blocks.control_if.init = function () {
        this.jsonInit({
            type: 'control_if',
            message0: '%1 %2',
            message1: '%1', // Statement
            args0: [
                forkImage(this),
                {type: 'input_value', name: 'CONDITION', check: 'Boolean'}
            ],
            args1: [{type: 'input_statement', name: 'SUBSTACK'}],
            extensions: ['colours_control', 'shape_statement']
        });
    };

    ScratchBlocks.Blocks.control_if_else.init = function () {
        this.jsonInit({
            type: 'control_if_else',
            message0: '%1 %2',
            message1: '%1',
            message2: ScratchBlocks.Msg.CONTROL_ELSE,
            message3: '%1',
            args0: [
                forkImage(this),
                {type: 'input_value', name: 'CONDITION', check: 'Boolean'}
            ],
            args1: [{type: 'input_statement', name: 'SUBSTACK'}],
            args3: [{type: 'input_statement', name: 'SUBSTACK2'}],
            extensions: ['colours_control', 'shape_statement']
        });
    };

    // Swap the "stop" label for a stop sign. The menu of what to stop works as scratch-blocks has it.
    const initStop = ScratchBlocks.Blocks.control_stop.init;
    ScratchBlocks.Blocks.control_stop.init = function () {
        initStop.call(this);
        const label = this.inputList[0].fieldRow[0];
        this.inputList[0].removeField(label.name, true);
        this.inputList[0].insertFieldAt(0, new ScratchBlocks.FieldImage(iconURI('stop-sign'), 26, 26,
            translate('CONTROL_STOP', 'stop')));
    };
};

export {
    defineIconBlocks as default,
    iconURI
};
