<template>
  <div class="container">

    <div class="stepper">
      <div class="step active">1</div>
      <div class="line"></div>
      <div class="step">2</div>
      <div class="line"></div>
      <div class="step">3</div>
    </div>

    <div class="form-box">
      <h2 class="form-title">Product information</h2>
      <form @submit.prevent="goNext">


        <div class="row">

          <div class="thumbnail-section">
            <label class="label">Thumbnail</label>

            <div class="thumbnail" @click="triggerFileInput">
              <img v-if="imagePreview" :src="imagePreview" alt="Thumbnail" />
              <span v-else class="plus">+</span>
            </div>
            <p class="note">Note: formats: jpg, jpeg, png</p>


            <input
              type="file"
              ref="fileInput"
              accept="image/*"
              class="hidden"
              @change="handleFileUpload"
            />
          </div>

          <div class="info-section">
            <label class="label">Product title</label>
            <input
              v-model="form.title"
              type="text"
              placeholder="e.g. valuable, premium television"
              class="input"
            />

            <label class="label">Slug</label>
            <input
              v-model="form.slug"
              type="text"
              placeholder="Enter slug"
              class="input"
            />

            <label class="label">Category</label>
            <select v-model="form.category" class="input">
              <option value="">Choose category</option>
              <option value="electronics">Electronics</option>
              <option value="clothes">Clothes</option>
            </select>
          </div>
        </div>


        <label class="label">Description</label>
        <textarea
          v-model="form.description"
          placeholder="Type something..."
          class="textarea"
        ></textarea>

     
        <div class="buttons">
          <button type="button" class="cancel">Cancel</button>
          <button
            type="submit"
            class="next"
            :disabled="!isFormValid"
          >
            Next
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, computed, ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const fileInput = ref(null);
const imagePreview = ref(null);

const form = reactive({
  title: "",
  slug: "",
  category: "",
  description: "",
});

const isFormValid = computed(() => {
  return form.title && form.slug && form.category && form.description && imagePreview.value;
});

const goNext = () => {
  if (isFormValid.value) {
    router.push("/create-product");
  }
};

const triggerFileInput = () => {
  fileInput.value.click();
};

const handleFileUpload = (event) => {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      imagePreview.value = e.target.result;
    };
    reader.readAsDataURL(file);
  }
};
</script>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 50px;
  background: white;
  min-height: 100vh;
}

.stepper {
  display: flex;
  align-items: center;
  margin-bottom: 40px;
}

.step {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #e5e7eb;
  color: #6b7280;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: 500;
}

.step.active {
  background: #00ff00;
  color: white;
}

.line {
  width: 80px;
  height: 2px;
  background: #d1d5db;
}

.form-box {
  width: 700px;
  background: white;
  border-radius: 8px;
  padding: 20px 25px;
}

.form-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 15px;
}

.label {
  font-size: 14px;
  font-weight: 500;
  margin-top: 10px;
  display: block;
}

.row {
  display: flex;
  gap: 30px;
  margin-bottom: 15px;
}

.thumbnail-section {
  flex: 0 0 150px;
}

.thumbnail {
  width: 160px;
  height: 160px;
  border: 1px dashed #d1d5db;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  margin-top: 6px;
  overflow: hidden;
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.plus {
  font-size: 28px;
  color: #9ca3af;
}

.note {
  font-size: 12px;
  color: #6b7280;
  margin-top: 4px;
}

.info-section {
  flex: 1;
}

.input, .textarea, select {
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 8px 10px;
  font-size: 14px;
  margin-top: 6px;
  margin-bottom: 10px;
}

.input:focus, .textarea:focus, select:focus {
  border-color: #2563eb;
  outline: none;
  box-shadow: 0 0 0 2px rgba(37,99,235,0.2);
}

.textarea {
  height: 100px;
  resize: none;
}

.buttons {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 10px;
}

.cancel {
  border: 1px solid #d1d5db;
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  color: #374151;
  cursor: pointer;
}

.cancel:hover {
  background: #f9fafb;
}

.next {
  background: #2563eb;
  color: white;
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 14px;
  border: none;
  cursor: pointer;
}

.next:hover {
  background: #1e40af;
}

.next:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.hidden {
  display: none;
}
</style>
