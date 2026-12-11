"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
/**
 * Get depth of current block in a document list
 */
function getItemDepth(opts, editor, block) {
  var value = editor.value;
  var document = value.document,
    startBlock = value.startBlock;
  block = block || startBlock;
  var currentItem = editor.getCurrentItem(block);
  if (!currentItem) {
    return 0;
  }
  var list = document.getParent(currentItem.key);
  return 1 + editor.getItemDepth(list);
}
var _default = exports.default = getItemDepth;
