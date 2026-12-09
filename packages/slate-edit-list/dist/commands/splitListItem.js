"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
/**
 * Split a list item at the start of the current range.
 */
function splitListItem(opts, editor) {
  var value = editor.value;
  var currentItem = editor.getCurrentItem();
  if (!currentItem) {
    return editor;
  }
  var splitOffset = value.selection.start.offset;
  return editor.splitDescendantsByKey(currentItem.key, value.selection.start.key, splitOffset);
}
var _default = exports.default = splitListItem;
