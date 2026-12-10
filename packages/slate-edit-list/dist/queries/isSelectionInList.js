"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
/**
 * True if selection is inside a list (and can be unwrapped)
 */
function isSelectionInList(opts, editor, type) {
  var items = editor.getItemsAtRange();
  return !items.isEmpty() && (
  // Check the type of the list if needed
  !type || editor.getListForItem(items.first()).get('type') === type);
}
var _default = exports.default = isSelectionInList;
