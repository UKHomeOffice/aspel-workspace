"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
/**
 * Return the parent list block for an item block.
 */
function getListForItem(opts, editor, item) {
  var document = editor.value.document;
  var parent = document.getParent(item.key);
  return parent && editor.isList(parent) ? parent : null;
}
var _default = exports.default = getListForItem;
