<template>
  <div class="container">
    <h3 class="title">Create User</h3>

    <form @submit.prevent="createUser">
      <!-- Avatar Upload -->
      <div class="form-section">
        <label>Avatar</label>
        <div class="upload-box" @click="triggerFileInput">
          <input
            ref="fileInput"
            type="file"
            accept="image/*"
            @change="handleFileUpload"
            style="display: none"
          />
          <template v-if="avatarPreview">
            <img :src="avatarPreview" alt="Avatar Preview" />
          </template>
          <template v-else>
            <span class="plus">+</span>
            <p>Upload image</p>
            <small>Formats: jpg, jpeg, png</small>
          </template>
        </div>
      </div>

      <!-- Name -->
      <div class="form-section">
        <label>Name</label>
        <input v-model="name" type="text" placeholder="Enter name" required />
      </div>

      <!-- Email -->
      <div class="form-section">
        <label>Gmail</label>
        <input v-model="email" type="email" placeholder="Enter gmail" required />
      </div>

      <!-- Password -->
      <div class="form-section">
        <label>Password</label>
        <input
          v-model="password"
          type="password"
          placeholder="Enter password"
          required
        />
      </div>

      <!-- Buttons -->
      <div class="buttons">
        <button type="button" class="cancel" @click="goToUsers">Cancel</button>
        <button type="submit" class="create">Create</button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

const name = ref("");
const email = ref("");
const password = ref("");
const avatar = ref(""); // ده اللي هيتخزن فيه لينك الصورة من imgbb
const avatarPreview = ref(null);

const fileInput = ref(null);

// دالة فتح input
const triggerFileInput = () => {
  fileInput.value.click();
};

// دالة رفع الصورة على imgbb
const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch("https://api.imgbb.com/1/upload?key=YOUR_API_KEY", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) throw new Error("Image upload failed");

  const data = await res.json();
  return data.data.url; // URL النهائي للصورة
};

// لما المستخدم يختار صورة
const handleFileUpload = async (event) => {
  const file = event.target.files[0];
  if (file) {
    avatarPreview.value = URL.createObjectURL(file); // للعرض بس
    try {
      avatar.value = await uploadImage(file); // نرفعه ونخزن اللينك
    } catch (err) {
      console.error("Upload error:", err);
      alert("Failed to upload image");
    }
  }
};

// إنشاء المستخدم
const createUser = async () => {
  try {
    const res = await fetch("https://api.escuelajs.co/api/v1/users/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.value,
        email: email.value,
        password: password.value,
        avatar: avatar.value || "https://picsum.photos/800",
      }),
    });

    if (!res.ok) throw new Error("Failed to create user");

    alert("User created successfully!");
    router.push("/users");
  } catch (err) {
    console.error(err);
    alert("Error creating user");
  }
};

// Cancel
const goToUsers = () => {
  router.push("/users");
};
</script>

<style scoped>
.container {
  max-width: 500px;
  margin: 50px auto;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
}

.title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 20px;
  text-align: center;
}

.form-section {
  margin-bottom: 20px;
}

label {
  font-weight: 500;
  display: block;
  margin-bottom: 8px;
}

input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 6px;
}

.upload-box {
  width: 170px;
  height: 170px;
  border: 2px dashed #ccc;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  text-align: center;
  overflow: hidden;
  margin: auto;
}

.upload-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.plus {
  font-size: 28px;
  font-weight: bold;
  color: #999;
}

.buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.cancel {
  background: #ddd;
  padding: 8px 14px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.create {
  background: #3a3b3c;
  color: white;
  padding: 8px 14px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}

.create:hover {
  background: #1d4ed8;
}
</style>
