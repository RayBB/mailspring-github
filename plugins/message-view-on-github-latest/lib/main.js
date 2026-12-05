"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const mailspring_exports_1 = require("mailspring-exports");
const view_on_github_button_1 = __importDefault(require("./view-on-github-button"));
function activate() {
    mailspring_exports_1.ComponentRegistry.register(view_on_github_button_1.default, {
        role: 'ThreadActionsToolbarButton',
    });
}
function deactivate() {
    mailspring_exports_1.ComponentRegistry.unregister(view_on_github_button_1.default);
}
//# sourceMappingURL=main.js.map