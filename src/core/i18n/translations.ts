export type SupportedLanguage = "pt" | "en";

export type TranslationKey =
  | "auth.signIn.success"
  | "auth.signIn.welcomeTitle"
  | "auth.signIn.subtitle"
  | "auth.signIn.emailLabel"
  | "auth.signIn.passwordLabel"
  | "auth.signIn.passwordPlaceholder"
  | "auth.signIn.forgotPassword"
  | "auth.signIn.loginButton"
  | "auth.signIn.orContinueWith"
  | "auth.signIn.noAccount"
  | "auth.signIn.signUp"
  | "auth.signUp.passwordsDoNotMatch"
  | "auth.signUp.success"
  | "auth.signUp.title"
  | "auth.signUp.subtitle"
  | "auth.signUp.fullNameLabel"
  | "auth.signUp.passwordLabel"
  | "auth.signUp.passwordPlaceholder"
  | "auth.signUp.confirmPasswordLabel"
  | "auth.signUp.confirmPasswordPlaceholder"
  | "auth.signUp.button"
  | "auth.signUp.alreadyHaveAccount"
  | "auth.signUp.signIn"
  | "auth.forgotPassword.title"
  | "auth.forgotPassword.subtitle"
  | "auth.forgotPassword.sendCode"
  | "auth.forgotPassword.rememberedPassword"
  | "auth.forgotPassword.backToSignIn"
  | "auth.forgotPassword.codeSentSuccess"
  | "auth.forgotPasswordCode.title"
  | "auth.forgotPasswordCode.subtitle"
  | "auth.forgotPasswordCode.accessibilityLabel"
  | "auth.forgotPasswordCode.notReceivedCode"
  | "auth.forgotPasswordCode.resendIn"
  | "auth.forgotPasswordCode.resend"
  | "auth.forgotPasswordCode.validate"
  | "auth.forgotPasswordCode.codeValidatedSuccess"
  | "auth.resetPassword.passwordsDoNotMatch"
  | "auth.resetPassword.success"
  | "auth.resetPassword.title"
  | "auth.resetPassword.subtitle"
  | "auth.resetPassword.newPasswordLabel"
  | "auth.resetPassword.newPasswordPlaceholder"
  | "auth.resetPassword.confirmPasswordLabel"
  | "auth.resetPassword.confirmPasswordPlaceholder"
  | "auth.resetPassword.button"
  | "auth.resetPassword.rememberedPassword"
  | "auth.resetPassword.backToSignIn"
  | "onboarding.badge"
  | "onboarding.slide1.title"
  | "onboarding.slide1.description"
  | "onboarding.slide2.title"
  | "onboarding.slide2.description"
  | "onboarding.slide3.title"
  | "onboarding.slide3.description"
  | "onboarding.slide3.quote"
  | "onboarding.cta.getStarted"
  | "onboarding.cta.continue"
  | "onboarding.cta.skip"
  | "lists.section.title"
  | "lists.section.viewAll"
  | "lists.section.empty"
  | "preferences.option.vegetarian"
  | "preferences.option.lowCarb"
  | "preferences.option.budgetFriendly"
  | "preferences.option.glutenFree"
  | "preferences.option.keto"
  | "preferences.option.highProtein"
  | "preferences.option.dairyFree"
  | "preferences.option.vegan";

type TranslationTable = Record<TranslationKey, string>;

export const translations: Record<SupportedLanguage, TranslationTable> = {
  en: {
    "auth.signIn.success": "Login completed successfully!",
    "auth.signIn.welcomeTitle": "Welcome Back",
    "auth.signIn.subtitle": "Sign in to continue your meal planning.",
    "auth.signIn.emailLabel": "Email Address",
    "auth.signIn.passwordLabel": "Password",
    "auth.signIn.passwordPlaceholder": "Enter your password",
    "auth.signIn.forgotPassword": "Forgot Password?",
    "auth.signIn.loginButton": "Log In",
    "auth.signIn.orContinueWith": "Or continue with",
    "auth.signIn.noAccount": "Don't have an account?",
    "auth.signIn.signUp": "Sign Up",
    "auth.signUp.passwordsDoNotMatch": "Passwords do not match.",
    "auth.signUp.success": "Account created successfully!",
    "auth.signUp.title": "Create Account",
    "auth.signUp.subtitle": "Sign up to start your meal planning journey.",
    "auth.signUp.fullNameLabel": "Full Name",
    "auth.signUp.passwordLabel": "Password",
    "auth.signUp.passwordPlaceholder": "Enter your password",
    "auth.signUp.confirmPasswordLabel": "Confirm Password",
    "auth.signUp.confirmPasswordPlaceholder": "Confirm your password",
    "auth.signUp.button": "Sign Up",
    "auth.signUp.alreadyHaveAccount": "Already have an account?",
    "auth.signUp.signIn": "Sign In",
    "auth.forgotPassword.title": "Forgot Password",
    "auth.forgotPassword.subtitle":
      "Enter your email and we'll send an 8-digit code to reset your password.",
    "auth.forgotPassword.sendCode": "Send code",
    "auth.forgotPassword.rememberedPassword": "Remembered your password?",
    "auth.forgotPassword.backToSignIn": "Back to sign in",
    "auth.forgotPassword.codeSentSuccess":
      "We sent an 8-digit code to your email.",
    "auth.forgotPasswordCode.title": "Enter verification code",
    "auth.forgotPasswordCode.subtitle":
      "Check your email for the 8-digit code we sent. The code expires in 30 minutes.",
    "auth.forgotPasswordCode.accessibilityLabel": "8-digit code",
    "auth.forgotPasswordCode.notReceivedCode": "Didn't receive the code?",
    "auth.forgotPasswordCode.resendIn": "Resend in {{seconds}}s",
    "auth.forgotPasswordCode.resend": "Resend",
    "auth.forgotPasswordCode.validate": "Validate",
    "auth.forgotPasswordCode.codeValidatedSuccess":
      "Code validated! Set your new password.",
    "auth.resetPassword.passwordsDoNotMatch": "Passwords do not match.",
    "auth.resetPassword.success":
      "Password updated! Sign in with your new password.",
    "auth.resetPassword.title": "New password",
    "auth.resetPassword.subtitle":
      "Choose a new password (between 6 and 8 characters).",
    "auth.resetPassword.newPasswordLabel": "New password",
    "auth.resetPassword.newPasswordPlaceholder": "Enter new password",
    "auth.resetPassword.confirmPasswordLabel": "Confirm password",
    "auth.resetPassword.confirmPasswordPlaceholder": "Re-enter new password",
    "auth.resetPassword.button": "Reset password",
    "auth.resetPassword.rememberedPassword": "Remembered your password?",
    "auth.resetPassword.backToSignIn": "Back to sign in",
    "onboarding.badge": "FEATURE HIGHLIGHT",
    "onboarding.slide1.title": "Smart Grocery Lists in Seconds",
    "onboarding.slide1.description":
      "Create your shopping list effortlessly. Just type, and we organize everything by aisle.",
    "onboarding.slide2.title": "From Bag to Bowl",
    "onboarding.slide2.description":
      "Mark what you bought, and our AI instantly creates recipes based on your actual ingredients.",
    "onboarding.slide3.title": "Your Week, Organized",
    "onboarding.slide3.description":
      "We've got the planning covered. No more stressing about what to cook tonight.",
    "onboarding.slide3.quote":
      "\"It's like having a personal chef who knows exactly what's in your fridge.\"",
    "onboarding.cta.getStarted": "Get Started",
    "onboarding.cta.continue": "Continue",
    "onboarding.cta.skip": "Skip",
    "lists.section.title": "Grocery Lists",
    "lists.section.viewAll": "View All",
    "lists.section.empty": "No grocery lists yet.",
    "preferences.option.vegetarian": "Vegetarian",
    "preferences.option.lowCarb": "Low Carb",
    "preferences.option.budgetFriendly": "Budget Friendly",
    "preferences.option.glutenFree": "Gluten Free",
    "preferences.option.keto": "Keto",
    "preferences.option.highProtein": "High Protein",
    "preferences.option.dairyFree": "Dairy Free",
    "preferences.option.vegan": "Vegan",
  },
  pt: {
    "auth.signIn.success": "Login realizado com sucesso!",
    "auth.signIn.welcomeTitle": "Bem-vindo de volta",
    "auth.signIn.subtitle":
      "Entre para continuar seu planejamento de refeições.",
    "auth.signIn.emailLabel": "E-mail",
    "auth.signIn.passwordLabel": "Senha",
    "auth.signIn.passwordPlaceholder": "Digite sua senha",
    "auth.signIn.forgotPassword": "Esqueceu a senha?",
    "auth.signIn.loginButton": "Entrar",
    "auth.signIn.orContinueWith": "Ou continue com",
    "auth.signIn.noAccount": "Ainda não tem conta?",
    "auth.signIn.signUp": "Criar conta",
    "auth.signUp.passwordsDoNotMatch": "As senhas não coincidem.",
    "auth.signUp.success": "Conta criada com sucesso!",
    "auth.signUp.title": "Criar conta",
    "auth.signUp.subtitle":
      "Cadastre-se para começar sua jornada de planejamento de refeições.",
    "auth.signUp.fullNameLabel": "Nome completo",
    "auth.signUp.passwordLabel": "Senha",
    "auth.signUp.passwordPlaceholder": "Digite sua senha",
    "auth.signUp.confirmPasswordLabel": "Confirmar senha",
    "auth.signUp.confirmPasswordPlaceholder": "Confirme sua senha",
    "auth.signUp.button": "Criar conta",
    "auth.signUp.alreadyHaveAccount": "Já tem uma conta?",
    "auth.signUp.signIn": "Entrar",
    "auth.forgotPassword.title": "Esqueci minha senha",
    "auth.forgotPassword.subtitle":
      "Digite seu e-mail e enviaremos um código de 8 dígitos para redefinir sua senha.",
    "auth.forgotPassword.sendCode": "Enviar código",
    "auth.forgotPassword.rememberedPassword": "Lembrou a senha?",
    "auth.forgotPassword.backToSignIn": "Voltar ao login",
    "auth.forgotPassword.codeSentSuccess":
      "Enviamos um código de 8 dígitos para seu e-mail.",
    "auth.forgotPasswordCode.title": "Digite o código de verificação",
    "auth.forgotPasswordCode.subtitle":
      "Verifique seu e-mail com o código de 8 dígitos que enviamos. O código expira em 30 minutos.",
    "auth.forgotPasswordCode.accessibilityLabel": "Código de 8 dígitos",
    "auth.forgotPasswordCode.notReceivedCode": "Não recebeu o código?",
    "auth.forgotPasswordCode.resendIn": "Reenviar em {{seconds}}s",
    "auth.forgotPasswordCode.resend": "Reenviar",
    "auth.forgotPasswordCode.validate": "Validar",
    "auth.forgotPasswordCode.codeValidatedSuccess":
      "Código validado! Defina sua nova senha.",
    "auth.resetPassword.passwordsDoNotMatch": "As senhas não coincidem.",
    "auth.resetPassword.success":
      "Senha alterada! Faça login com a nova senha.",
    "auth.resetPassword.title": "Nova senha",
    "auth.resetPassword.subtitle":
      "Escolha uma nova senha (entre 6 e 8 caracteres).",
    "auth.resetPassword.newPasswordLabel": "Nova senha",
    "auth.resetPassword.newPasswordPlaceholder": "Digite a nova senha",
    "auth.resetPassword.confirmPasswordLabel": "Confirmar senha",
    "auth.resetPassword.confirmPasswordPlaceholder": "Repita a nova senha",
    "auth.resetPassword.button": "Redefinir senha",
    "auth.resetPassword.rememberedPassword": "Lembrou a senha?",
    "auth.resetPassword.backToSignIn": "Voltar ao login",
    "onboarding.badge": "DESTAQUE",
    "onboarding.slide1.title": "Listas de mercado inteligentes em segundos",
    "onboarding.slide1.description":
      "Crie sua lista de compras sem esforço. Basta digitar e nós organizamos tudo por setor.",
    "onboarding.slide2.title": "Da sacola para o prato",
    "onboarding.slide2.description":
      "Marque o que comprou e nossa IA cria receitas instantaneamente com seus ingredientes reais.",
    "onboarding.slide3.title": "Sua semana organizada",
    "onboarding.slide3.description":
      "Nós cuidamos do planejamento. Chega de estresse para decidir o que cozinhar hoje.",
    "onboarding.slide3.quote":
      '"É como ter um chef pessoal que sabe exatamente o que tem na sua geladeira."',
    "onboarding.cta.getStarted": "Começar",
    "onboarding.cta.continue": "Continuar",
    "onboarding.cta.skip": "Pular",
    "lists.section.title": "Listas de compras",
    "lists.section.viewAll": "Ver todas",
    "lists.section.empty": "Nenhuma lista de compras ainda.",
    "preferences.option.vegetarian": "Vegetariano",
    "preferences.option.lowCarb": "Low Carb",
    "preferences.option.budgetFriendly": "Econômico",
    "preferences.option.glutenFree": "Sem glúten",
    "preferences.option.keto": "Keto",
    "preferences.option.highProtein": "Alta proteína",
    "preferences.option.dairyFree": "Sem lactose",
    "preferences.option.vegan": "Vegano",
  },
};
