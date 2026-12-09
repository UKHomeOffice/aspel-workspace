"use strict";

var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _defineProperty2 = _interopRequireDefault(require("@babel/runtime/helpers/defineProperty"));
/**
 * Create a schema definition with rules to normalize lists
 */
function schema(opts) {
  var constructedSchema = {
    blocks: (0, _defineProperty2.default)({}, opts.typeItem, {
      parent: opts.types.map(function (type) {
        return {
          type: type
        };
      }),
      nodes: [{
        match: {
          object: 'block'
        }
      }],
      normalize: normalize({
        parent_type_invalid: function parent_type_invalid(editor, error) {
          return editor.withoutNormalizing(function () {
            return editor.unwrapBlockByKey(error.node.key);
          });
        },
        child_object_invalid: function child_object_invalid(editor, error) {
          return wrapChildrenInDefaultBlock(opts, editor, error.node);
        }
      })
    })
  };
  opts.types.forEach(function (type) {
    constructedSchema.blocks[type] = {
      nodes: [{
        match: {
          type: opts.typeItem
        }
      }],
      normalize: normalize({
        child_type_invalid: function child_type_invalid(editor, error) {
          return editor.withoutNormalizing(function () {
            return editor.wrapBlockByKey(error.child.key, opts.typeItem);
          });
        }
      })
    };
  });
  return constructedSchema;
}

/*
 * Allows to define a normalize function through a keyed collection of functions
 */
function normalize(reasons) {
  return function (editor, error) {
    var reasonFn = reasons[error.code];
    if (reasonFn) {
      reasonFn(editor, error);
    }
  };
}

/**
 * Wraps all child of a node in the default block type.
 * Returns a editor, for chaining purposes
 */
function wrapChildrenInDefaultBlock(opts, editor, node) {
  editor.wrapBlockByKey(node.nodes.first().key, opts.typeDefault);
  var wrapper = editor.value.document.getDescendant(node.key).nodes.first();

  // Add in the remaining items
  node.nodes.rest().forEach(function (child, index) {
    return editor.moveNodeByKey(child.key, wrapper.key, index + 1);
  });
  return editor;
}
var _default = exports.default = schema;
