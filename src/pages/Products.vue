<template>
  <div class="products-page">
    <aside class="sidebar">
      <img src="/logo.png" alt="ShopHub" class="logo" />
      <nav class="nav">
        <button class="nav-item"><el-icon><DataAnalysis /></el-icon><span>Analytics</span></button>
        <button class="nav-item" @click="$router.push('/users')"><el-icon><UserFilled /></el-icon><span>Users</span></button>
        <button class="nav-item active"  @click="$router.push('/products')" ><el-icon><ShoppingCart /></el-icon><span>Products</span></button>
      </nav>
    </aside>
    <main class="main">
       <header class="topbar">
        <button class="menu-btn">☰</button>
        <div class="spacer"></div>
        <div class="admin-info">
          <div class="admin-avatar">{{ adminInitial }}</div>
         <div style="margin-right: 50px;">
           <span class="admin-name">{{ adminName }}</span>
         </div>
<span >
  <MdExpandMore style="font-size: 30px;" />
</span>


        </div>
      </header>
      <header class="header-row">
        <div class="title-block">
          <h2 style="margin-top: 25px; margin-left: 20px; font-size: 25px;">Products</h2>
               <div class="icons" style="margin-top: 27px;  margin-left: 25px;">
        <AkHomeAlt1/>
          <AkChevronRightSmall/> <span style="color: #0000004F;">products</span>
    </div>

        </div>

        <div class="controls">

          <el-button type="black" @click="$router.push('/add-product')" style="background-color: #3a3b3c; width: 127px;height: 40px; border-radius: 8px; color: white;">+ Add Product</el-button>

        </div>

      </header>
      <div class="controls">
           <el-input
           style=" width: 379px; height: 40px; margin-bottom: 25px;
  margin-left: 50px; margin-top: -15px;
  border-radius: 8px; border: 1px solid #0000004F; outline: none;"
            v-model="search"
            clearable
            placeholder="Search by title, slug or category"
            class="search"
            @input="onSearchInput"
          />
      </div>

      <el-card class="card">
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
    <el-button
      type="text"
      @click="viewProduct(row)"
      style="padding: 0; margin-right: 8px;"
    >
      <AnOutlinedEye style="color: gray; font-size: 20px;" />
    </el-button>

    <el-dropdown trigger="click">
      <span class="el-dropdown-link" style="cursor: pointer;">
        <HuDotsVertical style="margin-top: 5px; font-size: 20px;" />
      </span>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item @click="$router.push('/edit-product/:id')" >Edit</el-dropdown-item>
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
    </main>

    <el-dialog title="Add Product" :visible.sync="addVisible" width="560px">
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
            <el-select v-model="addForm.categoryId" placeholder="Select category">
              <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
            </el-select>
          </el-form-item>

          <el-form-item label="Description" prop="description" class="desc-full">
            <el-input type="textarea" v-model="addForm.description" rows="4" />
          </el-form-item>

          <el-form-item label="Price" prop="price">
            <el-input-number v-model="addForm.price" :min="0" :controls="false" />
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

    <el-dialog title="Edit Product" :visible.sync="editVisible" width="560px">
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
            <el-select v-model="editForm.categoryId" placeholder="Select category">
              <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
            </el-select>
          </el-form-item>

          <el-form-item label="Description" prop="description" class="desc-full">
            <el-input type="textarea" v-model="editForm.description" rows="4" />
          </el-form-item>

          <el-form-item label="Price" prop="price">
            <el-input-number v-model="editForm.price" :min="0" :controls="false" />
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
import { ref, reactive, computed, onMounted } from 'vue'
import axios from 'axios'
import {
  DataAnalysis,
  UserFilled,
  ShoppingCart,
  Edit,
  Delete
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { MdExpandMore } from '@kalimahapps/vue-icons';
import { AnOutlinedEye } from '@kalimahapps/vue-icons';
import { HuDotsVertical } from '@kalimahapps/vue-icons';
import { AkHomeAlt1 } from '@kalimahapps/vue-icons';
import { AkChevronRightSmall } from '@kalimahapps/vue-icons';

const API = 'https://api.escuelajs.co/api/v1'

// UI state
const loading = ref(false)
const products = ref<any[]>([])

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


const openAdd = () => {
  Object.assign(addForm, { title: '', slug: '', price: 100, categoryId: null, description: '', images: [] })
  addVisible.value = true
}
const triggerFile = (mode: 'add' | 'edit') => {
  if (mode === 'add') (refs.addFile as HTMLInputElement | undefined)?.click()
  else (refs.editFile as HTMLInputElement | undefined)?.click()
}

const refs: any = {}
const onFileChange = (mode: 'add' | 'edit', e?: Event) => {
  const input = mode === 'add' ? refs.addFile : refs.editFile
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
  ;(addFormRef.value as any).validate(async (valid: boolean) => {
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
  ;(editFormRef.value as any).validate(async (valid: boolean) => {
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

// delete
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
  }).catch(() => {

  })
}

onMounted(() => {
  fetchProducts()
})
</script>

<style scoped lang="scss">
@import "@/styles/main.scss";
:root{
  --primary: #2563eb;
  --muted: #6b7280;
  --bg: #f9fafb;
  --card: #fff;
  --accent: #5b21b6;
}

.products-page {
  display: flex;
  min-height: 100vh;
  background: var(--card);
  font-family: Inter, system-ui, Arial, sans-serif;
}


.sidebar {
  width: 260px;
  background: #fff;
  padding: 20px;
  border-right: 1px solid #e6e9ef;
}
.logo { width: 120px; display:block; margin-bottom: 18px; }
.nav { display:flex; flex-direction:column; gap:8px; }
.nav-item {
  display:flex; align-items:center; gap:10px; padding:10px; border-radius:8px; background:transparent; color:var(--muted); border:none; cursor:pointer;
}
.nav-item.active { background:#f3f4f6; color:var(--primary); }


.main {
  flex:1; padding: 24px;
}
.header-row {
  display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:12px;
}
.title-block h2 { margin:0; font-size:20px; }
.subtitle { margin:6px 0 0; color:var(--muted); font-size:13px; }

.controls { display:flex; gap:12px; align-items:center; }
.search { width:320px; }
.filter { min-width:160px; }


.card { padding: 16px; border-radius:10px; background:var(--card); box-shadow:none; }
.cell-product { display:flex; gap:12px; align-items:center; }
.thumb { width:56px; height:56px; display:flex; align-items:center; justify-content:center; border-radius:8px; overflow:hidden; background:#f3f4f6; }
.thumb img { width:100%; height:100%; object-fit:cover; }
.thumb-initial { width:56px; height:56px; display:flex; align-items:center; justify-content:center; background:#eef2ff; color:var(--accent); font-weight:700; border-radius:8px; }
.meta .p-title { font-weight:600; }
.p-slug { font-size:12px; color:var(--muted); }

.desc { color:var(--muted); font-size:13px; }
  main.main {
    flex: 1;
    display: flex;
    flex-direction: column;

    header.topbar {
      height: 65px;
      display: flex;
      align-items: center;
      padding: 0 24px;
      border-bottom: 1px solid #eef0f3;
      background: #fff;
      margin-top: -23px;
      margin-left: -23px;

      .menu-btn { border: none; background: transparent; font-size: 20px; }
      .spacer { flex: 1; }
      .admin-info { display: flex; align-items: center; gap: 12px; }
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
    }
   }

.table-footer { display:flex; justify-content:space-between; align-items:center; margin-top:12px; color:var(--muted); }


.thumb-upload { display:flex; gap:12px; align-items:center; }
.thumb-upload .thumb-empty { width:96px; height:96px; border:2px dashed #d1d5db; border-radius:8px; display:flex; align-items:center; justify-content:center; cursor:pointer; }
.thumb-upload .thumb-empty span { font-size:28px; color:#9ca3af; }
.thumb-upload img { width:96px; height:96px; object-fit:cover; border-radius:6px; }


.form-grid { display:grid; grid-template-columns: 120px 1fr; gap:12px; align-items:start; }
.form-grid .desc-full { grid-column: 1 / -1; }
.form-grid el-form-item { margin-bottom: 8px; }

.dialog-footer { display:flex; justify-content:flex-end; gap:10px; padding: 10px 0; }

@media (max-width: 900px) {
  .sidebar { display:none; }
  .search { width:100%; }
  .controls { flex-direction:column; align-items:stretch; }
  .form-grid { grid-template-columns: 1fr; }
}
.icons{
  position: relative;
  left: 10px;
  margin-bottom: 30px;
}
</style>
