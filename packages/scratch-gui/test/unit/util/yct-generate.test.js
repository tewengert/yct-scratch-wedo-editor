import fs from 'fs';
import {buildModules} from '../../../../../scripts/yct-generate';

describe('yct generated files', () => {
    test('the generated modules match the files in yct (run "npm run yct:generate" to update them)', () => {
        for (const [file, contents] of Object.entries(buildModules())) {
            expect(fs.readFileSync(file, 'utf8')).toBe(contents);
        }
    });
});
