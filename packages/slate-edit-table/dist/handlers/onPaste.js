'use strict';

Object.defineProperty(exports, "__esModule", {
    value: true
});

var _slateReact = require('slate-react');

var _slate = require('slate');

var _utils = require('../utils');

var _changes = require('../changes');

/**
 *  Handle pasting inside tables
 */
function onPaste(
// The plugin options
opts, event, editor, next) {
    // Outside of tables, do not alter paste behavior
    if (!(0, _utils.isSelectionInTable)(opts, editor.value)) {
        return next();
    }

    var text = (0, _slateReact.getEventTransfer)(event).text;
    editor.insertText(text);
    return null;
}

exports.default = onPaste;
