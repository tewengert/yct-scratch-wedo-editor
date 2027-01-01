import PropTypes from 'prop-types';
import React from 'react';
import {defineMessages, FormattedMessage, useIntl} from 'react-intl';

import Box from '../box/box.jsx';
import Modal from '../../containers/modal.jsx';
import {SOURCE_COMMIT, licenseUrl, sourceCodeUrl} from '../../lib/source-info';

import styles from './about-modal.css';

const messages = defineMessages({
    title: {
        defaultMessage: 'About You Can Tech',
        description: 'Title of the About window, which shows the editor\'s licence and credits',
        id: 'gui.aboutModal.title'
    },
    modified: {
        defaultMessage: 'This editor is a modified version of the {scratchEditor} by the Scratch Foundation. ' +
            'YouCanTech changed it for the LEGO® WeDo 2.0 robot, starting in December 2026.',
        description: 'About window: says the editor is a modified version of the Scratch editor',
        id: 'gui.aboutModal.modified'
    },
    copyright: {
        defaultMessage: '© Scratch Foundation and contributors. Changes © YouCanTech.',
        description: 'About window: copyright line',
        id: 'gui.aboutModal.copyright'
    },
    license: {
        defaultMessage: 'It is free software under the {license}. It comes with absolutely no warranty.',
        description: 'About window: licence and no-warranty statement',
        id: 'gui.aboutModal.license'
    },
    source: {
        defaultMessage: 'Source code for this version: {sourceLink}',
        description: 'About window: link to the source code of the exact version being used',
        id: 'gui.aboutModal.source'
    },
    credits: {
        defaultMessage: 'Credits',
        description: 'About window: heading of the credits',
        id: 'gui.aboutModal.credits'
    },
    nasa: {
        defaultMessage: 'Mars backdrops: {nasaImage}, courtesy NASA/JPL/USGS.',
        description: 'About window: credit for the Mars backdrop pictures',
        id: 'gui.aboutModal.nasa'
    },
    mediaLibrary: {
        defaultMessage: 'Library sounds and backdrops: the Scratch media library, by the Scratch Foundation.',
        description: 'About window: credit for the sound and backdrop libraries',
        id: 'gui.aboutModal.mediaLibrary'
    },
    thirdParty: {
        defaultMessage: 'Open-source libraries: see their {codeNotices} and {workerNotices}.',
        description: 'About window: links to the licence notices of the bundled open-source code',
        id: 'gui.aboutModal.thirdParty'
    },
    disclaimer: {
        defaultMessage: 'Scratch is a project of the Scratch Foundation. This editor is not affiliated with, ' +
            'sponsored by, or endorsed by the Scratch Foundation. LEGO® and WeDo are trademarks of the LEGO Group, ' +
            'which does not sponsor, authorize, or endorse this editor.',
        description: 'About window: not-affiliated statement for Scratch and LEGO',
        id: 'gui.aboutModal.disclaimer'
    }
});

const UPSTREAM_URL = 'https://github.com/scratchfoundation/scratch-editor';
const NASA_IMAGE_URL = 'https://photojournal.jpl.nasa.gov/catalog/PIA00407';

const ExternalLink = ({children, href}) => (
    <a
        className={styles.link}
        href={href}
        rel="noopener noreferrer"
        target="_blank"
    >
        {children}
    </a>
);

ExternalLink.propTypes = {
    children: PropTypes.node.isRequired,
    href: PropTypes.string.isRequired
};

/**
 * The editor's legal notices: where it comes from, its licence, where to get this version's source, and credits.
 * @param {object} props - the component's props.
 * @param {Function} props.onRequestClose - called to close the window.
 * @param {string} [props.sourceCommit] - the git commit this build was made from, or empty when unknown.
 * @returns {React.ReactElement} the About window.
 */
const AboutModal = ({onRequestClose, sourceCommit = SOURCE_COMMIT}) => {
    const intl = useIntl();
    return (
        <Modal
            className={styles.modalContent}
            contentLabel={intl.formatMessage(messages.title)}
            id="aboutModal"
            onRequestClose={onRequestClose}
        >
            <Box className={styles.body}>
                <p>
                    <FormattedMessage
                        {...messages.modified}
                        values={{
                            scratchEditor: <ExternalLink href={UPSTREAM_URL}>Scratch editor</ExternalLink>
                        }}
                    />
                </p>
                <p>
                    <FormattedMessage
                        {...messages.copyright}
                    />
                </p>
                <p>
                    <FormattedMessage
                        {...messages.license}
                        values={{
                            license: (
                                <ExternalLink href={licenseUrl(sourceCommit)}>
                                    GNU Affero General Public License version 3
                                </ExternalLink>
                            )
                        }}
                    />
                </p>
                <p>
                    <FormattedMessage
                        {...messages.source}
                        values={{
                            sourceLink: (
                                <ExternalLink href={sourceCodeUrl(sourceCommit)}>
                                    {sourceCommit ? sourceCommit.slice(0, 7) : sourceCodeUrl('').replace('https://', '')}
                                </ExternalLink>
                            )
                        }}
                    />
                </p>
                <h3 className={styles.heading}>
                    <FormattedMessage
                        {...messages.credits}
                    />
                </h3>
                <ul className={styles.list}>
                    <li>
                        <FormattedMessage
                            {...messages.nasa}
                            values={{
                                nasaImage: <ExternalLink href={NASA_IMAGE_URL}>Global Color Views of Mars</ExternalLink>
                            }}
                        />
                    </li>
                    <li>
                        <FormattedMessage
                            {...messages.mediaLibrary}
                        />
                    </li>
                    <li>
                        <FormattedMessage
                            {...messages.thirdParty}
                            values={{
                                codeNotices: <ExternalLink href="gui.js.LICENSE.txt">licence notices</ExternalLink>,
                                workerNotices: (
                                    <ExternalLink href="extension-worker.js.LICENSE.txt">
                                        robot worker notices
                                    </ExternalLink>
                                )
                            }}
                        />
                    </li>
                </ul>
                <p className={styles.disclaimer}>
                    <FormattedMessage
                        {...messages.disclaimer}
                    />
                </p>
            </Box>
        </Modal>
    );
};

AboutModal.propTypes = {
    onRequestClose: PropTypes.func.isRequired,
    sourceCommit: PropTypes.string
};

export default AboutModal;
