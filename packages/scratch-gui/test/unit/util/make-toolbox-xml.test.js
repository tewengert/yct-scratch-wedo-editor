import makeToolboxXML from '../../../src/lib/make-toolbox-xml';

const categoryIds = xml => Array.from(
    new DOMParser().parseFromString(xml, 'text/xml').documentElement.children
).map(category => category.getAttribute('id') || category.getAttribute('toolboxitemid'));

describe('makeToolboxXML', () => {
    test('orders the categories Events, Motor, Sensors, Control, Operators, Variables, My Blocks', () => {
        const xml = makeToolboxXML(false, true, 'stage', [
            {id: 'wedo2', xml: '<category name="Motor" id="wedo2"></category>'},
            {id: 'wedo2Sensors', xml: '<category name="Sensors" id="wedo2Sensors"></category>'}
        ]);
        expect(categoryIds(xml).filter(Boolean)).toEqual(
            ['events', 'wedo2', 'wedo2Sensors', 'control', 'operators', 'variables', 'myBlocks']
        );
    });
});
