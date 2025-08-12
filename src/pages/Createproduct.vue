<template>
  <div class="container">

    <div class="stepper">
      <div class="step active">1</div>
      <div class="line active"></div>
      <div class="step active">2</div>
      <div class="line"></div>
      <div class="step">3</div>
    </div>


    <h3>Product Pricing</h3>

    <div class="form-group">
      <label>Pricing plan</label>
      <select v-model="form.plan">
        <option value="">Select plan</option>
        <option value="basic">Basic</option>
        <option value="premium">Premium</option>
      </select>
      <small v-if="errors.plan" class="error">{{ errors.plan }}</small>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>Product price</label>
        <input type="number" placeholder="e.g price from manufacture $200" v-model="form.productPrice" />
        <small v-if="errors.productPrice" class="error">{{ errors.productPrice }}</small>
      </div>
      <div class="form-group">
        <label>Selling price</label>
        <input type="number" placeholder="e.g price you are selling at $400" v-model="form.sellingPrice" />
        <small v-if="errors.sellingPrice" class="error">{{ errors.sellingPrice }}</small>
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>Commission</label>
        <input type="text" v-model="form.commission" readonly />
      </div>
      <div class="form-group">
        <label>Total revenue</label>
        <input type="text" v-model="form.totalRevenue" readonly />
      </div>
    </div>

 
    <div class="buttons">
      <button class="back-btn" @click="$router.push('/add-product')">Back</button>
      <button class="create-btn" @click="createProduct">Create</button>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      form: {
        plan: '',
        productPrice: '',
        sellingPrice: '',
        commission: '100%',
        totalRevenue: '200$'
      },
      errors: {}
    }
  },
  methods: {
    validateForm() {
      this.errors = {};

      if (!this.form.plan) {
        this.errors.plan = "Please select a pricing plan.";
      }
      if (!this.form.productPrice) {
        this.errors.productPrice = "Please enter product price.";
      }
      if (!this.form.sellingPrice) {
        this.errors.sellingPrice = "Please enter selling price.";
      }

      // تحقق من أن سعر البيع أكبر من سعر المنتج
      if (this.form.productPrice && this.form.sellingPrice &&
          Number(this.form.sellingPrice) <= Number(this.form.productPrice)) {
        this.errors.sellingPrice = "Selling price must be greater than product price.";
      }

      return Object.keys(this.errors).length === 0;
    },

    async createProduct() {
      if (!this.validateForm()) {
        return;
      }

      try {
        const res = await fetch('https://api.escuelajs.co/api/v1/products/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: "New Product",
            price: Number(this.form.sellingPrice) || 10,
            description: "A description",
            categoryId: 1,
            images: ["https://placehold.co/600x400"]
          })
        });
        const data = await res.json();
        console.log('Product created:', data);
        alert('Product created successfully!');

        this.$router.push('/done');
      } catch (error) {
        console.error(error);
        alert('Error creating product');
      }
    }
  }
}
</script>

<style scoped>
.container {
  max-width: 600px;
  margin: auto;
  padding: 20px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.stepper {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
}

.step {
  width: 25px;
  height: 25px;
  border-radius: 50%;
  background: #ccc;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.step.active {
  background: #00ff00;
}

.line {
  width: 50px;
  height: 2px;
  background: #ccc;
}

.line.active {
  background: #00ff00;
}

.form-group {
  margin-bottom: 15px;

}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
}

.form-row {
  display: flex;
  align-content: center;
  justify-content: space-evenly;
  gap: 15px;
}

input, select {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

input[readonly] {
  background-color: #C9C9C9;
  cursor: not-allowed;
}

.error {
  color: red;
  font-size: 0.8rem;
}

.buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.back-btn {
  background: white;
  border: 1px solid #ccc;
  padding: 8px 15px;
  border-radius: 4px;
}

.create-btn {
  background: #4e8ef7;
  border: none;
  color: white;
  padding: 8px 15px;
  border-radius: 4px;
}
</style>
