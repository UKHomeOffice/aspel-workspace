'use strict';

Object.defineProperty(exports, "__esModule", {
    value: true
});

var _slateReact = require('slate-react');

require('slate');

var _utils = require('../utils');

/**
 *  Handle copying content of tables
 */
function onCopy(
// The plugin options
opts, event, editor, next) {
    var copiedFragment = (0, _utils.getCopiedFragment)(opts, editor.value);

    if (!copiedFragment) {
        // Default copy behavior
        return next();
    }

    // Override default onCopy
    (0, _slateReact.cloneFragment)(event, editor.value, copiedFragment);
    return true;
}
exports.default = onCopy;
