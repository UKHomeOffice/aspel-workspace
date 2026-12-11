'use strict';

Object.defineProperty(exports, "__esModule", {
    value: true
});

require('slate');

var _utils = require('../utils');

var _changes = require('../changes');

/**
 * Insert a new row when pressing "Enter"
 */
function onEnter(event, editor, opts, next) {
    event.preventDefault();
    var _editor$value = editor.value,
        selection = _editor$value.selection,
        document = _editor$value.document;


    var pos = _utils.TablePosition.create(opts, document, selection.start.key);

    if (!selection.focus.isAtStartOfNode(pos.cell) && !selection.focus.isAtEndOfNode(pos.cell)) {
        return next();
    }

    if (event.shiftKey) {
        return editor.splitBlock().setBlocks({ type: opts.typeContent, data: {} });
    }

    return (0, _changes.insertRow)(opts, editor);
}
exports.default = onEnter;
