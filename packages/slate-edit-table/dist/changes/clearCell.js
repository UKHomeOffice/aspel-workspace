'use strict';

Object.defineProperty(exports, "__esModule", {
    value: true
});

var _slate = require('slate');

/**
 * Clear the content of the given cell
 */
function clearCell(opts, editor, cell) {
    var newBlock = _slate.Block.create({ type: opts.typeContent });
    var nodes = cell.nodes;

    // Insert a new empty node

    editor.insertNodeByKey(cell.key, 0, newBlock);

    // Remove all previous nodes
    nodes.forEach(function (node) {
        editor.removeNodeByKey(node.key);
    });

    return editor;
}
exports.default = clearCell;
