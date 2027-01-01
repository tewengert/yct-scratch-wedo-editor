import React from 'react';
import {fireEvent} from '@testing-library/react';
import configureStore from 'redux-mock-store';
import {Provider} from 'react-redux';

import {renderWithIntl} from '../../helpers/intl-helpers.jsx';
import AboutModal from '../../../src/components/about-modal/about-modal.jsx';

describe('AboutModal', () => {
    const commit = 'bb4360883d1f0c2a5e6b7d8c9a0f1e2d3c4b5a69';
    const store = configureStore()({locales: {isRtl: false, locale: 'en'}});
    const render = props => renderWithIntl(
        <Provider store={store}>
            <AboutModal
                onRequestClose={jest.fn()}
                {...props}
            />
        </Provider>
    );
    const link = text => Array.from(document.querySelectorAll('a'))
        .find(a => a.textContent === text);

    test('links to the source of the exact commit this build was made from', () => {
        render({sourceCommit: commit});
        expect(link('bb43608').getAttribute('href'))
            .toBe(`https://github.com/tewengert/yct-scratch-wedo-editor/tree/${commit}`);
        expect(link('GNU Affero General Public License version 3').getAttribute('href'))
            .toBe(`https://github.com/tewengert/yct-scratch-wedo-editor/blob/${commit}/LICENSE`);
    });

    test('links to the repository when the build does not know its commit', () => {
        render({sourceCommit: ''});
        expect(link('github.com/tewengert/yct-scratch-wedo-editor').getAttribute('href'))
            .toBe('https://github.com/tewengert/yct-scratch-wedo-editor');
    });

    test('shows the modified-version notice, no warranty, credits and the not-affiliated statement', () => {
        render({sourceCommit: commit});
        const text = document.body.textContent;
        expect(text).toContain('modified version of the Scratch editor by the Scratch Foundation');
        expect(text).toContain('absolutely no warranty');
        expect(text).toContain('courtesy NASA/JPL/USGS');
        expect(text).toContain('not affiliated with, sponsored by, or endorsed by the Scratch Foundation');
        expect(link('licence notices').getAttribute('href')).toBe('gui.js.LICENSE.txt');
    });

    test('closes from its close button', () => {
        const onRequestClose = jest.fn();
        render({sourceCommit: commit, onRequestClose});
        fireEvent.click(document.querySelector('[aria-label="Close"]'));
        expect(onRequestClose).toHaveBeenCalled();
    });
});
