// utils/orderChannel.ts
let _channel: BroadcastChannel | null = null

function ensureChannel() {
	if (!_channel) {
		try {
			_channel = new BroadcastChannel('orders')
		} catch (e) {
			// BroadcastChannel unsupported or failed — keep null
			_channel = null
		}
	}
	return _channel
}

export const orderChannel = {
	addEventListener: (type: string, cb: any) => ensureChannel()?.addEventListener(type, cb),
	removeEventListener: (type: string, cb: any) => ensureChannel()?.removeEventListener(type, cb),
	postMessage: (msg: any) => {
		const ch = ensureChannel()
		if (!ch) return
		try {
			ch.postMessage(msg)
		} catch (err) {
			// If channel is closed, recreate and try once
			try {
				_channel = new BroadcastChannel('orders')
				_channel.postMessage(msg)
			} catch (e) {
				// swallow — messaging is best-effort
			}
		}
	},
	// expose close for advanced use if needed
	close: () => { try { _channel?.close(); _channel = null } catch (e) {} },
}
