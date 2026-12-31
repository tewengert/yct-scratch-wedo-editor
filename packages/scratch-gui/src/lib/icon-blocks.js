import {getColorsForMode} from './settings/color-mode';

/**
 * Picture versions of the core blocks young WeDo 2.0 coders use most, so they can be read without words.
 * Only the drawing changes: inputs keep their names, so projects and the VM are unaffected.
 */

const iconURI = (body, colour, width = 24) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 24" fill="none" stroke="${colour}" color="${colour}" ` +
    `stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
)}`;

const HOURGLASS = '<path d="M5 2.5h14M5 21.5h14" stroke-width="2.4"/>' +
    '<path d="M7 2.5v2c0 3 2.5 5 5 7.5c2.5-2.5 5-4.5 5-7.5v-2"/>' +
    '<path d="M7 21.5v-2c0-3 2.5-5 5-7.5c2.5 2.5 5 4.5 5 7.5v2"/>' +
    '<path d="M9.3 7.5h5.4L12 10.2z" fill="currentColor" stroke="none"/>' +
    '<path d="M12 12v4" stroke-width="1.2"/>' +
    '<path d="M8.6 20.3c.3-2 1.6-3.2 3.4-4c1.8.8 3.1 2 3.4 4z" fill="currentColor" stroke="none"/>';
const LOOP = '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" stroke-width="2.4"/>' +
    '<path d="M19.8 3.5v4.2h-4.2" stroke-width="2.4"/>';
const INFINITY = '<path d="M12 12c-2-2.7-4-4-6-4a4 4 0 0 0 0 8c2 0 4-1.3 6-4s4-4 6-4a4 4 0 0 1 0 8c-2 0-4-1.3-6-4z"/>';
// One path splitting in two, then a question mark: the program picks a way to go. It is 34 wide, not 24.
const FORK_WIDTH = 34;
const FORK = '<path d="M2 12h5c4.5 0 5-7 10.5-7M7 12c4.5 0 5 7 10.5 7" stroke-width="2.4"/>' +
    '<path d="M14.8 2.3L17.5 5l-2.7 2.7M14.8 16.3l2.7 2.7l-2.7 2.7" stroke-width="2.4"/>' +
    '<path d="M22.5 8.5a4 4 0 1 1 5.6 3.6c-1.2.5-1.6 1.3-1.6 2.5v.8" stroke-width="2.4"/>' +
    '<circle cx="26.5" cy="19.5" r="1.5" fill="currentColor" stroke="none"/>';
// The red stop sign from the menu bar's stop button.
const STOP_SIGN_URI = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 14 14"><polygon fill="#EC5959" stroke="#B84848" ' +
    'stroke-linejoin="round" points="4.3,0.5 9.7,0.5 13.5,4.3 13.5,9.7 9.7,13.5 4.3,13.5 0.5,9.7 0.5,4.3"/></svg>'
)}`;
// A head in profile, speaking: sound waves spread out from its mouth.
const SPEAKING_HEAD = '<path d="M4.5 21v-3.4C3 16.3 2 14.5 2 12.2A6 6 0 0 1 8 6c2.9 0 4.6 2 4.9 4.4' +
    'l1.2 2.3l-1.2.4v1.8a1.5 1.5 0 0 1-1.5 1.5H9.8V21"/>' +
    '<path d="M16.7 10.8A3.5 3.5 0 0 1 16.7 15.2M19 8.8A6.5 6.5 0 0 1 19 17.2M21.3 6.9A9.5 9.5 0 0 1 21.3 19.1"/>';
// An ear, with sound waves closing in on it.
const LISTENING_EAR = '<path d="M12 9a5 5 0 0 1 10 0c0 4.5-4.5 4.8-4.5 7.8a2.7 2.7 0 0 1-5.4 0"/>' +
    '<path d="M19 9a2 2 0 0 0-4 0v.8a1.6 1.6 0 1 1 0 3.2"/>' +
    '<path d="M9.3 8.4A4.5 4.5 0 0 0 9.3 13.6M6.5 6.4A8 8 0 0 0 6.5 15.6M3.6 4.4A11.5 11.5 0 0 0 3.6 17.6"/>';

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
    const loopImage = (block, alt) => image(iconURI(LOOP, textColour(block)), alt);
    const forkImage = block => ({
        ...image(iconURI(FORK, textColour(block), FORK_WIDTH),
            translate('CONTROL_IF', 'if %1 then').replace(' %1', '')),
        width: 28 * FORK_WIDTH / 24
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
                image(iconURI(LISTENING_EAR, textColour(this)),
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
                image(iconURI(SPEAKING_HEAD, textColour(this)),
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
                image(iconURI(SPEAKING_HEAD, textColour(this)),
                    translate('EVENT_BROADCASTANDWAIT', 'broadcast %1 and wait').replace(' %1', '')),
                {type: 'input_value', name: 'BROADCAST_INPUT'},
                image(iconURI(HOURGLASS, textColour(this)), '*')
            ],
            extensions: ['colours_event', 'shape_statement']
        });
    };

    ScratchBlocks.Blocks.control_wait.init = function () {
        this.jsonInit({
            id: 'control_wait',
            message0: '%1 %2',
            args0: [
                image(iconURI(HOURGLASS, textColour(this)), translate('CONTROL_WAIT', 'wait %1 seconds')),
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
                image(iconURI(INFINITY, textColour(this)), translate('CONTROL_FOREVER', 'forever'))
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
                image(iconURI(HOURGLASS, textColour(this)),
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
        this.inputList[0].insertFieldAt(0, new ScratchBlocks.FieldImage(STOP_SIGN_URI, 26, 26,
            translate('CONTROL_STOP', 'stop')));
    };
};

export default defineIconBlocks;
