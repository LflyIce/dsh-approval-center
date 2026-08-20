"use strict";
/** dsh-approval-center host half: no-op. All functionality lives in the
 *  browser client (client/client.js) — see cordis.patch.yml. */
Object.defineProperty(exports, "__esModule", { value: true });
exports.name = "dsh-approval-center";
exports.apply = function apply() {
	/* browser-only plugin; nothing to do on the host plane */
};
