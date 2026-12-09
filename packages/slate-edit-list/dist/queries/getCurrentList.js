"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
/**
 * Return the parent list block, from current selection or from a node (paragraph in a list item).
 */
function getCurrentList(opts, editor, block) {
  var item = editor.getCurrentItem(block);
  if (!item) {
    return null;
  }
  return editor.getListForItem(item);
}
var _default = exports.default = getCurrentList;
