"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _slate = require("slate");
var _immutable = require("immutable");
/**
 * Wrap the blocks in the current selection in a new list. Selected
 * lists are merged together.
 */
function wrapInList(opts, editor, type, data) {
  var selectedBlocks = getHighestSelectedBlocks(editor);
  type = type || opts.types[0];
  return editor.withoutNormalizing(function () {
    // Wrap in container
    editor.wrapBlock({
      type: type,
      data: _slate.Data.create(data)
    });

    // Wrap in list items
    selectedBlocks.forEach(function (node) {
      if (editor.isList(node)) {
        // Merge its items with the created list
        node.nodes.forEach(function (_ref) {
          var key = _ref.key;
          return editor.unwrapNodeByKey(key);
        });
      } else {
        editor.wrapBlockByKey(node.key, opts.typeItem);
      }
    });
  });
}

/**
 * Returns the highest list of blocks that cover the current selection
 */
function getHighestSelectedBlocks(editor) {
  var value = editor.value;
  var range = value.selection;
  var document = value.document;
  var startBlock = document.getClosestBlock(range.start.key);
  var endBlock = document.getClosestBlock(range.end.key);
  if (startBlock === endBlock) {
    return (0, _immutable.List)([startBlock]);
  }
  var ancestor = document.getCommonAncestor(startBlock.key, endBlock.key);
  var startPath = ancestor.getPath(startBlock.key);
  var endPath = ancestor.getPath(endBlock.key);
  return ancestor.nodes.slice(startPath.get(0), endPath.get(0) + 1);
}
var _default = exports.default = wrapInList;
