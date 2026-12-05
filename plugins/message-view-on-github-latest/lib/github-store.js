"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mailspring_store_1 = __importDefault(require("mailspring-store"));
const mailspring_exports_1 = require("mailspring-exports");
class GithubStore extends mailspring_store_1.default {
    constructor() {
        super();
        this._link = null;
        this.listenTo(mailspring_exports_1.MessageStore, this._onMessageStoreChanged);
    }
    link() {
        return this._link;
    }
    _onMessageStoreChanged() {
        if (!mailspring_exports_1.MessageStore.threadId() || mailspring_exports_1.MessageStore.items().length === 0) {
            return;
        }
        // Recompute on every update: message bodies can finish loading after the ids settle.
        const link = this._isRelevantThread() ? this._findGitHubLink() : null;
        if (link === this._link) {
            return;
        }
        this._link = link;
        this.trigger();
    }
    _findGitHubLink() {
        // Newest message first, so the link points at the latest comment.
        const re = /<a.*?href=['"](.*?)['"].*?view.*?it.*?on.*?github.*?\/a>/im;
        const items = mailspring_exports_1.MessageStore.items();
        for (let i = items.length - 1; i >= 0; i--) {
            const body = items[i].body;
            if (!body) {
                continue;
            }
            const match = re.exec(body);
            if (match) {
                return match[1];
            }
        }
        return null;
    }
    _isRelevantThread() {
        const participants = mailspring_exports_1.MessageStore.thread().participants || [];
        const githubDomainRegex = /@github\.com/gi;
        return participants.some((contact) => githubDomainRegex.test(contact.email));
    }
}
exports.default = new GithubStore();
//# sourceMappingURL=github-store.js.map