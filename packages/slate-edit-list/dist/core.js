"use strict";

var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _toConsumableArray2 = _interopRequireDefault(require("@babel/runtime/helpers/toConsumableArray"));
var _options = _interopRequireDefault(require("./options"));
var _validation = require("./validation");
var _commands = require("./commands");
var _queries = require("./queries");
/**
 * Returns the core of the plugin, limited to the validation and normalization
 * part of `slate-edit-list`, and utils.
 *
 * Import this directly: `import EditListCore from 'slate-edit-table/lib/core'`
 * if you don't care about behavior/rendering.
 */
function core() {
  var opts = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
  opts = new _options.default(opts);
  return {
    schema: (0, _validation.schema)(opts),
    normalizeNode: (0, _validation.normalizeNode)(opts),
    queries: {
      getCurrentItem: _queries.getCurrentItem.bind(null, opts),
      getCurrentList: _queries.getCurrentList.bind(null, opts),
      getItemDepth: _queries.getItemDepth.bind(null, opts),
      getItemsAtRange: _queries.getItemsAtRange.bind(null, opts),
      getPreviousItem: _queries.getPreviousItem.bind(null, opts),
      isList: _queries.isList.bind(null, opts),
      isSelectionInList: _queries.isSelectionInList.bind(null, opts),
      getListForItem: _queries.getListForItem.bind(null, opts)
    },
    commands: {
      decreaseItemDepth: bindAndScopeChange(opts, _commands.decreaseItemDepth),
      increaseItemDepth: bindAndScopeChange(opts, _commands.increaseItemDepth),
      splitListItem: bindAndScopeChange(opts, _commands.splitListItem),
      unwrapList: bindAndScopeChange(opts, _commands.unwrapList),
      wrapInList: _commands.wrapInList.bind(null, opts)
    }
  };
}

/**
 * Bind a command to given options, and scope it to act only inside a list
 */
function bindAndScopeChange(opts, fn) {
  return function (editor) {
    if (!editor.isSelectionInList()) {
      return editor;
    }

    // $FlowFixMe
    for (var _len = arguments.length, args = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
      args[_key - 1] = arguments[_key];
    }
    return fn.apply(void 0, (0, _toConsumableArray2.default)([opts, editor].concat(args)));
  };
}
var _default = exports.default = core;
