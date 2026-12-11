'use strict';

Object.defineProperty(exports, "__esModule", {
    value: true
});

var _slate = require('slate');

var _utils = require('../utils');

/**
 * Delete the whole table at the given node key
 */
function removeTableByKey(opts, editor, key) {
    var value = editor.value;


    var pos = _utils.TablePosition.create(opts, value.document, key);
    var table = pos.table;
    var document = editor.value.document;

    var nextFocusBlock = null;
    var shouldCollapseToEnd = false;

    var nextBlock = editor.value.document.getNextBlock(table.key);
    if (nextBlock) {
        nextFocusBlock = nextBlock;
    } else {
        var prevBlock = editor.value.document.getPreviousBlock(table.key);
        if (prevBlock) {
            nextFocusBlock = prevBlock;
            shouldCollapseToEnd = true;
        } else if (opts.exitBlockType) {
            nextFocusBlock = _slate.Block.create({
                type: opts.exitBlockType,
                nodes: [_slate.Text.create('')]
            });
            var tableParent = document.getParent(table.key);
            var insertionIndex = tableParent.nodes.indexOf(table) + 1;
            editor.insertNodeByKey(tableParent.key, insertionIndex, nextFocusBlock);
        }
    }

    editor.removeNodeByKey(table.key);
    if (!nextFocusBlock) {
        return editor;
    }
    if (shouldCollapseToEnd) {
        editor.moveToEndOfNode(nextFocusBlock).focus();
    } else {
        editor.moveToStartOfNode(nextFocusBlock).focus();
    }
    return editor;
}

exports.default = removeTableByKey;
