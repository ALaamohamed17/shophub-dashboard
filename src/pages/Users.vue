<template>
  <div class="users-layout">
    <!-- Overlay for mobile -->
    <div v-if="showSidebar && isMobile" class="sidebar-overlay" @click="closeSidebar"></div>

    <!-- Sidebar -->
    <aside class="sidebar" :class="{ 'sidebar-open': showSidebar }">
      <div class="sidebar-header">
        <img class="sidebar-logo" src="/logo.png" alt="ShopHub Logo" />
        <button v-if="isMobile" class="close-btn" @click="closeSidebar">✕</button>
      </div>
      <nav class="nav">
        <button class="nav-item"><el-icon><DataAnalysis /></el-icon><span>Analytics</span></button>
        <button class="nav-item active" @click="$router.push('/users')"><el-icon><UserFilled /></el-icon><span>Users</span></button>
        <button class="nav-item" @click="$router.push('/products')"><el-icon><ShoppingCart /></el-icon><span>Products</span></button>
      </nav>
    </aside>

    <!-- Main content -->
    <main class="main-area">
      <header class="topbar">
        <button class="menu-btn" @click="toggleSidebar">☰</button>
        <div class="spacer"></div>
        <div class="admin-info">
          <div class="admin-avatar">{{ adminInitial }}</div>
          <div class="admin-name-container">
            <span class="admin-name">{{ adminName }}</span>
          </div>
          <span class="expand-icon">
            <MdExpandMore style="font-size: 30px;" />
          </span>
        </div>
      </header>

      <section class="container">
        <div class="page-header">
          <h2 class="title">Users</h2>
          <div class="actions">
            <el-button type="black" @click="$router.push('/adduser')" class="add-user-btn">+ Add user</el-button>
          </div>
        </div>

        <div class="breadcrumb">
          <AkHomeAlt1/>
          <AkChevronRightSmall/>
          <span class="breadcrumb-text">Users</span>
        </div>

        <div class="search-container">
          <BxSearch />
          <input
            type="text"
            placeholder="Search Users"
            v-model="search"
            @keyup="onSearchInput"
            class="search-input"
          />
        </div>

        <!-- Desktop Table -->
        <div class="table-container desktop-table">
          <el-card class="card">
            <el-table :data="paginatedList" style="width: 100%" class="responsive-table">
              <el-table-column prop="name" label="User" min-width="200">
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

              <el-table-column prop="email" label="Email" min-width="200" show-overflow-tooltip />
              <el-table-column prop="role" label="Role" min-width="120" />
            </el-table>
          </el-card>
        </div>

        <!-- Mobile Cards -->
        <div class="mobile-cards">
          <div class="user-card" v-for="user in paginatedList" :key="user.id">
            <div class="user-card-header">
              <div class="avatar">{{ getInitials(user.name) }}</div>
              <div class="user-main-info">
                <div class="name">{{ user.name }}</div>
                <div class="user-id">ID: {{ user.id }}</div>
              </div>
              <div class="role-badge">{{ user.role || 'Customer' }}</div>
            </div>
            <div class="user-card-body">
              <div class="info-row">
                <span class="info-label">Email:</span>
                <span class="info-value">{{ user.email }}</span>
              </div>
            </div>
          </div>
        </div>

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
            :hide-on-single-page="false"
            layout="prev, pager, next"
            class="responsive-pagination"
          />
        </div>
      </section>
    </main>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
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
const showSidebar = ref(false)
const isMobile = ref(false)

// Responsive functionality
const checkScreenSize = () => {
  isMobile.value = window.innerWidth <= 768
  if (!isMobile.value) {
    showSidebar.value = true
  } else {
    showSidebar.value = false
  }
}

const toggleSidebar = () => {
  showSidebar.value = !showSidebar.value
}

const closeSidebar = () => {
  showSidebar.value = false
}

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
  checkScreenSize()
  window.addEventListener('resize', checkScreenSize)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkScreenSize)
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
</script>

<style lang="scss" scoped>
@import "@/styles/main.scss";

.users-layout {
  display: flex;
  min-height: 100vh;
  background: #f5f6f8;
  position: relative;
}

// Sidebar overlay for mobile
.sidebar-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: block;

  @media (min-width: 769px) {
    display: none;
  }
}

// Sidebar styles
aside.sidebar {
  width: 260px;
  background: #fff;
  border-right: 1px solid #e8eaee;
  padding: 24px 10px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  position: fixed;
  height: 100vh;
  top: 0;
  left: 0;
  z-index: 1000;
  transform: translateX(-100%);
  transition: transform 0.3s ease;

  &.sidebar-open {
    transform: translateX(0);
  }

  @media (min-width: 769px) {
    position: static;
    transform: translateX(0);
    height: auto;
    min-height: 100vh;
  }

  .sidebar-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .close-btn {
      background: none;
      border: none;
      font-size: 20px;
      cursor: pointer;
      padding: 5px;
      color: #666;

      @media (min-width: 769px) {
        display: none;
      }
    }
  }

  .sidebar-logo {
    width: 112px;
    height: 54px;
    text-align: center;
  }
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  border: none;
  cursor: pointer;
  text-align: left;
  width: 100%;

  &.active {
    background: #f3f4f6;
    color: var(--primary);
  }

  &:hover {
    background: #f9fafb;
  }
}

// Main area styles
main.main-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;

  @media (min-width: 769px) {
    margin-left: 0;
  }
}

header.topbar {
  height: 64px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-bottom: 1px solid #d1d2d3;
  background: #fff;
  position: sticky;
  top: 0;
  z-index: 100;

  @media (min-width: 769px) {
    padding: 0 24px;
  }

  .menu-btn {
    border: none;
    background: transparent;
    font-size: 20px;
    cursor: pointer;
    padding: 8px;

    @media (min-width: 769px) {
      display: none;
    }
  }

  .spacer {
    flex: 1;
  }

  .admin-info {
    display: flex;
    align-items: center;
    gap: 8px;

    @media (min-width: 481px) {
      gap: 12px;
    }
  }

  .admin-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: #C9C9C9;
    color: #333;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 12px;

    @media (min-width: 481px) {
      width: 36px;
      height: 36px;
      font-size: 14px;
    }
  }

  .admin-name-container {
    margin-right: 20px;

    @media (max-width: 480px) {
      display: none;
    }

    @media (min-width: 481px) {
      margin-right: 50px;
    }
  }

  .admin-name {
    font-size: 14px;

    @media (min-width: 481px) {
      font-size: 16px;
    }
  }

  .expand-icon {
    font-size: 24px !important;

    @media (min-width: 481px) {
      font-size: 30px !important;
    }
  }
}

// Container styles
section.container {
  background: #fff;
  padding: 16px;
  flex: 1;
  overflow-x: hidden;

  @media (min-width: 481px) {
    padding: 20px;
  }

  @media (min-width: 769px) {
    padding: 28px 36px;
  }

  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 18px;
    flex-wrap: wrap;
    gap: 12px;
  }

  .title {
    margin: 0;
    font-weight: 600;
    color: #111827;
    font-size: 20px;

    @media (min-width: 481px) {
      font-size: 24px;
    }
  }

  .add-user-btn {
    background-color: #3a3b3c !important;
    width: auto;
    min-width: 100px;
    height: 36px;
    border-radius: 8px !important;
    color: white !important;
    padding: 0 12px;
    font-size: 14px;

    @media (min-width: 481px) {
      width: 127px;
      height: 40px;
      padding: 0 16px;
    }
  }
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 20px;
  margin-left: 4px;

  @media (min-width: 481px) {
    margin-left: 10px;
    margin-bottom: 30px;
  }

  .breadcrumb-text {
    color: #0000004F;
  }
}

.search-container {
  display: flex;
  align-items: center;
  padding-left: 10px;
  gap: 5px;
  border: 1px solid #0000004F;
  width: 100%;
  max-width: 379px;
  margin-bottom: 20px;
  margin-left: 4px;
  border-radius: 8px;
  height: 40px;
  color: #ccc;

  @media (min-width: 481px) {
    margin-left: 20px;
    margin-bottom: 25px;
  }

  .search-input {
    border: none;
    outline: none;
    flex: 1;
    height: 80%;
    font-size: 14px;
    background: transparent;
  }
}

// Desktop Table
.desktop-table {
  display: block;
  width: 100%;
  margin-bottom: 14px;

  @media (max-width: 768px) {
    display: none;
  }
}

.table-container {
  width: 100%;
  overflow-x: auto;
}

.card {
  padding: 8px;
  background: #fff;
  border-radius: 8px;

  @media (min-width: 481px) {
    padding: 16px;
  }
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 8px;

  @media (min-width: 481px) {
    gap: 12px;
  }

  .avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: #C9C9C9;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #333;
    font-weight: 600;
    font-size: 12px;
    flex-shrink: 0;

    @media (min-width: 481px) {
      width: 36px;
      height: 36px;
      font-size: 14px;
    }
  }

  .user-info {
    min-width: 0;
    flex: 1;

    .name {
      font-weight: 600;
      font-size: 14px;
      word-break: break-word;
    }

    .subtext {
      font-size: 11px;
      color: #806b6b;

      @media (min-width: 481px) {
        font-size: 12px;
      }
    }
  }
}

// Responsive table
.responsive-table {
  min-width: 600px;

  :deep(.el-table__header-wrapper) {
    th {
      font-size: 13px;

      @media (min-width: 481px) {
        font-size: 14px;
      }
    }
  }

  :deep(.el-table__body-wrapper) {
    td {
      font-size: 13px;

      @media (min-width: 481px) {
        font-size: 14px;
      }
    }
  }
}

// Mobile Cards
.mobile-cards {
  display: none;

  @media (max-width: 768px) {
    display: block;
  }
}

.user-card {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  transition: all 0.2s ease;

  &:hover {
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    transform: translateY(-1px);
  }

  &:last-child {
    margin-bottom: 0;
  }
}

.user-card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;

  .avatar {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: #C9C9C9;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-weight: 600;
    font-size: 16px;
    flex-shrink: 0;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .user-main-info {
    flex: 1;
    min-width: 0;

    .name {
      font-weight: 600;
      font-size: 16px;
      color: #111827;
      margin-bottom: 2px;
      word-break: break-word;
    }

    .user-id {
      font-size: 12px;
      color: #6b7280;
      font-weight: 500;
    }
  }

  .role-badge {
    background: linear-gradient(135deg, #3a3b3c 0%, #2d2e30 100%);
    color: #fff;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 500;
    text-transform: capitalize;
    white-space: nowrap;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  }
}

.user-card-body {
  .info-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 0;
    border-top: 1px solid #f3f4f6;

    .info-label {
      font-weight: 600;
      color: #374151;
      font-size: 14px;
      min-width: 50px;
    }

    .info-value {
      color: #6b7280;
      font-size: 14px;
      word-break: break-all;
      flex: 1;
    }
  }
}

// Pagination
.pagination-wrap {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 14px;
  color: #6b7280;
  flex-wrap: wrap;
  gap: 12px;

  .meta {
    font-size: 13px;

    @media (min-width: 481px) {
      font-size: 14px;
    }
  }
}

.responsive-pagination {
  :deep(.el-pagination) {
    .el-pager li {
      min-width: 28px;
      height: 28px;
      line-height: 28px;
      font-size: 12px;

      @media (min-width: 481px) {
        min-width: 32px;
        height: 32px;
        line-height: 32px;
        font-size: 14px;
      }
    }

    .btn-prev,
    .btn-next {
      min-width: 28px;
      height: 28px;
      line-height: 28px;

      @media (min-width: 481px) {
        min-width: 32px;
        height: 32px;
        line-height: 32px;
      }
    }
  }
}

// Mobile-specific adjustments
@media (max-width: 480px) {
  .pagination-wrap {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .actions {
    width: 100%;
  }

  .add-user-btn {
    width: 100% !important;
  }
}</style>
