'use strict';
'require view';
'require form';
'require fs';
'require poll';
'require rpc';
'require ui';
'require dom';

var callBoard = rpc.declare({ object: 'system', method: 'board' });
var callCommit = rpc.declare({ object: 'uci', method: 'commit', params: [ 'config' ] });

function persist(m) {
	return m.save().then(function() {
		return callCommit('tomato-lite');
	}).then(function() {
		return ui.changes.init();
	});
}

function wait(ms) {
	return new Promise(function(res) { setTimeout(res, ms); });
}

var STATE = {
	connected: [ '#2e9e4a', '#1e7e34', 'Connected' ],
	connecting: [ '#e0a000', '#8a6100', 'Connecting…' ],
	reconnecting: [ '#e0a000', '#8a6100', 'Reconnecting…' ],
	stopped: [ '#9aa0a6', '#5f6368', 'Stopped' ]
};

var CSS = '.tl-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;padding:var(--field-gap,0) var(--section-inset,0) 0}' +
	'.tl-head h3{margin:0!important;padding:0!important;width:auto!important;flex:1 1 auto;border:0!important}' +
	'.tl-btns{display:flex;gap:8px;flex-wrap:wrap}' +
	'.tl-kv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border:1px solid rgba(0,0,0,.1);border-bottom:0;border-radius:6px;overflow:hidden}' +
	'.cbi-section>.tl-kv{margin:0 var(--section-inset,0) var(--section-inset,0)}' +
	'.tl-kv>div{display:grid;grid-template-columns:120px 1fr;gap:8px;padding:10px 14px;border-bottom:1px solid rgba(0,0,0,.1);min-width:0}' +
	'.tl-kv>div:nth-child(even){border-left:1px solid rgba(0,0,0,.1)}' +
	'.tl-kv>div>span:first-child{opacity:.7}' +
	'.tl-kv>div>span:last-child{overflow-wrap:anywhere}' +
	'.tl-kv.tl-one{grid-template-columns:1fr}' +
	'.tl-kv.tl-one>div:nth-child(even){border-left:0}' +
	'.tl-full>.cbi-value-title{display:none}' +
	'.tl-impw{width:100%;max-width:440px}.tl-imp{display:flex;gap:8px;align-items:center}.tl-imp>div:first-child{flex:1 1 auto;min-width:0;width:auto!important;max-width:none!important}.tl-imp input{width:100%;min-width:0!important;box-sizing:border-box}' +
	'.tl-full>.cbi-value-field{margin-left:0;width:100%;max-width:none;flex:1 1 100%}' +
	'.tl-log{margin:0;padding:12px 16px;max-height:420px;overflow:auto;white-space:pre-wrap;word-break:break-word;font-size:12px;line-height:1.6;background:#241d3b;color:#e8e4f4;border-radius:4px}' +
	'.tl-about h4{margin:0 0 4px!important;padding:0!important;font-size:18px}' +
	'.tl-about p{margin:0 0 14px!important;padding:0!important;opacity:.75}' +
	'.tl-about h5{margin:18px 0 8px!important;padding:0!important;font-size:14px;font-weight:600}' +
	'.tl-about .tl-kv>div{grid-template-columns:150px 1fr;padding:9px 14px;align-items:center;min-height:0}' +
	'@media (max-width:640px){.tl-impw{clear:both;max-width:none}.tl-kv{grid-template-columns:1fr}.tl-kv>div:nth-child(even){border-left:0}.tl-kv>div{grid-template-columns:96px 1fr;padding:9px 12px}}';

function getStatus() {
	return fs.exec_direct('/usr/bin/tomato-lite', [ 'status' ], 'json').catch(function() { return null; });
}

function getLog() {
	return fs.exec_direct('/sbin/logread', [ '-e', 'tomato-lite', '-l', '40' ]).then(function(out) {
		return (out || '').trim().split('\n').map(function(l) {
			var m = l.match(/^\w+ \w+ +\d+ (\d\d:\d\d:\d\d) \d+ [\w.]+ tomato-lite\[\d+\]: (.*)$/);
			return m ? m[1] + '  ' + m[2] : '';
		}).filter(function(l) { return l; }).join('\n') || _('No log yet.');
	}).catch(function() { return _('Log not available.'); });
}

function ago(s) {
	if (s < 0) return '';
	if (s < 60) return ' · ' + _('just now');
	if (s < 3600) return ' · ' + _('%d min ago').format(Math.floor(s / 60));
	return ' · ' + _('%d h ago').format(Math.floor(s / 3600));
}

function mb(kb) { return (kb / 1024).toFixed(1) + ' MB'; }

function maskHost(v) {
	var h = String(v || '').replace(/^\[|\]$/g, '');
	var m = h.match(/^(.*):(\d+)$/);
	if (m && m[1].indexOf(':') < 0) h = m[1];
	h = h.replace(/^\[|\]$/g, '');
	if (!h) return '-';
	if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) {
		var p = h.split('.');
		return p[0] + '.•••.•••.' + p[3];
	}
	if (h.indexOf(':') >= 0) return h.split(':')[0] + ':•••';
	var dot = h.lastIndexOf('.');
	var tld = dot > 0 ? h.slice(dot) : '';
	var body = dot > 0 ? h.slice(0, dot) : h;
	var keep = Math.min(3, Math.max(1, body.length - 3));
	return body.slice(0, keep) + '•'.repeat(Math.max(3, Math.min(9, body.length - keep))) + tld;
}

function cell(label, value) {
	return E('div', {}, [ E('span', {}, label), E('span', {}, value) ]);
}

function statusCells(st) {
	if (!st) return [ cell(_('Tunnel'), _('Status not available')) ];
	var s = STATE[st.state] || STATE.stopped;
	var state = E('span', { 'style': 'display:inline-flex;align-items:center;gap:8px;font-weight:600;color:' + s[1] }, [
		E('span', { 'style': 'width:9px;height:9px;border-radius:50%;flex:none;background:' + s[0] }), _(s[2])
	]);
	if (!st.running)
		return [ cell(_('Tunnel'), state), cell(_('Version'), st.version || '-') ];
	var check = st.check_age < 0 ? '-' : (st.last_ok ? _('OK, %d ms').format(st.last_ms) : _('Failed: %s').format(st.last_error)) + ago(st.check_age);
	return [
		cell(_('Tunnel'), state),
		cell(_('Last check'), check),
		cell(_('Account'), st.name || '-'),
		cell(_('Memory'), _('Tunnel %s · free %s').format(mb(st.rss_kb), mb(st.mem_avail_kb))),
		cell(_('Type'), st.type ? st.type.split(' ').join(' · ') : '-'),
		cell(_('Server'), E('code', {}, maskHost(st.server)))
	];
}

var FullValue = form.DummyValue.extend({
	render: function() {
		return Promise.resolve(form.DummyValue.prototype.render.apply(this, arguments)).then(function(node) {
			node.classList.add('tl-full');
			return node;
		});
	}
});

function busy(btn, fn) {
	btn.disabled = true;
	return Promise.resolve(fn()).finally(function() { btn.disabled = false; });
}

function linkError(v) {
	if (!/^(vless|vmess|trojan):\/\//i.test(v)) return _('Paste a vless://, vmess:// or trojan:// link');
	if (/[?&]security=reality/i.test(v)) return _('REALITY is not supported');
	if (/[?&]type=(grpc|gun|xhttp|splithttp)(&|#|$)/i.test(v)) return _('gRPC and XHTTP are not supported, use a WS, HTTPUpgrade or TCP account');
	return null;
}

function vmessSec(s) {
	s = (s || '').toLowerCase();
	return (s == 'aes-128-gcm' || s == 'chacha20-poly1305') ? s : 'auto';
}

function parseVmessJSON(raw) {
	var b = raw.replace(/^vmess:\/\//i, '').replace(/-/g, '+').replace(/_/g, '/');
	var j;
	try { j = JSON.parse(decodeURIComponent(escape(atob(b)))); } catch (e) { throw new Error(_('Link is not valid')); }
	var net = (j.net || 'tcp').toLowerCase();
	if (/^(grpc|gun|xhttp|splithttp)$/.test(net)) throw new Error(_('gRPC and XHTTP are not supported, use a WS, HTTPUpgrade or TCP account'));
	if (j.tls == 'reality') throw new Error(_('REALITY is not supported'));
	if (!j.add || !j.id) throw new Error(_('Link has no server or UUID/password'));
	return {
		name: j.ps || j.add,
		protocol: 'vmess',
		server: String(j.add),
		port: String(j.port || '443'),
		uuid: String(j.id),
		password: '',
		vmess_security: vmessSec(j.scy),
		transport: (net == 'ws' || net == 'httpupgrade') ? net : 'tcp',
		path: j.path || '/',
		host: j.host || '',
		tls: j.tls == 'tls' ? '1' : '0',
		sni: j.sni || '',
		insecure: (String(j.allowInsecure) == '0' || j.allowInsecure === false) ? '0' : '1'
	};
}

function parseLink(raw) {
	var proto = raw.split(':')[0].toLowerCase();
	if (proto == 'vmess' && raw.indexOf('@') < 0) return parseVmessJSON(raw);
	var u = new URL(raw.replace(/^[a-z]+:/i, 'http:'));
	var q = u.searchParams;
	var dec = function(s) { try { return decodeURIComponent(s); } catch (e) { return s; } };
	var user = dec(u.username) + (u.password ? ':' + dec(u.password) : '');
	var type = (q.get('type') || 'tcp').toLowerCase();
	var sec = q.get('security') || (proto == 'trojan' ? 'tls' : 'none');
	if (!u.hostname || !user) throw new Error(_('Link has no server or UUID/password'));
	return {
		name: dec(u.hash.replace(/^#/, '')) || u.hostname,
		protocol: proto,
		server: u.hostname.replace(/^\[|\]$/g, ''),
		port: u.port || '443',
		uuid: proto != 'trojan' ? user : '',
		password: proto == 'trojan' ? user : '',
		vmess_security: vmessSec(q.get('encryption')),
		transport: (type == 'ws' || type == 'httpupgrade') ? type : 'tcp',
		path: q.get('path') || '/',
		host: q.get('host') || '',
		tls: sec == 'tls' ? '1' : '0',
		sni: q.get('sni') || q.get('peer') || '',
		insecure: (q.get('allowInsecure') == '0' || q.get('insecure') == '0') ? '0' : '1'
	};
}


return view.extend({
	handleSave: function(ev) {
		return persist(this.map).then(function() {
			ui.addNotification(null, E('p', _('Settings saved.')), 'info');
		}).catch(function() {});
	},

	handleSaveApply: function(ev) {
		var self = this;
		return persist(this.map).then(function() {
			return self.restartIfRunning();
		}).then(function() {
			ui.addNotification(null, E('p', _('Settings saved and applied.')), 'info');
		}).catch(function() {});
	},

	load: function() {
		return Promise.all([ getStatus(), getLog(), callBoard().catch(function() { return null; }) ]);
	},

	render: function(data) {
		var kv = E('div', { 'class': 'tl-kv' }, statusCells(data[0]));
		var logBox = E('pre', { 'class': 'tl-log' }, data[1]);
		var board = data[2] || {};
		var fw = board.release ? board.release.description : '';

		var lastSt = null, acting = false, setButtons = function() {};
		var show = function(st) { dom.content(kv, statusCells(st)); setButtons(st); };
		var refresh = function() {
			if (acting) return Promise.resolve();
			return getStatus().then(show);
		};
		var refreshLog = function() {
			return getLog().then(function(t) { logBox.textContent = t; });
		};
		var pending = function(label) {
			var s = STATE.connecting;
			dom.content(kv, [ cell(_('Tunnel'), E('span', { 'style': 'display:inline-flex;align-items:center;gap:8px;font-weight:600;color:' + s[1] }, [
				E('span', { 'style': 'width:9px;height:9px;border-radius:50%;flex:none;background:' + s[0] }), label
			])) ]);
		};
		var follow = function(done, limit) {
			var t0 = Date.now();
			var step = function() {
				return getStatus().then(function(st) {
					if (st) show(st);
					if ((st && done(st)) || Date.now() - t0 > limit) return refreshLog();
					return wait(1000).then(step);
				});
			};
			return wait(1000).then(step);
		};
		var settled = function(st) { return st.running && st.state != 'connecting'; };
		var act = function(btn, cmd, label, done, limit) {
			acting = true;
			return busy(btn, function() {
				return persist(m).then(function() {
					pending(label);
					return fs.exec('/etc/init.d/tomato-lite', [ cmd ]);
				}).then(function() {
					return follow(done, limit);
				});
			}).catch(function() {}).then(function() {
				acting = false;
				return refresh();
			});
		};

		var btnPower = E('button', { 'class': 'cbi-button', 'click': function(ev) {
			var on = !!(lastSt && (lastSt.enabled || lastSt.running));
			if (on)
				return act(ev.currentTarget, 'turnoff', _('Stopping…'), function(st) { return !st.running; }, 15000);
			return act(ev.currentTarget, 'turnon', _('Starting…'), settled, 20000);
		} }, _('Start'));

		var btnRestart = E('button', { 'class': 'cbi-button cbi-button-neutral', 'click': function(ev) {
			return act(ev.currentTarget, 'restart', _('Restarting…'), settled, 20000);
		} }, _('Restart'));

		setButtons = function(st) {
			lastSt = st;
			var on = !!(st && (st.enabled || st.running));
			btnPower.textContent = on ? _('Stop') : _('Start');
			btnPower.className = 'cbi-button ' + (on ? 'cbi-button-negative' : 'cbi-button-positive');
			btnRestart.disabled = !(st && st.running);
		};
		setButtons(data[0]);

		var m = this.map = new form.Map('tomato-lite', _('Tomato Tunnel Lite'), _('Xray tunnel (VLESS, VMess, Trojan) made by %s').format('<a href="https://t.me/dudulrealnofek" target="_blank" rel="noopener" style="color:#e0245e;font-weight:600;text-decoration:none">dudulrealnofek</a>'));
		var s = m.section(form.NamedSection, 'main', 'main', _('Settings'));
		s.anonymous = true;
		s.tab('account', _('Account'));
		s.tab('network', _('Network'));
		s.tab('log', _('Log'));
		s.tab('about', _('About'));

		var o = s.taboption('account', form.Value, '_import', _('Import link'));
		o.placeholder = 'vless://, vmess:// or trojan://';
		o.cfgvalue = function() { return ''; };
		o.write = function() {};
		o.remove = function() {};
		o.renderWidget = function(section_id, option_index, cfgvalue) {
			var map = this.map;
			var el = form.Value.prototype.renderWidget.apply(this, [ section_id, option_index, cfgvalue ]);
			var input = el.querySelector('input');
			var err = E('div', { 'class': 'cbi-value-description', 'style': 'color:#c02442;display:none' });
			var fill = function() {
				var raw = (input.value || '').trim();
				var msg = raw ? linkError(raw) : _('Paste a vless://, vmess:// or trojan:// link');
				var f;
				if (!msg) {
					try { f = parseLink(raw); } catch (e) { msg = e.message || _('Link is not valid'); }
				}
				err.textContent = msg || '';
				err.style.display = msg ? '' : 'none';
				if (msg) return;
				Object.keys(f).forEach(function(k) {
					var opt = map.lookupOption(k, section_id);
					var w = opt && opt[0].getUIElement(section_id);
					if (w) w.setValue(f[k]);
				});
				input.value = '';
				map.checkDepends();
			};
			input.addEventListener('keydown', function(ev) { if (ev.key == 'Enter') { ev.preventDefault(); fill(); } });
			return E('div', { 'class': 'tl-impw' }, [
				E('div', { 'class': 'tl-imp' }, [
					el,
					E('button', { 'class': 'cbi-button cbi-button-action', 'click': function(ev) { ev.preventDefault(); fill(); } }, _('Fill'))
				]),
				err
			]);
		};

		o = s.taboption('account', form.Value, 'name', _('Name'));
		o.placeholder = _('same as Server');

		o = s.taboption('account', form.ListValue, 'protocol', _('Protocol'));
		o.value('vless', 'VLESS');
		o.value('vmess', 'VMess');
		o.value('trojan', 'Trojan');
		o.default = 'vless';

		o = s.taboption('account', form.Value, 'server', _('Server'));
		o.datatype = 'host';
		o.rmempty = false;

		o = s.taboption('account', form.Value, 'port', _('Port'));
		o.datatype = 'port';
		o.default = '443';
		o.rmempty = false;

		o = s.taboption('account', form.Value, 'uuid', _('UUID'));
		o.depends('protocol', 'vless');
		o.depends('protocol', 'vmess');
		o.validate = function(id, v) {
			if (!/^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i.test((v || '').trim()) && !(v && v.length <= 30))
				return _('Enter a UUID');
			return true;
		};

		o = s.taboption('account', form.Value, 'password', _('Password'));
		o.depends('protocol', 'trojan');
		o.password = true;
		o.validate = function(id, v) { return (v || '') != '' || _('Enter the password'); };

		o = s.taboption('account', form.ListValue, 'vmess_security', _('VMess encryption'));
		o.depends('protocol', 'vmess');
		o.value('auto', 'auto');
		o.value('aes-128-gcm', 'aes-128-gcm');
		o.value('chacha20-poly1305', 'chacha20-poly1305');
		o.default = 'auto';

		o = s.taboption('account', form.ListValue, 'transport', _('Transport'));
		o.value('ws', 'WebSocket');
		o.value('httpupgrade', 'HTTPUpgrade');
		o.value('tcp', 'TCP');
		o.default = 'ws';

		o = s.taboption('account', form.Value, 'path', _('Path'));
		o.depends('transport', 'ws');
		o.depends('transport', 'httpupgrade');
		o.placeholder = '/';

		o = s.taboption('account', form.Value, 'host', _('Host'));
		o.depends('transport', 'ws');
		o.depends('transport', 'httpupgrade');
		o.placeholder = _('same as Server');

		o = s.taboption('account', form.Flag, 'tls', _('TLS'));
		o.default = '1';
		o.rmempty = false;

		o = s.taboption('account', form.Value, 'sni', _('SNI'));
		o.depends('tls', '1');
		o.placeholder = _('same as Host');

		o = s.taboption('account', form.Flag, 'insecure', _('Allow insecure'));
		o.depends('tls', '1');
		o.default = '1';
		o.rmempty = false;

		o = s.taboption('network', form.Value, 'dns_server', _('DNS server'));
		o.datatype = 'ip4addr';
		o.placeholder = '1.1.1.1';

		o = s.taboption('network', form.Flag, 'block_quic', _('Block QUIC'));
		o.default = '1';
		o.rmempty = false;

		o = s.taboption('log', FullValue, '_log');
		o.write = function() {};
		o.remove = function() {};
		o.renderWidget = function() {
			return E('div', { 'style': 'display:flex;flex-direction:column;gap:10px;width:100%' }, [
				E('div', { 'style': 'display:flex;justify-content:flex-end' }, [
					E('button', { 'class': 'cbi-button cbi-button-neutral', 'click': function(ev) { ev.preventDefault(); return busy(ev.currentTarget, refreshLog); } }, _('Refresh'))
				]),
				logBox
			]);
		};

		o = s.taboption('about', FullValue, '_about');
		o.write = function() {};
		o.remove = function() {};
		o.renderWidget = function() {
			var link = function(u, t) { return E('a', { 'href': u, 'target': '_blank', 'rel': 'noopener' }, t); };
			var ver = (data[0] && data[0].version) || '-';
			return E('div', { 'class': 'tl-about', 'style': 'width:100%' }, [
				E('h4', {}, _('Tomato Tunnel Lite')),
				E('p', {}, fw ? _('Version %s · on %s').format(ver, fw) : _('Version %s').format(ver)),
				E('div', { 'class': 'tl-kv tl-one' }, [
					cell(_('Made by'), link('https://t.me/dudulrealnofek', 'dudulrealnofek')),
					cell(_('Group'), link('https://t.me/tfnuklir', 'tfnuklir')),
					cell(_('Protocols'), 'VLESS, VMess, Trojan'),
					cell(_('Transports'), _('WebSocket, HTTPUpgrade, TCP, with or without TLS')),
					cell(_('License'), _('Freeware, free to use and share'))
				]),
				E('h5', {}, _('Thanks to')),
				E('div', { 'class': 'tl-kv tl-one' }, [
					cell('OpenWrt', 'GPL-2.0'),
					cell('Mbed TLS', 'Apache-2.0'),
					cell('hev-socks5-tunnel', 'MIT')
				])
			]);
		};

		this.restartIfRunning = function() {
			if (!(lastSt && lastSt.running)) return refresh();
			acting = true;
			pending(_('Restarting…'));
			return fs.exec('/etc/init.d/tomato-lite', [ 'restart' ]).then(function() {
				return follow(settled, 20000);
			}).catch(function() {}).then(function() {
				acting = false;
				return refresh();
			});
		};

		poll.add(refresh, 5);

		var statusBox = E('div', { 'class': 'cbi-section' }, [
			E('div', { 'class': 'tl-head' }, [ E('h3', {}, _('Status')), E('div', { 'class': 'tl-btns' }, [ btnRestart, btnPower ]) ]),
			kv
		]);
		var styleEl = E('style', {}, CSS);
		var placeStatus = function(mapEl) {
			var title = mapEl.querySelector('h2');
			var anchor = title ? title.nextSibling : mapEl.firstChild;
			while (anchor && anchor.classList && anchor.classList.contains('cbi-map-descr'))
				anchor = anchor.nextSibling;
			mapEl.insertBefore(statusBox, anchor);
			mapEl.insertBefore(styleEl, mapEl.firstChild);
			return mapEl;
		};
		var renderContents = m.renderContents;
		m.renderContents = function() {
			return renderContents.apply(this, arguments).then(placeStatus);
		};

		return m.render();
	}
});
