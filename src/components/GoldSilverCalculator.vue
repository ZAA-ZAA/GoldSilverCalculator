<template>
  <div class="calculator-container">
    <!-- Metal Selection Screen -->
    <div v-if="!selectedMetal" class="metal-selector">
      <div class="selector-content">
        <h1>💎 Metal Calculator</h1>
        <p>Choose which metal you want to calculate:</p>
        
        <div class="metal-buttons">
          <button @click="selectMetal('gold')" class="metal-btn gold-btn">
            <span class="emoji">💛</span>
            <span class="text">Gold</span>
          </button>
          
          <button @click="selectMetal('silver')" class="metal-btn silver-btn">
            <span class="emoji">🤍</span>
            <span class="text">Silver</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Calculator Screen -->
    <div v-else class="calculator-wrapper">
      <div class="calculator-header">
        <button @click="goBack" class="back-btn">← Back to Metal Selection</button>
        <h1 v-if="selectedMetal === 'gold'" class="title">💛 Gold Calculator</h1>
        <h1 v-else class="title">🤍 Silver Calculator</h1>
      </div>

      <div class="calculator-content">
        <!-- Carat/Type Selection -->
        <div class="carat-section">
          <label>Select {{ selectedMetal === 'gold' ? 'Carat' : 'Type' }}:</label>
          <select v-model="selectedCarat" class="carat-select">
            <option v-if="selectedMetal === 'gold'" value="">-- Select Carat --</option>
            <option v-else value="">-- Select Silver Type --</option>
            
            <template v-if="selectedMetal === 'gold'">
              <option v-for="(carat, key) in goldCarats" :key="key" :value="key">
                {{ carat.label }} (₱{{ carat.price.toLocaleString() }}/g)
              </option>
            </template>
            
            <template v-else>
              <option v-for="(type, key) in silverTypes" :key="key" :value="key">
                {{ type.label }} (₱{{ type.price.toLocaleString() }}/g)
              </option>
            </template>
          </select>
          <span v-if="errors.carat" class="error-text">{{ errors.carat }}</span>
        </div>

        <!-- Calculator Form -->
        <div v-if="selectedCarat" class="metal-section">
          <div class="current-price">
            Current Rate: <strong>₱{{ currentRate.toLocaleString() }}/g</strong>
          </div>

          <div class="form-group">
            <label for="weight">Weight (Grams)</label>
            <div class="input-wrapper">
              <span class="unit">g</span>
              <input
                id="weight"
                v-model.number="formData.grams"
                type="number"
                placeholder="Enter weight in grams"
                min="0"
                step="0.01"
              />
            </div>
            <span v-if="errors.grams" class="error-text">{{ errors.grams }}</span>
          </div>

          <div class="form-group">
            <label for="charge">Making Charge (Optional)</label>
            <div class="input-wrapper">
              <span class="currency">₱</span>
              <input
                id="charge"
                v-model.number="formData.makingCharge"
                type="number"
                placeholder="0"
                min="0"
                step="0.01"
              />
            </div>
            <span v-if="errors.makingCharge" class="error-text">{{ errors.makingCharge }}</span>
          </div>

          <button @click="calculate" class="calculate-btn">
            Calculate Total Price
          </button>

          <!-- Result -->
          <div v-if="result" class="result-box">
            <div class="result-row">
              <span class="result-label">Weight:</span>
              <span class="result-value">{{ formData.grams }}g</span>
            </div>
            <div class="result-row">
              <span class="result-label">Rate per Gram:</span>
              <span class="result-value">₱{{ currentRate.toLocaleString() }}</span>
            </div>
            <div class="result-row">
              <span class="result-label">Metal Cost:</span>
              <span class="result-value">₱{{ (currentRate * formData.grams).toLocaleString(undefined, { maximumFractionDigits: 2 }) }}</span>
            </div>
            <div class="result-row" v-if="formData.makingCharge > 0">
              <span class="result-label">Making Charge:</span>
              <span class="result-value">₱{{ formData.makingCharge.toLocaleString(undefined, { maximumFractionDigits: 2 }) }}</span>
            </div>
            <div class="result-row">
              <span class="result-label">Subtotal:</span>
              <span class="result-value">₱{{ result.subtotal.toLocaleString(undefined, { maximumFractionDigits: 2 }) }}</span>
            </div>
            <div class="result-row tax-row">
              <span class="result-label">Tax (12%):</span>
              <span class="result-value tax">₱{{ result.tax.toLocaleString(undefined, { maximumFractionDigits: 2 }) }}</span>
            </div>
            <div class="result-row total-row">
              <span class="result-label">Total Price:</span>
              <span class="result-value total">₱{{ result.total.toLocaleString(undefined, { maximumFractionDigits: 2 }) }}</span>
            </div>
          </div>
        </div>

        <div v-else class="select-prompt">
          <p>👆 Please select a {{ selectedMetal === 'gold' ? 'carat' : 'type' }} to continue</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { GOLD_CARATS, SILVER_TYPES, validateInput, calculateMetalPrice } from '../utils/calculations';

// State
const selectedMetal = ref(null);
const selectedCarat = ref('');
const formData = ref({
  grams: 0,
  makingCharge: 0
});

const errors = ref({
  carat: '',
  grams: '',
  makingCharge: ''
});

const result = ref(null);

// Computed
const goldCarats = computed(() => GOLD_CARATS);
const silverTypes = computed(() => SILVER_TYPES);

const currentRate = computed(() => {
  if (selectedMetal.value === 'gold') {
    return GOLD_CARATS[selectedCarat.value]?.price || 0;
  } else {
    return SILVER_TYPES[selectedCarat.value]?.price || 0;
  }
});

// Methods
const selectMetal = (metal) => {
  selectedMetal.value = metal;
  selectedCarat.value = '';
  resetForm();
};

const goBack = () => {
  selectedMetal.value = null;
  selectedCarat.value = '';
  resetForm();
  result.value = null;
};

const resetForm = () => {
  formData.value = { grams: 0, makingCharge: 0 };
  errors.value = { carat: '', grams: '', makingCharge: '' };
  result.value = null;
};

const validateForm = () => {
  let isValid = true;
  errors.value = { carat: '', grams: '', makingCharge: '' };

  if (!selectedCarat.value) {
    errors.value.carat = 'Please select a ' + (selectedMetal.value === 'gold' ? 'carat' : 'type');
    isValid = false;
  }

  const gramsValidation = validateInput(formData.value.grams);
  if (!gramsValidation.valid) {
    errors.value.grams = gramsValidation.error || '';
    isValid = false;
  }

  const chargeValidation = validateInput(formData.value.makingCharge || 0);
  if (!chargeValidation.valid && formData.value.makingCharge > 0) {
    errors.value.makingCharge = chargeValidation.error || '';
    isValid = false;
  }

  return isValid;
};

const calculate = () => {
  if (validateForm()) {
    const data = {
      rate: currentRate.value,
      grams: formData.value.grams,
      makingCharge: formData.value.makingCharge
    };
    result.value = calculateMetalPrice(data);
  }
};
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.calculator-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

/* Metal Selector */
.metal-selector {
  width: 100%;
  max-width: 600px;
}

.selector-content {
  background: white;
  border-radius: 20px;
  padding: 50px 30px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  text-align: center;
}

.selector-content h1 {
  font-size: 32px;
  color: #333;
  margin-bottom: 15px;
}

.selector-content p {
  font-size: 16px;
  color: #666;
  margin-bottom: 40px;
}

.metal-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.metal-btn {
  padding: 30px;
  border: 2px solid #e0e0e0;
  border-radius: 15px;
  background: white;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 16px;
  font-weight: 600;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.metal-btn:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
}

.metal-btn .emoji {
  font-size: 40px;
}

.metal-btn.gold-btn {
  border-color: #ffd700;
  color: #d4a574;
}

.metal-btn.gold-btn:hover {
  background: linear-gradient(135deg, #fff8f0 0%, #fffef5 100%);
}

.metal-btn.silver-btn {
  border-color: #c0c0c0;
  color: #a8a9ad;
}

.metal-btn.silver-btn:hover {
  background: linear-gradient(135deg, #f8f8f8 0%, #fafafa 100%);
}

/* Calculator */
.calculator-wrapper {
  width: 100%;
  max-width: 800px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

.calculator-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 30px;
  color: white;
  position: relative;
}

.back-btn {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  margin-bottom: 15px;
  display: block;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.title {
  font-size: 28px;
  margin: 0;
}

.calculator-content {
  padding: 40px;
}

.carat-section {
  margin-bottom: 30px;
}

.carat-section label {
  display: block;
  font-weight: 600;
  color: #333;
  margin-bottom: 10px;
  font-size: 15px;
}

.carat-select {
  width: 100%;
  padding: 12px 15px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 15px;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.3s ease;
}

.carat-select:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.select-prompt {
  text-align: center;
  padding: 40px;
  color: #999;
  font-size: 16px;
}

.metal-section {
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.current-price {
  background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%);
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 25px;
  font-weight: 600;
  color: #333;
  border-left: 4px solid #667eea;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
  font-size: 14px;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.currency,
.unit {
  position: absolute;
  left: 12px;
  font-weight: 600;
  color: #667eea;
  font-size: 15px;
}

input[type='number'] {
  width: 100%;
  padding: 12px 12px 12px 40px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 15px;
  transition: all 0.3s ease;
  font-family: inherit;
}

input[type='number']:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

input[type='number']::placeholder {
  color: #bbb;
}

.error-text {
  display: block;
  color: #e74c3c;
  font-size: 13px;
  margin-top: 5px;
  font-weight: 500;
}

.calculate-btn {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 20px;
}

.calculate-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
}

.calculate-btn:active {
  transform: translateY(0);
}

.result-box {
  margin-top: 30px;
  padding: 25px;
  background: linear-gradient(135deg, #f0f4ff 0%, #f5f0ff 100%);
  border-radius: 12px;
  border-left: 4px solid #667eea;
  animation: slideIn 0.3s ease;
}

.result-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  font-size: 15px;
}

.result-row.total-row {
  border-bottom: none;
  padding-top: 15px;
  border-top: 2px solid rgba(102, 126, 234, 0.2);
  margin-top: 10px;
}

.result-row.tax-row {
  color: #e74c3c;
}

.result-label {
  font-weight: 600;
  color: #555;
}

.result-value {
  font-weight: 700;
  color: #333;
}

.result-value.tax {
  color: #e74c3c;
}

.result-value.total {
  font-size: 18px;
  color: #667eea;
}

@media (max-width: 600px) {
  .selector-content {
    padding: 30px 20px;
  }

  .selector-content h1 {
    font-size: 24px;
  }

  .metal-buttons {
    grid-template-columns: 1fr;
  }

  .calculator-header {
    padding: 20px;
  }

  .calculator-content {
    padding: 20px;
  }

  .title {
    font-size: 22px;
  }
}
</style>