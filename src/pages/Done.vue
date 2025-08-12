<template>
  <div class="container">
    <div class="steps">
      <div class="step active">1</div>
      <div class="line"></div>
      <div class="step active">2</div>
      <div class="line"></div>
      <div class="step active">3</div>
    </div>


   <div class="success-icon">
      <svg viewBox="0 0 52 52" width="50" height="50">
        <circle class="circle" cx="26" cy="26" r="24" fill="none"/>
        <path class="check" fill="none" d="M14 27l7 7 16-16"/>
      </svg>
    </div>


    <h2 class="success-text">You are caught up</h2>
    <p class="sub-text">Product has been created successfully<br>Press "Done" to return back to your dashboard</p>


    <button class="done-btn" @click="$router.push('/products')">Done</button>
  </div>
</template>

<script setup>

</script>

<style scoped>
.container {
  background-color: #fff;
  text-align: center;
  padding: 40px;
  min-height: 100vh;
    display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.title {
  color: #999;
  font-size: 14px;
  text-align: left;
}

.steps {
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 30px 0;
}

.step {
  width: 24px;
  height: 24px;
  background-color: #00ff00;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.line {
  width: 80px;
  height: 3px;
  background-color: #00ff00;
}

.success-icon {
  display: flex;
  justify-content: center;
  margin: 20px 0;
}

.circle {
  stroke: #00ff00;
  stroke-width: 2;
}

.check {
  stroke: #00ff00;
  stroke-width: 4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.success-text {
  color: #00ff00;
  font-size: 20px;
  font-weight: bold;
}

.sub-text {
  color: #00ff00;
  font-size: 10px;
  margin-top: 5px;
}

.done-btn {
  margin-top: 20px;
  padding: 6px 16px;
  background-color: #4a90e2;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
</style>
