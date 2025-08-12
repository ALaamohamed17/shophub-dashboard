<template>
  <div class="users-layout">
    <!-- Sidebar -->
    <aside class="sidebar">
      <img class="sidebar-logo" src="/logo.png" alt="ShopHub Logo" />
       <nav class="nav">
        <button class="nav-item"><el-icon><DataAnalysis /></el-icon><span>Analytics</span></button>
        <button class="nav-item active" @click="$router.push('/users')"><el-icon><UserFilled /></el-icon><span>Users</span></button>
        <button class="nav-item "  @click="$router.push('/products')" ><el-icon><ShoppingCart /></el-icon><span>Products</span></button>
      </nav>
    </aside>

    <!-- Main content -->
    <main class="main-area">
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

      <section class="container">
        <div class="page-header">
          <h2 class="title">Users</h2>
          <div class="actions"  >
            <el-button type="black"  @click="$router.push('/adduser')" style="background-color: #3a3b3c; width: 127px;height: 40px; border-radius: 8px; color: white;" >+ Add user</el-button>
          </div>
        </div>
    <div class="icons">
        <AkHomeAlt1/>
          <AkChevronRightSmall/> <span style="color: #0000004F;">Users</span>
    </div>

<div style="
  display: flex;
  align-items: center;
  padding-left: 10px;
  gap: 5px;
  border: 1px solid #0000004F;
  width: 379px;
  margin-bottom: 25px;
  margin-left: 20px;
  border-radius: 8px;
  height: 40px;
  color: #ccc;
">
  <BxSearch />
  <input
    type="text"
    placeholder="Search Users"
    @keyup="onSearchInput"
    style=" border: none; outline: none; flex: 1; height: 80%; font-size: 14px; ;"
  />
</div>



        <el-card class="card">
          <el-table :data="paginatedList" style="width: 100%">
            <el-table-column prop="name" label="User" min-width="300">
              <template #default="{ row }">
                <div class="user-cell">
                  <div class="avatar">{{ getInitials(row.name) }}</div>
                  <div class="user-info">
                    <div class="name">{{ row.name }}</div>
                    <div class="subtext">ID: {{ row.id }}</div>
                  </div>
                </div>
              </template>
            </el-table-column>

            <el-table-column prop="email" label="Email" min-width="300" />
            <el-table-column prop="role" label="Role" width="160" />
          </el-table>
        </el-card>

        <div class="pagination-wrap">
          <div class="meta">
            Showing {{ startItem }} - {{ endItem }} from {{ filtered.length }}
          </div>
          <el-pagination
            background
            :page-size="perPage"
            :current-page="page"
            :total="filtered.length"
            @current-change="onPageChange"
          />
        </div>
      </section>
    </main>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { UserFilled, DataAnalysis, ShoppingCart } from '@element-plus/icons-vue'
import { MdExpandMore } from '@kalimahapps/vue-icons';
import { AkHomeAlt1 } from '@kalimahapps/vue-icons';
import { AkChevronRightSmall } from '@kalimahapps/vue-icons';
import { BxSearch } from '@kalimahapps/vue-icons';



interface User {
  id: number
  name: string
  email: string
  role?: string
}

const adminName = 'Baiamat Company'
const adminInitial = adminName.charAt(0).toUpperCase()

const users = ref<User[]>([])
const search = ref('')
const page = ref(1)
const perPage = ref(8)

const fetchUsers = async () => {
  try {
    const res = await axios.get('https://api.escuelajs.co/api/v1/users')
    users.value = res.data.map((u: any) => ({
      id: u.id,
      name: u.name ?? u.email,
      email: u.email,
      role: u.role ?? 'Customer'
    }))
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  fetchUsers()
})

const filtered = computed(() => {
  if (!search.value) return users.value
  return users.value.filter(u =>
    u.name.toLowerCase().includes(search.value.toLowerCase()) ||
    u.email.toLowerCase().includes(search.value.toLowerCase())
  )
})

const startItem = computed(() => (page.value - 1) * perPage.value + 1)
const endItem = computed(() => Math.min(page.value * perPage.value, filtered.value.length))
const paginatedList = computed(() => {
  const start = (page.value - 1) * perPage.value
  return filtered.value.slice(start, start + perPage.value)
})

const onPageChange = (p: number) => { page.value = p }
const onSearchInput = () => { page.value = 1 }

const getInitials = (name = '') => {
  return name ? name.charAt(0).toUpperCase() : 'U'
}

const openAddUser = () => {
 
}
</script>

<style lang="scss" scoped>
@import "@/styles/main.scss";


.users-layout {
  display: flex;
  min-height: 100vh;
  background: #f5f6f8;

  aside.sidebar {
    width: 260px;
    background: #fff;
    border-right: 1px solid #e8eaee;
    padding: 24px 10px;
    display: flex;
    flex-direction: column;
    gap: 18px;

    .sidebar-logo { width: 112px; height: 54px;  text-align: center; }
    .sidebar-nav { display: flex; flex-direction: column; gap: 8px; }
    .sidebar-item {
      width: 56px;
      height: 44px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #6b7280;
      border: none;
      background: transparent;
      cursor: pointer;
      &.active { background: #f3f4f6; color: $primary-color; }
    }
  }
.nav { display:flex; flex-direction:column; gap:8px; }
.nav-item {
  display:flex; align-items:center; gap:10px; padding:10px; border-radius:8px; background:transparent; color:var(--muted); border:none; cursor:pointer;
}
.nav-item.active { background:#f3f4f6; color:var(--primary); }
  main.main-area {
    flex: 1;
    display: flex;
    flex-direction: column;

    header.topbar {
      height: 64px;
      display: flex;
      align-items: center;
      padding: 0 24px;
      border-bottom: 1px solid #d1d2d3;
      background: #fff;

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

    section.container {
    background: #fff;
      padding: 28px 36px;
      .page-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
      .title { margin: 0; font-weight: 600; color: #111827; }
      .card { padding: 16px; background: #fff; border-radius: 8px; }
      .user-cell { display: flex; align-items: center; gap: 12px;
        .avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: #C9C9C9;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #333;
          font-weight: 600;
        }
        .user-info {
          .name { font-weight: 600; }
          .subtext { font-size: 12px; color: #806b6b; }
        }
      }
      .pagination-wrap { display: flex; align-items: center; justify-content: space-between; margin-top: 14px; color: #6b7280; }
    }
  }
}
.icons{
  position: relative;
  left: 10px;
  margin-bottom: 30px;
}
</style>
