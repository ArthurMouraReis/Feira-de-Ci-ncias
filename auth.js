// Sistema de Autenticação
class AuthSystem {
  constructor() {
    this.init()
  }

  init() {
    // Verificar se já está logado
    if (this.isLoggedIn()) {
      window.location.href = "dashboard.html"
      return
    }

    this.setupEventListeners()
    this.createDefaultUsers()
  }

  setupEventListeners() {
    const loginForm = document.getElementById("loginForm")
    const registerForm = document.getElementById("userRegisterForm")
    const registerLink = document.getElementById("registerLink")
    const backToLogin = document.getElementById("backToLogin")
    const forgotPassword = document.getElementById("forgotPassword")

    if (loginForm) {
      loginForm.addEventListener("submit", (e) => this.handleLogin(e))
    }

    if (registerForm) {
      registerForm.addEventListener("submit", (e) => this.handleRegister(e))
    }

    if (registerLink) {
      registerLink.addEventListener("click", (e) => {
        e.preventDefault()
        this.showRegisterForm()
      })
    }

    if (backToLogin) {
      backToLogin.addEventListener("click", () => this.showLoginForm())
    }

    if (forgotPassword) {
      forgotPassword.addEventListener("click", (e) => {
        e.preventDefault()
        this.handleForgotPassword()
      })
    }
  }

  createDefaultUsers() {
    const defaultUsers = [
      {
        id: 1,
        name: "Administrador Sistema",
        email: "admin@cemaden.gov.br",
        password: "admin123",
        cpf: "000.000.000-00",
        role: "admin",
        active: true,
        lastAccess: new Date().toISOString(),
      },
      {
        id: 2,
        name: "João Silva - Defesa Civil",
        email: "joao@defesacivil.sc.gov.br",
        password: "defesa123",
        cpf: "111.111.111-11",
        role: "defesa_civil",
        active: true,
        lastAccess: new Date().toISOString(),
      },
      {
        id: 3,
        name: "Maria Santos - Bombeiros",
        email: "maria@bombeiros.sc.gov.br",
        password: "bombeiros123",
        cpf: "222.222.222-22",
        role: "bombeiros",
        active: true,
        lastAccess: new Date().toISOString(),
      },
    ]

    if (!localStorage.getItem("users")) {
      localStorage.setItem("users", JSON.stringify(defaultUsers))
    }
  }

  handleLogin(e) {
    e.preventDefault()

    const email = document.getElementById("email").value
    const password = document.getElementById("password").value

    const users = JSON.parse(localStorage.getItem("users") || "[]")
    const user = users.find((u) => u.email === email && u.password === password)

    if (user && user.active) {
      // Atualizar último acesso
      user.lastAccess = new Date().toISOString()
      localStorage.setItem("users", JSON.stringify(users))

      // Salvar sessão
      localStorage.setItem("currentUser", JSON.stringify(user))
      localStorage.setItem("sessionStart", new Date().toISOString())

      this.showSuccess("Login realizado com sucesso!")
      setTimeout(() => {
        window.location.href = "dashboard.html"
      }, 1000)
    } else {
      this.showError("E-mail ou senha incorretos, ou usuário inativo.")
    }
  }

  handleRegister(e) {
    e.preventDefault()

    const formData = new FormData(e.target)
    const userData = {
      id: Date.now(),
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      cpf: formData.get("cpf"),
      role: formData.get("role"),
      active: true,
      lastAccess: new Date().toISOString(),
    }

    const users = JSON.parse(localStorage.getItem("users") || "[]")

    // Verificar se e-mail já existe
    if (users.find((u) => u.email === userData.email)) {
      this.showError("E-mail já cadastrado no sistema.")
      return
    }

    users.push(userData)
    localStorage.setItem("users", JSON.stringify(users))

    this.showSuccess("Usuário cadastrado com sucesso!")
    setTimeout(() => {
      this.showLoginForm()
    }, 1500)
  }

  handleForgotPassword() {
    const email = prompt("Digite seu e-mail para recuperação de senha:")
    if (email) {
      const users = JSON.parse(localStorage.getItem("users") || "[]")
      const user = users.find((u) => u.email === email)

      if (user) {
        alert(`Sua senha é: ${user.password}\n\nEm um sistema real, um link seria enviado para seu e-mail.`)
      } else {
        this.showError("E-mail não encontrado no sistema.")
      }
    }
  }

  showRegisterForm() {
    document.getElementById("loginForm").parentElement.classList.add("hidden")
    document.getElementById("registerForm").classList.remove("hidden")
  }

  showLoginForm() {
    document.getElementById("registerForm").classList.add("hidden")
    document.getElementById("loginForm").parentElement.classList.remove("hidden")
  }

  isLoggedIn() {
    const user = localStorage.getItem("currentUser")
    const sessionStart = localStorage.getItem("sessionStart")

    if (!user || !sessionStart) return false

    // Verificar se a sessão não expirou (24 horas)
    const sessionTime = new Date(sessionStart)
    const now = new Date()
    const hoursDiff = (now - sessionTime) / (1000 * 60 * 60)

    if (hoursDiff > 24) {
      this.logout()
      return false
    }

    return true
  }

  logout() {
    localStorage.removeItem("currentUser")
    localStorage.removeItem("sessionStart")
    window.location.href = "index.html"
  }

  showSuccess(message) {
    this.showMessage(message, "success")
  }

  showError(message) {
    this.showMessage(message, "error")
  }

  showMessage(message, type) {
    // Remover mensagem anterior se existir
    const existingMessage = document.querySelector(".auth-message")
    if (existingMessage) {
      existingMessage.remove()
    }

    const messageDiv = document.createElement("div")
    messageDiv.className = `auth-message ${type}`
    messageDiv.textContent = message
    messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
            ${type === "success" ? "background: #2ecc71;" : "background: #e74c3c;"}
        `

    document.body.appendChild(messageDiv)

    setTimeout(() => {
      messageDiv.remove()
    }, 3000)
  }
}

// Inicializar sistema de autenticação
document.addEventListener("DOMContentLoaded", () => {
  new AuthSystem()
})
