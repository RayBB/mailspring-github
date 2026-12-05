"use strict";
const { React } = require('mailspring-exports');
const status = require('./pr-status');

function Toggle({ label, configKey }) {
  const [on, setOn] = React.useState(status.setting(configKey));
  return React.createElement('div', { style: { marginBottom: 10 } },
    React.createElement('label', { style: { cursor: 'pointer' } },
      React.createElement('input', {
        type: 'checkbox', checked: on, style: { marginRight: 8 },
        onChange: (e) => { setOn(e.target.checked); AppEnv.config.set(`github-pr-status.${configKey}`, e.target.checked); },
      }),
      label));
}

function GithubPreferences() {
  const [cleared, setCleared] = React.useState(false);
  return React.createElement('div', { className: 'container-general', style: { maxWidth: 500 } },
    React.createElement('h6', null, 'GitHub status icons'),
    React.createElement('p', { style: { opacity: 0.7, marginBottom: 15 } },
      'Merged and closed PRs/issues always get an icon. Choose whether open ones do too.'),
    React.createElement(Toggle, { label: 'Show icon for open pull requests', configKey: 'showOpenPRs' }),
    React.createElement(Toggle, { label: 'Show icon for open issues', configKey: 'showOpenIssues' }),
    React.createElement('div', { className: 'btn', style: { marginLeft: 0, marginTop: 10 },
      onClick: () => { status.clearCache(); setCleared(true); } }, 'Clear status cache'),
    cleared && React.createElement('span', { style: { marginLeft: 10, opacity: 0.7 } }, 'Cleared'));
}
GithubPreferences.displayName = 'GithubPreferences';
module.exports = GithubPreferences;
