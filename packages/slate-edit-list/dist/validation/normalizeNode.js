"use strict";

var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _slicedToArray2 = _interopRequireDefault(require("@babel/runtime/helpers/slicedToArray"));
/**
 * Create a schema definition with rules to normalize lists
 */
function normalizeNode(opts) {
  return function (node, editor, next) {
    return joinAdjacentLists(opts, node, editor, next);
  };
}

/**
 * A rule that joins adjacent lists of the same type
 */
function joinAdjacentLists(opts, node, editor, next) {
  if (node.object !== 'document' && node.object !== 'block') {
    return next();
  }
  var invalids = node.nodes.map(function (child, i) {
    if (!editor.isList(child)) return null;
    var nextNode = node.nodes.get(i + 1);
    if (!nextNode || !editor.isList(nextNode) || !opts.canMerge(child, nextNode)) {
      return null;
    }
    return [child, nextNode];
  }).filter(Boolean);
  if (invalids.isEmpty()) {
    return next();
  }

  /**
   * Join the list pairs
   */
  // We join in reverse order, so that multiple lists folds onto the first one
  return function () {
    invalids.reverse().forEach(function (pair) {
      var _pair = (0, _slicedToArray2.default)(pair, 2),
        first = _pair[0],
        second = _pair[1];
      var updatedSecond = editor.value.document.getDescendant(second.key);
      updatedSecond.nodes.forEach(function (secondNode, index) {
        editor.moveNodeByKey(secondNode.key, first.key, first.nodes.size + index, {
          normalize: false
        });
      });
      editor.removeNodeByKey(second.key, {
        normalize: false
      });
    });
  };
}
var _default = exports.default = normalizeNode;
