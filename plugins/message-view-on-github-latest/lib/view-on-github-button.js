"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const mailspring_exports_1 = require("mailspring-exports");
const react_1 = { default: mailspring_exports_1.React };
const mailspring_component_kit_1 = require("mailspring-component-kit");
const github_store_1 = __importDefault(require("./github-store"));
class ViewOnGithubButton extends react_1.default.Component {
    static { this.displayName = 'ViewOnGithubButton'; }
    static { this.containerRequired = false; }
    constructor(props) {
        super(props);
        this._onStoreChanged = () => {
            this.setState(this._getStateFromStores());
        };
        this._openLink = () => {
            if (this.state.link && /^https?:\/\/.+/i.test(this.state.link)) {
                electron_1.shell.openExternal(this.state.link);
            }
        };
        this.state = this._getStateFromStores();
        this._keymapHandlers = {
            'github:open-latest': this._openLink,
        };
    }
    componentDidMount() {
        this._unlisten = github_store_1.default.listen(this._onStoreChanged);
    }
    componentWillUnmount() {
        this._unlisten();
    }
    _getStateFromStores() {
        return {
            link: github_store_1.default.link(),
        };
    }
    render() {
        if (this.props.items.length !== 1) {
            return false;
        }
        if (!this.state.link) {
            return false;
        }
        return (react_1.default.createElement(mailspring_component_kit_1.KeyCommandsRegion, { globalHandlers: this._keymapHandlers },
            react_1.default.createElement("button", { className: "btn btn-toolbar btn-view-on-github", onClick: this._openLink, title: (0, mailspring_exports_1.localized)('Visit Thread on GitHub') },
                react_1.default.createElement(mailspring_component_kit_1.RetinaImg, { mode: mailspring_component_kit_1.RetinaImg.Mode.ContentIsMask, url: "mailspring://message-view-on-github-latest/assets/github@2x.png" }))));
    }
}
exports.default = ViewOnGithubButton;
//# sourceMappingURL=view-on-github-button.js.map