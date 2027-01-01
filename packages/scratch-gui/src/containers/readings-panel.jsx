import PropTypes from 'prop-types';
import React from 'react';
import VM from '@scratch/scratch-vm';
import {connect} from 'react-redux';

import ReadingsPanelComponent from '../components/readings-panel/readings-panel.jsx';

const EXTENSION_ID = 'wedo2';

// Five times a second: quick enough to watch a sensor change, light enough to run beside a program.
const UPDATE_INTERVAL_MS = 200;

/**
 * Show a variable's value the way a reporter would, rounding long decimals so they fit.
 * @param {*} value - the variable's value.
 * @returns {string} the value to show.
 */
const formatValue = value => (
    typeof value === 'number' && !Number.isInteger(value) ?
        String(Math.round(value * 100) / 100) :
        String(value)
);

/**
 * Read the robot's sensors through its own blocks, so the panel shows what the blocks would report.
 * @param {VM} vm - the virtual machine.
 * @returns {?object} the readings, or null while no robot is connected.
 */
const readSensors = vm => {
    if (!vm.getPeripheralIsConnected(EXTENSION_ID)) return null;
    const block = opcode => vm.runtime.getOpcodeFunction(`${EXTENSION_ID}_${opcode}`);
    const up = block('getTiltAngle')({TILT_DIRECTION: 'up'});
    const right = block('getTiltAngle')({TILT_DIRECTION: 'right'});
    const [tiltDirection, tiltAngle] = Math.abs(up) >= Math.abs(right) ?
        [up >= 0 ? 'up' : 'down', Math.abs(up)] :
        [right >= 0 ? 'right' : 'left', Math.abs(right)];
    return {
        distance: block('getDistance')(),
        tiltAngle,
        tiltDirection,
        tilted: block('isTilted')({TILT_DIRECTION_ANY: tiltDirection})
    };
};

/**
 * Read the project's variables. The editor keeps everything on the stage, so those are all of them.
 * @param {VM} vm - the virtual machine.
 * @returns {Array.<object>} the variables, sorted by name.
 */
const readVariables = vm => {
    const stage = vm.runtime.getTargetForStage();
    if (!stage) return [];
    return Object.values(stage.variables)
        .filter(variable => variable.type === '')
        .map(({id, name, value}) => ({id, name, value: formatValue(value)}))
        .sort((a, b) => a.name.localeCompare(b.name));
};

const ReadingsPanel = ({vm}) => {
    const [readings, setReadings] = React.useState(() => ({
        sensors: readSensors(vm),
        variables: readVariables(vm)
    }));
    React.useEffect(() => {
        let last = JSON.stringify(readings);
        const update = () => {
            const next = {sensors: readSensors(vm), variables: readVariables(vm)};
            const json = JSON.stringify(next);
            if (json === last) return;
            last = json;
            setReadings(next);
        };
        const interval = setInterval(update, UPDATE_INTERVAL_MS);
        return () => clearInterval(interval);
    }, [vm]);
    return (
        <ReadingsPanelComponent
            sensors={readings.sensors}
            variables={readings.variables}
        />
    );
};

ReadingsPanel.propTypes = {
    vm: PropTypes.instanceOf(VM).isRequired
};

const mapStateToProps = state => ({
    vm: state.scratchGui.vm
});

export default connect(mapStateToProps)(ReadingsPanel);
