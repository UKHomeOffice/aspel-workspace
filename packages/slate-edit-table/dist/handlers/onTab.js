'use strict';

Object.defineProperty(exports, "__esModule", {
    value: true
});

require('slate');

var _utils = require('../utils');

var _changes = require('../changes');

/**
 * Select all text of current block.
 */
function selectAllText(editor) {
    var value = editor.value;
    var startBlock = value.startBlock;


    return editor.moveFocusTo(startBlock.text.length);
}

/**
 * Pressing "Tab" moves the cursor to the next cell
 * and select the whole text
 */

function onTab(event, editor, opts) {
    event.preventDefault();
    var value = editor.value;

    var direction = event.shiftKey ? -1 : +1;

    // Create new row if needed
    var selection = value.selection;

    var pos = _utils.TablePosition.create(opts, value.document, selection.start.key);
    if (pos.isFirstCell() && direction === -1) {
        (0, _changes.insertRow)(opts, editor, 0);
    } else if (pos.isLastCell() && direction === 1) {
        (0, _changes.insertRow)(opts, editor);
    }

    // Move back to initial cell (insertRow moves selection automatically).
    editor.select(selection);

    // Move
    (0, _changes.moveSelectionBy)(opts, editor, direction, 0);

    // Select all cell.
    return selectAllText(editor);
}

exports.default = onTab;
