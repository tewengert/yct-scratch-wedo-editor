import PropTypes from 'prop-types';
import React from 'react';
import {defineMessages, FormattedMessage, useIntl} from 'react-intl';

import {iconURI} from '../../lib/icon-blocks';
import styles from './readings-panel.css';

// The orange of the Sensors blocks.
const SENSOR_ICON_COLOUR = '#E8590C';

const TILT_ARROWS = {up: '↑', down: '↓', left: '←', right: '→'};

const messages = defineMessages({
    distance: {
        defaultMessage: 'Distance',
        description: 'Name of the robot distance sensor reading in the panel below the stage',
        id: 'gui.readingsPanel.distance'
    },
    tilt: {
        defaultMessage: 'Tilt',
        description: 'Name of the robot tilt sensor reading in the panel below the stage',
        id: 'gui.readingsPanel.tilt'
    },
    noRobot: {
        defaultMessage: 'Connect the robot to see this reading',
        description: 'Tooltip on a sensor reading in the panel below the stage while no robot is connected',
        id: 'gui.readingsPanel.noRobot'
    }
});

const Value = ({children, title}) => (
    <span
        className={children === null ? styles.emptyValue : styles.value}
        title={title}
    >
        {children ?? '–'}
    </span>
);

Value.propTypes = {
    children: PropTypes.node,
    title: PropTypes.string
};

const SensorRow = ({icon, name, title, children}) => (
    <li className={styles.row}>
        <img
            alt={name}
            className={styles.icon}
            draggable={false}
            src={iconURI(icon, SENSOR_ICON_COLOUR)}
            title={name}
        />
        <Value title={title}>{children}</Value>
    </li>
);

SensorRow.propTypes = {
    children: PropTypes.node,
    icon: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    title: PropTypes.string
};

/**
 * Live robot sensor readings and variable values, shown in the space below the stage.
 * @param {object} props - the component's props.
 * @param {?object} props.sensors - the robot's readings, or null while no robot is connected.
 * @param {Array.<object>} props.variables - the project's variables, in the order to show them.
 * @returns {React.ReactElement} the panel.
 */
const ReadingsPanel = ({sensors, variables}) => {
    const intl = useIntl();
    const noRobot = sensors ? null : intl.formatMessage(messages.noRobot);
    return (
        <div className={styles.readingsPanel}>
            <h2 className={styles.heading}>
                <FormattedMessage
                    defaultMessage="Sensors"
                    description="Heading of the robot sensor readings in the panel below the stage"
                    id="gui.readingsPanel.sensors"
                />
            </h2>
            <ul className={styles.rows}>
                <SensorRow
                    icon="distance"
                    name={intl.formatMessage(messages.distance)}
                    title={noRobot}
                >
                    {sensors ? sensors.distance : null}
                </SensorRow>
                <SensorRow
                    icon="tilt"
                    name={intl.formatMessage(messages.tilt)}
                    title={noRobot}
                >
                    {sensors ? `${sensors.tilted ? `${TILT_ARROWS[sensors.tiltDirection]} ` : ''}` +
                        `${sensors.tiltAngle}°` : null}
                </SensorRow>
            </ul>
            {variables.length ? (
                <React.Fragment>
                    <h2 className={styles.heading}>
                        <FormattedMessage
                            defaultMessage="Variables"
                            description="Heading of the variable values in the panel below the stage"
                            id="gui.readingsPanel.variables"
                        />
                    </h2>
                    <ul className={styles.rows}>
                        {variables.map(({id, name, value}) => (
                            <li
                                className={styles.row}
                                key={id}
                            >
                                <span className={styles.variableDot} />
                                <span className={styles.name}>{name}</span>
                                <Value>{value}</Value>
                            </li>
                        ))}
                    </ul>
                </React.Fragment>
            ) : null}
        </div>
    );
};

ReadingsPanel.propTypes = {
    sensors: PropTypes.shape({
        distance: PropTypes.number.isRequired,
        tiltAngle: PropTypes.number.isRequired,
        tiltDirection: PropTypes.oneOf(Object.keys(TILT_ARROWS)).isRequired,
        tilted: PropTypes.bool.isRequired
    }),
    variables: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.string.isRequired,
        name: PropTypes.string.isRequired,
        value: PropTypes.string.isRequired
    })).isRequired
};

export default ReadingsPanel;
