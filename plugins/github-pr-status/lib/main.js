"use strict";
const { React, ComponentRegistry, PreferencesUIStore } = require('mailspring-exports');
const status = require('./pr-status');

const ICONS = {
  // PRs
  'PR:merged': { color: '#8957e5', label: 'PR merged', d: 'M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z' },
  'PR:closed': { color: '#cf222e', label: 'PR closed (not merged)', d: 'M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 5.5a.75.75 0 0 1 .75.75v3.378a2.251 2.251 0 1 1-1.5 0V7.25a.75.75 0 0 1 .75-.75Zm-2.03-5.273a.75.75 0 0 1 1.06 0l.97.97.97-.97a.748.748 0 0 1 1.265.332.75.75 0 0 1-.205.729l-.97.97.97.97a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-.97-.97-.97.97a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l.97-.97-.97-.97a.75.75 0 0 1 0-1.06ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z' },
  'PR:open': { color: '#1a7f37', label: 'PR open', d: 'M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z' },
  // Issues
  'Issue:open': { color: '#1a7f37', label: 'Issue open', d: 'M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z' },
  'Issue:closed': { color: '#8957e5', label: 'Issue closed (completed)', d: 'M11.28 6.78a.75.75 0 0 0-1.06-1.06L7.25 8.69 5.78 7.22a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.5-3.5ZM16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0Zm-1.5 0a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0Z' },
  'Issue:notplanned': { color: '#6e7781', label: 'Issue closed (not planned)', d: 'M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 0 0 10.28 5.28l-9.06-9.06A6.47 6.47 0 0 0 1.5 8Zm11.78 3.78L4.22 2.72a6.5 6.5 0 0 1 9.06 9.06Z' },
};

function PrStatusIcon({ thread }) {
  const pr = React.useMemo(() => status.parseSubject(thread && thread.subject), [thread && thread.subject]);
  const [, bump] = React.useReducer((n) => n + 1, 0);
  React.useEffect(() => {
    if (!pr) return;
    const off = status.subscribe((key) => { if (key === null || key === pr.key) bump(); });
    const c1 = AppEnv.config.onDidChange('github-pr-status.showOpenPRs', bump);
    const c2 = AppEnv.config.onDidChange('github-pr-status.showOpenIssues', bump);
    status.request(pr);
    return () => { off(); c1.dispose(); c2.dispose(); };
  }, [pr && pr.key]);
  if (!pr) return null;
  const state = status.getState(pr.key);
  if (state === 'open' && !status.setting(pr.kind === 'PR' ? 'showOpenPRs' : 'showOpenIssues')) return null;
  const icon = ICONS[`${pr.kind}:${state}`];
  if (!icon) return null;
  return React.createElement('span', { title: icon.label, style: { display: 'inline-flex', alignItems: 'center', marginLeft: 4 } },
    React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: icon.color },
      React.createElement('path', { d: icon.d })));
}
PrStatusIcon.displayName = 'PrStatusIcon';
PrStatusIcon.containerRequired = false;

const tab = new PreferencesUIStore.TabItem({
  tabId: 'GitHub',
  displayName: 'GitHub',
  componentClassFn: () => require('./preferences'),
});

module.exports = {
  activate() {
    ComponentRegistry.register(PrStatusIcon, { role: 'ThreadListIcon' });
    PreferencesUIStore.registerPreferencesTab(tab);
  },
  deactivate() {
    ComponentRegistry.unregister(PrStatusIcon);
    PreferencesUIStore.unregisterPreferencesTab(tab.tabId);
  },
  serialize() {},
};
