import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
	history: createWebHashHistory(),
	routes: [
		{ path: '/', redirect: '/armies' },
		{
			path: '/settings',
			component: () => import('./views/SettingsView.vue')
		},
		{
			path: '/armies',
			component: () => import('./views/ArmiesView.vue')
		},
		{
			path: '/deck',
			component: () => import('./views/DeckView.vue')
		}
	]
})

export default router
