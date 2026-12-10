"use strict";

var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var _defineProperty2 = _interopRequireDefault(require("@babel/runtime/helpers/defineProperty"));
var _options = _interopRequireDefault(require("./options"));
var _handlers = require("./handlers");
var _core = _interopRequireDefault(require("./core"));
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { (0, _defineProperty2.default)(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
var KEY_ENTER = 'Enter';
var KEY_TAB = 'Tab';
var KEY_BACKSPACE = 'Backspace';

/**
 * A Slate plugin to handle keyboard events in lists.
 */
function EditList() {
  var opts = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
  opts = new _options.default(opts);
  var corePlugin = (0, _core.default)(opts);
  return _objectSpread(_objectSpread({}, corePlugin), {}, {
    onKeyDown: onKeyDown.bind(null, opts)
  });
}

/**
 * User is pressing a key in the editor
 */
function onKeyDown(opts, event, editor, next) {
  var args = [event, editor, opts, next];
  switch (event.key) {
    case KEY_ENTER:
      return _handlers.onEnter.apply(void 0, args);
    case KEY_TAB:
      return _handlers.onTab.apply(void 0, args);
    case KEY_BACKSPACE:
      return _handlers.onBackspace.apply(void 0, args);
    default:
      return next();
  }
}
var _default = exports.default = EditList;
