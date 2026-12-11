"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
/**
 * User pressed Tab in an editor.
 * Tab       -> Increase item depth if inside a list item
 * Shift+Tab -> Decrease item depth if inside a list item
 */
function onTab(event, editor, opts, next) {
  var value = editor.value;
  var isCollapsed = value.selection.isCollapsed;
  if (!isCollapsed || !editor.getCurrentItem()) {
    return next();
  }

  // Shift+tab reduce depth
  if (event.shiftKey) {
    event.preventDefault();
    return editor.decreaseItemDepth();
  }

  // Tab increases depth
  event.preventDefault();
  return editor.increaseItemDepth();
}
var _default = exports.default = onTab;
