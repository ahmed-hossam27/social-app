export const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

// Confirmed directly from the backend's own validation error message:
// password must be 8+ chars with at least one uppercase, one lowercase,
// one number, and one special character (#?!@$%^&*-).
export const PASSWORD_PATTERN = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/;
export const PASSWORD_HINT =
  "8 حروف على الأقل، وتحتوي على حرف كبير وحرف صغير ورقم ورمز خاص (#?!@$%^&*-)";

export const validateSignup = ({ name, email, password, rePassword, dateOfBirth, gender }) => {
  const errors = {};
  if (!name || name.trim().length < 3) errors.name = "الاسم لازم يكون 3 حروف على الأقل";
  if (!email || !isValidEmail(email)) errors.email = "اكتب بريد إلكتروني صحيح";
  if (!password || !PASSWORD_PATTERN.test(password)) errors.password = PASSWORD_HINT;
  if (password !== rePassword) errors.rePassword = "كلمتا السر مش متطابقتين";
  if (!dateOfBirth) errors.dateOfBirth = "اختار تاريخ ميلادك";
  if (!gender) errors.gender = "اختار النوع";
  return errors;
};

export const validateLogin = ({ identifier, password }) => {
  const errors = {};
  if (!identifier) errors.identifier = "اكتب الإيميل أو اليوزرنيم";
  if (!password) errors.password = "اكتب كلمة السر";
  return errors;
};

export const validatePassword = ({ oldPassword, password, rePassword }) => {
  const errors = {};
  if (!oldPassword) errors.oldPassword = "اكتب كلمة السر الحالية";
  if (!password || !PASSWORD_PATTERN.test(password)) errors.password = PASSWORD_HINT;
  if (password !== rePassword) errors.rePassword = "كلمتا السر مش متطابقتين";
  if (password && oldPassword && password === oldPassword)
    errors.password = "كلمة السر الجديدة لازم تختلف عن القديمة";
  return errors;
};

export const hasErrors = (errObj) => Object.keys(errObj).length > 0;
