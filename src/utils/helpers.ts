export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const GST_RATE = 0.18;

export const calculateProductTotal = (quantity: number, rate: number): number => {
  return quantity * rate;
};

export const calculateProductGst = (total: number): number => {
  return total * GST_RATE;
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);
};

export const validateEmail = (email: string): string | null => {
  if (!email.trim()) return 'Email is required';
  if (!EMAIL_REGEX.test(email)) return 'Please enter a valid email address';
  return null;
};
