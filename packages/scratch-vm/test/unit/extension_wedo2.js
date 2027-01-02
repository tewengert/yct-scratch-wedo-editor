const test = require('tap').test;
const BlockType = require('../../src/extension-support/block-type');
const Runtime = require('../../src/engine/runtime');
const WeDo2 = require('../../src/extensions/scratch3_wedo2/index.js');

test('reporters have no monitor checkbox, since the editor has no stage to show monitors on', t => {
    const reporters = new WeDo2(new Runtime()).getInfo().blocks
        .filter(block => block.blockType === BlockType.REPORTER);
    t.same(reporters.map(block => block.opcode), ['getDistance', 'getTiltAngle']);
    reporters.forEach(block => t.equal(block.disableMonitor, true, block.opcode));
    t.end();
});

test('the palette has no connection status button, since the Connect Robot button shows the connection', t => {
    t.notOk(new WeDo2(new Runtime()).getInfo().showStatusButton);
    t.end();
});

test('motor blocks have no motor menu, since a kit has one motor', t => {
    const motorBlocks = new WeDo2(new Runtime()).getInfo().blocks
        .filter(block => ['motorOnFor', 'motorOn', 'motorOff', 'startMotorPower', 'setMotorDirection']
            .includes(block.opcode));
    t.equal(motorBlocks.length, 5);
    motorBlocks.forEach(block => {
        t.notOk(block.text.includes('[MOTOR_ID]'), block.opcode);
        t.notOk('MOTOR_ID' in block.arguments, block.opcode);
    });
    t.end();
});

test('motor blocks drive both ports, including blocks saved with motor A or B', t => {
    global.window = global;
    const wedo2 = new WeDo2(new Runtime());
    const turnedOff = [];
    wedo2._peripheral.motor = index => ({turnOff: () => turnedOff.push(index)});
    for (const MOTOR_ID of [undefined, 'motor', 'motor A', 'motor B', 'all motors']) {
        turnedOff.length = 0;
        wedo2.motorOff({MOTOR_ID});
        t.same(turnedOff, [0, 1], `MOTOR_ID ${MOTOR_ID}`);
    }
    delete global.window;
    t.end();
});

test('the light goes back to the connect blue when the stop button is pressed and when the program ends', t => {
    global.window = global;
    const runtime = new Runtime();
    const wedo2 = new WeDo2(runtime);
    const peripheral = wedo2._peripheral;
    const sent = [];
    peripheral.isConnected = () => true;
    peripheral.send = (uuid, message, useLimiter) => {
        sent.push({message: Array.from(message), useLimiter});
        return Promise.resolve();
    };
    // An LED write command ends with the red, green and blue values.
    const blue = {message: Array.from(peripheral.generateOutputCommand(6, 4, [0, 0, 255])), useLimiter: false};

    for (const event of ['PROJECT_STOP_ALL', 'PROJECT_RUN_STOP']) {
        sent.length = 0;
        runtime.emit(event);
        t.same(sent.filter(({message}) => message[0] === 6), [blue], event);
    }

    peripheral.isConnected = () => false;
    sent.length = 0;
    runtime.emit('PROJECT_RUN_STOP');
    t.same(sent, [], 'nothing is sent without a robot');
    delete global.window;
    t.end();
});

test('motor power is a level from 0 to 9: 0 is off, 1 is 25% and 9 is 100%, evenly spaced', t => {
    global.window = global;
    const wedo2 = new WeDo2(new Runtime());
    const motor = {turnOn: () => {}};
    wedo2._peripheral.motor = () => motor;
    const powerFor = POWER => {
        wedo2.startMotorPower({POWER});
        return motor.power;
    };
    t.same([0, 1, 2, 5, 8, 9].map(powerFor), [0, 25, 34.375, 62.5, 90.625, 100]);
    t.equal(powerFor(999999999), 100, 'big numbers are full power');
    t.equal(powerFor(100), 100, 'old projects\' default of 100 is still full power');
    t.equal(powerFor(-5), 0, 'negative numbers are off');
    t.equal(powerFor(4.4), powerFor(4), 'levels are whole numbers');
    t.equal(powerFor('hello'), 0, 'text is off');
    delete global.window;
    t.end();
});

test('the distance comparison checks the distance right now', t => {
    const wedo2 = new WeDo2(new Runtime());
    const block = wedo2.getInfo().blocks.find(info => info.opcode === 'isDistance');
    t.equal(block.blockType, BlockType.BOOLEAN);
    t.same(Object.keys(block.arguments), ['OP', 'REFERENCE']);
    Object.defineProperty(wedo2._peripheral, 'distance', {get: () => 30});
    t.equal(wedo2[block.func || block.opcode]({OP: '<', REFERENCE: 50}), true);
    t.equal(wedo2[block.func || block.opcode]({OP: '>', REFERENCE: 50}), false);
    t.end();
});
