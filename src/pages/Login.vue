<template lang="pug">
div.login-container
  div.login-box
    img.logo(:src="logo" alt="ShopHub Logo")
    el-form(:model="form" :rules="rules" ref="loginForm" label-position="top" class="login-form")
      el-form-item(label="Email" prop="email")
        el-input(v-model="form.email" placeholder="example@mail.com")

      el-form-item(label="Password" prop="password")
        el-input(v-model="form.password" type="password" placeholder="Enter your password")

      el-button.login-btn(type="primary" @click="onSubmit") Login
</template>

<script lang="ts" setup>
import { reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'


const logo = '/logo.png'


const form = reactive({
  email: '',
  password: ''
})

const rules = {
  email: [
    { required: true, message: 'Email is required', trigger: 'blur' },
    { type: 'email', message: 'Invalid email format', trigger: 'blur' }
  ],
  password: [
    { required: true, message: 'Password is required', trigger: 'blur' },
    { min: 6, message: 'Password must be at least 6 characters', trigger: 'blur' }
  ]
}

const loginForm = ref()
const router = useRouter()

const onSubmit = () => {
  (loginForm.value as any).validate((valid: boolean) => {
    if (valid) {
      if (form.email === 'admin@shop.com' && form.password === '123456') {
        ElMessage.success('Login successful!')
        router.push('/users')
      } else {
        ElMessage.error('Invalid email or password')
      }
    }
  })
}
</script>


<style lang="scss" scoped>
@import "@/styles/main.scss";
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #fff;
}

.login-box {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.logo {
  width: 120px;
  margin-bottom: 20px;
}

.login-form {
  width: 250px;
}

.login-btn {
  width: 100%;
  background-color: #5a00e0; 
  border: none;
}
</style>
