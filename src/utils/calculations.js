export const GOLD_CARATS = {
  fine: { label: 'Fine Gold', price: 8885.74 },
  23: { label: '23K Gold', price: 8484.29 },
  22: { label: '22K Gold', price: 8108.49 },
  20: { label: '20K Gold', price: 7343.23 },
  19: { label: '19K Gold', price: 6969.15 },
  18: { label: '18K Gold', price: 6608.91 },
  17: { label: '17K Gold', price: 6241.75 },
  16: { label: '16K Gold', price: 5871.90 },
  15: { label: '15K Gold', price: 5494.36 },
  14: { label: '14K Gold', price: 5118.75 },
  13: { label: '13K Gold', price: 4750.59 },
  12: { label: '12K Gold', price: 4389.57 },
  11: { label: '11K Gold', price: 4034.90 },
  10: { label: '10K Gold', price: 3673.83 },
  9: { label: '9K Gold', price: 3295.28 },
  8: { label: '8K Gold', price: 2946.18 },
  7: { label: '7K Gold', price: 2577.87 },
  6: { label: '6K Gold', price: 2209.54 }
};

export const SILVER_TYPES = {
  fine: { label: 'Fine Silver (999)', price: 147.86 },
  958: { label: 'Britannia (958)', price: 141.19 },
  925: { label: 'Sterling (925)', price: 136.33 },
  900: { label: 'Coin (900)', price: 132.64 },
  800: { label: '800 Silver', price: 119.22 }
};

export const validateInput = (value) => {
  const num = Number(value);
  
  if (isNaN(num)) {
    return { valid: false, error: 'Please enter a valid number' };
  }
  
  if (num < 0) {
    return { valid: false, error: 'Value cannot be negative' };
  }
  
  if (num === 0) {
    return { valid: false, error: 'Value must be greater than 0' };
  }
  
  return { valid: true };
};

export const calculateMetalPrice = (data) => {
  const subtotal = (data.rate * data.grams) + data.makingCharge;
  const tax = subtotal * 0.12;
  const total = subtotal + tax;
  
  return {
    subtotal: Math.round(subtotal * 100) / 100,
    tax: Math.round(tax * 100) / 100,
    total: Math.round(total * 100) / 100
  };
};