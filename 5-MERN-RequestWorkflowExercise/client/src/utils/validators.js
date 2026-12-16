export const validateRequest = (data) => {
  if (!data.loanType) return "Please select a loan type.";
  if (Number(data.amount) < 10000 || Number(data.amount) > 10000000)
    return "Amount must be between 10000 and 10000000.";
  if (!Number.isInteger(Number(data.tenureMonths)) ||
      Number(data.tenureMonths) < 6 ||
      Number(data.tenureMonths) > 360)
    return "Tenure must be between 6 and 360 months.";
  if (data.purpose.trim().length < 10 || data.purpose.trim().length > 200)
    return "Purpose must be 10–200 characters.";
  return "";
};
