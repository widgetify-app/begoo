import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'wxt'

const icons = {
	16: 'icons/icon16.png',
	32: 'icons/icon32.png',
	48: 'icons/icon48.png',
	128: 'icons/icon128.png',
}

export default defineConfig({
	vite: () => ({ plugins: [tailwindcss()] }),

	alias: {
		'@/background': './background',
		'@/common': './src/common',
		'@/components': './src/components',
		'@/engine': './src/engine',
		'@/features': './src/features',
		'@/hooks': './src/hooks',
		'@/icons': './src/icons',
		'@/pages': './src/pages',
		'@/services': './src/services',
		'@/styles': './src/styles',
	},

	modules: ['@wxt-dev/module-react'],

	manifest: {
		name: '__MSG_name__',
		short_name: '__MSG_shortName__',
		description: '__MSG_description__',
		default_locale: 'en',
		minimum_chrome_version: '116',
		permissions: [
			'offscreen',
			'storage',
			'unlimitedStorage',
			'scripting',
			'clipboardWrite',
		],
		host_permissions: ['<all_urls>'],
		action: { default_title: '__MSG_shortName__', default_icon: icons },
		icons,
		content_security_policy: {
			extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'",
		},
		cross_origin_embedder_policy: { value: 'require-corp' },
		cross_origin_opener_policy: { value: 'same-origin' },
		web_accessible_resources: [
			{
				resources: ['fonts/arad.woff2', 'fonts/baloo2.woff2'],
				matches: ['<all_urls>'],
			},
		],
	},
})
