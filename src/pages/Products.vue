<template>
  <div class="products-page">
    <!-- Mobile Overlay -->
    <div
      v-if="sidebarOpen && isMobile"
      class="sidebar-overlay"
      @click="closeSidebar"
    ></div>

    <!-- Sidebar -->
    <aside class="sidebar" :class="{ 'sidebar-open': sidebarOpen }">
      <div class="sidebar-header">
        <img src="/logo.png" alt="ShopHub" class="logo" />
        <button
          v-if="isMobile"
          class="close-btn"
          @click="closeSidebar"
        >
          ✕
        </button>
      </div>
      <nav class="nav">
        <button class="nav-item">
          <el-icon><DataAnalysis /></el-icon>
          <span>Analytics</span>
        </button>
        <button class="nav-item" @click="$router.push('/users')">
          <el-icon><UserFilled /></el-icon>
          <span>Users</span>
        </button>
        <button class="nav-item active" @click="$router.push('/products')">
          <el-icon><ShoppingCart /></el-icon>
          <span>Products</span>
        </button>
      </nav>
    </aside>

    <main class="main">
      <header class="topbar">
        <button class="menu-btn" @click="toggleSidebar">☰</button>
        <div class="spacer"></div>
        <div class="admin-info">
          <div class="admin-avatar">{{ adminInitial }}</div>
          <div class="admin-name-container">
            <span class="admin-name">{{ adminName }}</span>
          </div>
          <span class="expand-icon">
            <MdExpandMore />
          </span>
        </div>
      </header>

      <div class="content-wrapper">
        <header class="header-row">
          <div class="title-block">
            <h2>Products</h2>
            <div class="breadcrumb">
              <AkHomeAlt1/>
              <AkChevronRightSmall/>
              <span class="breadcrumb-current">products</span>
            </div>
          </div>
          <div class="controls-header">
            <el-button
              type="primary"
              @click="$router.push('/add-product')"
              class="add-btn"
            >
              + Add Product
            </el-button>
          </div>
        </header>

        <div class="search-controls">
          <el-input
            v-model="search"
            clearable
            placeholder="Search by title, slug or category"
            class="search-input"
            @input="onSearchInput"
          />
        </div>

        <!-- Desktop/Tablet Table View -->
        <el-card class="table-card desktop-table">
          <el-table
            :data="paginated"
            v-loading="loading"
            element-loading-text="Loading products..."
            style="width: 100%"
          >
            <el-table-column prop="id" label="ID" width="70" />
            <el-table-column label="Product" min-width="260">
              <template #default="{ row }">
                <div class="cell-product">
                  <div class="thumb">
                    <img v-if="row.images && row.images.length" :src="row.images[0]" alt="img" />
                    <div v-else class="thumb-initial">{{ getInitial(row.title) }}</div>
                  </div>
                  <div class="meta">
                    <div class="p-title">{{ row.title }}</div>
                    <div class="p-slug">{{ row.slug || '—' }}</div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="description" label="Description" min-width="280">
              <template #default="{ row }">
                <div class="desc">{{ truncate(row.description, 80) }}</div>
              </template>
            </el-table-column>
            <el-table-column label="Category" width="140">
              <template #default="{ row }">
                <el-tag size="small" type="info">{{ row.category?.name ?? '—' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="price" label="Price" width="110">
              <template #default="{ row }">${{ row.price }}</template>
            </el-table-column>
            <el-table-column prop="creationAt" label="Created" width="140">
              <template #default="{ row }">{{ formatDate(row.creationAt) }}</template>
            </el-table-column>
            <el-table-column label="Actions" width="120" align="center">
              <template #default="{ row }">
                <el-button type="text" @click="viewProduct(row)" style="padding: 0; margin-right: 8px;">
                  <AnOutlinedEye style="color: gray; font-size: 20px;" />
                </el-button>
                <el-dropdown trigger="click">
                  <span class="el-dropdown-link" style="cursor: pointer;">
                    <HuDotsVertical style="margin-top: 5px; font-size: 20px;" />
                  </span>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="openEdit(row)">Edit</el-dropdown-item>
                      <el-dropdown-item divided @click="confirmDelete(row.id)" style="color: red;">
                        Delete
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </template>
            </el-table-column>
          </el-table>

          <div class="table-footer">
            <div class="meta">Showing {{ startItem }} - {{ endItem }} of {{ filtered.length }}</div>
            <el-pagination
              background
              :page-size="perPage"
              :current-page.sync="page"
              :total="filtered.length"
              layout="prev, pager, next"
              @current-change="onPageChange"
            />
          </div>
        </el-card>

        <!-- Mobile Card View -->
        <div class="mobile-cards">
          <div v-if="loading" class="loading-cards">
            <div class="card-skeleton" v-for="i in 3" :key="i"></div>
          </div>
          <div v-else class="cards-grid">
            <div
              v-for="product in paginated"
              :key="product.id"
              class="product-card"
            >
              <div class="card-header">
                <div class="product-thumb">
                  <img v-if="product.images && product.images.length" :src="product.images[0]" alt="img" />
                  <div v-else class="thumb-initial">{{ getInitial(product.title) }}</div>
                </div>
                <div class="card-actions">
                  <el-button type="text" @click="viewProduct(product)" class="action-btn">
                    <AnOutlinedEye />
                  </el-button>
                  <el-dropdown trigger="click">
                    <span class="el-dropdown-link action-btn">
                      <HuDotsVertical />
                    </span>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item @click="openEdit(product)">Edit</el-dropdown-item>
                        <el-dropdown-item divided @click="confirmDelete(product.id)" style="color: red;">
                          Delete
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
              </div>

              <div class="card-content">
                <h3 class="card-title">{{ product.title }}</h3>
                <p class="card-slug" v-if="product.slug">{{ product.slug }}</p>
                <p class="card-description">{{ truncate(product.description, 100) }}</p>

                <div class="card-meta">
                  <div class="meta-item">
                    <span class="label">Category:</span>
                    <el-tag size="small" type="info">{{ product.category?.name ?? '—' }}</el-tag>
                  </div>
                  <div class="meta-item">
                    <span class="label">Price:</span>
                    <span class="price">${{ product.price }}</span>
                  </div>
                  <div class="meta-item">
                    <span class="label">Created:</span>
                    <span class="date">{{ formatDate(product.creationAt) }}</span>
                  </div>
                  <div class="meta-item">
                    <span class="label">ID:</span>
                    <span class="id">{{ product.id }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Mobile Pagination -->
          <div class="mobile-pagination" v-if="!loading">
            <div class="pagination-info">
              Showing {{ startItem }} - {{ endItem }} of {{ filtered.length }}
            </div>
            <el-pagination
              background
              :page-size="perPage"
              :current-page.sync="page"
              :total="filtered.length"
              layout="prev, pager, next"
              @current-change="onPageChange"
              small
            />
          </div>
        </div>
      </div>
    </main>

    <!-- Add Product Dialog -->
    <el-dialog title="Add Product" :visible.sync="addVisible" width="90%" class="product-dialog">
      <el-form :model="addForm" :rules="rules" ref="addFormRef" label-position="top">
        <div class="form-grid">
          <el-form-item label="Thumbnail">
            <div class="thumb-upload" @click="triggerFile('add')">
              <input ref="addFile" type="file" accept="image/*" @change="onFileChange('add')" style="display:none" />
              <template v-if="!addForm.images.length">
                <div class="thumb-empty"><span>+</span></div>
                <div class="hint">Upload a thumbnail</div>
              </template>
              <template v-else>
                <img :src="addForm.images[0]" alt="thumb" />
              </template>
            </div>
          </el-form-item>

          <el-form-item label="Product Title" prop="title">
            <el-input v-model="addForm.title" />
          </el-form-item>

          <el-form-item label="Slug" prop="slug">
            <el-input v-model="addForm.slug" />
          </el-form-item>

          <el-form-item label="Category" prop="categoryId">
            <el-select v-model="addForm.categoryId" placeholder="Select category" style="width: 100%">
              <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
            </el-select>
          </el-form-item>

          <el-form-item label="Description" prop="description" class="desc-full">
            <el-input type="textarea" v-model="addForm.description" rows="4" />
          </el-form-item>

          <el-form-item label="Price" prop="price">
            <el-input-number v-model="addForm.price" :min="0" :controls="false" style="width: 100%" />
          </el-form-item>
        </div>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="addVisible = false">Cancel</el-button>
          <el-button type="primary" @click="submitAdd">Next</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- Edit Product Dialog -->
    <el-dialog title="Edit Product" :visible.sync="editVisible" width="90%" class="product-dialog">
      <el-form :model="editForm" :rules="rules" ref="editFormRef" label-position="top">
        <div class="form-grid">
          <el-form-item label="Thumbnail">
            <div class="thumb-upload" @click="triggerFile('edit')">
              <input ref="editFile" type="file" accept="image/*" @change="onFileChange('edit')" style="display:none" />
              <template v-if="!editForm.images.length">
                <div class="thumb-empty"><span>+</span></div>
                <div class="hint">Upload a thumbnail</div>
              </template>
              <template v-else>
                <img :src="editForm.images[0]" alt="thumb" />
              </template>
            </div>
          </el-form-item>

          <el-form-item label="Product Title" prop="title">
            <el-input v-model="editForm.title" />
          </el-form-item>

          <el-form-item label="Slug" prop="slug">
            <el-input v-model="editForm.slug" />
          </el-form-item>

          <el-form-item label="Category" prop="categoryId">
            <el-select v-model="editForm.categoryId" placeholder="Select category" style="width: 100%">
              <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
            </el-select>
          </el-form-item>

          <el-form-item label="Description" prop="description" class="desc-full">
            <el-input type="textarea" v-model="editForm.description" rows="4" />
          </el-form-item>

          <el-form-item label="Price" prop="price">
            <el-input-number v-model="editForm.price" :min="0" :controls="false" style="width: 100%" />
          </el-form-item>
        </div>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="editVisible = false">Cancel</el-button>
          <el-button type="primary" @click="submitEdit">Save</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import axios from 'axios'
import {
  DataAnalysis,
  UserFilled,
  ShoppingCart,
  Edit,
  Delete
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { MdExpandMore } from '@kalimahapps/vue-icons'
import { AnOutlinedEye } from '@kalimahapps/vue-icons'
import { HuDotsVertical } from '@kalimahapps/vue-icons'
import { AkHomeAlt1 } from '@kalimahapps/vue-icons'
import { AkChevronRightSmall } from '@kalimahapps/vue-icons'

const API = 'https://api.escuelajs.co/api/v1'

// UI state
const loading = ref(false)
const products = ref<any[]>([])
const sidebarOpen = ref(false)
const isMobile = ref(false)

const search = ref('')
const filterCategory = ref<number | null>(null)
const page = ref(1)
const perPage = ref(8)
const adminName = 'Baiamat Company'
const adminInitial = adminName.charAt(0).toUpperCase()

const categories = [
  { id: 1, name: 'Clothes' },
  { id: 2, name: 'Electronics' },
  { id: 3, name: 'Kids' },
  { id: 4, name: 'Others' }
]

const addVisible = ref(false)
const editVisible = ref(false)

const addFormRef = ref()
const editFormRef = ref()

const addForm = reactive({
  title: '',
  slug: '',
  price: 100,
  categoryId: null as number | null,
  description: '',
  images: [] as string[]
})

const editForm = reactive({
  id: 0,
  title: '',
  slug: '',
  price: 100,
  categoryId: null as number | null,
  description: '',
  images: [] as string[]
})

const rules = {
  title: [{ required: true, message: 'Title is required', trigger: 'blur' }],
  price: [{ required: true, message: 'Price is required', trigger: 'blur' }],
  categoryId: [{ required: true, message: 'Category is required', trigger: 'change' }]
}

// Responsive functions
const checkIsMobile = () => {
  isMobile.value = window.innerWidth <= 768
  if (!isMobile.value) {
    sidebarOpen.value = false
  }
}

const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value
}

const closeSidebar = () => {
  sidebarOpen.value = false
}

// Utility functions
const formatDate = (s?: string | number) => {
  if (!s) return '—'
  return new Date(s).toLocaleDateString()
}
const truncate = (s = '', n = 80) => (s.length > n ? s.slice(0, n) + '…' : s)
const getInitial = (s = '') => (s ? s.trim().charAt(0).toUpperCase() : 'P')

const fetchProducts = async () => {
  loading.value = true
  try {
    const res = await axios.get(`${API}/products`)
    products.value = res.data
  } catch (err) {
    console.error(err)
    ElMessage.error('Failed to fetch products')
  } finally {
    loading.value = false
  }
}

// Computed properties
const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return products.value.filter(p => {
    const matchSearch =
      !q ||
      (String(p.title || '').toLowerCase().includes(q)) ||
      (String(p.slug || '').toLowerCase().includes(q)) ||
      (String(p.description || '').toLowerCase().includes(q)) ||
      (String(p.category?.name || '').toLowerCase().includes(q))
    const matchCategory = !filterCategory.value || (p.category && p.category.id === filterCategory.value)
    return matchSearch && matchCategory
  })
})

const startItem = computed(() => (page.value - 1) * perPage.value + 1)
const endItem = computed(() => Math.min(page.value * perPage.value, filtered.value.length))
const paginated = computed(() => {
  const start = (page.value - 1) * perPage.value
  return filtered.value.slice(start, start + perPage.value)
})

// Event handlers
const onPageChange = (p: number) => {
  page.value = p
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

let searchTimeout: any = null
const onSearchInput = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    page.value = 1
  }, 250)
}

// Form functions
const openAdd = () => {
  Object.assign(addForm, { title: '', slug: '', price: 100, categoryId: null, description: '', images: [] })
  addVisible.value = true
}

const triggerFile = (mode: 'add' | 'edit') => {
  const input = mode === 'add' ? addFormRef.value?.$refs?.addFile : editFormRef.value?.$refs?.editFile
  input?.click()
}

const onFileChange = (mode: 'add' | 'edit', e?: Event) => {
  const input = e?.target as HTMLInputElement
  const file = input?.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    if (mode === 'add') addForm.images = [reader.result as string]
    else editForm.images = [reader.result as string]
  }
  reader.readAsDataURL(file)
}

const submitAdd = () => {
  addFormRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    const payload: any = {
      title: addForm.title,
      price: addForm.price,
      description: addForm.description,
      categoryId: addForm.categoryId,
      images: addForm.images
    }
    try {
      await axios.post(`${API}/products/`, payload)
      ElMessage.success('Product created')
      addVisible.value = false
      page.value = 1
      await fetchProducts()
    } catch (err) {
      console.error(err)
      products.value.unshift({
        id: Date.now(),
        title: addForm.title,
        price: addForm.price,
        description: addForm.description,
        category: { id: addForm.categoryId, name: categories.find(c => c.id === addForm.categoryId)?.name ?? 'Custom' },
        images: addForm.images,
        creationAt: new Date().toISOString()
      })
      ElMessage.warning('Product added locally (API may restrict POST).')
      addVisible.value = false
      page.value = 1
    }
  })
}

const openEdit = (p: any) => {
  Object.assign(editForm, {
    id: p.id,
    title: p.title || '',
    slug: p.slug || '',
    price: p.price ?? 0,
    categoryId: p.category?.id ?? null,
    description: p.description || '',
    images: (p.images && p.images.length) ? [...p.images] : []
  })
  editVisible.value = true
}

const submitEdit = () => {
  editFormRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    const payload: any = {
      title: editForm.title,
      price: editForm.price,
      description: editForm.description,
      categoryId: editForm.categoryId,
      images: editForm.images
    }
    try {
      const res = await axios.put(`${API}/products/${editForm.id}`, payload)
      const idx = products.value.findIndex(x => x.id === res.data.id)
      if (idx !== -1) products.value.splice(idx, 1, res.data)
      ElMessage.success('Product updated')
      editVisible.value = false
    } catch (err) {
      console.error(err)
      const idx = products.value.findIndex(x => x.id === editForm.id)
      if (idx !== -1) {
        products.value[idx] = {
          ...products.value[idx],
          title: editForm.title,
          price: editForm.price,
          description: editForm.description,
          images: editForm.images,
          category: { id: editForm.categoryId, name: categories.find(c => c.id === editForm.categoryId)?.name ?? 'Custom' },
          updatedAt: new Date().toISOString()
        }
      }
      ElMessage.warning('Product updated locally (API may restrict PUT).')
      editVisible.value = false
    }
  })
}

const viewProduct = (product: any) => {
  console.log('View product:', product)
  // Implement view logic
}

const confirmDelete = (id: number) => {
  ElMessageBox.confirm('Are you sure you want to delete this product?', 'Delete product', {
    confirmButtonText: 'Delete',
    cancelButtonText: 'Cancel',
    type: 'warning'
  }).then(async () => {
    try {
      await axios.delete(`${API}/products/${id}`)
      products.value = products.value.filter(p => p.id !== id)
      ElMessage.success('Product deleted')
    } catch (err) {
      console.error(err)
      products.value = products.value.filter(p => p.id !== id)
      ElMessage.warning('Product removed locally (API may restrict DELETE).')
    }
  }).catch(() => {})
}

onMounted(() => {
  fetchProducts()
  checkIsMobile()
  window.addEventListener('resize', checkIsMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkIsMobile)
})
</script>

<style scoped lang="scss">
:root {
  --primary: #2563eb;
  --muted: #6b7280;
  --bg: #f9fafb;
  --card: #fff;
  --accent: #5b21b6;
  --border: #e5e7eb;
  --shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}

.products-page {
  display: flex;
  min-height: 100vh;
  background:#fff;
  font-family: Inter, system-ui, Arial, sans-serif;
  position: relative;
}

/* Sidebar Styles */
.sidebar-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 998;
  display: none;

  @media (max-width: 768px) {
    display: block;
  }
}

.sidebar {
  width: 260px;
  background: var(--card);
  border-right: 1px solid rgb(213, 207, 207);
  transition: transform 0.3s ease;
  z-index: 999;

  @media (max-width: 768px) {
    background: #fff;
    position: fixed;
    top: 0;
    left: 0;
    height: 100vh;
    transform: translateX(-100%);
    box-shadow: var(--shadow);

    &.sidebar-open {
      transform: translateX(0);
    }
  }
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid var(--border);
}

.logo {
  width: 120px;
  display: block;
}

.close-btn {
  display: none;
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: var(--muted);

  @media (max-width: 768px) {
    display: block;
  }
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  border: none;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s;

  &:hover {
    background: #f3f4f6;
  }

  &.active {
    background: #f3f4f6;
    color: var(--primary);
  }
}

/* Main Content */
.main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;

  @media (max-width: 768px) {
    width: 100%;
  }
}

.topbar {
  height: 64px;
  display: flex;
  align-items: center;
  padding: 0 24px;
  background: var(--card);
  border-bottom: 1px solid rgb(206, 200, 200);
  position: sticky;
  top: 0;
  z-index: 100;
}

.menu-btn {
  display: none;
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: var(--muted);

  @media (max-width: 768px) {
    display: block;
  }
}

.spacer {
  flex: 1;
}

.admin-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.admin-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #C9C9C9;
  color: #333;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
}

.admin-name-container {
  @media (max-width: 480px) {
    display: none;
  }
}

.admin-name {
  font-weight: 500;
  color: #333;
}

.expand-icon {
  font-size: 24px;
  color: var(--muted);
}

/* Content Wrapper */
.content-wrapper {
  padding: 24px;
  flex: 1;
}

.header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 16px;
  }
}

.title-block h2 {
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 8px 0;
  color: #1f2937;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--muted);
  font-size: 14px;
}

.breadcrumb-current {
  color: var(--muted);
  opacity: 0.6;
}

.controls-header {
  @media (max-width: 768px) {
    width: 100%;
  }
}

.add-btn {
  background-color: #3a3b3c;
  border-color: #3a3b3c;
  color: white;
  height: 40px;
  padding: 0 20px;
  border-radius: 8px;

  @media (max-width: 768px) {
    width: 100%;
  }
}

.search-controls {
  margin-bottom: 24px;
}

.search-input {
  width: 100%;
  max-width: 400px;

  @media (max-width: 768px) {
    max-width: 100%;
  }
}

/* Desktop Table */
.table-card {
  border-radius: 12px;
  box-shadow: var(--shadow);
  border: 1px solid var(--border);

  @media (max-width: 768px) {
    display: none;
  }
}

.desktop-table {
  @media (max-width: 768px) {
    display: none;
  }
}

.cell-product {
  display: flex;
  gap: 12px;
  align-items: center;
}

.thumb {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  overflow: hidden;
  background: #f3f4f6;
  flex-shrink: 0;
}

.thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumb-initial {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #eef2ff;
  color: var(--accent);
  font-weight: 700;
  font-size: 18px;
}

.meta .p-title {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 2px;
}

.p-slug {
  font-size: 12px;
  color: var(--muted);
}

.desc {
  color: var(--muted);
  font-size: 13px;
  line-height: 1.4;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
  color: var(--muted);
  font-size: 14px;

  @media (max-width: 640px) {
    flex-direction: column;
    gap: 12px;
  }
}

/* Mobile Cards */
.mobile-cards {
  display: none;

  @media (max-width: 768px) {
    display: block;
  }
}

.loading-cards {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card-skeleton {
  height: 200px;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
  border-radius: 12px;
}

@keyframes loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.cards-grid {
  display: grid;
  gap: 16px;

  @media (min-width: 480px) {
    grid-template-columns: repeat(2, 1fr);
  }
}

.product-card {
  background: var(--card);
  border-radius: 12px;
  border: 1px solid var(--border);
  box-shadow: var(--shadow);
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
}

.card-header {
  position: relative;
  padding: 16px 16px 0 16px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.product-thumb {
  width: 60px;
  height: 60px;
  border-radius: 10px;
  overflow: hidden;
  background: #f3f4f6;
  flex-shrink: 0;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .thumb-initial {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #eef2ff;
    color: var(--accent);
    font-weight: 700;
    font-size: 20px;
  }
}

.card-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f9fa;
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--muted);
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #e9ecef;
    color: var(--primary);
  }
}

.card-content {
  padding: 16px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 4px 0;
  line-height: 1.3;
}

.card-slug {
  font-size: 12px;
  color: var(--muted);
  margin: 0 0 8px 0;
}

.card-description {
  font-size: 13px;
  color: var(--muted);
  line-height: 1.4;
  margin: 0 0 16px 0;
}

.card-meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.meta-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}

.label {
  color: var(--muted);
  font-weight: 500;
}

.price {
  color: #059669;
  font-weight: 600;
}

.date, .id {
  color: #6b7280;
}

.mobile-pagination {
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
}

.pagination-info {
  color: var(--muted);
  font-size: 14px;
  text-align: center;
}

/* Dialog Styles */
.product-dialog {
  .el-dialog {
    margin: 5vh auto;

    @media (max-width: 768px) {
      margin: 0;
      width: 100% !important;
      height: 100vh;
      border-radius: 0;

      .el-dialog__body {
        max-height: calc(100vh - 120px);
        overflow-y: auto;
      }
    }
  }
}

.form-grid {
  display: grid;
  grid-template-columns: 120px 1fr;
  gap: 16px;
  align-items: start;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}

.desc-full {
  grid-column: 1 / -1;
}

.thumb-upload {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
  cursor: pointer;

  @media (max-width: 768px) {
    flex-direction: row;
    align-items: center;
  }
}

.thumb-empty {
  width: 80px;
  height: 80px;
  border: 2px dashed #d1d5db;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;

  span {
    font-size: 24px;
    color: #9ca3af;
  }
}

.thumb-upload img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
}

.hint {
  font-size: 12px;
  color: var(--muted);
  text-align: center;

  @media (max-width: 768px) {
    text-align: left;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 0 0 0;

  @media (max-width: 768px) {
    flex-direction: column-reverse;

    .el-button {
      width: 100%;
    }
  }
}

/* Responsive Utilities */
@media (max-width: 640px) {
  .content-wrapper {
    padding: 16px;
  }

  .header-row {
    margin-bottom: 16px;
  }

  .title-block h2 {
    font-size: 24px;
  }

  .cards-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .topbar {
    padding: 0 16px;
  }

  .content-wrapper {
    padding: 12px;
  }

  .product-card {
    .card-header, .card-content {
      padding: 12px;
    }
  }
}

/* Element Plus Overrides */
.el-table {
  font-size: 14px;
}

.el-table th {
  background: #f8f9fa;
  font-weight: 600;
}

.el-pagination {
  .el-pager li {
    min-width: 32px;
    height: 32px;
    line-height: 32px;
  }

  .btn-prev, .btn-next {
    min-width: 32px;
    height: 32px;
    line-height: 32px;
  }
}

@media (max-width: 768px) {
  .el-pagination.is-background .el-pager li:not(.disabled).active {
    font-size: 12px;
  }

  .el-pagination.is-background .el-pager li {
    font-size: 12px;
    min-width: 28px;
    height: 28px;
    line-height: 28px;
  }
}

/* Animation Classes */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
