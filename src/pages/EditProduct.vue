<template>
  <div class="edit-product-container">
    <div class="edit-product-page">
      <div class="header-section">
        <h2 class="page-title">Edit Product</h2>
        <p class="page-subtitle">Update your product information</p>
      </div>

      <div class="form-container">
        <el-form
          ref="editFormRef"
          :model="form"
          :rules="rules"
          label-width="150px"
          class="edit-product-form"
        >

          <el-form-item label="Product Title" prop="title" class="form-item">
            <el-input
              v-model="form.title"
              placeholder="Enter product title"
              class="custom-input"
            ></el-input>
          </el-form-item>


          <el-form-item label="Price" prop="price" class="form-item">
            <el-input
              type="number"
              v-model.number="form.price"
              placeholder="Enter price"
              class="custom-input"
              :min="0.01"
              step="0.01"
            ></el-input>
          </el-form-item>

      
          <el-form-item class="button-group">
            <el-button @click="cancelEdit" class="cancel-btn">Cancel</el-button>
            <el-button type="primary" @click="updateProduct" class="update-btn">Update Product</el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const router = useRouter()
const route = useRoute()

const editFormRef = ref(null)

const form = ref({
  title: '',
  price: '',
  description: '',
  categoryId: 1,
  images: []
})

const rules = {
  title: [
    { required: true, message: 'Title is required', trigger: 'blur' },
    { min: 3, max: 100, message: 'Title should be 3-100 characters', trigger: 'blur' }
  ],
  price: [
    { required: true, message: 'Price is required', trigger: 'blur' },
    { type: 'number', min: 0.01, message: 'Price must be greater than 0', trigger: 'blur' }
  ]
}


onMounted(async () => {
  try {
    console.log('Fetching product with ID:', route.params.id)

    const response = await axios.get(`https://api.escuelajs.co/api/v1/products/${route.params.id}`)
    const data = response.data

    console.log('Product data:', data)

    form.value.title = data.title || ''
    form.value.price = data.price || 0

    ElMessage.success('Product data loaded successfully!')

  } catch (error) {
    console.error('Fetch error:', error)

    if (error.response?.status === 404) {
      ElMessage.error('Product not found.')
      router.push('/products')
    } else {
      ElMessage.error('Failed to load product data.')
    }
  }
})

const cancelEdit = () => {
  router.push('/products')
}

const updateProduct = () => {
  editFormRef.value.validate(async (valid) => {
    if (valid) {
      try {

        const updateData = {
          title: form.value.title.trim(),
          price: parseInt(form.value.price)
        }

        console.log('Sending data:', updateData)
        console.log('Product ID:', route.params.id)

        const response = await axios.put(
          `https://api.escuelajs.co/api/v1/products/${route.params.id}`,
          updateData,
          {
            headers: {
              'Content-Type': 'application/json'
            }
          }
        )

        console.log('Update successful:', response.data)


        ElMessage.success('Product updated successfully!')

        router.push('/products')

      } catch (error) {
        console.error('Update error:', error)

        if (error.response) {

          console.error('Error response:', error.response.data)
          console.error('Error status:', error.response.status)

          if (error.response.status === 400) {
            ElMessage.error('Invalid data provided. Please check your input.')
          } else if (error.response.status === 404) {
            ElMessage.error('Product not found.')
          } else {
            ElMessage.error(`Server error: ${error.response.status}`)
          }
        } else if (error.request) {

          ElMessage.error('Network error. Please check your connection.')
        } else {

          ElMessage.error('An unexpected error occurred.')
        }
      }
    } else {
      ElMessage.warning('Please fill in all required fields correctly.')
    }
  })
}
</script>

<style scoped>
.edit-product-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.edit-product-page {
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  padding: 40px;
  max-width: 600px;
  width: 100%;
  position: relative;
  overflow: hidden;
}

.edit-product-page::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #666666, #888888, #aaaaaa);
  border-radius: 20px 20px 0 0;
}

.header-section {
  text-align: center;
  margin-bottom: 40px;
  padding-bottom: 20px;
  border-bottom: 2px solid #f0f0f0;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: #2c2c2c;
  margin: 0 0 8px 0;
  letter-spacing: -0.5px;
}

.page-subtitle {
  font-size: 16px;
  color: #6c6c6c;
  margin: 0;
  font-weight: 400;
}

.form-container {
  background: #fafafa;
  border-radius: 15px;
  padding: 30px;
  border: 1px solid #e8e8e8;
}

.edit-product-form {
  max-width: 100%;
}

.form-item {
  margin-bottom: 25px;
}

.form-item :deep(.el-form-item__label) {
  font-weight: 600;
  color: #4a4a4a;
  font-size: 14px;
  letter-spacing: 0.3px;
}

.custom-input :deep(.el-input__wrapper) {
  border-radius: 12px;
  border: 2px solid #e0e0e0;
  transition: all 0.3s ease;
  padding: 12px 16px;
  background-color: #ffffff;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.06);
}

.custom-input :deep(.el-input__wrapper:hover) {
  border-color: #888888;
  box-shadow: 0 0 0 3px rgba(136, 136, 136, 0.1);
}

.custom-input :deep(.el-input__wrapper.is-focus) {
  border-color: #666666;
  box-shadow: 0 0 0 3px rgba(102, 102, 102, 0.15);
}

.custom-input :deep(.el-input__inner) {
  font-size: 15px;
  color: #333333;
  font-weight: 500;
}

.custom-input :deep(.el-input__inner::placeholder) {
  color: #999999;
  font-weight: 400;
}

.button-group {
  margin-top: 40px;
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #e8e8e8;
}

.cancel-btn {
  padding: 12px 30px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 25px;
  border: 2px solid #cccccc;
  background-color: #ffffff;
  color: #666666;
  margin-right: 15px;
  transition: all 0.3s ease;
  letter-spacing: 0.3px;
}

.cancel-btn:hover {
  background-color: #f5f5f5;
  border-color: #999999;
  color: #333333;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.update-btn {
  padding: 12px 30px;
  font-size: 15px;
  font-weight: 600;
  border-radius: 25px;
  background: linear-gradient(135deg, #666666 0%, #888888 100%);
  border: none;
  color: #ffffff;
  transition: all 0.3s ease;
  letter-spacing: 0.3px;
}

.update-btn:hover {
  background: linear-gradient(135deg, #555555 0%, #777777 100%);
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(102, 102, 102, 0.4);
}

.update-btn:active {
  transform: translateY(0);
}

/* Responsive Design */
@media (max-width: 768px) {
  .edit-product-container {
    padding: 10px;
  }

  .edit-product-page {
    padding: 25px;
  }

  .page-title {
    font-size: 26px;
  }

  .form-container {
    padding: 20px;
  }

  .cancel-btn, .update-btn {
    padding: 10px 20px;
    font-size: 14px;
    margin: 5px;
    display: block;
    width: 100%;
  }

  .cancel-btn {
    margin-right: 0;
    margin-bottom: 10px;
  }
}

/* Form validation error styling */
.form-item :deep(.el-form-item__error) {
  color: #888888;
  font-size: 12px;
  font-weight: 500;
  margin-top: 6px;
}

/* Loading state */
.edit-product-form :deep(.is-loading) {
  opacity: 0.7;
  pointer-events: none;
}
</style>
