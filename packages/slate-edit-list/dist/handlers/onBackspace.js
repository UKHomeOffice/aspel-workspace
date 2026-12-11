"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
/**
 * User pressed Delete in an editor
 */
function onBackspace(event, editor, opts, next) {
  var value = editor.value;
  var startOffset = value.startOffset,
    selection = value.selection;

  // Only unwrap...
  // ... with a collapsed selection
  if (selection.isExpanded) {
    return next();
  }

  // ... when at the beginning of nodes
  if (startOffset > 0) {
    return next();
  }
  // ... in a list
  var currentItem = editor.getCurrentItem();
  if (!currentItem) {
    return next();
  }
  // ... more precisely at the beginning of the current item
  if (!selection.anchor.isAtStartOfNode(currentItem)) {
    return next();
  }
  event.preventDefault();
  return editor.unwrapList();
}
var _default = exports.default = onBackspace;
