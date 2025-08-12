import { createRouter, createWebHistory } from 'vue-router'

// استيراد الصفحات
import Login from '../pages/Login.vue'
import Users from '../pages/Users.vue'
import Products from '../pages/Products.vue'
import AddProduct from '@/pages/AddProduct.vue'
import EditProduct from '@/pages/EditProduct.vue'
import Createproduct from '@/pages/Createproduct.vue'
import Done from '@/pages/Done.vue'
import Adduser from '@/pages/adduser.vue'
const routes = [
  { path: '/', name: 'Login', component: Login },
  { path: '/users', name: 'Users', component: Users },
  { path: '/products', name: 'Products', component: Products },
  { path: '/add-product', component: AddProduct },
  { path: '/edit-product/:id', component: EditProduct, props: true },
  { path: '/create-product', component: Createproduct },
  { path: '/done', component: Done },
  { path: '/adduser', component: Adduser },
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router

