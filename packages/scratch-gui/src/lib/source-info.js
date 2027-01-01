// Where this editor's source code lives. The AGPL asks that everyone who uses the editor can get the source of the
// exact version they are using.
const SOURCE_REPOSITORY_URL = 'https://github.com/tewengert/yct-scratch-wedo-editor';

// The git commit this build was made from. webpack.config.js fills it in at build time.
const SOURCE_COMMIT = process.env.YCT_SOURCE_COMMIT || '';

/**
 * @param {string} commit - a git commit id, or empty when the build does not know its commit.
 * @returns {string} the address of that commit's source code, or of the repository when there is no commit.
 */
const sourceCodeUrl = commit => (commit ? `${SOURCE_REPOSITORY_URL}/tree/${commit}` : SOURCE_REPOSITORY_URL);

/**
 * @param {string} commit - a git commit id, or empty when the build does not know its commit.
 * @returns {string} the address of the licence text in that commit, or on the main branch when there is no commit.
 */
const licenseUrl = commit => `${SOURCE_REPOSITORY_URL}/blob/${commit || 'develop'}/LICENSE`;

export {
    SOURCE_COMMIT,
    SOURCE_REPOSITORY_URL,
    licenseUrl,
    sourceCodeUrl
};
