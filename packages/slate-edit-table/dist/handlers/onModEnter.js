'use strict';

Object.defineProperty(exports, "__esModule", {
    value: true
});

var _slate = require('slate');

var _utils = require('../utils');

/**
 * Exit the current table, by inserting a default block after the table.
 */
function onModEnter(event, editor, opts, next) {
    var value = editor.value;

    if (!value.isCollapsed) {
        return next();
    }

    event.preventDefault();

    var exitBlock = _slate.Block.create({
        type: opts.exitBlockType,
        nodes: [_slate.Text.create('')]
    });

    var table = _utils.TablePosition.create(opts, value.document, value.selection.start.kes).table;
    var tableParent = value.document.getParent(table.key);
    var insertionIndex = tableParent.nodes.indexOf(table) + 1;

    return editor.insertNodeByKey(tableParent.key, insertionIndex, exitBlock).moveToStartOfNode(exitBlock);
}

exports.default = onModEnter;
