'use strict';

Object.defineProperty(exports, "__esModule", {
    value: true
});

require('slate');

var _utils = require('../utils');

/**
 * Move selection to {x,y}
 */
function moveSelection(opts, editor, x, y) {
    var value = editor.value;

    var pos = _utils.TablePosition.create(opts, value.document, value.selection.start.key);

    if (!pos.isInCell()) {
        throw new Error('moveSelection can only be applied from within a cell');
    }

    var table = pos.table;

    var row = table.nodes.get(y);
    var cell = row.nodes.get(x);

    return editor.moveToStartOfNode(cell);
}

exports.default = moveSelection;
