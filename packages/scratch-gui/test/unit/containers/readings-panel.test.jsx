import React from 'react';
import {act} from '@testing-library/react';
import configureStore from 'redux-mock-store';
import {Provider} from 'react-redux';
import VM from '@scratch/scratch-vm';

import {renderWithIntl} from '../../helpers/intl-helpers.jsx';
import ReadingsPanel from '../../../src/containers/readings-panel.jsx';

describe('ReadingsPanel', () => {
    let vm;
    let connected;
    let sensors;
    let variables;

    const render = () => renderWithIntl(
        <Provider store={configureStore()({scratchGui: {vm}})}>
            <ReadingsPanel />
        </Provider>
    );
    const values = container => Array.from(container.querySelectorAll('li'))
        .map(row => row.textContent);

    beforeEach(() => {
        jest.useFakeTimers();
        vm = new VM();
        connected = false;
        sensors = {distance: 0, up: 0, right: 0};
        variables = {};
        vm.getPeripheralIsConnected = jest.fn(id => id === 'wedo2' && connected);
        const blocks = {
            wedo2_getDistance: () => sensors.distance,
            wedo2_getTiltAngle: ({TILT_DIRECTION}) => ({
                up: sensors.up, down: -sensors.up, right: sensors.right, left: -sensors.right
            })[TILT_DIRECTION],
            wedo2_isTilted: ({TILT_DIRECTION_ANY}) => ({
                up: sensors.up, down: -sensors.up, right: sensors.right, left: -sensors.right
            })[TILT_DIRECTION_ANY] >= 15
        };
        vm.runtime.getOpcodeFunction = opcode => blocks[opcode];
        vm.runtime.getTargetForStage = () => ({variables});
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    test('shows a dash for each sensor while no robot is connected', () => {
        const {container} = render();
        expect(values(container)).toEqual(['–', '–']);
    });

    test('shows live distance and tilt readings while a robot is connected', () => {
        const {container} = render();
        connected = true;
        sensors = {distance: 23, up: 30, right: -5};
        act(() => jest.advanceTimersByTime(200));
        expect(values(container)).toEqual(['23', '↑ 30°']);

        sensors = {distance: 7, up: 4, right: -20};
        act(() => jest.advanceTimersByTime(200));
        expect(values(container)).toEqual(['7', '← 20°']);
    });

    test('shows the tilt angle without an arrow until it counts as tilted', () => {
        connected = true;
        sensors = {distance: 50, up: -10, right: 3};
        const {container} = render();
        expect(values(container)).toEqual(['50', '10°']);
    });

    test('lists every variable by name with its current value, and no lists or broadcasts', () => {
        variables = {
            a: {id: 'a', name: 'speed', type: '', value: 3},
            b: {id: 'b', name: 'score', type: '', value: 2.5 + (1 / 3)},
            c: {id: 'c', name: 'things', type: 'list', value: []},
            d: {id: 'd', name: 'message1', type: 'broadcast_msg', value: 'message1'}
        };
        const {container, getByText} = render();
        expect(getByText('Variables')).toBeTruthy();
        expect(values(container).slice(2)).toEqual(['score2.83', 'speed3']);

        variables.a.value = 'fast';
        act(() => jest.advanceTimersByTime(200));
        expect(values(container).slice(2)).toEqual(['score2.83', 'speedfast']);
    });

    test('leaves out the variables heading when there are none', () => {
        const {queryByText} = render();
        expect(queryByText('Variables')).toBeNull();
    });

    test('stops updating when it is removed', () => {
        const {unmount} = render();
        unmount();
        expect(jest.getTimerCount()).toBe(0);
    });
});
