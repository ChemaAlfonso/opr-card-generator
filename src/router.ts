import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
	history: createWebHashHistory(),
	routes: [
		{ path: '/', redirect: '/library' },
		{
			path: '/settings',
			component: () => import('./views/SettingsView.vue')
		},
		{
			path: '/library',
			component: () => import('./views/LibraryView.vue')
		},
		{
			path: '/armies',
			redirect: '/library'
		},
		{
			path: '/deck',
			component: () => import('./views/DeckView.vue')
		}
	]
})

export default router
