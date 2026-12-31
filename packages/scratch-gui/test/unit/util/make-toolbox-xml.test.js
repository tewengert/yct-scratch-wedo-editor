import makeToolboxXML from '../../../src/lib/make-toolbox-xml';

const robotCategories = [
    {id: 'wedo2', xml: '<category name="Motor" toolboxitemid="wedo2"></category>'},
    {id: 'wedo2Sensors', xml: '<category name="Sensors" toolboxitemid="wedo2Sensors"></category>'},
    {
        id: 'wedo2Output',
        xml: '<category toolboxitemid="wedo2Output"><block type="wedo2_setLightHue"><value name="HUE">' +
            '<shadow type="math_number"><field name="NUM">50</field></shadow></value></block></category>'
    }
];

const findCategory = (xml, id) => new DOMParser().parseFromString(xml, 'text/xml')
    .querySelector(`category[toolboxitemid="${id}"]`);

const categoryIds = xml => Array.from(
    new DOMParser().parseFromString(xml, 'text/xml').documentElement.children
).map(category => category.getAttribute('id') || category.getAttribute('toolboxitemid'));

describe('makeToolboxXML', () => {
    test('orders the categories Events, Motor, Sensors, Output, Control, Operators, Variables, My Blocks', () => {
        const xml = makeToolboxXML(false, true, 'stage', robotCategories);
        expect(categoryIds(xml).filter(Boolean)).toEqual(
            ['events', 'wedo2', 'wedo2Sensors', 'output', 'control', 'operators', 'variables', 'myBlocks']
        );
    });

    test('Output has the light, then the sounds, then the backdrops, with a gap between them', () => {
        const output = findCategory(makeToolboxXML(false, true, 'stage', robotCategories), 'output');
        expect(Array.from(output.children).map(child => child.getAttribute('type') || child.tagName)).toEqual([
            'wedo2_setLightHue', 'sep',
            'sound_play', 'sound_playuntildone', 'sound_stopallsounds', 'sep',
            'sound_changevolumeby', 'sound_setvolumeto', 'sep',
            'looks_switchbackdropto', 'looks_nextbackdrop', 'sep'
        ]);
    });

    test('Output has no light block before the robot\'s blocks load', () => {
        const output = findCategory(makeToolboxXML(true), 'output');
        expect(output.querySelector('block').getAttribute('type')).toBe('sound_play');
    });

    test('the Pictures and Sounds blocks default to the last backdrop and sound, escaped for XML', () => {
        const xml = makeToolboxXML(false, true, 'stage', [], '', 'Mars & Moon', 'pop "loud"');
        const doc = new DOMParser().parseFromString(xml, 'text/xml');
        const field = name => Array.from(doc.getElementsByTagName('field'))
            .filter(element => element.getAttribute('name') === name)
            .map(element => element.textContent);
        expect(doc.getElementsByTagName('parsererror')).toHaveLength(0);
        expect(field('BACKDROP')).toEqual(['Mars & Moon']);
        expect(field('SOUND_MENU')).toEqual(['pop "loud"', 'pop "loud"']);
    });
});
